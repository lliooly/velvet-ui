"use client"

import * as React from "react"

// Bundlers inline NODE_ENV even in browser projects without Node types.
declare const process: { env: { NODE_ENV?: string } }

/* -------------------------------------------------------------------------- */
/* Types & String Catalog Model                                               */
/* -------------------------------------------------------------------------- */

export type LocaleCode = string
export type TextDirection = "ltr" | "rtl"

export interface LocaleDescriptor {
  /** BCP-47 locale identifier (e.g. `"en"`, `"zh-Hans"`, `"ja"`, `"ar"`) */
  code: LocaleCode
  /** Native endonym displayed in switchers (e.g. `"简体中文"`, `"日本語"`) */
  name: string
  /** English or reference display name (e.g. `"Simplified Chinese"`) */
  englishName: string
  /** Optional explicit direction override; inferred automatically when omitted */
  dir?: TextDirection
  /** Optional short badge label (e.g. `"EN"`, `"中"`, `"JA"`) */
  shortLabel?: string
}

export type PluralCategory =
  | Intl.LDMLPluralRule
  | "=0"
  | "=1"
  | "=2"

export type PluralForms = Readonly<Partial<Record<PluralCategory, string>>>

export type StringCatalogEntry =
  | {
      /** Default localized template string */
      readonly value: string
      /** Contextual note for translators */
      readonly comment?: string
      /** Plural variations resolved via `Intl.PluralRules` + exact `=0`/`=1`/`=2` matches */
      readonly plural?: PluralForms
      /** Interpolation parameter used for plural selection. @default "count" */
      readonly pluralKey?: string
      /** Conditional variations keyed by parameter value (e.g. role, plan, state) */
      readonly select?: Readonly<Record<string, string>>
      /** Interpolation parameter used for select lookup. @default "value" */
      readonly selectKey?: string
    }
  | {
      readonly value?: string
      readonly comment?: string
      readonly plural: PluralForms
      readonly pluralKey?: string
      readonly select?: Readonly<Record<string, string>>
      readonly selectKey?: string
    }
  | {
      readonly value?: string
      readonly comment?: string
      readonly plural?: PluralForms
      readonly pluralKey?: string
      readonly select: Readonly<Record<string, string>>
      readonly selectKey?: string
    }

export type MessageLeaf = string | StringCatalogEntry

export type MessageTree = {
  readonly [key: string]: MessageLeaf | MessageTree
}

export type PartialMessageTree<T extends MessageTree = MessageTree> = {
  readonly [K in keyof T]?: T[K] extends MessageLeaf
    ? MessageLeaf
    : T[K] extends MessageTree
      ? PartialMessageTree<T[K]>
      : MessageLeaf
}

export type PrimitiveParamValue = string | number | boolean | null | undefined

export type TranslationValues = Record<string, PrimitiveParamValue>

export type RichTagRenderer = (chunks: React.ReactNode) => React.ReactNode

export type RichTranslationValue =
  | PrimitiveParamValue
  | React.ReactNode
  | RichTagRenderer

export type RichTranslationValues = Record<string, RichTranslationValue>

/** Extracts dot-separated leaf keys from a nested MessageTree. */
export type CatalogKey<T extends MessageTree> = {
  [K in keyof T & string]: T[K] extends MessageLeaf
    ? K
    : T[K] extends MessageTree
      ? `${K}.${CatalogKey<T[K]>}`
      : never
}[keyof T & string]

/** Extracts valid namespace prefixes from a nested MessageTree. */
export type CatalogNamespace<T extends MessageTree> = {
  [K in keyof T & string]: T[K] extends MessageLeaf
    ? never
    : T[K] extends MessageTree
      ? K | `${K}.${CatalogNamespace<T[K]>}`
      : never
}[keyof T & string]

/** Resolves the subtree located at a dot-separated namespace path. */
export type SubtreeAt<
  T extends MessageTree,
  NS extends string,
> = NS extends `${infer Head}.${infer Rest}`
  ? Head extends keyof T
    ? T[Head] extends MessageLeaf
      ? never
      : T[Head] extends MessageTree
        ? SubtreeAt<T[Head], Rest>
        : never
    : never
  : NS extends keyof T
    ? T[NS] extends MessageLeaf
      ? never
      : T[NS] extends MessageTree
        ? T[NS]
        : never
    : never

export type CatalogLoader<T extends MessageTree = MessageTree> = () => Promise<
  PartialMessageTree<T> | { default: PartialMessageTree<T> }
>

export interface LocalizationCatalogConfig<
  TBase extends MessageTree = MessageTree,
  TLocale extends LocaleCode = LocaleCode,
> {
  sourceLocale: TLocale
  locales: readonly (LocaleDescriptor & { code: TLocale })[]
  messages: Record<string, PartialMessageTree<TBase>>
  loaders?: Partial<Record<TLocale, CatalogLoader<TBase>>>
}

/* -------------------------------------------------------------------------- */
/* Helpers: Define Catalog & Messages                                         */
/* -------------------------------------------------------------------------- */

export function defineMessages<const T extends MessageTree>(messages: T): T {
  return messages
}

export function defineCatalog<
  const TLocale extends LocaleCode,
  const TSource extends TLocale,
  const TMessages extends Record<TSource, MessageTree> &
    Partial<Record<TLocale, MessageTree>>,
>(config: {
  sourceLocale: TSource
  locales: readonly (LocaleDescriptor & { code: TLocale })[]
  messages: TMessages
  loaders?: Partial<Record<TLocale, CatalogLoader<TMessages[TSource]>>>
}): LocalizationCatalogConfig<TMessages[TSource], TLocale> {
  return config as unknown as LocalizationCatalogConfig<
    TMessages[TSource],
    TLocale
  >
}

/* -------------------------------------------------------------------------- */
/* BCP-47 Locale Negotiation, Fallback Chain & RTL Detection                  */
/* -------------------------------------------------------------------------- */

const RTL_LANGUAGE_CODES = new Set([
  "ar",
  "arc",
  "ckb",
  "dv",
  "fa",
  "ha",
  "he",
  "iw",
  "khw",
  "ks",
  "ku",
  "ps",
  "sd",
  "ug",
  "ur",
  "yi",
])

export function normalizeLocaleCode(locale: string): string {
  return locale.trim().replace(/_/g, "-")
}

export function getBaseLanguage(locale: string): string {
  return normalizeLocaleCode(locale).split("-")[0]?.toLowerCase() ?? "en"
}

export function getLocaleDirection(
  locale: string,
  descriptors?: readonly LocaleDescriptor[]
): TextDirection {
  const normalized = normalizeLocaleCode(locale).toLowerCase()
  const match = descriptors?.find(
    (item) => normalizeLocaleCode(item.code).toLowerCase() === normalized
  )
  if (match?.dir) return match.dir
  return RTL_LANGUAGE_CODES.has(getBaseLanguage(locale)) ? "rtl" : "ltr"
}

const SCRIPT_ALIASES: Record<string, string[]> = {
  "zh-cn": ["zh-Hans", "zh"],
  "zh-sg": ["zh-Hans", "zh"],
  "zh-hans": ["zh-Hans", "zh-CN", "zh"],
  "zh-hans-cn": ["zh-Hans", "zh-CN", "zh"],
  "zh-tw": ["zh-Hant", "zh"],
  "zh-hk": ["zh-Hant", "zh"],
  "zh-mo": ["zh-Hant", "zh"],
  "zh-hant": ["zh-Hant", "zh-TW", "zh"],
  "zh-hant-tw": ["zh-Hant", "zh-TW", "zh"],
}

/**
 * Produces an ordered BCP-47 fallback chain from most-specific locale
 * down to the catalog's source/fallback locale.
 *
 * Example: `zh-Hant-TW` -> `["zh-Hant-TW", "zh-Hant", "zh-TW", "zh", "en"]`
 */
export function getLocaleFallbackChain(
  locale: string,
  fallbackLocale: string
): string[] {
  const seen = new Set<string>()
  const chain: string[] = []

  const push = (code: string) => {
    const clean = normalizeLocaleCode(code)
    if (!clean) return
    const key = clean.toLowerCase()
    if (!seen.has(key)) {
      seen.add(key)
      chain.push(clean)
    }
  }

  const normalized = normalizeLocaleCode(locale)
  if (normalized) {
    push(normalized)
    const aliases = SCRIPT_ALIASES[normalized.toLowerCase()]
    if (aliases) {
      for (const alias of aliases) push(alias)
    }
    const parts = normalized.split("-")
    for (let i = parts.length - 1; i >= 1; i--) {
      push(parts.slice(0, i).join("-"))
    }
  }

  if (fallbackLocale) {
    push(fallbackLocale)
    const baseFallback = getBaseLanguage(fallbackLocale)
    if (baseFallback) push(baseFallback)
  }

  return chain
}

/**
 * Parses an HTTP `Accept-Language` header into an ordered preference list.
 */
export function parseAcceptLanguage(header: string | null | undefined): string[] {
  if (!header) return []
  return header
    .split(",")
    .map((part) => {
      const [rawTag, ...params] = part.trim().split(";")
      const qParam = params.find((p) => p.trim().startsWith("q="))
      const q = qParam ? Number.parseFloat(qParam.split("=")[1] ?? "1") : 1
      return { tag: normalizeLocaleCode(rawTag ?? ""), q: Number.isNaN(q) ? 1 : q }
    })
    .filter((entry) => entry.tag.length > 0 && entry.tag !== "*")
    .sort((a, b) => b.q - a.q)
    .map((entry) => entry.tag)
}

/**
 * Matches user preferred locales (e.g. `navigator.languages` or `Accept-Language`)
 * against the catalog's supported locales with script & base-language fallback.
 */
export function matchBestLocale<T extends LocaleCode>(
  candidates: readonly string[],
  supported: readonly T[],
  fallback: T
): T {
  if (supported.length === 0) return fallback
  const lookup = new Map<string, T>()
  for (const code of supported) {
    lookup.set(normalizeLocaleCode(code).toLowerCase(), code)
  }

  for (const candidate of candidates) {
    const chain = getLocaleFallbackChain(candidate, "")
    for (const step of chain) {
      const exact = lookup.get(step.toLowerCase())
      if (exact) return exact
    }
    // Base-language match against supported locales (e.g. "zh" -> "zh-Hans")
    const base = getBaseLanguage(candidate)
    const baseMatch = supported.find((s) => getBaseLanguage(s) === base)
    if (baseMatch) return baseMatch
  }

  return fallback
}

/* -------------------------------------------------------------------------- */
/* Catalog Entry Lookup, Pluralization, Select & Rich Interpolation           */
/* -------------------------------------------------------------------------- */

function isCatalogEntry(node: unknown): node is StringCatalogEntry {
  if (typeof node !== "object" || node === null) return false
  const record = node as Record<string, unknown>
  return (
    typeof record.value === "string" ||
    typeof record.plural === "object" ||
    typeof record.select === "object"
  )
}

function lookupLeaf(
  tree: PartialMessageTree | undefined,
  key: string
): MessageLeaf | undefined {
  if (!tree) return undefined

  // 1. Direct key lookup first (supports natural-language String Catalog keys
  //    that contain dots, such as "Save changes.")
  if (Object.prototype.hasOwnProperty.call(tree, key)) {
    const direct = tree[key]
    if (typeof direct === "string" || isCatalogEntry(direct)) {
      return direct
    }
  }

  // 2. Dot-path traversal for structured namespace trees
  const segments = key.split(".")
  let cursor: unknown = tree
  for (const segment of segments) {
    if (
      typeof cursor !== "object" ||
      cursor === null ||
      !Object.prototype.hasOwnProperty.call(cursor, segment)
    ) {
      return undefined
    }
    cursor = (cursor as Record<string, unknown>)[segment]
  }

  if (typeof cursor === "string" || isCatalogEntry(cursor)) {
    return cursor
  }
  return undefined
}

const pluralRulesCache = new Map<string, Intl.PluralRules>()

function getPluralRule(locale: string, count: number): Intl.LDMLPluralRule {
  let rules = pluralRulesCache.get(locale)
  if (!rules) {
    try {
      rules = new Intl.PluralRules(locale)
    } catch {
      rules = new Intl.PluralRules("en")
    }
    if (pluralRulesCache.size > 64) pluralRulesCache.clear()
    pluralRulesCache.set(locale, rules)
  }
  return rules.select(count)
}

function resolveTemplateFromLeaf(
  leaf: MessageLeaf,
  locale: string,
  values?: Record<string, unknown>
): string {
  if (typeof leaf === "string") return leaf

  // Select variations (e.g. role / tone / state)
  if (leaf.select) {
    const selectKey = leaf.selectKey ?? "value"
    const raw = values?.[selectKey]
    const lookup = raw !== undefined && raw !== null ? String(raw) : "other"
    const selected = leaf.select[lookup]
    if (typeof selected === "string") return selected
    if ("other" in leaf.select) {
      return leaf.select.other
    }
  }

  // Plural variations via native Intl.PluralRules + exact overrides (=0, =1, =2)
  if (leaf.plural) {
    const pluralKey = leaf.pluralKey ?? "count"
    const rawCount = values?.[pluralKey]
    const count =
      typeof rawCount === "number"
        ? rawCount
        : typeof rawCount === "string"
          ? Number(rawCount)
          : 0

    if (!Number.isNaN(count)) {
      const exactKey = `=${count}` as PluralCategory
      if (leaf.plural[exactKey] !== undefined) {
        return leaf.plural[exactKey]!
      }
      const category = getPluralRule(locale, count)
      if (leaf.plural[category] !== undefined) {
        return leaf.plural[category]!
      }
    }
    if (leaf.plural.other !== undefined) {
      return leaf.plural.other
    }
  }

  return leaf.value ?? ""
}

const numberFormatQuickCache = new Map<string, Intl.NumberFormat>()

function formatInlineNumber(locale: string, value: number): string {
  let fmt = numberFormatQuickCache.get(locale)
  if (!fmt) {
    try {
      fmt = new Intl.NumberFormat(locale)
    } catch {
      fmt = new Intl.NumberFormat("en")
    }
    if (numberFormatQuickCache.size > 64) numberFormatQuickCache.clear()
    numberFormatQuickCache.set(locale, fmt)
  }
  return fmt.format(value)
}

/**
 * Interpolates `{key}` and `{key, number}` tokens, preserving `{{escaped}}` literals.
 */
function interpolateString(
  template: string,
  locale: string,
  values?: TranslationValues
): string {
  if (!values) {
    return template.replace(/\{\{|\}\}/g, (match) => match.charAt(0))
  }

  return template.replace(
    /\{\{|\}\}|\{\s*([a-zA-Z0-9_.-]+)(?:\s*,\s*(number))?\s*\}/g,
    (match, key: string | undefined, formatType: string | undefined) => {
      if (match === "{{") return "{"
      if (match === "}}") return "}"
      if (!key || !(key in values)) return match
      const val = values[key]
      if (val === null || val === undefined) return ""
      if (formatType === "number" && typeof val === "number") {
        return formatInlineNumber(locale, val)
      }
      return String(val)
    }
  )
}

/**
 * Parses rich translation templates supporting both `{slot}` ReactNode injection
 * and `<tag>inner content</tag>` wrapper renderers so translated sentences can
 * freely reorder links, badges, or code spans.
 */
function interpolateRich(
  template: string,
  locale: string,
  values?: RichTranslationValues
): React.ReactNode {
  if (!values) {
    return interpolateString(template, locale)
  }

  const tokenRegex =
    /<([a-zA-Z0-9_-]+)>([\s\S]*?)<\/\1>|\{\{|\}\}|\{\s*([a-zA-Z0-9_.-]+)(?:\s*,\s*(number))?\s*\}/g

  const parts: React.ReactNode[] = []
  let lastIndex = 0
  let match: RegExpExecArray | null
  let keyCounter = 0

  while ((match = tokenRegex.exec(template)) !== null) {
    if (match.index > lastIndex) {
      parts.push(template.slice(lastIndex, match.index))
    }

    const [full, tagName, tagBody, varName, formatType] = match
    if (full === "{{") {
      parts.push("{")
    } else if (full === "}}") {
      parts.push("}")
    } else if (tagName !== undefined) {
      const renderer = values[tagName]
      const children = interpolateRich(tagBody ?? "", locale, values)
      if (typeof renderer === "function") {
        parts.push(
          <React.Fragment key={`t-${keyCounter++}`}>
            {(renderer as RichTagRenderer)(children)}
          </React.Fragment>
        )
      } else {
        parts.push(children)
      }
    } else if (varName !== undefined) {
      if (varName in values) {
        const val = values[varName]
        if (typeof val === "function") {
          parts.push(
            <React.Fragment key={`s-${keyCounter++}`}>
              {(val as RichTagRenderer)(null)}
            </React.Fragment>
          )
        } else if (React.isValidElement(val)) {
          parts.push(
            <React.Fragment key={`e-${keyCounter++}`}>{val}</React.Fragment>
          )
        } else if (formatType === "number" && typeof val === "number") {
          parts.push(formatInlineNumber(locale, val))
        } else if (val !== null && val !== undefined) {
          parts.push(String(val))
        }
      } else {
        parts.push(full)
      }
    }

    lastIndex = tokenRegex.lastIndex
  }

  if (lastIndex < template.length) {
    parts.push(template.slice(lastIndex))
  }

  if (parts.length === 0) return ""
  if (parts.length === 1) return parts[0]
  return parts
}

/* -------------------------------------------------------------------------- */
/* Foundation-Style Intl Formatters (with bounded instance cache)             */
/* -------------------------------------------------------------------------- */

export type DatePresetStyle = "short" | "medium" | "long" | "full"

export interface VelvetFormatter {
  locale: LocaleCode
  number: (value: number, options?: Intl.NumberFormatOptions) => string
  currency: (
    value: number,
    currency: string,
    options?: Omit<Intl.NumberFormatOptions, "style" | "currency">
  ) => string
  percent: (
    value: number,
    options?: Omit<Intl.NumberFormatOptions, "style">
  ) => string
  compact: (
    value: number,
    options?: Omit<Intl.NumberFormatOptions, "notation">
  ) => string
  date: (
    value: Date | number | string,
    styleOrOptions?: DatePresetStyle | Intl.DateTimeFormatOptions
  ) => string
  time: (
    value: Date | number | string,
    styleOrOptions?: DatePresetStyle | Intl.DateTimeFormatOptions
  ) => string
  relativeTime: (
    value: number,
    unit: Intl.RelativeTimeFormatUnit,
    options?: Intl.RelativeTimeFormatOptions
  ) => string
  relativeDate: (
    target: Date | number | string,
    base?: Date | number,
    options?: Intl.RelativeTimeFormatOptions
  ) => string
  list: (
    items: readonly string[],
    options?: Intl.ListFormatOptions
  ) => string
  bytes: (bytes: number, decimals?: number) => string
}

const formatterCache = new Map<string, unknown>()
const MAX_FORMATTER_CACHE = 120

function getCachedFormatter<T>(key: string, factory: () => T): T {
  const cached = formatterCache.get(key)
  if (cached) return cached as T
  if (formatterCache.size >= MAX_FORMATTER_CACHE) {
    const oldest = formatterCache.keys().next().value
    if (oldest !== undefined) formatterCache.delete(oldest)
  }
  const instance = factory()
  formatterCache.set(key, instance)
  return instance
}

function toDate(value: Date | number | string): Date {
  return value instanceof Date ? value : new Date(value)
}

export function createFormatter(locale: LocaleCode): VelvetFormatter {
  const safeLocale = normalizeLocaleCode(locale) || "en"

  const number = (value: number, options?: Intl.NumberFormatOptions) => {
    const cacheKey = `num:${safeLocale}:${JSON.stringify(options ?? {})}`
    const fmt = getCachedFormatter(cacheKey, () => {
      try {
        return new Intl.NumberFormat(safeLocale, options)
      } catch {
        return new Intl.NumberFormat("en", options)
      }
    })
    return fmt.format(value)
  }

  const currency = (
    value: number,
    code: string,
    options?: Omit<Intl.NumberFormatOptions, "style" | "currency">
  ) => number(value, { style: "currency", currency: code, ...options })

  const percent = (
    value: number,
    options?: Omit<Intl.NumberFormatOptions, "style">
  ) => number(value, { style: "percent", ...options })

  const compact = (
    value: number,
    options?: Omit<Intl.NumberFormatOptions, "notation">
  ) => number(value, { notation: "compact", maximumFractionDigits: 1, ...options })

  const date = (
    value: Date | number | string,
    styleOrOptions: DatePresetStyle | Intl.DateTimeFormatOptions = "medium"
  ) => {
    const opts: Intl.DateTimeFormatOptions =
      typeof styleOrOptions === "string"
        ? { dateStyle: styleOrOptions }
        : styleOrOptions
    const cacheKey = `date:${safeLocale}:${JSON.stringify(opts)}`
    const fmt = getCachedFormatter(cacheKey, () => {
      try {
        return new Intl.DateTimeFormat(safeLocale, opts)
      } catch {
        return new Intl.DateTimeFormat("en", opts)
      }
    })
    return fmt.format(toDate(value))
  }

  const time = (
    value: Date | number | string,
    styleOrOptions: DatePresetStyle | Intl.DateTimeFormatOptions = "short"
  ) => {
    const opts: Intl.DateTimeFormatOptions =
      typeof styleOrOptions === "string"
        ? { timeStyle: styleOrOptions }
        : styleOrOptions
    const cacheKey = `time:${safeLocale}:${JSON.stringify(opts)}`
    const fmt = getCachedFormatter(cacheKey, () => {
      try {
        return new Intl.DateTimeFormat(safeLocale, opts)
      } catch {
        return new Intl.DateTimeFormat("en", opts)
      }
    })
    return fmt.format(toDate(value))
  }

  const relativeTime = (
    value: number,
    unit: Intl.RelativeTimeFormatUnit,
    options: Intl.RelativeTimeFormatOptions = { numeric: "auto" }
  ) => {
    const cacheKey = `rtf:${safeLocale}:${JSON.stringify(options)}`
    const fmt = getCachedFormatter(cacheKey, () => {
      try {
        return new Intl.RelativeTimeFormat(safeLocale, options)
      } catch {
        return new Intl.RelativeTimeFormat("en", options)
      }
    })
    return fmt.format(value, unit)
  }

  const relativeDate = (
    target: Date | number | string,
    base: Date | number = Date.now(),
    options?: Intl.RelativeTimeFormatOptions
  ) => {
    const diffSeconds = Math.round(
      (toDate(target).getTime() - toDate(base).getTime()) / 1000
    )
    const abs = Math.abs(diffSeconds)
    if (abs < 60) return relativeTime(diffSeconds, "second", options)
    if (abs < 3600)
      return relativeTime(Math.round(diffSeconds / 60), "minute", options)
    if (abs < 86400)
      return relativeTime(Math.round(diffSeconds / 3600), "hour", options)
    if (abs < 86400 * 7)
      return relativeTime(Math.round(diffSeconds / 86400), "day", options)
    if (abs < 86400 * 30)
      return relativeTime(Math.round(diffSeconds / (86400 * 7)), "week", options)
    if (abs < 86400 * 365)
      return relativeTime(Math.round(diffSeconds / (86400 * 30)), "month", options)
    return relativeTime(Math.round(diffSeconds / (86400 * 365)), "year", options)
  }

  const list = (
    items: readonly string[],
    options: Intl.ListFormatOptions = { style: "long", type: "conjunction" }
  ) => {
    const cacheKey = `list:${safeLocale}:${JSON.stringify(options)}`
    const fmt = getCachedFormatter(cacheKey, () => {
      try {
        return new Intl.ListFormat(safeLocale, options)
      } catch {
        return new Intl.ListFormat("en", options)
      }
    })
    return fmt.format(items)
  }

  const bytes = (value: number, decimals = 1) => {
    if (value === 0) return number(0, { style: "unit", unit: "byte" })
    const units = ["byte", "kilobyte", "megabyte", "gigabyte", "terabyte"] as const
    const exponent = Math.min(
      Math.floor(Math.log(Math.abs(value)) / Math.log(1024)),
      units.length - 1
    )
    const scaled = value / 1024 ** exponent
    return number(scaled, {
      style: "unit",
      unit: units[exponent],
      unitDisplay: "short",
      maximumFractionDigits: exponent === 0 ? 0 : decimals,
    })
  }

  return {
    locale: safeLocale,
    number,
    currency,
    percent,
    compact,
    date,
    time,
    relativeTime,
    relativeDate,
    list,
    bytes,
  }
}

/* -------------------------------------------------------------------------- */
/* Standalone / Server Translator Factory                                     */
/* -------------------------------------------------------------------------- */

export interface Translator<TKey extends string = string> {
  locale: LocaleCode
  dir: TextDirection
  format: VelvetFormatter
  t: (key: TKey, values?: TranslationValues) => string
  rich: (key: TKey, values?: RichTranslationValues) => React.ReactNode
  has: (key: string) => boolean
}

export function createTranslator<TBase extends MessageTree = MessageTree>(options: {
  locale: LocaleCode
  fallbackLocale?: LocaleCode
  messages: Record<string, PartialMessageTree<TBase>>
  locales?: readonly LocaleDescriptor[]
  onMissingKey?: (key: string, locale: string) => void
}): Translator<CatalogKey<TBase>> {
  const fallbackLocale = options.fallbackLocale ?? "en"
  const chain = getLocaleFallbackChain(options.locale, fallbackLocale)
  const dir = getLocaleDirection(options.locale, options.locales)
  const format = createFormatter(options.locale)

  // Case-insensitive message map lookup
  const normalizedMessages = new Map<string, PartialMessageTree<TBase>>()
  for (const [code, tree] of Object.entries(options.messages)) {
    normalizedMessages.set(normalizeLocaleCode(code).toLowerCase(), tree)
  }

  const resolveLeaf = (key: string): { leaf: MessageLeaf; resolvedLocale: string } | null => {
    for (const candidate of chain) {
      const tree = normalizedMessages.get(candidate.toLowerCase())
      const leaf = lookupLeaf(tree, key)
      if (leaf !== undefined) {
        return { leaf, resolvedLocale: candidate }
      }
    }
    return null
  }

  const has = (key: string) => resolveLeaf(key) !== null

  const t = (key: CatalogKey<TBase>, values?: TranslationValues): string => {
    const found = resolveLeaf(key)
    if (!found) {
      options.onMissingKey?.(key, options.locale)
      return interpolateString(key, options.locale, values)
    }
    const template = resolveTemplateFromLeaf(
      found.leaf,
      options.locale,
      values
    )
    return interpolateString(template, options.locale, values)
  }

  const rich = (
    key: CatalogKey<TBase>,
    values?: RichTranslationValues
  ): React.ReactNode => {
    const found = resolveLeaf(key)
    if (!found) {
      options.onMissingKey?.(key, options.locale)
      return interpolateRich(key, options.locale, values)
    }
    const template = resolveTemplateFromLeaf(
      found.leaf,
      options.locale,
      values
    )
    return interpolateRich(template, options.locale, values)
  }

  return {
    locale: options.locale,
    dir,
    format,
    t,
    rich,
    has,
  }
}

/* -------------------------------------------------------------------------- */
/* React Context, Provider & Hooks                                            */
/* -------------------------------------------------------------------------- */

export const LOCALE_STORAGE_KEY = "velvet-locale"
export const LOCALE_COOKIE_NAME = "velvet-locale"

export interface I18nContextValue {
  locale: LocaleCode
  sourceLocale: LocaleCode
  dir: TextDirection
  locales: readonly LocaleDescriptor[]
  localeInfo: LocaleDescriptor
  isLoading: boolean
  setLocale: (next: LocaleCode) => Promise<void>
  t: (key: string, values?: TranslationValues) => string
  rich: (key: string, values?: RichTranslationValues) => React.ReactNode
  has: (key: string) => boolean
  format: VelvetFormatter
}

const I18nContext = React.createContext<I18nContextValue | null>(null)

export interface I18nProviderProps<
  TBase extends MessageTree = MessageTree,
  TLocale extends LocaleCode = LocaleCode,
> {
  children: React.ReactNode
  catalog: LocalizationCatalogConfig<TBase, TLocale>
  /** Explicit initial locale (pass server-read cookie for zero-shift SSR) */
  initialLocale?: TLocale
  /** Persist selected locale to localStorage + cookie. @default true */
  persist?: boolean
  /** Auto-negotiate `navigator.languages` when no stored preference exists. @default true */
  detectBrowserLocale?: boolean
  /** Sync `document.documentElement.lang` and `dir`. Set false for isolated demos. @default true */
  syncDocumentAttributes?: boolean
  storageKey?: string
  cookieName?: string
  onMissingKey?: (key: string, locale: string) => void
}

function readCookie(name: string): string | null {
  if (typeof document === "undefined") return null
  const prefix = `${encodeURIComponent(name)}=`
  for (const part of document.cookie.split(";")) {
    const trimmed = part.trim()
    if (trimmed.startsWith(prefix)) {
      return decodeURIComponent(trimmed.slice(prefix.length))
    }
  }
  return null
}

function writeCookie(name: string, value: string) {
  if (typeof document === "undefined") return
  document.cookie = `${encodeURIComponent(name)}=${encodeURIComponent(value)}; path=/; max-age=31536000; samesite=lax`
}

export function I18nProvider<
  TBase extends MessageTree = MessageTree,
  TLocale extends LocaleCode = LocaleCode,
>({
  children,
  catalog,
  initialLocale,
  persist = true,
  detectBrowserLocale = true,
  syncDocumentAttributes = true,
  storageKey = LOCALE_STORAGE_KEY,
  cookieName = LOCALE_COOKIE_NAME,
  onMissingKey,
}: I18nProviderProps<TBase, TLocale>) {
  const supportedCodes = React.useMemo(
    () => catalog.locales.map((item) => item.code),
    [catalog.locales]
  )

  const [locale, setLocaleState] = React.useState<LocaleCode>(
    initialLocale ?? catalog.sourceLocale
  )
  const [loadedMessages, setLoadedMessages] = React.useState<
    Record<string, PartialMessageTree<TBase>>
  >(() => ({ ...catalog.messages }))
  const [isLoading, setIsLoading] = React.useState(false)

  // In-flight loader deduplication
  const inflightRef = React.useRef(
    new Map<string, Promise<PartialMessageTree<TBase> | null>>()
  )
  const loadedRef = React.useRef(loadedMessages)
  React.useEffect(() => {
    loadedRef.current = loadedMessages
  }, [loadedMessages])

  const ensureLocaleLoaded = React.useCallback(
    async (target: LocaleCode) => {
      if (loadedRef.current[target]) return
      const loader = catalog.loaders?.[target as TLocale]
      if (!loader) return

      let pending = inflightRef.current.get(target)
      if (!pending) {
        pending = loader()
          .then((mod) =>
            "default" in mod && mod.default
              ? (mod.default as PartialMessageTree<TBase>)
              : (mod as PartialMessageTree<TBase>)
          )
          .catch(() => null)
        inflightRef.current.set(target, pending)
      }

      setIsLoading(true)
      try {
        const result = await pending
        if (result) {
          setLoadedMessages((prev) => ({ ...prev, [target]: result }))
        }
      } finally {
        inflightRef.current.delete(target)
        setIsLoading(false)
      }
    },
    [catalog.loaders]
  )

  // Hydrate persisted or browser-negotiated locale after mount
  React.useEffect(() => {
    if (!persist && !detectBrowserLocale) return
    let cancelled = false

    let stored: string | null = null
    if (persist) {
      try {
        stored = window.localStorage.getItem(storageKey)
      } catch {
        // Ignore blocked storage
      }
      if (!stored) {
        stored = readCookie(cookieName)
      }
    }

    const resolvedTarget = stored
      ? matchBestLocale([stored], supportedCodes, catalog.sourceLocale)
      : detectBrowserLocale && typeof navigator !== "undefined"
        ? matchBestLocale(
            navigator.languages && navigator.languages.length > 0
              ? navigator.languages
              : [navigator.language],
            supportedCodes,
            catalog.sourceLocale
          )
        : locale

    if (resolvedTarget !== locale) {
      void Promise.resolve()
        .then(() => ensureLocaleLoaded(resolvedTarget))
        .then(() => {
          if (!cancelled) {
            setLocaleState(resolvedTarget)
          }
        })
    }

    return () => {
      cancelled = true
    }
    // Run once on mount for clean SSR hydration
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Cross-tab persistence sync
  React.useEffect(() => {
    if (!persist) return
    const onStorage = (event: StorageEvent) => {
      if (event.key !== storageKey || !event.newValue) return
      const matched = matchBestLocale(
        [event.newValue],
        supportedCodes,
        catalog.sourceLocale
      )
      void ensureLocaleLoaded(matched).then(() => setLocaleState(matched))
    }
    window.addEventListener("storage", onStorage)
    return () => window.removeEventListener("storage", onStorage)
  }, [catalog.sourceLocale, ensureLocaleLoaded, persist, storageKey, supportedCodes])

  // Sync <html lang="..." dir="...">
  const dir = React.useMemo(
    () => getLocaleDirection(locale, catalog.locales),
    [locale, catalog.locales]
  )

  React.useEffect(() => {
    if (!syncDocumentAttributes || typeof document === "undefined") return
    document.documentElement.lang = locale
    document.documentElement.dir = dir
  }, [dir, locale, syncDocumentAttributes])

  const setLocale = React.useCallback(
    async (next: LocaleCode) => {
      const matched = matchBestLocale(
        [next],
        supportedCodes,
        catalog.sourceLocale
      )
      await ensureLocaleLoaded(matched)
      setLocaleState(matched)

      if (persist) {
        try {
          window.localStorage.setItem(storageKey, matched)
        } catch {
          // Ignore blocked storage
        }
        writeCookie(cookieName, matched)
      }
    },
    [
      catalog.sourceLocale,
      cookieName,
      ensureLocaleLoaded,
      persist,
      storageKey,
      supportedCodes,
    ]
  )

  const translator = React.useMemo(
    () =>
      createTranslator<TBase>({
        locale,
        fallbackLocale: catalog.sourceLocale,
        messages: loadedMessages,
        locales: catalog.locales,
        onMissingKey:
          onMissingKey ??
          ((key, loc) => {
            if (process.env.NODE_ENV === "development") {
              console.warn(`[velvet/i18n] Missing translation "${key}" for "${loc}"`)
            }
          }),
      }),
    [catalog.locales, catalog.sourceLocale, loadedMessages, locale, onMissingKey]
  )

  const localeInfo = React.useMemo<LocaleDescriptor>(() => {
    return (
      catalog.locales.find(
        (item) =>
          normalizeLocaleCode(item.code).toLowerCase() ===
          normalizeLocaleCode(locale).toLowerCase()
      ) ??
      catalog.locales[0] ?? {
        code: locale,
        name: locale,
        englishName: locale,
        dir,
      }
    )
  }, [catalog.locales, dir, locale])

  const value = React.useMemo<I18nContextValue>(
    () => ({
      locale,
      sourceLocale: catalog.sourceLocale,
      dir,
      locales: catalog.locales,
      localeInfo,
      isLoading,
      setLocale,
      t: translator.t as (key: string, values?: TranslationValues) => string,
      rich: translator.rich as (
        key: string,
        values?: RichTranslationValues
      ) => React.ReactNode,
      has: translator.has,
      format: translator.format,
    }),
    [
      catalog.locales,
      catalog.sourceLocale,
      dir,
      isLoading,
      locale,
      localeInfo,
      setLocale,
      translator,
    ]
  )

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n(): I18nContextValue {
  const ctx = React.useContext(I18nContext)
  if (!ctx) {
    throw new Error("useI18n must be used within an I18nProvider.")
  }
  return ctx
}

export function useLocale() {
  const { locale, sourceLocale, dir, locales, localeInfo, isLoading, setLocale } =
    useI18n()
  return { locale, sourceLocale, dir, locales, localeInfo, isLoading, setLocale }
}

export function useFormatter(): VelvetFormatter {
  return useI18n().format
}

export function useTranslations(namespace?: string) {
  const { t, rich, has, locale, dir, format } = useI18n()

  const scopedT = React.useCallback(
    (key: string, values?: TranslationValues) =>
      t(namespace ? `${namespace}.${key}` : key, values),
    [namespace, t]
  )

  const scopedRich = React.useCallback(
    (key: string, values?: RichTranslationValues) =>
      rich(namespace ? `${namespace}.${key}` : key, values),
    [namespace, rich]
  )

  return Object.assign(scopedT, {
    rich: scopedRich,
    has: (key: string) => has(namespace ? `${namespace}.${key}` : key),
    locale,
    dir,
    format,
  })
}

export interface LocalizedTextProps {
  id: string
  namespace?: string
  values?: RichTranslationValues
  as?: "span" | "p" | "div" | "h1" | "h2" | "h3" | "h4" | "label"
  className?: string
}

/**
 * Declarative rich localized text primitive supporting slot injection
 * and inline `<tag>...</tag>` renderers.
 */
export function LocalizedText({
  id,
  namespace,
  values,
  as: Component = "span",
  className,
}: LocalizedTextProps) {
  const { rich } = useI18n()
  const fullKey = namespace ? `${namespace}.${id}` : id
  const content = rich(fullKey, values)

  if (!className && Component === "span") {
    return <>{content}</>
  }
  return <Component className={className}>{content}</Component>
}

/* -------------------------------------------------------------------------- */
/* Strict Type-Bound Factory (per-app String Catalog inference)               */
/* -------------------------------------------------------------------------- */

export function createTypedI18n<
  const TBase extends MessageTree,
  const TLocale extends LocaleCode,
>(catalog: LocalizationCatalogConfig<TBase, TLocale>) {
  type AppKey = CatalogKey<TBase>
  type AppNamespace = CatalogNamespace<TBase>

  function Provider(
    props: Omit<I18nProviderProps<TBase, TLocale>, "catalog">
  ) {
    return <I18nProvider catalog={catalog} {...props} />
  }

  function useTypedTranslations(): {
    (key: AppKey, values?: TranslationValues): string
    rich: (key: AppKey, values?: RichTranslationValues) => React.ReactNode
    has: (key: string) => boolean
    locale: TLocale
    dir: TextDirection
    format: VelvetFormatter
  }
  function useTypedTranslations<NS extends AppNamespace>(
    namespace: NS
  ): {
    (
      key: CatalogKey<SubtreeAt<TBase, NS>>,
      values?: TranslationValues
    ): string
    rich: (
      key: CatalogKey<SubtreeAt<TBase, NS>>,
      values?: RichTranslationValues
    ) => React.ReactNode
    has: (key: string) => boolean
    locale: TLocale
    dir: TextDirection
    format: VelvetFormatter
  }
  function useTypedTranslations(namespace?: string) {
    return useTranslations(namespace) as never
  }

  function useTypedLocale() {
    const res = useLocale()
    return res as unknown as Omit<
      typeof res,
      "locale" | "sourceLocale" | "locales" | "localeInfo" | "setLocale"
    > & {
      locale: TLocale
      sourceLocale: TLocale
      locales: readonly (LocaleDescriptor & { code: TLocale })[]
      localeInfo: LocaleDescriptor & { code: TLocale }
      setLocale: (next: TLocale) => Promise<void>
    }
  }

  function TypedLocalizedText({
    id,
    values,
    as,
    className,
  }: {
    id: AppKey
    values?: RichTranslationValues
    as?: LocalizedTextProps["as"]
    className?: string
  }) {
    return (
      <LocalizedText id={id} values={values} as={as} className={className} />
    )
  }

  function createServerTranslator(locale: TLocale) {
    return createTranslator<TBase>({
      locale,
      fallbackLocale: catalog.sourceLocale,
      messages: catalog.messages,
      locales: catalog.locales,
    })
  }

  return {
    catalog,
    I18nProvider: Provider,
    useTranslations: useTypedTranslations,
    useLocale: useTypedLocale,
    useFormatter,
    LocalizedText: TypedLocalizedText,
    createServerTranslator,
  }
}
