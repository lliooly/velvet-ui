export type PackageManager = "pnpm" | "npm" | "yarn" | "bun"

export const PACKAGE_MANAGERS: readonly PackageManager[] = [
  "pnpm",
  "npm",
  "yarn",
  "bun",
] as const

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
