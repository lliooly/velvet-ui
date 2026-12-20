// Adapted from shadcn/src/templates/create-template.ts (MIT, see LICENSE-shadcn.md).
import path from "node:path"
import { dependency, upstream } from "./upstream.mjs"
import { dependencyFiles, withRollback } from "./rollback.mjs"
import { withTemplate } from "./templates.mjs"

const { parsePnpmWorkspacePackages } = upstream("get-monorepo-info")
const { getPackageManager } = upstream("get-package-manager")
const { execa } = dependency("execa")
const fs = dependency("fs-extra")

// Get the appropriate install args for the given package manager.
function getInstallArgs(packageManager) {
  switch (packageManager) {
    case "pnpm":
      // pnpm enables frozen lockfile in CI by default.
      // The template lockfile may drift, so force-disable it explicitly.
      return ["--no-frozen-lockfile"]
    case "yarn":
      // Yarn enables immutable installs in CI by default.
      // New template projects need to create their lockfile on first install.
      return ["--no-immutable"]
    case "npm":
      // The output is not shown, and npm's audit can take most of the install time.
      return ["--no-audit", "--no-fund"]
    default:
      return []
  }
}

// Adapt a pnpm-based monorepo template to the target package manager.
async function adaptWorkspaceConfig(
  projectPath,
  packageManager
) {
  if (packageManager === "pnpm") {
    return
  }

  const pnpmWorkspacePath = path.join(projectPath, "pnpm-workspace.yaml")
  const packageJsonPath = path.join(projectPath, "package.json")

  // Remove pnpm-lock.yaml.
  const lockFilePath = path.join(projectPath, "pnpm-lock.yaml")
  if (fs.existsSync(lockFilePath)) {
    await fs.remove(lockFilePath)
  }

  const hasPnpmWorkspaceConfig = fs.existsSync(pnpmWorkspacePath)
  const workspacePatterns = hasPnpmWorkspaceConfig
    ? parsePnpmWorkspacePackages(await fs.readFile(pnpmWorkspacePath, "utf8"))
    : []
  const isMonorepo = workspacePatterns.length > 0

  // Update root package.json: update "packageManager" field for the
  // target package manager, and add "workspaces" for npm/bun/yarn.
  if (fs.existsSync(packageJsonPath)) {
    const packageJsonContent = await fs.readFile(packageJsonPath, "utf8")
    const packageJson = JSON.parse(packageJsonContent)

    if (isMonorepo) {
      // Monorepo templates use turbo which requires packageManager.
      // Replace the pnpm value with the target package manager.
      packageJson.packageManager =
        await getPackageManagerVersion(packageManager)
    } else {
      delete packageJson.packageManager
    }

    if (isMonorepo) {
      packageJson.workspaces = workspacePatterns
    }

    await fs.writeFile(
      packageJsonPath,
      JSON.stringify(packageJson, null, 2) + "\n"
)
  }

  if (hasPnpmWorkspaceConfig) {
    await fs.remove(pnpmWorkspacePath)
  }

  // Rewrite workspace: protocol references in nested package.json files.
  // npm does not support workspace: protocol; bun and yarn do, so only
  // rewrite for npm monorepo templates.
  if (isMonorepo && packageManager === "npm") {
    await rewriteWorkspaceProtocol(projectPath)
  }
}

// Get the package manager name and version string (e.g. "bun@1.2.0").
async function getPackageManagerVersion(packageManager) {
  try {
    const { stdout } = await execa(packageManager, ["--version"])
    return `${packageManager}@${stdout.trim()}`
  } catch {
    return `${packageManager}@*`
  }
}

// Recursively find all package.json files and replace workspace: protocol
// version specifiers with "*", which npm understands.
async function rewriteWorkspaceProtocol(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true })
  for (const entry of entries) {
    if (entry.name === "node_modules") continue
    const fullPath = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      await rewriteWorkspaceProtocol(fullPath)
    } else if (entry.name === "package.json") {
      const content = await fs.readFile(fullPath, "utf8")
      if (!content.includes("workspace:")) continue
      const pkg = JSON.parse(content)
      let changed = false
      for (const depKey of [
        "dependencies",
        "devDependencies",
        "peerDependencies",
        "optionalDependencies",
      ]) {
        const deps = pkg[depKey]
        if (!deps) continue
        for (const [name, version] of Object.entries(deps)) {
          if (typeof version === "string" && version.startsWith("workspace:")) {
            deps[name] = "*"
            changed = true
          }
        }
      }
      if (changed) {
        await fs.writeFile(fullPath, JSON.stringify(pkg, null, 2) + "\n")
      }
    }
  }
}

export async function scaffold({ cwd, name, id, monorepo }) {
  const projectPath = path.join(cwd, name)
  const packageManager = await getPackageManager(cwd, { withFallback: true })
  await withTemplate(id, async root => {
    await fs.mkdir(projectPath)
    await fs.copy(path.join(root, id), projectPath, { overwrite: false, errorOnExist: true })
  })
  await adaptWorkspaceConfig(projectPath, packageManager)
  const manifest = path.join(projectPath, "package.json")
  await fs.writeJson(manifest, { ...await fs.readJson(manifest), name }, { spaces: 2 })
  const directories = [projectPath]
  if (monorepo) {
    for (const folder of ["apps", "packages"]) {
      const parent = path.join(projectPath, folder)
      for (const entry of await fs.readdir(parent, { withFileTypes: true })) {
        if (entry.isDirectory()) directories.push(path.join(parent, entry.name))
      }
    }
  }
  await withRollback(projectPath, track => track(dependencyFiles(...directories), () =>
    execa(packageManager, ["install", ...getInstallArgs(packageManager)], { cwd: projectPath })))
  return monorepo ? path.join(projectPath, "apps/web") : projectPath
}
