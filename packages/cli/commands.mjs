import { Command, Option } from "commander"
import prompts from "prompts"
import { PRESET_STYLES } from "shadcn/preset"
import { componentUrls, listItems, resolveNames, searchItems, viewItem } from "./registry.mjs"
import { failure, heading } from "./terminal.mjs"
import { formatInfo, projectDirectory, projectInfo } from "./project.mjs"

function withDirectory(command) {
  return command.option("-c, --cwd <directory>", "Project directory")
}

// Only forward explicitly supplied engine options, including negative flags.
function engineOptions(command, exclude = []) {
  const args = []
  for (const option of command.options) {
    const key = option.attributeName()
    if (exclude.includes(key) || command.getOptionValueSource(key) !== "cli") continue
    const value = command.getOptionValue(key)
    if (typeof value === "boolean" && value === option.negate) continue
    args.push(option.long)
    if (typeof value === "string") args.push(value)
  }
  return args
}

async function selectNames(names, all, { ask, interactive }) {
  if (all && names.length) throw new Error("Use names or --all separately.")
  if (!names.length && !all && !interactive) {
    throw new Error("Specify component names, e.g. velvet-cli add button")
  }
  componentUrls(names) // Reject paths and foreign namespaces before fetching.
  const items = await listItems()
  if (all) return items.map(item => item.name)
  if (names.length) return resolveNames(names, items)
  const { selected } = await ask({
    type: "autocompleteMultiselect",
    name: "selected",
    message: "Which Velvet components would you like to add?",
    choices: items.map(({ name, description }) => ({ title: name, value: name, description })),
    optionsPerPage: 10,
    min: 1,
  })
  return selected ?? []
}

function printJson(value) {
  console.log(JSON.stringify(value, null, 2))
}

export function createProgram({ version, run, ask = prompts, interactive = Boolean(process.stdin.isTTY) }) {
  const ui = { ask, interactive }
  const program = new Command()
    .name("velvet-cli")
    .description("Browse and install Velvet UI components as editable source files.")
    .version(version)
    .configureOutput({ outputError: (message, write) => write(failure(message.replace(/^error: /, ""))) })
    .addHelpText("beforeAll", heading(version, "Help") + "\n")
    .hook("preAction", (_, command) => {
      const { json, silent } = command.opts()
      if (command !== program && !json && !silent) {
        console.log(heading(version, command.name()))
      }
    })
    .showSuggestionAfterError()
    .showHelpAfterError("Run velvet-cli --help for usage.")
    .addHelpText("after", [
      "",
      "Quick start:",
      "  velvet-cli init                  Set up Base UI and Luma",
      "  velvet-cli add button dialog     Install components and dependencies",
      "  velvet-cli diff button           Review local changes",
    ].join("\n"))

  withDirectory(program.command("init"))
    .description("Initialize Base UI and optionally install Velvet components")
    .argument("[components...]")
    .option("-t, --template <template>", "Project template, e.g. next or vite")
    .option("-n, --name <name>", "New project name")
    .option("-p, --preset [name]", "Select a preset (default: luma)")
    .option("-d, --defaults", "Use Next.js, Base UI and Luma without template prompts")
    .option("-y, --yes", "Skip confirmation")
    .option("-f, --force", "Overwrite existing configuration")
    .option("-s, --silent", "Mute output")
    .option("--monorepo", "Create a monorepo")
    .option("--no-monorepo", "Skip the monorepo prompt")
    .option("--css-variables", "Use CSS variables")
    .option("--no-css-variables", "Disable CSS variables")
    .option("--rtl", "Enable right-to-left support")
    .option("--no-rtl", "Disable right-to-left support")
    .option("--pointer", "Use pointer cursors for buttons")
    .option("--no-pointer", "Disable pointer cursors for buttons")
    .option("--reinstall", "Reinstall existing UI components")
    .option("--no-reinstall", "Keep existing UI components")
    .action(async (names, options, command) => {
      projectDirectory(options.cwd)
      let preset = options.preset ?? "luma"
      if (preset === true) {
        if (!interactive) throw new Error("Specify a preset, e.g. velvet-cli init --preset luma")
        const answer = await ask({
          type: "select",
          name: "preset",
          message: "Choose a Velvet UI style",
          initial: PRESET_STYLES.indexOf("luma"),
          choices: PRESET_STYLES.map(value => ({ title: value[0].toUpperCase() + value.slice(1), value })),
        })
        if (!answer.preset) return
        preset = answer.preset
      }
      const args = ["--base", "base", ...engineOptions(command, ["defaults", "preset"]), "--preset", preset]
      if (options.defaults && !options.template) args.push("--template", "next")
      if (options.defaults && options.monorepo === undefined) args.push("--no-monorepo")
      const selected = names.length ? await selectNames(names, false, ui) : []
      run(["init", ...componentUrls(selected), ...args])
    })

  program.command("list")
    .alias("search")
    .description("Browse or search the Velvet registry")
    .argument("[query...]")
    .addOption(new Option("-t, --type <type>", "Filter by item type").choices(["ui", "hook", "lib"]))
    .option("--json", "Print matching registry entries as JSON")
    .action(async (terms, options) => {
      const matches = searchItems(await listItems(), terms, options.type)
      if (options.json) return printJson(matches)
      if (!matches.length) console.log("No matching Velvet components.")
      for (const { name, description } of matches) {
        console.log(`${name.padEnd(22)} ${description ?? ""}`.trimEnd())
      }
    })

  program.command("view")
    .description("Inspect registry metadata or source without installing")
    .argument("<components...>")
    .option("--json", "Print full registry items as a JSON array")
    .option("--source", "Include file contents")
    .action(async (names, options) => {
      const selected = await selectNames(names, false, ui)
      const items = await Promise.all(selected.map(viewItem))
      if (options.json) return printJson(items)
      for (const item of items) {
        console.log(`${item.name} · ${item.type}\n${item.description ?? ""}`)
        if (item.dependencies?.length) console.log("npm:", item.dependencies.join(", "))
        if (item.registryDependencies?.length) {
          console.log("Velvet:", item.registryDependencies.map(dep => dep.split("/").pop().replace(/\.json$/, "")).join(", "))
        }
        for (const file of item.files ?? []) {
          console.log(`  ${file.path}`)
          if (options.source) console.log(file.content)
        }
      }
    })

  withDirectory(program.command("info"))
    .description("Check local project configuration and dependencies offline")
    .option("--json", "Print project details as JSON")
    .action(options => {
      const info = projectInfo(options.cwd, version)
      if (options.json) return printJson(info)
      console.log(formatInfo(info))
    })

  withDirectory(program.command("add"))
    .description("Install components or choose them interactively")
    .argument("[components...]")
    .option("-y, --yes", "Skip confirmation")
    .option("-o, --overwrite", "Overwrite existing files")
    .option("-p, --path <path>", "Destination for components")
    .option("-a, --all", "Install all Velvet registry items")
    .option("-s, --silent", "Mute output")
    .option("--dry-run", "Preview changes without writing files")
    .addOption(new Option("--diff [path]", "Preview changes as a diff").conflicts("view"))
    .option("--view [path]", "Preview file contents")
    .addHelpText("after", "\nExamples:\n  velvet-cli add stack-trace code-block\n  velvet-cli add button --dry-run")
    .action(async (names, options, command) => {
      projectDirectory(options.cwd)
      const selected = await selectNames(names, options.all, ui)
      if (selected.length) run(["add", ...componentUrls(selected), ...engineOptions(command, ["all"])])
    })

  withDirectory(program.command("diff"))
    .description("Compare local files with Velvet source without writing")
    .argument("<components...>")
    .option("--file <path>", "Limit the diff to one file")
    .action(async (names, options, command) => {
      projectDirectory(options.cwd)
      const selected = await selectNames(names, false, ui)
      const args = ["add", ...componentUrls(selected), ...engineOptions(command, ["file"]), "--diff"]
      if (options.file) args.push(options.file)
      run(args, "diff")
    })

  withDirectory(program.command("update"))
    .description("Replace selected components and shared dependencies after confirmation")
    .argument("<components...>")
    .option("--dry-run", "Preview affected files without writing")
    .option("-y, --yes", "Allow overwriting local changes without confirmation")
    .action(async (names, options, command) => {
      projectDirectory(options.cwd)
      const selected = await selectNames(names, false, ui)
      const args = ["add", ...componentUrls(selected), ...engineOptions(command, ["yes", "dryRun"])]
      if (options.dryRun) return run([...args, "--dry-run"], "update")
      if (!options.yes) {
        if (!interactive) throw new Error("Use --dry-run to preview updates or --yes to overwrite local changes.")
        run([...args, "--dry-run"], "update")
        const { confirmed } = await ask({
          type: "confirm", name: "confirmed", initial: false,
          message: "Overwrite local changes in these files, including shared dependencies?",
        })
        if (!confirmed) return console.log("◇ Update cancelled. No files written.")
      }
      run([...args, "--yes", "--overwrite"], "update")
    })

  program.action(async () => {
    if (!interactive) return program.outputHelp()
    const { action } = await ask({
      type: "select",
      name: "action",
      message: heading(version, "Choose an action"),
      choices: [
        { title: "Add components", value: "add" },
        { title: "Browse registry", value: "list" },
        { title: "Check project setup", value: "info" },
        { title: "Initialize project", value: "init" },
      ],
    })
    if (action) await program.parseAsync([action], { from: "user" })
  })

  return program
}
