#!/usr/bin/env node

import { spawnSync } from "node:child_process"
import { createRequire } from "node:module"
import { fileURLToPath } from "node:url"
import { Command } from "commander"
import prompts from "prompts"
import { componentUrls, listItems } from "./registry.mjs"

const { version } = createRequire(import.meta.url)("./package.json")
const program = new Command()
  .name("velvet-cli")
  .description("Install Velvet UI source files into your project.")
  .version(version)
  .showHelpAfterError()

function runShadcn(args) {
  // The pinned shadcn package exposes its executable as its root entry.
  const entry = fileURLToPath(import.meta.resolve("shadcn"))
  const result = spawnSync(process.execPath, [entry, ...args], { stdio: "inherit" })
  if (result.error) throw result.error
  process.exitCode = result.status ?? 1
}

program.command("init")
  .description("Set up shadcn with Base UI in a new or existing project")
  .helpOption(false)
  .allowUnknownOption()
  .allowExcessArguments()
  .action((_, command) => {
    const args = command.args
    const hasPreset = args.some(arg => ["-p", "--preset", "-d", "--defaults"].includes(arg) || arg.startsWith("--preset="))
    runShadcn(["init", "--base", "base", ...(hasPreset ? [] : ["--preset", "luma"]), ...args])
  })

program.command("list")
  .alias("search")
  .description("Browse or search the Velvet registry")
  .argument("[query...]")
  .action(async (terms) => {
    const query = terms.join(" ").toLowerCase()
    const matches = (await listItems()).filter(({ name, title, description }) =>
      [name, title, description].join(" ").toLowerCase().includes(query)
    )
    if (!matches.length) console.log("No matching Velvet components.")
    for (const { name, description } of matches) {
      console.log(`${name.padEnd(22)} ${description}`)
    }
  })

program.command("add")
  .description("Install components or choose them interactively")
  .argument("[components...]")
  .option("-y, --yes", "Skip confirmation")
  .option("-o, --overwrite", "Overwrite existing files")
  .option("-c, --cwd <directory>", "Project directory")
  .option("-p, --path <path>", "Destination for components")
  .option("-a, --all", "Install all Velvet registry items")
  .option("-s, --silent", "Mute output")
  .option("--dry-run", "Preview changes without writing files")
  .option("--diff", "Preview changes as a diff")
  .option("--view", "Preview file contents")
  .addHelpText("after", "\nExamples:\n  velvet-cli add trace code-block\n  velvet-cli add button --dry-run")
  .action(async (names, options) => {
    if (options.all && names.length) program.error("Use names or --all separately.")
    if (options.all) {
      names = (await listItems()).map(item => item.name)
    } else if (!names.length) {
      if (!process.stdin.isTTY) program.error("Specify component names, e.g. velvet-cli add button")
      const items = await listItems()
      const { selected } = await prompts({
        type: "autocompleteMultiselect",
        name: "selected",
        message: "Which Velvet components would you like to add?",
        choices: items.map(({ name, description }) => ({ title: name, value: name, description })),
        limit: 10,
      })
      if (!selected?.length) return
      names = selected
    }
    const args = ["add", ...componentUrls(names)]
    for (const [key, value] of Object.entries(options)) {
      if (key === "all") continue
      args.push(key === "dryRun" ? "--dry-run" : `--${key}`)
      if (typeof value === "string") args.push(value)
    }
    runShadcn(args)
  })

program.parseAsync().catch(error => {
  program.error(`Velvet CLI: ${error.message}`)
})
