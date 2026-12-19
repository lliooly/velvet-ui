import { readFileSync, readdirSync, existsSync } from "node:fs"
import { join, relative } from "node:path"
import prompts from "prompts"
import { dependency, upstream } from "./upstream.mjs"
import { decode, encode, presetKey, fontPackage, fields, iconPackages, presets } from "./design.mjs"
import { readSource, writeSource } from "./source.mjs"
import { projectRoot, saveBackups } from "./backups.mjs"
import { convertIcons, iconDependencies } from "./icons.mjs"

const postcss = dependency("postcss")
const { removeDependencies } = upstream("updaters/update-dependencies")
const names = JSON.parse(readFileSync(new URL("./ui-names.json", import.meta.url), "utf8"))
const supported = new Set([
  ...Object.values(iconPackages),
  "@hugeicons/core-free-icons",
  ...fields.heading.concat(fields.mono).map(fontPackage).filter(Boolean),
])
const interactive = (options) =>
  process.stdin.isTTY && !options.silent && !options.yes && !process.env.CI

export function loadState(config) {
  const { cwd } = config.resolvedPaths
  const path = join(cwd, ".velvet/config.json")
  const original = readSource(cwd, ".velvet/config.json")?.toString() ?? null
  if (original === null) return { path, original }
  try {
    const state = JSON.parse(original)
    if (state.version !== 1 || !state.code || !Array.isArray(state.managed)) throw new Error()
    return {
      path,
      original,
      design: decode(state.code),
      baseline: state.baseline,
      managed: state.managed.filter((name) => supported.has(name)),
    }
  } catch {
    throw new Error(`Cannot read Velvet preset settings at ${path}. Check the version and preset code.`)
  }
}

export async function mergeVariables(css, baseline, target, ask) {
  const conflicts = []
  const root = postcss.parse(css)
  for (const [mode, vars] of Object.entries(target)) {
    const rule = root.nodes.find((n) =>
      mode === "theme"
        ? n.type === "atrule" && n.name === "theme"
        : n.selector === (mode === "light" ? ":root" : "." + mode),
    )
    for (const [key, value] of Object.entries(vars)) {
      const prop = "--" + key.replace(/^--/, "")
      const current = rule?.nodes?.find((n) => n.prop === prop)?.value
      if (current !== undefined && current !== value && current !== baseline?.[mode]?.[key])
        conflicts.push({ key, vars, message: `${mode} ${prop}: ${current} → ${value}` })
    }
  }
  if (!conflicts.length) return true
  const choice = ask
    ? (
        await ask({
          type: "select",
          name: "action",
          message: `${conflicts.length} customized CSS variables detected.`,
          choices: [
            { title: "Keep my changes", value: "keep" },
            { title: "Use new preset values", value: "replace" },
            { title: "Review individually", value: "review" },
            { title: "Cancel", value: "cancel" },
          ],
        })
      ).action
    : "keep"
  if (!choice || choice === "cancel") return false
  for (const { key, vars, message } of conflicts) {
    const replace =
      choice === "review"
        ? (await ask({ type: "confirm", name: "replace", message, initial: false })).replace
        : choice === "replace"
    if (replace === undefined) return false
    if (!replace) delete vars[key]
  }
  return true
}

export function convertTree(tree, design, silent) {
  if (!design || design.iconLibrary === "lucide") return
  const library = design.iconLibrary
  const deps = new Set(tree.dependencies)
  for (const file of tree.files) {
    if (!file.content?.includes("lucide-react")) continue
    file.content = convertIcons(file.content, library, /\.tsx?$/.test(file.path), (msg) => {
      if (!silent) console.warn(msg)
    })
    for (const pkg of iconDependencies(library)) deps.add(pkg)
  }
  if (!tree.files.some((f) => f.content?.includes("lucide-react"))) deps.delete("lucide-react")
  else deps.add("lucide-react")
  tree.dependencies = [...deps]
}

export async function prepareSwitch({ config, state, design, tree, configs, options, reinitializing }) {
  const { cwd, tailwindCss } = config.resolvedPaths
  const root = projectRoot(cwd)
  const ask = interactive(options) ? prompts : null
  const stored = {
    version: 1,
    preset: presetKey(design),
    code: encode(design),
    ...design,
    baseline: structuredClone(tree.cssVars),
    managed: state.managed ?? [],
  }
  const pkg = JSON.parse(readFileSync(join(cwd, "package.json"), "utf8"))
  let priorCss
  if (reinitializing && !state.design && options.preset && encode(design) !== encode(presets.velvet)) {
    // A pre-v1 project has no reliable merge baseline. Treat existing CSS as user-owned.
    state.design = presets.velvet
  }
  if (reinitializing || (!options.id && existsSync(tailwindCss))) {
    const css = readSource(root, relative(root, tailwindCss))?.toString()
    priorCss = css
    if (css === undefined) throw new Error("Missing stylesheet: " + tailwindCss)
    if (!(await mergeVariables(css, state.baseline, tree.cssVars, ask))) return null
    if (state.design && encode(design) !== encode(state.design)) {
      const changes = Object.keys(fields).filter((k) => state.design[k] !== design[k])
      if (!options.silent)
        console.log(
          "Preset changes: " + changes.map((k) => `${k} (${state.design[k]} → ${design[k]})`).join(", "),
        )
      if (
        ask &&
        !(
          await ask({
            type: "confirm",
            name: "ok",
            message: "Back up and apply these changes?",
            initial: true,
          })
        ).ok
      )
        return null
    }
  }
  for (const dep of tree.dependencies ?? []) {
    if (
      supported.has(dep) &&
      !stored.managed.includes(dep) &&
      !["dependencies", "devDependencies", "peerDependencies", "optionalDependencies"].some(
        (key) => pkg[key]?.[dep],
      )
    )
      stored.managed.push(dep)
  }
  configs.set(state.path, { original: state.original, content: JSON.stringify(stored, null, 2) + "\n" })
  return {
    stored,
    root,
    state,
    design,
    ask,
    cwd,
    tailwindCss,
    configs,
    options,
    priorCss,
    ui: config.resolvedPaths.ui,
  }
}

export function planMigration(ctx, plan) {
  const { root, state, design, configs, options, tailwindCss } = ctx
  if (!state.design || encode(state.design) === encode(design)) return
  const ui = ctx.ui
  if (state.design.iconLibrary !== design.iconLibrary && existsSync(ui)) {
    for (const entry of readdirSync(ui, { withFileTypes: true })) {
      if (
        !entry.isFile() ||
        !/[.][jt]sx?$/.test(entry.name) ||
        !names.includes(entry.name.replace(/^velvet-/, "").replace(/[.][jt]sx?$/, ""))
      )
        continue
      const target = join(ui, entry.name)
      if (plan.some((file) => file.target === target)) continue
      if (!entry.name.startsWith("velvet-") && existsSync(join(ui, "velvet-" + entry.name))) continue
      const original = readSource(root, relative(root, target)).toString()
      if (entry.name.startsWith("velvet-") && !original.includes("// @velvet-cli ")) continue
      let content
      try {
        content = convertIcons(original, design.iconLibrary, entry.name.endsWith(".tsx"), (msg) => {
          if (!options.silent) console.warn(msg)
        })
      } catch (error) {
        if (!options.silent) console.warn(`Keeping icons in ${entry.name}: ${error.message}`)
        continue
      }
      if (content !== original) configs.set(target, { original, content })
    }
  }
  const targets = new Set([
    tailwindCss,
    ...[...configs].filter(([, v]) => v.original !== null).map(([path]) => path),
    ...plan.filter((f) => f.status === "Update").map((f) => f.target),
  ])
  const batch = saveBackups(root, [...targets])
  if (!options.silent) console.log("Saved preset backup: " + relative(root, batch))
  ctx.switching = true
}

export function cleanFonts(ctx) {
  if (!ctx?.switching || !ctx.state.original) return
  const { state, design, tailwindCss } = ctx
  const fonts = (d) => ["sans", "heading", "mono"].map((k) => fontPackage(d[k]))
  const old = fonts(state.design).filter((pkg) => pkg && !fonts(design).includes(pkg))
  if (!old.length) return
  const original = readFileSync(tailwindCss, "utf8")
  const root = postcss.parse(original)
  root.walkAtRules("import", (rule) => {
    const pkg = rule.params.replace(/^["']|["']$/g, "")
    if (!old.includes(pkg)) return
    const used = Object.values(state.baseline?.theme ?? {}).some(
      (value) =>
        value.startsWith('"') &&
        original.includes(value) &&
        value.toLowerCase().replaceAll(" ", "-").includes(pkg.split("/")[1]),
    )
    if (!used) rule.remove()
  })
  if (root.toString() !== original) writeSource(tailwindCss, root.toString())
}

function referenced(dir, dep, ownManifest) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if ([".git", ".velvet", "node_modules", ".next", "dist", "build", "coverage"].includes(entry.name))
      continue
    if (entry.isSymbolicLink()) return true
    const path = join(dir, entry.name)
    if (entry.isDirectory()) {
      if (referenced(path, dep, ownManifest)) return true
    } else if (
      path !== ownManifest &&
      /\.(?:[cm]?[jt]sx?|css|scss|less|html|astro|mdx|json|vue|svelte)$/.test(path) &&
      !entry.name.endsWith("-lock.json") &&
      readFileSync(path, "utf8").includes(dep)
    )
      return true
  }
  return false
}

export async function offerCleanup(ctx, tree, track, files) {
  if (!ctx?.switching || !ctx.ask) return
  const { stored, root, cwd, state, ask } = ctx
  const manifest = join(cwd, "package.json")
  const pkg = JSON.parse(readFileSync(manifest, "utf8"))
  let unused
  try {
    unused = stored.managed.filter(
      (name) =>
        state.managed?.includes(name) &&
        pkg.dependencies?.[name] &&
        !tree.dependencies.includes(name) &&
        !referenced(root, name, manifest),
    )
  } catch {
    console.warn("Could not verify unused dependencies. Keeping all packages.")
    return
  }
  if (!unused.length) return
  const { remove } = await ask({
    type: "confirm",
    name: "remove",
    message: "Remove unused Velvet dependencies? " + unused.join(", "),
    initial: false,
  })
  if (!remove) return
  await track(files, () => removeDependencies(cwd, unused))
  stored.managed = stored.managed.filter((name) => !unused.includes(name))
  await track([state.path], () => writeSource(state.path, JSON.stringify(stored, null, 2) + "\n"))
}
