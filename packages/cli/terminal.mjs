import { stripVTControlCharacters } from "node:util"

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

const stages = new Map([
  ["Preflight checks.", ["Checking project setup", "Project checked"]],
  ["Verifying framework.", ["Detecting framework", "Framework detected"]],
  ["Validating Tailwind CSS.", ["Checking Tailwind CSS", "Tailwind CSS verified"]],
  ["Validating import alias.", ["Checking import aliases", "Import aliases verified"]],
  ["Writing components.json.", ["Configuring components.json", "Saved components.json"]],
  ["Checking registry.", ["Checking the Velvet registry", "Velvet registry checked"]],
  ["Resolving items.", ["Resolving Velvet components", "Components resolved"]],
  ["Installing dependencies.", ["Installing packages", "Packages installed"]],
  ["Updating files.", ["Applying source changes", "Source files processed"]],
  ["Updating fonts.", ["Configuring fonts", "Fonts configured"]],
])

function previewNames(args) {
  const names = args.filter(arg => /^https?:\/\/.+\/r\/[a-z0-9-]+\.json$/.test(arg))
    .map(url => url.split("/").pop().slice(0, -5))
  return names.length > 5 ? `${names.length} components` : names.join(" ")
}

export function engineOutput(args, action = args[0], onMissing) {
  const silent = args.includes("--silent")
  const names = previewNames(args)
  const example = names && !names.endsWith(" components") ? names : "<name>"
  const preview = args.includes("--diff") ? "diff" : args.includes("--view") ? "source" : "preview"
  let previousStage
  let error = false
  let retry = false

  function line(raw) {
    const text = stripVTControlCharacters(raw)
    // shadcn encloses source and diff payloads in a second column. They are user data.
    if (text.startsWith("│ │")) return raw
    if (text.startsWith("┌ shadcn add ") && text.endsWith("(dry run)")) {
      const title = `velvet-cli ${action} ${names}`.trim()
      return `┌ ${style(title, "1")}${action === preview ? "" : "  ·  " + preview}`
    }
    if (text === "└ Run without --dry-run to apply.") {
      return action === "update"
        ? "└ Preview only. Updating replaces local changes, including shared dependencies."
        : "└ Preview only. No files written."
    }
    if (text === "│ Run with --diff to view changes.") return `│ Use velvet-cli diff ${example} to compare files.`
    if (text === "│ Run with --view to view file contents.") return `│ Use velvet-cli add ${example} --view to inspect source.`
    if (text === "Something went wrong. Please check the error below for more details.") {
      error = true
      return failure(`${action} failed`)
    }
    if (error && onMissing) {
      const missing = text.match(/The item at (https?:\/\/\S+\/r\/([a-z0-9-]+)\.json) was not found\./)
      if (missing && args.includes(missing[1])) {
        onMissing(missing[2])
        onMissing = undefined
      }
    }
    if (text === "If the problem persists, please open an issue on GitHub.") {
      return "  https://github.com/lliooly/velvet-ui/issues"
    }
    if (text === "You can also try a previous version to see if that works:") {
      retry = true
      return `  Check your project with velvet-cli info or run velvet-cli ${action} --help.`
    }
    if (retry && /\bshadcn@\S+/.test(text)) {
      retry = false
      return null
    }
    if (text.trim() === "To start over, remove the components.json file and run init again.") {
      return "  Kept components.json. Run velvet-cli add to use the existing setup."
    }
    if (text === "Project initialization completed.") return silent ? null : "✓ Velvet UI is ready."
    if (text === "You may now add components.") return silent ? null : "  Add components with velvet-cli add."
    const progress = text.match(/^([-✔✓ℹ✖⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏]) (.+)$/u)
    if (progress) {
      const [, mark, task] = progress
      if (stages.has(task)) {
        if (silent && mark !== "✖") return null
        // Non-TTY spinners emit both start and finish as separate lines.
        if (mark === "-" && previousStage === task) return null
        previousStage = mark === "-" ? task : undefined
        const icon = mark === "-" ? "◇" : mark === "✔" ? "✓" : mark
        const completed = mark === "✔" || mark === "✓"
        const label = stages.get(task)[completed ? 1 : 0]
        return `${style(icon, mark === "✖" ? "31" : "94", process.stderr)} ${label}`
      }
      const summary = task.match(/^(Created|Updated|Skipped) (\d+ files?):/)
      if (summary) {
        if (silent) return null
        const label = summary[1] === "Skipped" ? "Kept" : summary[1]
        return `${style("◆", "94")} ${label} ${summary[2]}`
      }
    }
    // Rewrite CLI guidance only. Never replace package names, paths, or diagnostic URLs.
    if (/\bshadcn(?:@latest)? (init|add)\b/.test(text)) {
      return raw.replace(/\bshadcn(@latest)? (init|add)\b/g, "velvet-cli$1 $2")
    }
    if (/^\s*(See|Learn more at) https:\/\/ui\.shadcn\.com\/docs\/(installation|components-json)/.test(text)) {
      return "  https://velvet.shishishi.cc/docs/installation"
    }
    if (silent && !error && !raw.trim()) return null
    return raw
  }

  return chunk => {
    if (typeof chunk !== "string") return chunk
    return chunk.split(/(?<=\n)/).map(part => {
      const end = part.endsWith("\n") ? "\n" : ""
      const output = line(end ? part.slice(0, -1) : part)
      return output === null ? "" : output + end
    }).join("")
  }
}
