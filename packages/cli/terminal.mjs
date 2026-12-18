import { basename, relative } from "node:path"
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

export function printPreview(plan, tree, { cwd, names, diff, view }) {
  const filter = diff ?? view
  const selected = plan.filter(({ target }) => typeof filter !== "string" ||
    filter === basename(target) || filter === relative(cwd, target))
  if (!selected.length) throw new Error(`No matching Velvet file: ${filter}`)
  const title = names.length > 5 ? `${names.length} components` : names.join(" ")
  console.log(`┌ velvet-cli add ${title}  ·  ${diff ? "diff" : view ? "source" : "preview"}`)
  if (!filter && tree.dependencies?.length) console.log("│ Packages:", tree.dependencies.join(", "))
  for (const { target, current, incoming, status } of selected) {
    const path = relative(cwd, target)
    console.log(`│ ${status} ${path}`)
    if (view) console.log(incoming)
    if (diff && status !== "Unchanged") {
      console.log(dependency("diff").createTwoFilesPatch("local/" + path, "velvet/" + path, current ?? "", incoming))
    }
  }
  if (!filter) console.log("│ Use --diff to compare files or --view to inspect source.")
  console.log("└ Preview only. No files written.")
}
