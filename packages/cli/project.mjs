import { existsSync, readdirSync, readFileSync, statSync } from "node:fs"
import { createRequire } from "node:module"
import { join, resolve } from "node:path"
import { rawConfigSchema } from "shadcn/schema"
import { registry } from "./registry.mjs"
import { upstream } from "./upstream.mjs"

const { getProjectInfo } = upstream("get-project-info")
const { resolveConfigPaths, getWorkspaceConfig } = upstream("get-config")

export function projectDirectory(cwd = ".") {
  const dir = resolve(cwd)
  if (!existsSync(dir) || !statSync(dir).isDirectory()) throw new Error(`Project directory not found: ${dir}`)
  return dir
}

export function localUiNames(dir) {
  if (!existsSync(dir)) return new Set()
  return new Set(readdirSync(dir, { withFileTypes: true })
    .filter(entry => entry.isFile() && /\.[jt]sx?$/.test(entry.name))
    .map(entry => entry.name.replace(/\.[jt]sx?$/, "").replace(/^velvet-/, "")))
}

function readJson(path, warnings, missing) {
  if (!existsSync(path)) {
    warnings.push(missing)
    return null
  }
  try {
    const data = JSON.parse(readFileSync(path, "utf8"))
    if (data && typeof data === "object" && !Array.isArray(data)) return data
  } catch {
    // Keep the rest of the report available when a local file is malformed.
  }
  warnings.push(`Cannot read ${path}. Check file permissions and JSON syntax.`)
  return null
}

const frameworkPackages = {
  "next-app": "next", "next-pages": "next", "tanstack-start": "@tanstack/react-start",
  "react-router": "react-router", remix: "@remix-run/react",
}

function frameworkDetails(directory, framework, dependencies) {
  const name = framework?.name
  const pkg = frameworkPackages[name] ?? name
  const declared = pkg ? dependencies[pkg] ?? null : null
  let installed = null
  if (declared) {
    const local = createRequire(join(directory, "package.json"))
    try {
      const manifest = local.resolve(pkg + "/package.json")
      installed = JSON.parse(readFileSync(manifest, "utf8")).version
    } catch {
      // Dependencies can be absent or hide package.json via export maps.
    }
  }
  return {
    framework: framework?.label ?? null,
    frameworkName: name ?? null,
    frameworkVersion: installed ?? declared,
    frameworkVersionSource: installed ? "installed" : declared ? "declared" : null,
  }
}

export async function projectInfo(cwd, version) {
  const directory = projectDirectory(cwd)
  const warnings = []
  const pkg = readJson(join(directory, "package.json"), warnings, "No package.json found. Use --cwd to select the app directory.")
  const config = readJson(join(directory, "components.json"), warnings, "No components.json found. Run velvet-cli init.")
  const dependencies = { ...pkg?.devDependencies, ...pkg?.dependencies }
  let detected
  let resolvedPaths = null
  let components = []
  const css = typeof config?.tailwind?.css === "string" ? config.tailwind.css : null
  if (pkg) {
    try {
      detected = await getProjectInfo(directory, { configCssFile: css ?? undefined })
    } catch {
      warnings.push("Could not detect project settings. Check package.json, components.json and import aliases.")
    }
  }
  if (config) {
    const result = rawConfigSchema.safeParse(config)
    if (!result.success) {
      warnings.push(...result.error.issues.map(issue =>
        `components.json (${issue.path.join(".")}): ${issue.message}`
      ))
    } else {
      try {
        const resolved = await resolveConfigPaths(directory, result.data)
        resolvedPaths = resolved.resolvedPaths
        const workspace = await getWorkspaceConfig(resolved)
        const ui = workspace?.ui?.resolvedPaths.ui ?? resolvedPaths.ui
        resolvedPaths = { ...resolvedPaths, ui }
        // shadcn's getProjectComponents fetches its registry. Use our bundled names offline.
        const local = localUiNames(ui)
        const known = JSON.parse(readFileSync(new URL("./ui-names.json", import.meta.url), "utf8"))
        components = known.filter(name => local.has(name))
      } catch (error) {
        warnings.push(`Could not inspect component paths. ${error.message}`)
      }
    }
    if (css) {
      try {
        if (!statSync(resolve(directory, css), { throwIfNoEntry: false })?.isFile()) {
          warnings.push(`CSS file not found: ${css}`)
        }
      } catch {
        warnings.push(`Cannot inspect CSS file: ${css}`)
      }
    }
  }
  return {
    version, registry, directory,
    project: pkg?.name ?? null,
    ...frameworkDetails(directory, detected?.framework, dependencies),
    packages: Object.fromEntries(["react", "tailwindcss", "@base-ui/react", "motion"]
      .map(name => [name, dependencies[name] ?? null])),
    style: config?.style ?? null,
    css, aliases: config?.aliases ?? {}, resolvedPaths, components, warnings,
  }
}

export function formatInfo(info) {
  const version = info.frameworkVersion ? ` ${info.frameworkVersion} (${info.frameworkVersionSource})` : ""
  const components = []
  for (let i = 0; i < info.components.length; i += 8) {
    components.push("  " + info.components.slice(i, i + 8).join(", "))
  }
  return [
    `Project: ${info.project ?? info.directory}`,
    `Directory: ${info.directory}`,
    `Framework: ${info.framework ?? "unknown"}${version}`,
    `Registry: ${info.registry}`,
    `Style: ${info.style ?? "unconfigured"}`,
    `CSS: ${info.css ?? "unconfigured"}`,
    ...Object.entries(info.aliases).map(([key, value]) => `  ${key} → ${value}`),
    ...(info.resolvedPaths ? ["Resolved paths:", ...Object.entries(info.resolvedPaths)
      .filter(([, path]) => path).map(([key, path]) => `  ${key} → ${path}`)] : []),
    `Installed UI components (${info.components.length}):`,
    ...(components.length ? components : ["  None detected."]),
    ...Object.entries(info.packages).map(([name, value]) => `${name}: ${value ?? "not declared"}`),
    ...info.warnings.map(message => `Warning: ${message}`),
  ].join("\n")
}
