// Adapted from shadcn/src/preflights/preflight-init.ts (MIT, see LICENSE-shadcn.md).
import { accessSync, constants, existsSync, statSync } from "node:fs"
import { join, relative, resolve } from "node:path"
import { checkSourcePath } from "./source.mjs"
import { projectRoot } from "./backups.mjs"
import { upstream } from "./upstream.mjs"

const { getRawConfig } = upstream("get-config")
const { getProjectInfo, getProjectConfig } = upstream("get-project-info")
const { isMonorepoRoot, getMonorepoTargets } = upstream("get-monorepo-info")

// getConfig already resolves the import aliases. Check the actual destinations
// after workspace routing and --path overrides, before any conflict prompts.
export function checkDestinations(root, cwd, paths, customPath) {
  for (const path of paths) {
    try {
      checkSourcePath(root, relative(root, resolve(cwd, path)))
    } catch (error) {
      const hint = customPath ? "--path and the configured aliases" : "aliases in components.json"
      throw new Error(`${error.message} Check ${hint} in ${cwd}.`, { cause: error })
    }
  }
}

export function preflightAdd(tree, config, tailwindVersion, preview) {
  const { cwd, tailwindCss, tailwindConfig } = config.resolvedPaths
  const root = projectRoot(cwd)
  function requireFile(target, key) {
    try {
      if (!target || !checkSourcePath(root, relative(root, target))) {
        throw new Error(`Cannot find ${target || key}.`)
      }
      accessSync(target, preview ? constants.R_OK : constants.R_OK | constants.W_OK)
    } catch (error) {
      throw new Error(`${error.message} Check ${key} in ${join(cwd, "components.json")}.`, { cause: error })
    }
  }
  if (tree.dependencies?.length || tree.devDependencies?.length) {
    const manifest = join(cwd, "package.json")
    if (!checkSourcePath(root, relative(root, manifest))) {
      throw new Error(`Cannot find ${manifest}. Check the package directory before installing dependencies.`)
    }
  }
  if (Object.keys(tree.css ?? {}).length || Object.keys(tree.cssVars ?? {}).length) {
    requireFile(tailwindCss, "tailwind.css")
  }
  if (tree.tailwind?.config && tailwindVersion !== "v4") {
    requireFile(tailwindConfig, "tailwind.config")
  }
}

export async function preflightInit(cwd, { silent, shared = false } = {}) {
  const errors = []
  function check(label, problem) {
    if (problem) errors.push(problem)
    if (!silent) console.log(`${problem ? "✖" : "✓"} ${label}`)
  }

  if (!existsSync(join(cwd, "package.json"))) {
    throw new Error(`No package.json in ${cwd}. Use -c to select the project directory.`)
  }
  const raw = existsSync(join(cwd, "components.json")) ? await getRawConfig(cwd) : null
  const css = raw?.tailwind.css
  const info = await getProjectInfo(cwd, { configCssFile: css })
  if (!info) throw new Error(`Cannot detect project settings in ${cwd}. Check the project directory with -c.`)

  // A shared UI package inherits its framework from the app.
  if (!shared) {
    if (info.framework.name === "manual") {
      const targets = await isMonorepoRoot(cwd) ? await getMonorepoTargets(cwd) : []
      if (targets.length) {
        throw new Error(`Select a workspace with -c. Available workspaces: ${targets.map(t => t.name).join(", ")}.`)
      }
      check("Verifying framework.", `No supported framework detected in ${cwd}. Run velvet-cli init in the app directory containing your framework configuration.`)
    } else {
      check(`Verifying framework. Found ${info.framework.label}.`)
    }
  } else if (!silent) {
    console.log(`◇ Checking shared UI package at ${cwd}`)
  }

  const version = info.tailwindVersion
  const cssFile = css || info.tailwindCssFile
  const problems = []
  if (!version) problems.push("Install Tailwind CSS in your project and configure its stylesheet.")
  if (version === "v3" && !info.tailwindConfigFile) {
    problems.push("Tailwind CSS v3 requires a tailwind.config file in the project.")
  }
  if (!cssFile) {
    problems.push(version === "v3"
      ? "Add @tailwind base to your main stylesheet."
      : 'Add @import "tailwindcss" to your main stylesheet.')
  } else if (!statSync(resolve(cwd, cssFile), { throwIfNoEntry: false })?.isFile()) {
    problems.push(`Cannot find ${cssFile}. Check tailwind.css in ${join(cwd, "components.json")}.`)
  }
  check(`Validating Tailwind CSS.${version ? " Found " + version + "." : ""}`, problems.join(" "))
  check("Validating import aliases.", info.aliasPrefix ? null :
    "No import alias found. Configure compilerOptions.paths in tsconfig.json or jsconfig.json, or imports in package.json.")

  if (errors.length) {
    throw new Error(errors.join("\n") + "\nSee https://velvet.shishishi.cc/docs/installation")
  }
  const project = await getProjectConfig(cwd, info)
  if (!project) throw new Error(`Cannot resolve project paths in ${cwd}. Check the components and utils aliases.`)
  return project
}
