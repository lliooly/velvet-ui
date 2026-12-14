import { existsSync, readFileSync, statSync } from "node:fs"
import { resolve } from "node:path"
import { rawConfigSchema } from "shadcn/schema"
import { registry } from "./registry.mjs"

export function projectDirectory(cwd = ".") {
  const dir = resolve(cwd)
  if (!existsSync(dir) || !statSync(dir).isDirectory()) throw new Error(`Project directory not found: ${dir}`)
  return dir
}

function readJson(path) {
  if (!existsSync(path)) return null
  try {
    return JSON.parse(readFileSync(path, "utf8"))
  } catch {
    throw new Error(`Cannot read ${path}. Check file permissions and JSON syntax.`)
  }
}

export function projectInfo(cwd, version) {
  const directory = projectDirectory(cwd)
  const pkg = readJson(resolve(directory, "package.json"))
  const config = readJson(resolve(directory, "components.json"))
  const dependencies = { ...pkg?.devDependencies, ...pkg?.dependencies }
  const warnings = []
  if (!pkg) warnings.push("No package.json found. Use --cwd to select the app directory.")
  if (!config) {
    warnings.push("No components.json found. Run velvet-cli init.")
  } else {
    const result = rawConfigSchema.safeParse(config)
    if (!result.success) {
      warnings.push(...result.error.issues.map(issue =>
        `components.json (${issue.path.join(".")}): ${issue.message}`
      ))
    }
    if (typeof config.tailwind?.css === "string" && !existsSync(resolve(directory, config.tailwind.css))) {
      warnings.push(`CSS file not found: ${config.tailwind.css}`)
    }
  }
  return {
    version, registry, directory,
    project: pkg?.name ?? null,
    packages: Object.fromEntries(["react", "tailwindcss", "@base-ui/react", "motion"]
      .map(name => [name, dependencies[name] ?? null])),
    style: config?.style ?? null,
    css: config?.tailwind?.css ?? null,
    aliases: config?.aliases ?? {},
    warnings,
  }
}

export function formatInfo(info) {
  return [
    `Project: ${info.project ?? info.directory}`,
    `Directory: ${info.directory}`,
    `Registry: ${info.registry}`,
    `Style: ${info.style ?? "unconfigured"}`,
    `CSS: ${info.css ?? "unconfigured"}`,
    ...Object.entries(info.aliases).map(([key, value]) => `  ${key} → ${value}`),
    ...Object.entries(info.packages).map(([name, value]) => `${name}: ${value ?? "not declared"}`),
    ...info.warnings.map(message => `Warning: ${message}`),
  ].join("\n")
}
