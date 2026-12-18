import { relative } from "node:path"
import prompts from "prompts"
import { dependency } from "./upstream.mjs"

function style(text, code, stream = process.stdout) {
  if (!stream.isTTY || process.env.NO_COLOR !== undefined || process.env.TERM === "dumb") return text
  return `\x1b[${code}m${text}\x1b[0m`
}

export function heading(version, section) {
  return `${style("◆", "94")} ${style("Velvet UI", "1")}  ${style(`v${version}`, "2")}  ·  ${section}`
}

export function failure(message) {
  return `${style("× Velvet CLI", "1;31", process.stderr)}  ${message}`
}

// Overview limit and path matching adapted from shadcn's dry-run-formatter.ts (MIT).
const maxOverviewFiles = 5
const markers = { Create: "+", Update: "M", Unchanged: "=" }

function matchingFiles(files, filter) {
  const path = filter.replaceAll("\\", "/")
  const exact = files.filter(file => file.path === path)
  return exact.length ? exact : files.filter(file => file.path.includes(path))
}

function printFile({ path, current, incoming, status, cssVarsCount }, mode) {
  console.log(`│ ${status} ${path}`)
  if (!mode && cssVarsCount) console.log(`│   CSS variables in registry: ${cssVarsCount}`)
  if (mode === "view") console.log(incoming)
  if (mode !== "diff") return
  if (status === "Unchanged") return console.log("│ No changes.")
  console.log(dependency("diff").createTwoFilesPatch("local/" + path, "velvet/" + path, current ?? "", incoming))
}

async function browseFiles(files, mode, ask) {
  const unchanged = files.filter(file => file.status === "Unchanged").length
  console.log(`│ ${files.length} files · ${files.length - unchanged} changed · ${unchanged} unchanged`)
  const choices = files.map(({ path, status }) => ({
    title: `${markers[status]}  ${path}`, value: path, description: status,
  }))
  let initial = 0
  for (;;) {
    let exited = false
    const { path } = await ask({
      type: "autocomplete", name: "path", choices, initial,
      message: "Which file would you like to inspect? (type to filter, Esc to finish)",
      suggest: (input, items) => items.filter(item => item.value.toLowerCase().includes(input.toLowerCase())),
      fallback: "No matching files",
      // prompts returns the highlighted value on Escape, too.
      onState: state => { exited = state.exited },
    })
    if (exited || !path) return
    initial = files.findIndex(file => file.path === path)
    if (initial < 0) return
    printFile(files[initial], mode)
  }
}

export async function printPreview(plan, tree, { cwd, names, diff, view }, {
  ask = prompts, interactive = Boolean(process.stdin.isTTY && process.stdout.isTTY && !process.env.CI),
} = {}) {
  const mode = diff ? "diff" : view ? "view" : null
  const filter = diff ?? view
  const files = plan.map(file => ({ ...file, path: relative(cwd, file.target).replaceAll("\\", "/") }))
  const title = names.length > 5 ? `${names.length} components` : names.join(" ")
  console.log(`┌ velvet-cli add ${title}  ·  ${view ? "source" : mode ?? "preview"}`)
  if (!mode) {
    if (tree.dependencies?.length) console.log("│ Packages:", tree.dependencies.join(", "))
    if (tree.devDependencies?.length) console.log("│ Dev Dependencies:", tree.devDependencies.join(", "))
    for (const file of files) printFile(file, mode)
    console.log("│ Use --diff to compare files or --view to inspect source.")
  } else if (typeof filter === "string") {
    const matches = matchingFiles(files, filter)
    if (!matches.length) console.log(`│ No file matching "${filter}" found.`)
    for (const file of matches) printFile(file, mode)
  } else if (!files.length) {
    console.log(mode === "diff" ? "│ No changes." : "│ No files.")
  } else if (interactive) {
    await browseFiles(files, mode, ask)
  } else {
    for (const file of files.slice(0, maxOverviewFiles)) printFile(file, mode)
    if (files.length > maxOverviewFiles) {
      console.log(`│ Showing ${maxOverviewFiles} of ${files.length} files. Use --${mode} <path> to view a specific file.`)
    }
  }
  console.log("└ Preview only. No files written.")
}
