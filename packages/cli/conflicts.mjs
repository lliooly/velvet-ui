import { readSource } from "./source.mjs"
import { checkDestinations } from "./preflight.mjs"
import { basename, dirname, join, relative, resolve } from "node:path"
import prompts from "prompts"
import { projectRoot, saveBackups } from "./backups.mjs"
import { dependency, upstream } from "./upstream.mjs"

const { parse } = dependency("@babel/parser")
const { createTwoFilesPatch } = dependency("diff")
const { loadConfig } = dependency("tsconfig-paths")
const { getProjectInfo } = upstream("get-project-info")
const { getPlannedFilePaths, rewriteResolvedImportsInContent } = upstream("updaters/update-files")
const { transform } = upstream("transformers/index")
const { isContentSame } = upstream("compare")

// Adapted from shadcn transform-rsc.ts (MIT). Its global RegExp carries
// lastIndex across files. Match the parsed directive independently per file.
const { parseTransformInput } = upstream("codemod/parse")
const { getStatementsWithComments, removeStatement } = upstream("codemod/statements")

function transformRsc(code, { config }) {
  if (config.rsc) return code
  const file = parseTransformInput(code)
  if (!file) return code
  const statements = getStatementsWithComments(code, file.program)
  const index = statements.findIndex(({ node }) =>
    node?.type === "Directive" && node.value.value === "use client"
  )
  return index === -1 ? code : removeStatement(code, statements, index)
}

// Same component pipeline as registry/src/updaters/update-files.ts (MIT).
const transformers = [
  upstream("transformers/transform-import").transformImport,
  transformRsc,
  upstream("transformers/transform-css-vars").transformCssVars,
  upstream("transformers/transform-tw-prefix").transformTwPrefixes,
  upstream("transformers/transform-icons").transformIcons,
  upstream("transformers/transform-menu").transformMenu,
  upstream("transformers/transform-aschild").transformAsChild,
  upstream("transformers/transform-rtl").transformRtl,
  upstream("transformers/transform-font").transformFont,
  upstream("transformers/transform-cleanup").transformCleanup,
]

const moduleName = path => path.replace(/^src\//, "@/").replace(/\.tsx?$/, "")
const alternate = path => path.replace(/[^/]+$/, name => "velvet-" + name)
const marker = path => "// @velvet-cli " + path

// Keep original exports for internal consumers and add prefixed public aliases.
// Only edit actual module specifiers, never JSX text, literals or comments.
export function rewriteFile(file, copies) {
  if (!copies.size) return file
  const copy = copies.has(moduleName(file.path))
  const body = parse(file.content, { sourceType: "module", plugins: ["typescript", "jsx"] }).program.body
  let content = file.content
  const aliases = []
  function expose(local, name, type) {
    if (!name || !/^[A-Z]/.test(name) || name.startsWith("Velvet")) return
    aliases.push(`${type ? "type " : ""}${local} as Velvet${name}`)
  }
  for (const node of body.toReversed()) {
    if (node.source && copies.has(node.source.value)) {
      const { start, end, value } = node.source
      content = content.slice(0, start + 1) + alternate(value) + content.slice(end - 1)
    }
    if (!copy || node.type !== "ExportNamedDeclaration" || node.source) continue
    for (const spec of node.specifiers) {
      expose(spec.local.name, spec.exported.name, node.exportKind === "type" || spec.exportKind === "type")
    }
    const declaration = node.declaration
    if (declaration?.id) expose(declaration.id.name, declaration.id.name, node.exportKind === "type")
    for (const { id } of declaration?.declarations ?? []) expose(id.name, id.name, false)
  }
  if (!copy) return { ...file, content }
  if (aliases.length) content += `\nexport { ${aliases.join(", ")} }\n`
  return { ...file, path: alternate(file.path), content: content.trimEnd() + "\n" + marker(file.path) + "\n" }
}

// Prettier can split a JSX text run at a line wrap using an explicit {" "}.
// Preserve other expression boundaries and all inline spaces.
function comparableChildren(element) {
  const { buildChildren } = dependency("@babel/core").types.react
  const children = []
  for (const [index, child] of element.children.entries()) {
    const next = element.children[index + 1]
    const explicitSpace = child.type === "JSXExpressionContainer" &&
      child.expression.type === "StringLiteral" && child.expression.value === " " &&
      next?.type === "JSXText" && /^\s*\n/.test(next.value)
    if (child.type !== "JSXText" && !explicitSpace) {
      children.push(child)
      continue
    }
    const text = explicitSpace ? " " : buildChildren({ children: [child] })[0]?.value
    if (!text) continue
    if (typeof children.at(-1) === "string") children[children.length - 1] += text
    else children.push(text)
  }
  return children
}

// Compare parsed source, not whitespace-stripped text. Keep comments, literal
// values, TypeScript annotations and statement boundaries (including ASI).
function comparableSource(source, target) {
  const plugins = []
  if (/\.tsx?$/.test(target)) plugins.push("typescript")
  if (!target.endsWith(".ts")) plugins.push("jsx")
  const ast = parse(source, { sourceType: "module", plugins })
  return JSON.stringify(ast, function (key, value) {
    if (key === "start" || key === "end" || key === "loc" || key === "extra") return
    if (key === "value" && this.type === "CommentBlock") {
      return value.replace(/\r?\n[ \t]*(?=\*|$)/g, "\n")
    }
    if (key === "children" && (this.type === "JSXElement" || this.type === "JSXFragment")) {
      return comparableChildren(this)
    }
    return value
  })
}

export function sameSource(current, incoming, target) {
  if (isContentSame(current, incoming)) return true
  if (!/\.[jt]sx?$/.test(target)) return false
  try {
    return comparableSource(current, target) === comparableSource(incoming, target)
  } catch {
    // Unparseable files still need the usual conflict decision.
    return false
  }
}

async function reviewFile(ask, filename, alternateName, current, incoming) {
  const choices = [
    { title: "View diff", value: "diff" },
    { title: "Backup & replace", description: "Save the original in .velvet/backups/", value: "backup" },
    { title: "Replace", description: "Overwrite without a backup", value: "replace" },
    { title: "Skip", description: "Keep this file and continue", value: "skip" },
    { title: "Cancel", description: "Stop the entire installation", value: "cancel" },
  ]
  if (alternateName) choices.unshift({ title: "Keep both", description: alternateName, value: "copy" })
  for (;;) {
    const { choice } = await ask({
      type: "select", name: "choice", message: `${filename} differs from Velvet.`, choices, initial: 0,
    })
    if (choice !== "diff") return choice
    console.log(createTwoFilesPatch("local/" + filename, "velvet/" + filename, current, incoming))
  }
}

function read(root, target) {
  return readSource(root, relative(root, target))?.toString("utf8") ?? null
}

export function verifyPlan(plan, root) {
  for (const { target, current } of plan) {
    if (read(root, target) !== current) throw new Error(`${target} changed during review. Run add again.`)
  }
}

async function prepareFiles(files, config, path, presetPaths) {
  const { cwd } = config.resolvedPaths
  const projectInfo = await getProjectInfo(cwd)
  const tsConfig = loadConfig(cwd)
  const layout = { isSrcDir: projectInfo?.isSrcDir, framework: projectInfo?.framework.name }
  // --path applies to requested items only. Preset helpers keep their configured aliases.
  const custom = path && presetPaths?.size ? files.filter(file => !presetPaths.has(file.path)) : files
  const filePaths = getPlannedFilePaths(custom, config, { ...layout, path })
  if (custom !== files) {
    files.forEach((file, index) => {
      if (presetPaths.has(file.path)) filePaths.splice(index, 0, ...getPlannedFilePaths([file], config, layout))
    })
  }
  if (filePaths.length !== files.length || new Set(filePaths).size !== files.length) {
    throw new Error("Cannot resolve distinct Velvet file paths. Check --path and components.json.")
  }
  return { config, projectInfo, tsConfig, filePaths }
}

export async function planConflicts(files, config, options, ask = prompts, interactive = Boolean(process.stdin.isTTY)) {
  const { cwd, preview, overwrite, path, baseColor, workspace } = options
  const project = projectRoot(cwd)
  const copies = new Set()
  const backups = new Set()
  const plan = []
  const groups = new Map()
  const targets = { "registry:ui": "ui", "registry:hook": "hooks", "registry:lib": "lib" }
  for (const file of files) {
    const key = targets[file.type]
    if (!key || !file.content) throw new Error(`Unsupported Velvet file: ${file.path}`)
    const owner = workspace?.[key] ?? config
    if (!groups.has(owner)) groups.set(owner, [])
    groups.get(owner).push(file)
  }
  const contexts = new Map()
  for (const [owner, group] of groups) {
    const context = await prepareFiles(group, owner, path, options.presetPaths)
    checkDestinations(project, owner.resolvedPaths.cwd, context.filePaths, path)
    group.forEach((file, index) => contexts.set(file, { context, index }))
  }

  // Dependencies come first so parents compare against their final imports.
  for (const file of files) {
    const { context, index } = contexts.get(file)
    const { config, filePaths } = context
    const root = config.resolvedPaths.cwd
    let target = resolve(root, filePaths[index])
    const sibling = join(dirname(target), "velvet-" + basename(target))
    const alternateContent = read(project, sibling)
    const owned = alternateContent?.split(/\r?\n/).includes(marker(file.path))

    async function render() {
      const candidate = rewriteFile(file, copies)
      filePaths[index] = relative(root, target)
      const content = await transform({
        filename: candidate.path, raw: candidate.content, config, baseColor, transformJsx: !config.tsx,
      }, transformers)
      return rewriteResolvedImportsInContent({ ...context, content, resolvedPath: target })
    }

    if (owned) {
      copies.add(moduleName(file.path))
      target = sibling
    }
    let current = owned ? alternateContent : read(project, target)
    let incoming = await render()
    if (current !== null && sameSource(current, incoming, target)) {
      plan.push({ target, current, incoming: current, status: "Unchanged" })
      continue
    }
    if (current !== null && !preview && (!overwrite || options.presetPaths?.has(file.path))) {
      const choice = interactive ? await reviewFile(ask, relative(cwd, target),
        alternateContent === null ? basename(sibling) : null, current, incoming) : "skip"
      if (choice === "copy" && alternateContent === null) {
        copies.add(moduleName(file.path))
        target = sibling
        current = null
        incoming = await render()
      } else if (choice === "backup") backups.add(target)
      else if (choice === "skip") {
        plan.push({ target, current, incoming, status: "Kept" })
        continue
      } else if (choice !== "replace") return null
    }
    plan.push({ target, current, incoming, status: current === null ? "Create" : "Update" })
  }
  verifyPlan(plan, project)
  if (backups.size) {
    const destination = saveBackups(cwd, backups)
    if (!options.silent) console.log(`Saved backup: ${relative(cwd, destination)}`)
  }
  return plan
}
