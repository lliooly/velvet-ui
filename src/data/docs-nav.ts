export interface DocsNavItem {
  title: string
  href: string
  badge?: string
}

export interface DocsNavGroup {
  title: string
  items: DocsNavItem[]
}

export const GETTING_STARTED_NAV: DocsNavItem[] = [
  { title: "Introduction", href: "/" },
  { title: "Installation", href: "/docs/installation" },
  { title: "Motion Core", href: "/docs/motion" },
  { title: "All-in-One Lab", href: "/docs/playground" },
]

export const COMPONENT_SLUGS = [
  "badge",
  "button",
  "checkbox",
  "input",
  "progress",
  "radio-group",
  "skeleton",
  "slider",
  "spinner",
  "switch",
  "textarea",
  "toggle",
  "toggle-group",
] as const

export type ComponentSlug = (typeof COMPONENT_SLUGS)[number]

export const COMPONENT_NAV: DocsNavItem[] = [
  { title: "Badge", href: "/docs/components/badge" },
  { title: "Button", href: "/docs/components/button" },
  { title: "Checkbox", href: "/docs/components/checkbox" },
  { title: "Input", href: "/docs/components/input" },
  { title: "Progress", href: "/docs/components/progress" },
  { title: "Radio Group", href: "/docs/components/radio-group" },
  { title: "Skeleton", href: "/docs/components/skeleton" },
  { title: "Slider", href: "/docs/components/slider" },
  { title: "Spinner", href: "/docs/components/spinner" },
  { title: "Switch", href: "/docs/components/switch" },
  { title: "Textarea", href: "/docs/components/textarea" },
  { title: "Toggle", href: "/docs/components/toggle" },
  { title: "Toggle Group", href: "/docs/components/toggle-group" },
]

export const DOCS_NAV_GROUPS: DocsNavGroup[] = [
  {
    title: "Getting Started",
    items: GETTING_STARTED_NAV,
  },
  {
    title: "Components",
    items: COMPONENT_NAV,
  },
]
