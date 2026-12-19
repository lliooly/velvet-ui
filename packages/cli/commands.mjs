import { existsSync } from "node:fs"
import { join } from "node:path"
import { Command, Option } from "commander"
import prompts from "prompts"
import { upstream } from "./upstream.mjs"
import { restore } from "./restore.mjs"
import { listItems, componentNames, searchItems, viewItem } from "./registry.mjs"
import { failure, heading } from "./terminal.mjs"
import { formatInfo, projectDirectory, projectInfo } from "./project.mjs"
import { choosePreset, validatePreset } from "./choose.mjs"
import { starterItems, writeStarter } from "./starter.mjs"

const templates = [
  { title: "Next.js", value: "next" },
  { title: "Vite", value: "vite" },
  { title: "TanStack Start", value: "start" },
  { title: "React Router", value: "react-router" },
  { title: "Astro", value: "astro" },
]

async function createApp(directory, options, { interactive, ask }, run, selected) {
  let template = options.template ?? (options.defaults ? "next" : undefined)
  let name = options.name ?? (options.defaults ? "my-app" : undefined)
  if (!interactive && (!template || !name)) {
    throw new Error("No package.json found. Use --cwd to select an app or run velvet-cli create --template next --name my-app.")
  }
  template ??= (await ask({
    type: "select", name: "template", message: "Create a new Velvet project with which framework?",
    choices: templates, initial: 0,
  })).template
  if (!template) return
  if (!templates.some(item => item.value === template)) throw new Error("Unsupported Velvet template.")
  const validate = name => {
    if (!/^[a-z0-9][a-z0-9._-]{0,127}$/.test(name)) {
      return "Use a lowercase project name without spaces or directory separators."
    }
    return existsSync(join(directory, name)) ? "This path already exists. Choose another name." : true
  }
  name ??= (await ask({
    type: "text", name: "name", message: "Project name", initial: "my-app", validate,
  })).name
  if (!name) return
  const valid = validate(name)
  if (valid !== true) throw new Error(valid)
  const preset = await choosePreset(options, { interactive, ask })
  if (!preset) return
  const id = template + (options.monorepo ? "-monorepo" : "-app")
  const { monorepo, silent, rtl, pointer, cssVariables } = options
  // A custom destination needs a second copy when it overlaps the starter.
  const items = options.path ? starterItems : [...starterItems, ...selected]
  if (await run({
    action: "init", cwd: directory, template, name, id, preset, monorepo, silent, rtl, pointer, cssVariables,
    names: componentNames(items), overwrite: true,
    ...(options.path && { customNames: selected }),
  }) === false) return
  const root = join(directory, name)
  const app = options.monorepo ? join(root, "apps/web") : root
  if (!existsSync(join(app, "package.json")) || !existsSync(join(app, "components.json"))) {
    throw new Error("Project setup did not finish. Installation stopped.")
  }
  writeStarter(app, template)
  if (options.path) return run({ ...options, action: "add", names: selected, cwd: app })
}

function withDirectory(command) {
  return command.option("-c, --cwd <directory>", "Project directory")
}

async function selectWorkspace(directory, { ask, interactive }) {
  if (existsSync(join(directory, "components.json"))) return directory
  const { isMonorepoRoot, getMonorepoTargets } = upstream("get-monorepo-info")
  if (!await isMonorepoRoot(directory)) return directory
  const targets = await getMonorepoTargets(directory)
  if (!targets.length) return directory
  targets.sort((a, b) => a.name.localeCompare(b.name))
  if (!interactive) {
    const paths = targets.map(target => target.name).join(", ")
    throw new Error(`Select a workspace with -c <directory>. Available workspaces: ${paths}.`)
  }
  const { workspace } = await ask({
    type: "select",
    name: "workspace",
    message: "Which workspace would you like to use?",
    choices: targets.map(({ name, hasConfig }) => ({
      title: name, value: name, description: hasConfig ? "Configured" : "Needs initialization",
    })),
  })
  if (!workspace) return
  return projectDirectory(join(directory, workspace))
}

async function selectNames(names, all, { ask, interactive }) {
  if (all && names.length) throw new Error("Use names or --all separately.")
  if (!names.length && !all && !interactive) {
    throw new Error("Specify component names, e.g. velvet-cli add button")
  }
  if (names.length) return componentNames(names)
  const items = await listItems()
  if (all) return items.map(item => item.name)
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
      "  velvet-cli init                  Set up Base UI and the Velvet preset",
      "  velvet-cli add button dialog     Install components and dependencies",
      "  velvet-cli add button --diff     Review local changes",
      "  velvet-cli restore button        Restore a local backup",
    ].join("\n"))

  withDirectory(program.command("init"))
    .alias("create")
    .description("Initialize Base UI and optionally install Velvet components")
    .argument("[components...]")
    .option("-t, --template <template>", "Project template, e.g. next or vite")
    .option("-n, --name <name>", "New project name")
    .addOption(new Option("-p, --preset <name-or-code>", "Design preset or Velvet Create code").argParser(validatePreset))
    .option("-d, --defaults", "Use Next.js, Base UI and the Velvet preset without template prompts")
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
    .action(async (names, options) => {
      const directory = projectDirectory(options.cwd)
      const selected = names.length ? await selectNames(names, false, ui) : []
      if (!existsSync(join(directory, "package.json")) && !existsSync(join(directory, "components.json"))) {
        return createApp(directory, options, ui, run, selected)
      }
      const existing = existsSync(join(directory, "components.json"))
      const preset = existing ? options.preset : await choosePreset(options, ui)
      if (!existing && !preset) return
      return run({ ...options, ...(preset && {preset}), action: "init", cwd: directory, names: selected })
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
    .description("Inspect framework, paths, components and dependencies offline")
    .option("--json", "Print project details as JSON")
    .action(async options => {
      const info = await projectInfo(options.cwd, version)
      if (options.json) return printJson(info)
      console.log(formatInfo(info))
    })

  withDirectory(program.command("restore"))
    .description("Restore files from a local Velvet backup")
    .argument("[components...]", "Component names or project-relative file paths")
    .option("--list", "List backup IDs and their files")
    .option("--clean", "Delete selected backup batches (the latest 5 are kept automatically)")
    .option("--from <id>", "Select a backup by ID")
    .option("-a, --all", "Restore all files, or select all backups with --clean")
    .option("--dry-run", "Show affected files without writing")
    .option("--diff", "Show changes without writing")
    .option("-y, --yes", "Skip final confirmation")
    .action((names, options) => restore(names, options, ui))

  withDirectory(program.command("add"))
    .description("Install components or create a project interactively")
    .argument("[components...]")
    .option("-y, --yes", "Skip confirmation")
    .option("-o, --overwrite", "Overwrite existing files without prompts or backups")
    .addOption(new Option("--preset <name-or-code>", "Design preset for first installation").argParser(validatePreset))
    .option("-p, --path <path>", "Destination for components")
    .option("--monorepo", "Create a monorepo when starting a new project")
    .option("-a, --all", "Install all Velvet registry items")
    .option("-s, --silent", "Mute output")
    .option("--dry-run", "Preview changes without writing files")
    .addOption(new Option("--diff [path]", "Choose a diff to inspect or specify a file path").conflicts("view"))
    .option("--view [path]", "Choose source to inspect or specify a file path")
    .addHelpText("after", "\nExamples:\n  velvet-cli add stack-trace code-block\n  velvet-cli add button -c apps/web\n  velvet-cli add button --dry-run")
    .action(async (names, options) => {
      const root = projectDirectory(options.cwd)
      if (options.monorepo && (existsSync(join(root, "package.json")) || existsSync(join(root, "components.json")))) {
        throw new Error("--monorepo is for new projects. In an existing workspace use add -c apps/web.")
      }
      const directory = await selectWorkspace(root, ui)
      if (!directory) return
      const selected = await selectNames(names, options.all, ui)
      if (!selected.length) return
      const config = join(directory, "components.json")
      if (!existsSync(config)) {
        if (options.dryRun || options.diff !== undefined || options.view !== undefined) {
          throw new Error("Preview requires components.json. Run velvet-cli init first. No files written.")
        }
        if (!existsSync(join(directory, "package.json"))) {
          return createApp(directory, options, ui, run, selected)
        }
        if (!options.yes && !options.preset) {
          if (!interactive) throw new Error("Run velvet-cli init first or use add --yes to initialize this project.")
          const { proceed } = await ask({
            type: "confirm",
            name: "proceed",
            message: "Initialize Velvet UI in this project? (Base UI + Velvet)",
            initial: true,
          })
          if (!proceed) return
        }
        const preset = await choosePreset(options, ui)
        if (!preset) return
        return run({ ...options, preset, action: "init", names: selected, cwd: directory, yes: true })
      }
      if (options.preset) throw new Error("This project is initialized. Use velvet-cli init --preset to change its design.")
      return run({ ...options, action: "add", names: selected, cwd: directory })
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
        { title: "Restore a backup", value: "restore" },
      ],
    })
    if (action) await program.parseAsync([action], { from: "user" })
  })

  return program
}
