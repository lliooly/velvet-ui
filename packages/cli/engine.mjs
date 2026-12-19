// Adapted from shadcn's registry/src/{registry/resolver,add-components}.ts
// and shadcn/src/commands/init.ts. MIT, see LICENSE-shadcn.md.
import { existsSync, readFileSync } from "node:fs"
import { join, relative } from "node:path"
import prompts from "prompts"
import { dependency, upstream } from "./upstream.mjs"
import { collectItems, listItems, viewItem } from "./registry.mjs"
import { localUiNames } from "./project.mjs"
import { preflightAdd, preflightInit } from "./preflight.mjs"
import { choosePreset } from "./choose.mjs"
import { decode, presetKey } from "./design.mjs"
import {
  loadState,
  prepareSwitch,
  planMigration,
  cleanFonts,
  convertTree,
  offerCleanup,
} from "./switch.mjs"
import { applyDesign, loadPreset } from "./preset.mjs"
import { planConflicts, verifyPlan } from "./conflicts.mjs"
import { writeSource } from "./source.mjs"
import { projectRoot } from "./backups.mjs"
import { dependencyFiles, withRollback } from "./rollback.mjs"
import { scaffold } from "./scaffold.mjs"
import { printPreview } from "./terminal.mjs"

const { explorer, getWorkspaceConfig, resolveConfigPaths, getRawConfig, getConfig } =
  upstream("get-config")
const { getProjectTailwindVersionFromConfig } = upstream("get-project-info")
const { registryResolvedItemsTreeSchema, rawConfigSchema } = upstream("registry/schema")
const { deduplicateFilesByTarget } = upstream("registry/utils")
const { validateFilesTarget } = upstream("add-components")
const { updateDependencies } = upstream("updaters/update-dependencies")
const { updateCss, transformCss } = upstream("updaters/update-css")
const { transformCssVars } = upstream("updaters/update-css-vars")
const { updateTailwindConfig } = upstream("updaters/update-tailwind-config")
const deepmerge = dependency("deepmerge")

async function resolveTree(payload, config) {
  const merge = (key) => deepmerge.all(payload.map((item) => item[key] ?? {}))
  const packages = (key) => [...new Set(payload.flatMap((item) => item[key] ?? []))]
  const files = payload.map((item) => item.files ?? [])
  validateFilesTarget(files.flat(), config.resolvedPaths.cwd)
  return registryResolvedItemsTreeSchema.parse({
    dependencies: packages("dependencies"),
    devDependencies: packages("devDependencies"),
    files: await deduplicateFilesByTarget(files, config),
    tailwind: merge("tailwind"),
    cssVars: merge("cssVars"),
    css: merge("css"),
  })
}

async function configure(cwd, project, preset, options, configs) {
  const path = join(cwd, "components.json")
  const original = existsSync(path) ? readFileSync(path, "utf8") : null
  // Resolved configs include internal registries. Persist only the user's entries.
  const raw = original === null ? rawConfigSchema.strip().parse(project) : await getRawConfig(cwd)
  if (original === null) raw.registries = {}
  const config = rawConfigSchema.parse({
    ...raw,
    ...preset.config,
    tailwind: {
      ...raw.tailwind,
      ...preset.config.tailwind,
      cssVariables: options.cssVariables ?? raw.tailwind.cssVariables,
    },
  })
  configs.set(path, { original, content: JSON.stringify(config, null, 2) + "\n" })
  return resolveConfigPaths(cwd, config)
}

async function installedNames(config) {
  const local = localUiNames(config.resolvedPaths.ui)
  if (!local.size) return []
  return (await listItems())
    .filter((item) => item.type === "registry:ui" && local.has(item.name))
    .map((item) => item.name)
}

// Adapted from processCss in shadcn/src/utils/dry-run.ts (MIT).
async function previewCss(tree, config, tailwindVersion) {
  const target = config.resolvedPaths.tailwindCss
  const hasCss = Object.keys(tree.css ?? {}).length > 0
  const modes = Object.values(tree.cssVars ?? {})
  if (!target || (!hasCss && !modes.length)) return null

  const current = existsSync(target) ? readFileSync(target, "utf8") : null
  let incoming = current ?? ""
  if (modes.length) {
    incoming = await transformCssVars(incoming, tree.cssVars, config, {
      tailwindVersion,
      tailwindConfig: tree.tailwind?.config,
      overwriteCssVars: false,
    })
  }
  if (hasCss) incoming = await transformCss(incoming, tree.css)
  return {
    target,
    current,
    incoming,
    status: current === null ? "Create" : current === incoming ? "Unchanged" : "Update",
    cssVarsCount: modes.reduce((count, vars) => count + Object.keys(vars ?? {}).length, 0),
  }
}

async function apply(tree, config, plan, configs, options, appDir, tailwindVersion, migration) {
  const silent = { silent: true }
  const { cwd, tailwindCss, tailwindConfig } = config.resolvedPaths
  const root = projectRoot(cwd)
  try {
    await withRollback(root, async (track) => {
      if (tree.dependencies?.length || tree.devDependencies?.length) {
        await track(dependencyFiles(root, cwd, appDir), () =>
          updateDependencies(tree.dependencies, tree.devDependencies, config, {
            ...silent,
            interactive: false,
          }),
        )
      }
      if (tree.tailwind?.config && tailwindVersion !== "v4") {
        await track([tailwindConfig], () =>
          updateTailwindConfig(tree.tailwind.config, config, { ...silent, tailwindVersion }),
        )
      }
      if (migration?.priorCss !== undefined && readFileSync(tailwindCss, "utf8") !== migration.priorCss)
        throw new Error("The stylesheet changed during setup. Run init again.")
      verifyPlan(plan, root)
      for (const [path, { original }] of configs) {
        if ((existsSync(path) ? readFileSync(path, "utf8") : null) !== original)
          throw new Error(`${path} changed during setup.`)
      }
      const writes = plan.filter((file) => file.status === "Create" || file.status === "Update")
      await track([...configs.keys(), ...writes.map((file) => file.target)], () => {
        for (const [path, { content }] of configs) writeSource(path, content)
        for (const { target, incoming } of writes) writeSource(target, incoming)
      })
      if (
        tailwindCss &&
        (Object.keys(tree.css ?? {}).length || Object.keys(tree.cssVars ?? {}).length)
      ) {
        await track([tailwindCss], async () => {
          await updateCss(tree.css, config, {
            ...silent,
            cssVars: tree.cssVars,
            tailwindVersion,
            tailwindConfig: tree.tailwind?.config,
            cleanupDefaultNextStyles: Boolean(options.id),
            overwriteCssVars: options.action === "init",
          })
          cleanFonts(migration)
        })
      }
      await offerCleanup(migration, tree, track, dependencyFiles(root, cwd, appDir))
    })
  } finally {
    explorer.clearCaches()
  }
}

export function createInstaller() {
  const items = new Map()
  function getItem(name) {
    if (!items.has(name)) {
      items.set(
        name,
        viewItem(name).catch((error) => {
          items.delete(name)
          throw error
        }),
      )
    }
    return items.get(name)
  }

  return async function install(options) {
    const { action, id, silent, diff, view, dryRun } = options
    const init = action === "init"
    const preview = Boolean(dryRun || diff || view)
    let cwd = options.cwd
    let preset, design, migration
    const configs = new Map()
    const names = [...(options.names ?? [])]
    const reinitializing = init && !id && existsSync(join(cwd, "components.json"))
    if (reinitializing && !options.force) {
      if (!process.stdin.isTTY)
        throw new Error("components.json already exists. Use velvet-cli init --force to replace it.")
      const { proceed } = await prompts({
        type: "confirm",
        name: "proceed",
        message: "Replace components.json?",
        initial: false,
      })
      if (!proceed) return false
    }
    let project = init && !id ? await preflightInit(cwd, { silent }) : null
    let reinstall = options.reinstall
    if (
      reinitializing &&
      reinstall === undefined &&
      !options.defaults &&
      !options.yes &&
      !silent &&
      process.stdin.isTTY &&
      !process.env.CI
    ) {
      const answer = await prompts({
        type: "confirm",
        name: "reinstall",
        initial: false,
        message: "Would you like to re-install existing UI components?",
      })
      if (answer.reinstall === undefined) return false
      reinstall = answer.reinstall
    }
    if (!silent && !preview) console.log("◇ Resolving Velvet components")
    if (init && !id && (options.template || options.defaults)) names.push("button")
    // Resolve every requested item before scaffolding or modifying the project.
    let payload = await collectItems(names, getItem)
    if (init) {
      if (options.customNames) await collectItems(options.customNames, getItem)
      if (reinitializing && !options.preset) {
        const existing = await getConfig(cwd)
        const owner = (await getWorkspaceConfig(existing))?.ui ?? existing
        design = loadState(owner).design
        if (design && options.reinstall === undefined) {
          const choice = await choosePreset(
            options,
            { ask: prompts, interactive: process.stdin.isTTY && !process.env.CI },
            presetKey(design),
          )
          if (!choice) return false
          design = decode(choice)
        }
      }
      design ??= decode(options.preset ?? "velvet")
      preset = applyDesign(await loadPreset(options), design)
      if (id) {
        cwd = await scaffold(options)
        project = await preflightInit(cwd, { silent })
      }
    }
    const config = init ? await configure(cwd, project, preset, options, configs) : await getConfig(cwd)
    if (!config) throw new Error("Run velvet-cli init first.")
    const workspace = await getWorkspaceConfig(config)
    let main = workspace?.ui ?? config
    if (init && main.resolvedPaths.cwd !== cwd) {
      const shared = await preflightInit(main.resolvedPaths.cwd, { silent, shared: true })
      main = await configure(main.resolvedPaths.cwd, shared, preset, options, configs)
      for (const key of Object.keys(workspace)) {
        if (workspace[key].resolvedPaths.cwd === main.resolvedPaths.cwd) workspace[key] = main
      }
    }
    const state = loadState(main)
    if (!init) design = state.design
    if (reinitializing && reinstall) {
      const existing = await installedNames(main)
      if (!silent) {
        console.log(
          existing.length
            ? "◇ UI components selected for reinstallation:"
            : "No matching Velvet UI components found.",
        )
        for (let i = 0; i < existing.length; i += 8)
          console.log("  " + existing.slice(i, i + 8).join(", "))
      }
      if (existing.length) payload = await collectItems([...names, ...existing], getItem)
    }
    if (init) payload.unshift(preset)
    const tree = await resolveTree(payload, config)
    convertTree(tree, design, silent)
    if (init) {
      migration = await prepareSwitch({
        config: main,
        state,
        design,
        tree,
        configs,
        options,
        reinitializing,
      })
      if (!migration) return false
    }
    const tailwindVersion =
      tree.tailwind?.config || Object.keys(tree.cssVars ?? {}).length
        ? await getProjectTailwindVersionFromConfig(main)
        : undefined
    if (!init) preflightAdd(tree, main, tailwindVersion, preview)
    if (!main.tailwind.cssVariables) preset ??= await loadPreset(options)
    const plan = await planConflicts(tree.files, config, {
      presetPaths: new Set(init ? preset.files?.map((file) => file.path) : []),
      ...options,
      cwd,
      workspace,
      preview,
      baseColor: preset && { inlineColors: preset.cssVars },
    })
    if (!plan) return false
    if (preview) {
      const css = await previewCss(tree, main, tailwindVersion)
      await printPreview(css ? [...plan, css] : plan, tree, options)
      return true
    }
    if (!init && plan.length && plan.every((file) => file.status === "Kept")) return false
    if (migration) planMigration(migration, plan)
    if (!silent) console.log("◇ Installing packages and applying source changes")
    await apply(tree, main, plan, configs, options, cwd, tailwindVersion, migration)
    if (!silent) {
      for (const file of plan) console.log(`  ${file.status.padEnd(10)} ${relative(cwd, file.target)}`)
      if (init) console.log("✓ Velvet UI is ready.")
    }
    return true
  }
}
