import type { Metadata } from "next"

import { COMPONENT_DOCS } from "@/data/components"
import { COMPONENT_PHASE_MAP, COMPONENT_SLUGS } from "@/data/docs-nav"
import { type DirectoryItem } from "@/components/docs/component-directory"
import { ComponentsPageClient } from "@/components/docs/components-page-client"

export const metadata: Metadata = {
  title: "Components — Velvet UI",
  description:
    "Browse all motion-crafted UI components and AI Elements in Velvet UI.",
}

const DIRECTORY_ITEMS: DirectoryItem[] = COMPONENT_SLUGS.map((slug) => {
  const doc = COMPONENT_DOCS[slug]
  return {
    slug,
    title: doc.title,
    badge: doc.badge,
    description: doc.description,
    spring: doc.spring,
    phase: COMPONENT_PHASE_MAP[slug],
  }
})

export default function ComponentsDirectoryPage() {
  return <ComponentsPageClient items={DIRECTORY_ITEMS} />
}
