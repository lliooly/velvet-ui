#!/usr/bin/env node

import { execFileSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"

const rootDir = process.cwd()
const outDir = path.join(rootDir, "dist/package")
const pkgName = "velvet-kit"
const npmRegistry = "https://registry.npmjs.org"

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, "utf8"))
}

function resolveTscBin() {
  const pkgPath = path.join(rootDir, "node_modules/typescript/package.json")
  if (!fs.existsSync(pkgPath)) {
    throw new Error("Could not find installed typescript package in node_modules")
  }
  const pkg = readJson(pkgPath)
  const binRel = typeof pkg.bin === "string" ? pkg.bin : pkg.bin?.tsc
  if (!binRel) {
    throw new Error("Could not resolve tsc binary from typescript/package.json")
  }
  return path.resolve(path.dirname(pkgPath), binRel)
}

function walkFiles(dir) {
  const results = []
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      results.push(...walkFiles(full))
    } else {
      results.push(full)
    }
  }
  return results
}

function toPosix(filePath) {
  return filePath.split(path.sep).join("/")
}

function rewriteAliasSpecifiers(filePath) {
  const source = fs.readFileSync(filePath, "utf8")
  const fileDir = path.dirname(filePath)

  const rewriteTarget = (specifier) => {
    const subPath = specifier.slice(2) // strip "@/"
    const candidateJs = path.join(outDir, `${subPath}.js`)
    const candidateIndexJs = path.join(outDir, subPath, "index.js")
    let resolvedTarget = null

    if (fs.existsSync(candidateJs)) {
      resolvedTarget = candidateJs
    } else if (fs.existsSync(candidateIndexJs)) {
      resolvedTarget = candidateIndexJs
    } else {
      throw new Error(
        `Unresolved alias "${specifier}" referenced in ${path.relative(rootDir, filePath)}`
      )
    }

    let rel = toPosix(path.relative(fileDir, resolvedTarget))
    if (!rel.startsWith(".")) {
      rel = `./${rel}`
    }
    return rel
  }

  let updated = source.replace(
    /((?:from|import)\s+)(["'])(@\/[^"']+)\2/g,
    (_, prefix, quote, spec) => `${prefix}${quote}${rewriteTarget(spec)}${quote}`
  )
  updated = updated.replace(
    /(import\s*\(\s*)(["'])(@\/[^"']+)\2(\s*\))/g,
    (_, prefix, quote, spec, suffix) =>
      `${prefix}${quote}${rewriteTarget(spec)}${quote}${suffix}`
  )

  if (updated !== source) {
    fs.writeFileSync(filePath, updated, "utf8")
  }
}

function extractPackageStyles() {
  const globalsPath = path.join(rootDir, "src/app/globals.css")
  const css = fs.readFileSync(globalsPath, "utf8")

  const startMarker = "@custom-variant dark"
  const endMarker = "/* Progressive / Gradient Blur Top Bar"

  const startIdx = css.indexOf(startMarker)
  const endIdx = css.indexOf(endMarker)

  if (startIdx === -1 || endIdx === -1 || endIdx <= startIdx) {
    throw new Error(
      "Could not extract reusable Velvet UI theme styles from src/app/globals.css"
    )
  }

  const themeBody = css.slice(startIdx, endIdx).trim()
  return [
    "/*",
    ` * ${pkgName} — Theme tokens, OKLCH accent presets, radial View Transitions, and Tailwind v4 @source`,
    " * Import after `@import \"tailwindcss\";` in your application's global CSS.",
    " */",
    '@source "./components";',
    '@source "./lib";',
    "",
    themeBody,
    "",
  ].join("\n")
}

function buildExportsMap() {
  const exportsMap = {
    "./styles.css": "./styles.css",
    "./package.json": "./package.json",
  }

  const uiDir = path.join(outDir, "components/ui")
  const uiNames = fs
    .readdirSync(uiDir)
    .filter((f) => f.endsWith(".js"))
    .map((f) => f.replace(/\.js$/, ""))
    .sort()

  for (const name of uiNames) {
    exportsMap[`./${name}`] = {
      types: `./components/ui/${name}.d.ts`,
      import: `./components/ui/${name}.js`,
    }
  }

  const libDir = path.join(outDir, "lib")
  const libNames = fs
    .readdirSync(libDir)
    .filter((f) => f.endsWith(".js"))
    .map((f) => f.replace(/\.js$/, ""))
    .sort()

  for (const name of libNames) {
    const target = {
      types: `./lib/${name}.d.ts`,
      import: `./lib/${name}.js`,
    }
    exportsMap[`./${name}`] = target
    exportsMap[`./lib/${name}`] = target
  }

  const hooksDir = path.join(outDir, "hooks")
  const hookNames = fs
    .readdirSync(hooksDir)
    .filter((f) => f.endsWith(".js"))
    .map((f) => f.replace(/\.js$/, ""))
    .sort()

  for (const name of hookNames) {
    const target = {
      types: `./hooks/${name}.d.ts`,
      import: `./hooks/${name}.js`,
    }
    exportsMap[`./${name}`] = target
    exportsMap[`./hooks/${name}`] = target
  }

  return {
    exportsMap,
    counts: {
      ui: uiNames.length,
      lib: libNames.length,
      hooks: hookNames.length,
    },
  }
}

function buildPackageReadme(version) {
  return `# ${pkgName}

Motion-crafted React UI components and system primitives powered by **Base UI**, **Motion**, and **Tailwind CSS v4** (\`${version}\`).

Documentation & live Motion Lab: https://velvet.shishishi.cc
Source & issues: https://github.com/lliooly/velvet-ui

## Install

\`\`\`sh
pnpm add ${pkgName}
\`\`\`

> \`pnpm\` installs required core peer dependencies (\`@base-ui/react\`, \`motion\`, \`lucide-react\`) automatically by default. If you use \`npm\` or \`yarn\`, install them alongside \`${pkgName}\`.

Import the stylesheet once in your app's global CSS (Tailwind CSS v4 \`@source\` is built in automatically):

\`\`\`css
@import "tailwindcss";
@import "${pkgName}/styles.css";
\`\`\`

Wrap your app with \`VelvetMotionProvider\` and import components by subpath:

\`\`\`tsx
import { Button } from "${pkgName}/button"
import { Dialog, DialogContent, DialogTrigger } from "${pkgName}/dialog"
import { VelvetMotionProvider } from "${pkgName}/motion"
\`\`\`

### Optional Peer Dependencies

Only install these if you import the corresponding component:

- \`calendar\` -> \`react-day-picker\`, \`date-fns\`
- \`carousel\` -> \`embla-carousel-react\`
- \`chart\` -> \`recharts\`
- \`command\` -> \`cmdk\`
- \`dark-mode\` -> \`next-themes\`
- \`input-otp\` -> \`input-otp\`
- \`resizable\` -> \`react-resizable-panels\`

## License

MIT
`
}

// 1. Clean output directory
fs.rmSync(outDir, { recursive: true, force: true })
fs.mkdirSync(outDir, { recursive: true })

// 2. Compile TypeScript modules & declarations
execFileSync(process.execPath, [resolveTscBin(), "-p", "tsconfig.pkg.json"], {
  cwd: rootDir,
  stdio: "inherit",
})

// 3. Rewrite `@/` aliases to relative ESM paths in all emitted .js and .d.ts files
const emittedFiles = walkFiles(outDir).filter(
  (file) => file.endsWith(".js") || file.endsWith(".d.ts")
)
for (const filePath of emittedFiles) {
  rewriteAliasSpecifiers(filePath)
}

// 4. Write reusable Tailwind v4 styles.css
fs.writeFileSync(path.join(outDir, "styles.css"), extractPackageStyles(), "utf8")

// 5. Generate publish-ready package.json for npmjs.org (includes public repo metadata for provenance)
const rootPkg = readJson(path.join(rootDir, "package.json"))
const deps = rootPkg.dependencies || {}
const { exportsMap, counts } = buildExportsMap()

const optionalPeerNames = [
  "cmdk",
  "date-fns",
  "embla-carousel-react",
  "input-otp",
  "next-themes",
  "react-day-picker",
  "react-resizable-panels",
  "recharts",
]

const peerDependencies = {
  react: ">=19.0.0",
  "react-dom": ">=19.0.0",
  "@base-ui/react": deps["@base-ui/react"],
  motion: deps["motion"],
  "lucide-react": deps["lucide-react"],
}

const peerDependenciesMeta = {}
for (const depName of optionalPeerNames) {
  if (deps[depName]) {
    peerDependencies[depName] = deps[depName]
    peerDependenciesMeta[depName] = { optional: true }
  }
}

const packageJson = {
  name: pkgName,
  version: rootPkg.version,
  description: rootPkg.description,
  keywords: [
    "react",
    "ui",
    "components",
    "shadcn",
    "base-ui",
    "motion",
    "tailwindcss",
    "design-system",
    "velvet-ui",
  ],
  license: rootPkg.license || "MIT",
  homepage: rootPkg.homepage,
  repository: rootPkg.repository,
  bugs: rootPkg.bugs,
  type: "module",
  sideEffects: ["*.css"],
  files: [
    "components",
    "hooks",
    "lib",
    "styles.css",
    "README.md",
    "CHANGELOG.md",
    "LICENSE",
  ],
  publishConfig: {
    access: "public",
    registry: npmRegistry,
  },
  engines: rootPkg.engines,
  exports: exportsMap,
  dependencies: {
    "class-variance-authority": deps["class-variance-authority"],
    cn: deps["cn"],
  },
  peerDependencies,
  peerDependenciesMeta,
}

fs.writeFileSync(
  path.join(outDir, "package.json"),
  `${JSON.stringify(packageJson, null, 2)}\n`,
  "utf8"
)

// 6. Copy package LICENSE, CHANGELOG, and write public README
for (const fileName of ["LICENSE", "CHANGELOG.md"]) {
  const srcPath = path.join(rootDir, fileName)
  if (fs.existsSync(srcPath)) {
    fs.copyFileSync(srcPath, path.join(outDir, fileName))
  }
}
fs.writeFileSync(
  path.join(outDir, "README.md"),
  buildPackageReadme(rootPkg.version),
  "utf8"
)

console.log(
  `Built ${pkgName}@${rootPkg.version} in dist/package (${counts.ui} ui, ${counts.lib} lib, ${counts.hooks} hooks, styles.css).`
)
