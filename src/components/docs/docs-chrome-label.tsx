"use client"

import { useSiteTranslations } from "@/data/site-i18n"

export type DocsChromeKey =
  | "docsChrome.preview"
  | "docsChrome.installation"
  | "docsChrome.usage"
  | "docsChrome.examples"
  | "docsChrome.apiReference"
  | "docsChrome.onThisPage"
  | "nav.docs"
  | "nav.groups.components"
  | "nav.groups.aiElements"

export function DocsChromeLabel({ id }: { id: DocsChromeKey }) {
  const t = useSiteTranslations()
  return <>{t(id)}</>
}
