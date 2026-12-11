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
  "alert-dialog",
  "badge",
  "button",
  "checkbox",
  "combobox",
  "command",
  "context-menu",
  "dialog",
  "drawer",
  "dropdown-menu",
  "hover-card",
  "input",
  "popover",
  "progress",
  "radio-group",
  "select",
  "sheet",
  "skeleton",
  "slider",
  "spinner",
  "switch",
  "textarea",
  "toggle",
  "toggle-group",
  "tooltip",
] as const

export type ComponentSlug = (typeof COMPONENT_SLUGS)[number]

export const COMPONENT_NAV: DocsNavItem[] = [
  { title: "Alert Dialog", href: "/docs/components/alert-dialog", badge: "New" },
  { title: "Badge", href: "/docs/components/badge" },
  { title: "Button", href: "/docs/components/button" },
  { title: "Checkbox", href: "/docs/components/checkbox" },
  { title: "Combobox", href: "/docs/components/combobox", badge: "New" },
  { title: "Command", href: "/docs/components/command", badge: "New" },
  { title: "Context Menu", href: "/docs/components/context-menu", badge: "New" },
  { title: "Dialog", href: "/docs/components/dialog", badge: "New" },
  { title: "Drawer", href: "/docs/components/drawer", badge: "New" },
  { title: "Dropdown Menu", href: "/docs/components/dropdown-menu", badge: "New" },
  { title: "Hover Card", href: "/docs/components/hover-card", badge: "New" },
  { title: "Input", href: "/docs/components/input" },
  { title: "Popover", href: "/docs/components/popover", badge: "New" },
  { title: "Progress", href: "/docs/components/progress" },
  { title: "Radio Group", href: "/docs/components/radio-group" },
  { title: "Select", href: "/docs/components/select", badge: "New" },
  { title: "Sheet", href: "/docs/components/sheet", badge: "New" },
  { title: "Skeleton", href: "/docs/components/skeleton" },
  { title: "Slider", href: "/docs/components/slider" },
  { title: "Spinner", href: "/docs/components/spinner" },
  { title: "Switch", href: "/docs/components/switch" },
  { title: "Textarea", href: "/docs/components/textarea" },
  { title: "Toggle", href: "/docs/components/toggle" },
  { title: "Toggle Group", href: "/docs/components/toggle-group" },
  { title: "Tooltip", href: "/docs/components/tooltip", badge: "New" },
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
