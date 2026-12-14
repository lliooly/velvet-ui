import { COMPONENT_DOCS } from "@/data/components"
import { COMPONENT_PHASE_MAP, COMPONENT_SLUGS } from "@/data/docs-nav"
import { type DirectoryItem } from "@/components/docs/component-directory"
import { HomePageClient } from "@/components/docs/home-page-client"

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

export default function HomePage() {
  return <HomePageClient items={DIRECTORY_ITEMS} />
}
