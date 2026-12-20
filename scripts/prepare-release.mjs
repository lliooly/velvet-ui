#!/usr/bin/env node

import { execFileSync } from "node:child_process"
import crypto from "node:crypto"
import fs from "node:fs"
import path from "node:path"
import { previousRelease } from "./release-history.mjs"

const rootDir = process.cwd()

function parseArgs(argv) {
  const parsed = {}
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i]
    if (arg === "--tag" && argv[i + 1]) {
      parsed.tag = argv[i + 1]
      i += 1
    } else if (arg === "--out" && argv[i + 1]) {
      parsed.out = argv[i + 1]
      i += 1
    }
  }
  return parsed
}

function sha256File(filePath) {
  const hash = crypto.createHash("sha256")
  hash.update(fs.readFileSync(filePath))
  return hash.digest("hex")
}

function tryExec(cmd, args) {
  try {
    return execFileSync(cmd, args, {
      cwd: rootDir,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim()
  } catch {
    return ""
  }
}

function extractChangelogSection(changelogText, version) {
  const escapedVersion = version.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  const headingRegex = new RegExp(
    `^##\\s+(?:\\[${escapedVersion}\\]|v?${escapedVersion}(?![\\w.-]))(?:[^\\n]*)?$`,
    "m"
  )
  const match = headingRegex.exec(changelogText)
  if (!match) return ""

  const start = match.index + match[0].length
  const rest = changelogText.slice(start)
  const nextHeading = /^##\s+/m.exec(rest)
  const rawBody = nextHeading ? rest.slice(0, nextHeading.index) : rest
  // Strip trailing reference-style link definitions (e.g. `[0.1.0]: https://...`)
  return rawBody
    .replace(/(?:\r?\n)+\[[^\]]+\]:\s+https?:\/\/\S+(?:\r?\n\[[^\]]+\]:\s+https?:\/\/\S+)*\s*$/u, "")
    .trim()
}

function createZipArchive(stageParentDir, folderName, outputZipPath) {
  try {
    execFileSync("zip", ["-rq", outputZipPath, folderName], {
      cwd: stageParentDir,
      stdio: "pipe",
    })
    return
  } catch {
    // Fallback to Python's stdlib zipfile when `zip` binary is unavailable
  }

  const pyScript = [
    "import os, sys, zipfile",
    "root_dir, folder, out_zip = sys.argv[1], sys.argv[2], sys.argv[3]",
    "base = os.path.join(root_dir, folder)",
    "with zipfile.ZipFile(out_zip, 'w', compression=zipfile.ZIP_DEFLATED) as zf:",
    "    for current, dirs, files in os.walk(base):",
    "        dirs.sort()",
    "        files.sort()",
    "        for name in files:",
    "            full = os.path.join(current, name)",
    "            arc = os.path.relpath(full, root_dir)",
    "            zf.write(full, arc)",
  ].join("\n")

  execFileSync("python3", ["-c", pyScript, stageParentDir, folderName, outputZipPath], {
    cwd: rootDir,
    stdio: "pipe",
  })
}

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

const args = parseArgs(process.argv.slice(2))
const pkg = JSON.parse(fs.readFileSync(path.join(rootDir, "package.json"), "utf8"))
const version = pkg.version
const tag = args.tag || `v${version}`

if (!/^v\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/.test(tag)) {
  console.error(`Invalid SemVer tag: "${tag}". Expected vX.Y.Z or vX.Y.Z-prerelease.`)
  process.exit(1)
}

if (tag !== `v${version}`) {
  console.error(
    `Tag/version mismatch: tag is "${tag}", but package.json version is "${version}".`
  )
  process.exit(1)
}

const publicRDir = path.join(rootDir, "public/r")
const builtIndexPath = path.join(publicRDir, "registry.json")
if (!fs.existsSync(builtIndexPath)) {
  console.error("Missing public/r/registry.json. Run `pnpm registry:build` first.")
  process.exit(1)
}

const builtIndex = JSON.parse(fs.readFileSync(builtIndexPath, "utf8"))
const outputDir = path.resolve(rootDir, args.out || path.join("dist", `release-${version}`))
const stageParentDir = path.join(outputDir, ".staging")
const bundleName = `velvet-ui-registry-${version}`
const stageDir = path.join(stageParentDir, bundleName)

fs.rmSync(outputDir, { recursive: true, force: true })
fs.mkdirSync(path.join(stageDir, "r"), { recursive: true })

// Copy built registry JSON outputs into bundle/r/
const builtFiles = fs
  .readdirSync(publicRDir)
  .filter((name) => name.endsWith(".json"))
  .sort()

for (const fileName of builtFiles) {
  fs.copyFileSync(path.join(publicRDir, fileName), path.join(stageDir, "r", fileName))
}

// Copy root metadata & community docs into bundle
for (const docFile of ["registry.json", "README.md", "CHANGELOG.md", "LICENSE"]) {
  const srcPath = path.join(rootDir, docFile)
  if (fs.existsSync(srcPath)) {
    fs.copyFileSync(srcPath, path.join(stageDir, docFile))
  }
}

// Build RELEASE-MANIFEST.json
const countsByType = {}
const manifestItems = [...(builtIndex.items || [])]
  .sort((a, b) => a.name.localeCompare(b.name))
  .map((item) => {
    countsByType[item.type] = (countsByType[item.type] || 0) + 1
    const fileName = `${item.name}.json`
    const filePath = path.join(publicRDir, fileName)
    const stat = fs.statSync(filePath)
    return {
      name: item.name,
      type: item.type,
      title: item.title,
      file: `r/${fileName}`,
      bytes: stat.size,
      sha256: sha256File(filePath),
    }
  })

const commitSha = tryExec("git", ["rev-parse", "HEAD"]) || "unknown"
const shortSha = commitSha === "unknown" ? "unknown" : commitSha.slice(0, 7)
const repoUrl =
  typeof pkg.repository === "string"
    ? pkg.repository
    : pkg.repository?.url?.replace(/^git\+/, "").replace(/\.git$/, "") ||
      "https://github.com/lliooly/velvet-ui"

const releaseManifest = {
  name: pkg.name,
  version,
  tag,
  prerelease: tag.includes("-"),
  commit: commitSha,
  builtAt: new Date().toISOString(),
  repository: repoUrl,
  homepage: builtIndex.homepage || pkg.homepage || "https://velvet.shishishi.cc",
  license: pkg.license || "MIT",
  toolchain: {
    node: process.version,
    packageManager: pkg.packageManager || "pnpm",
    next: pkg.dependencies?.next,
    react: pkg.dependencies?.react,
    tailwindcss: pkg.devDependencies?.tailwindcss,
    baseUi: pkg.dependencies?.["@base-ui/react"],
    motion: pkg.dependencies?.motion,
    shadcn: pkg.dependencies?.shadcn,
  },
  registry: {
    total: manifestItems.length,
    countsByType,
    items: manifestItems,
  },
}

const manifestJson = `${JSON.stringify(releaseManifest, null, 2)}\n`
const outputManifestPath = path.join(outputDir, "RELEASE-MANIFEST.json")
fs.writeFileSync(outputManifestPath, manifestJson, "utf8")
fs.writeFileSync(path.join(stageDir, "RELEASE-MANIFEST.json"), manifestJson, "utf8")

// Also include standalone registry index at release root
const outputRegistryIndexPath = path.join(outputDir, "registry.json")
fs.copyFileSync(builtIndexPath, outputRegistryIndexPath)

// Build .tar.gz and .zip archives
const tarName = `${bundleName}.tar.gz`
const zipName = `${bundleName}.zip`
const tarPath = path.join(outputDir, tarName)
const zipPath = path.join(outputDir, zipName)

execFileSync("tar", ["-czf", tarPath, "-C", stageParentDir, bundleName], {
  cwd: rootDir,
  stdio: "pipe",
})
createZipArchive(stageParentDir, bundleName, zipPath)

// Clean temporary staging folder
fs.rmSync(stageParentDir, { recursive: true, force: true })

// Write individual .sha256 files and combined SHA256SUMS.txt
const artifactFiles = [tarName, zipName, "registry.json", "RELEASE-MANIFEST.json"]
const checksumLines = []

for (const fileName of artifactFiles) {
  const fullPath = path.join(outputDir, fileName)
  const digest = sha256File(fullPath)
  const line = `${digest}  ${fileName}`
  checksumLines.push(line)
  if (fileName.endsWith(".tar.gz") || fileName.endsWith(".zip")) {
    fs.writeFileSync(path.join(outputDir, `${fileName}.sha256`), `${line}\n`, "utf8")
  }
}

fs.writeFileSync(
  path.join(outputDir, "SHA256SUMS.txt"),
  `${checksumLines.join("\n")}\n`,
  "utf8"
)

// Compose RELEASE-NOTES.md
const changelogPath = path.join(rootDir, "CHANGELOG.md")
const changelogText = fs.existsSync(changelogPath)
  ? fs.readFileSync(changelogPath, "utf8")
  : ""
const changelogSection = extractChangelogSection(changelogText, version)

const previous = previousRelease(rootDir, tag)
const compareLink = previous
  ? `[完整提交对比（${previous.tag}...${tag}）](${repoUrl}/compare/${previous.base}...${tag})`
  : `[源码快照（${tag}）](${repoUrl}/tree/${tag})`

const tarSize = formatBytes(fs.statSync(tarPath).size)
const zipSize = formatBytes(fs.statSync(zipPath).size)
const indexSize = formatBytes(fs.statSync(outputRegistryIndexPath).size)
const manifestSize = formatBytes(fs.statSync(outputManifestPath).size)
const typeSummary = Object.entries(countsByType)
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([type, count]) => `\`${type}\` ${count} 项`)
  .join(" · ")

const releaseNotesLines = [
  `## Velvet UI ${version}`,
  "",
  changelogSection ||
    `发布 Velvet UI ${version}，包含完整的 ${manifestItems.length} 个 shadcn 注册表条目（${typeSummary}）。`,
  "",
  "### 通过 pnpm 安装（npmjs.org）",
  "",
  "```sh",
  "# 使用 CLI 安装组件源码",
  `pnpm dlx velvet-cli@${version} add button dialog`,
  "",
  "# 或安装组件包",
  `pnpm add velvet-kit@${version}`,
  "```",
  "",
  "### 发布产物",
  "",
  "| 文件 | 大小 | 说明 |",
  "| --- | --- | --- |",
  `| \`${tarName}\` | ${tarSize} | 独立 shadcn 注册表归档（含 \`r/*.json\`、\`registry.json\` 与 \`RELEASE-MANIFEST.json\`），适合自托管到静态站点或 CDN |`,
  `| \`${zipName}\` | ${zipSize} | 同上（ZIP 格式，便于 macOS / Windows 解压） |`,
  `| \`registry.json\` | ${indexSize} | 构建后的注册表总索引（${manifestItems.length} 个条目元数据） |`,
  `| \`RELEASE-MANIFEST.json\` | ${manifestSize} | 构建溯源清单（提交哈希、工具链版本及全部条目 SHA-256） |`,
  "| `SHA256SUMS.txt` / `*.sha256` | — | 发布产物 SHA-256 校验文件 |",
  "",
  "### 完整性校验",
  "",
  "```sh",
  "# macOS",
  "shasum -a 256 -c SHA256SUMS.txt",
  "",
  "# Linux",
  "sha256sum -c SHA256SUMS.txt",
  "```",
  "",
  "### 构建与溯源",
  "",
  `- **提交**：\`${shortSha}\`（\`${commitSha}\`）`,
  `- **注册表条目**：共 ${manifestItems.length} 项（${typeSummary}）`,
  `- **核心技术栈**：Next.js ${pkg.dependencies?.next} · React ${pkg.dependencies?.react} · Base UI ${pkg.dependencies?.["@base-ui/react"]} · Motion ${pkg.dependencies?.motion} · Tailwind CSS ${pkg.devDependencies?.tailwindcss}`,
  "",
  `[完整更新日志](${repoUrl}/blob/${tag}/CHANGELOG.md) · ${compareLink}`,
  "",
]

fs.writeFileSync(
  path.join(outputDir, "RELEASE-NOTES.md"),
  releaseNotesLines.join("\n"),
  "utf8"
)

console.log(`Prepared Velvet UI ${tag} release assets in ${path.relative(rootDir, outputDir)}:`)
for (const entry of fs.readdirSync(outputDir).sort()) {
  const stat = fs.statSync(path.join(outputDir, entry))
  console.log(`  - ${entry} (${formatBytes(stat.size)})`)
}
