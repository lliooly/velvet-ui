import "server-only"

import {
  createHighlighterCoreSync,
  type HighlighterCore,
  type ShikiTransformer,
} from "shiki/core"
import { createJavaScriptRegexEngine } from "shiki/engine/javascript"
import langBash from "shiki/langs/bash.mjs"
import langCss from "shiki/langs/css.mjs"
import langJs from "shiki/langs/js.mjs"
import langJson from "shiki/langs/json.mjs"
import langJsx from "shiki/langs/jsx.mjs"
import langTs from "shiki/langs/ts.mjs"
import langTsx from "shiki/langs/tsx.mjs"
import githubDark from "shiki/themes/github-dark.mjs"
import githubLightDefault from "shiki/themes/github-light-default.mjs"

import {
  buildCliCommands,
  PACKAGE_MANAGERS,
  type CliCommandMode,
  type PackageManager,
} from "@/lib/cli-commands"

export const SHIKI_THEMES = {
  light: "github-light-default",
  dark: "github-dark",
} as const

type SupportedLanguage =
  | "tsx"
  | "ts"
  | "jsx"
  | "js"
  | "css"
  | "json"
  | "bash"
  | "text"

const LANGUAGE_ALIASES: Record<string, SupportedLanguage> = {
  tsx: "tsx",
  typescriptreact: "tsx",
  ts: "ts",
  typescript: "ts",
  jsx: "jsx",
  javascriptreact: "jsx",
  js: "js",
  javascript: "js",
  css: "css",
  json: "json",
  jsonc: "json",
  bash: "bash",
  sh: "bash",
  shell: "bash",
  shellscript: "bash",
  zsh: "bash",
  cli: "bash",
  text: "text",
  txt: "text",
  plaintext: "text",
}

const cleanPreTransformer: ShikiTransformer = {
  name: "velvet:clean-pre",
  pre(node) {
    delete node.properties.tabindex
    delete node.properties.tabIndex
  },
}

let cachedHighlighter: HighlighterCore | null = null
const highlightCache = new Map<string, string>()

function getHighlighter(): HighlighterCore {
  if (!cachedHighlighter) {
    cachedHighlighter = createHighlighterCoreSync({
      themes: [githubLightDefault, githubDark],
      langs: [langTsx, langTs, langJsx, langJs, langCss, langJson, langBash],
      engine: createJavaScriptRegexEngine({ forgiving: true }),
    })
  }
  return cachedHighlighter
}

export function normalizeHighlightLanguage(
  language?: string
): SupportedLanguage {
  if (!language) return "tsx"
  return LANGUAGE_ALIASES[language.toLowerCase()] ?? "text"
}

/**
 * Synchronously highlights code on the server using shadcn/ui's dual-theme
 * Shiki configuration (`github-light-default` + `github-dark`) with CSS
 * variables and transparent background integration.
 */
export function highlightCode(code: string, language = "tsx"): string {
  const trimmed = code.trimEnd()
  const lang = normalizeHighlightLanguage(language)
  const cacheKey = `${lang}\0${trimmed}`

  const hit = highlightCache.get(cacheKey)
  if (hit !== undefined) return hit

  const html = getHighlighter().codeToHtml(trimmed, {
    lang,
    themes: SHIKI_THEMES,
    defaultColor: false,
    transformers: [cleanPreTransformer],
  })

  if (highlightCache.size > 1000) {
    highlightCache.clear()
  }
  highlightCache.set(cacheKey, html)
  return html
}

/**
 * Pre-highlights all 4 package-manager variants for `<CliCommand />` on the server.
 */
export function highlightCliCommands(
  mode: CliCommandMode = "velvet-add",
  target = "",
  custom?: Record<PackageManager, string>
): Record<PackageManager, string> {
  const commands = buildCliCommands(mode, target, custom)
  const result = {} as Record<PackageManager, string>
  for (const pm of PACKAGE_MANAGERS) {
    result[pm] = highlightCode(commands[pm], "bash")
  }
  return result
}
