export type PackageManager = "pnpm" | "npm" | "yarn" | "bun"

export const PACKAGE_MANAGERS: readonly PackageManager[] = [
  "pnpm",
  "npm",
  "yarn",
  "bun",
] as const

export const VELVET_NPM_PACKAGE = "velvet-kit"

const VELVET_OPTIONAL_PEERS = new Set([
  "cmdk",
  "date-fns",
  "embla-carousel-react",
  "input-otp",
  "next-themes",
  "react-day-picker",
  "react-resizable-panels",
  "recharts",
])

/**
 * Computes the `pnpm add` target for a module from `velvet-kit`, appending
 * only optional peer dependencies required by that specific module.
 */
export function buildVelvetPackageInstallTarget(
  dependencies: readonly string[] = []
): string {
  const extras = dependencies.filter((dep) => VELVET_OPTIONAL_PEERS.has(dep))
  return [VELVET_NPM_PACKAGE, ...extras].join(" ")
}

/**
 * Rewrites local registry path aliases (`@/components/ui/*`, `@/lib/*`, `@/hooks/*`)
 * to `velvet-kit/*` package subpath imports.
 */
export function rewriteImportToVelvetPackage(code: string): string {
  return code.replace(
    /from\s+(["'])@\/(?:components\/ui|lib|hooks)\/([^"']+)\1/g,
    (_, quote, subpath) => `from ${quote}${VELVET_NPM_PACKAGE}/${subpath}${quote}`
  )
}

export type CliCommandMode = "shadcn-add" | "install" | "custom"

export function buildCliCommands(
  mode: CliCommandMode = "shadcn-add",
  target = "",
  custom?: Record<PackageManager, string>
): Record<PackageManager, string> {
  if (mode === "custom" && custom) return custom

  if (mode === "install") {
    return {
      pnpm: `pnpm add ${target}`,
      npm: `npm install ${target}`,
      yarn: `yarn add ${target}`,
      bun: `bun add ${target}`,
    }
  }

  return {
    pnpm: `pnpm dlx shadcn@latest add ${target}`,
    npm: `npx shadcn@latest add ${target}`,
    yarn: `yarn dlx shadcn@latest add ${target}`,
    bun: `bunx --bun shadcn@latest add ${target}`,
  }
}
