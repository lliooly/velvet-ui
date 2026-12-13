"use client"

import type {
  HighlighterCore,
  LanguageRegistration,
  ShikiTransformer,
} from "shiki/core"

const SHIKI_THEMES = {
  light: "github-light-default",
  dark: "github-dark",
} as const

type ClientLanguage =
  | "tsx"
  | "ts"
  | "jsx"
  | "js"
  | "css"
  | "json"
  | "bash"
  | "text"

const LANGUAGE_ALIASES: Record<string, ClientLanguage> = {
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

const LANGUAGE_LOADERS: Record<
  Exclude<ClientLanguage, "text">,
  () => Promise<{ default: LanguageRegistration[] | LanguageRegistration }>
> = {
  css: () => import("shiki/langs/css.mjs"),
  tsx: () => import("shiki/langs/tsx.mjs"),
  ts: () => import("shiki/langs/ts.mjs"),
  jsx: () => import("shiki/langs/jsx.mjs"),
  js: () => import("shiki/langs/js.mjs"),
  json: () => import("shiki/langs/json.mjs"),
  bash: () => import("shiki/langs/bash.mjs"),
}

const cleanPreTransformer: ShikiTransformer = {
  name: "velvet:clean-pre",
  pre(node) {
    delete node.properties.tabindex
    delete node.properties.tabIndex
  },
}

const clientCache = new Map<string, string>()
let highlighterPromise: Promise<HighlighterCore> | null = null
const loadedLangs = new Set<string>()

function normalizeClientLanguage(language?: string): ClientLanguage {
  if (!language) return "tsx"
  return LANGUAGE_ALIASES[language.toLowerCase()] ?? "text"
}

export function getCachedClientHighlight(
  code: string,
  language = "tsx"
): string | undefined {
  const lang = normalizeClientLanguage(language)
  return clientCache.get(`${lang}\0${code.trimEnd()}`)
}

async function getClientHighlighter(): Promise<HighlighterCore> {
  if (!highlighterPromise) {
    highlighterPromise = (async () => {
      const [
        { createHighlighterCore },
        { createJavaScriptRegexEngine },
        { default: githubLightDefault },
        { default: githubDark },
      ] = await Promise.all([
        import("shiki/core"),
        import("shiki/engine/javascript"),
        import("shiki/themes/github-light-default.mjs"),
        import("shiki/themes/github-dark.mjs"),
      ])

      return createHighlighterCore({
        themes: [githubLightDefault, githubDark],
        langs: [],
        engine: createJavaScriptRegexEngine({ forgiving: true }),
      })
    })()
  }
  return highlighterPromise
}

/**
 * Lazy on-demand browser fallback using Shiki's JS regex engine (no WASM).
 * Only loaded when a `<CodeBlock />` renders dynamic client-generated code
 * without pre-highlighted server HTML.
 */
export async function highlightCodeClient(
  code: string,
  language = "tsx"
): Promise<string> {
  const trimmed = code.trimEnd()
  const lang = normalizeClientLanguage(language)
  const cacheKey = `${lang}\0${trimmed}`

  const cached = clientCache.get(cacheKey)
  if (cached !== undefined) return cached

  const highlighter = await getClientHighlighter()

  if (lang !== "text" && !loadedLangs.has(lang)) {
    const mod = await LANGUAGE_LOADERS[lang]()
    await highlighter.loadLanguage(mod.default)
    loadedLangs.add(lang)
  }

  const html = highlighter.codeToHtml(trimmed, {
    lang,
    themes: SHIKI_THEMES,
    defaultColor: false,
    transformers: [cleanPreTransformer],
  })

  if (clientCache.size > 200) {
    clientCache.clear()
  }
  clientCache.set(cacheKey, html)
  return html
}
