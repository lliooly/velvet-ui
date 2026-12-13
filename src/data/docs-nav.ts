export type NavGroupKey = "gettingStarted" | "system" | "components"

export type NavItemKey =
  | "introduction"
  | "installation"
  | "playground"
  | "motion"
  | "progressiveBlur"
  | "darkMode"
  | "colorMode"
  | "localization"

export interface DocsNavItem {
  title: string
  href: string
  badge?: string
  navKey?: NavItemKey
}

export interface DocsNavGroup {
  title: string
  groupKey: NavGroupKey
  items: DocsNavItem[]
}

export const GETTING_STARTED_NAV: DocsNavItem[] = [
  { title: "Overview", href: "/", navKey: "introduction" },
  {
    title: "Installation",
    href: "/docs/installation",
    navKey: "installation",
  },
  {
    title: "Showcase",
    href: "/docs/playground",
    navKey: "playground",
  },
]

export const SYSTEM_NAV: DocsNavItem[] = [
  {
    title: "Motion",
    href: "/docs/system/motion",
    navKey: "motion",
  },
  {
    title: "Progressive Blur",
    href: "/docs/system/progressive-blur",
    navKey: "progressiveBlur",
  },
  {
    title: "Dark Mode",
    href: "/docs/system/dark-mode",
    navKey: "darkMode",
  },
  {
    title: "Theme",
    href: "/docs/system/color-mode",
    navKey: "colorMode",
  },
  {
    title: "i18n",
    href: "/docs/system/localization",
    navKey: "localization",
  },
]

export const COMPONENT_SLUGS = [
  "accordion",
  "alert",
  "alert-dialog",
  "aspect-ratio",
  "avatar",
  "badge",
  "breadcrumb",
  "button",
  "button-group",
  "calendar",
  "card",
  "carousel",
  "chart",
  "checkbox",
  "collapsible",
  "combobox",
  "command",
  "context-menu",
  "dialog",
  "drawer",
  "dropdown-menu",
  "empty",
  "field",
  "hover-card",
  "input",
  "input-group",
  "input-otp",
  "item",
  "kbd",
  "label",
  "menubar",
  "native-select",
  "navbar",
  "navigation-menu",
  "pagination",
  "popover",
  "progress",
  "radio-group",
  "resizable",
  "scroll-area",
  "select",
  "separator",
  "sheet",
  "sidebar",
  "skeleton",
  "slider",
  "spinner",
  "switch",
  "table",
  "tabs",
  "textarea",
  "toast",
  "toggle",
  "toggle-group",
  "tooltip",
] as const

export type ComponentSlug = (typeof COMPONENT_SLUGS)[number]

export const COMPONENT_PHASE_MAP: Record<ComponentSlug, 1 | 2 | 3 | 4> = {
  // Phase 1: Core & Form Micro-interactions (13)
  badge: 1,
  button: 1,
  checkbox: 1,
  input: 1,
  progress: 1,
  "radio-group": 1,
  skeleton: 1,
  slider: 1,
  spinner: 1,
  switch: 1,
  textarea: 1,
  toggle: 1,
  "toggle-group": 1,

  // Phase 2: Overlays & Popups (12)
  "alert-dialog": 2,
  combobox: 2,
  command: 2,
  "context-menu": 2,
  dialog: 2,
  drawer: 2,
  "dropdown-menu": 2,
  "hover-card": 2,
  popover: 2,
  select: 2,
  sheet: 2,
  tooltip: 2,

  // Phase 3: Navigation & Layout Containers (15)
  accordion: 3,
  "aspect-ratio": 3,
  breadcrumb: 3,
  card: 3,
  carousel: 3,
  collapsible: 3,
  menubar: 3,
  navbar: 3,
  "navigation-menu": 3,
  pagination: 3,
  resizable: 3,
  "scroll-area": 3,
  separator: 3,
  sidebar: 3,
  tabs: 3,

  // Phase 4: Feedback, Data Display & Composite (15)
  alert: 4,
  avatar: 4,
  "button-group": 4,
  calendar: 4,
  chart: 4,
  empty: 4,
  field: 4,
  "input-group": 4,
  "input-otp": 4,
  item: 4,
  kbd: 4,
  label: 4,
  "native-select": 4,
  table: 4,
  toast: 4,
}

export const COMPONENT_NAV: DocsNavItem[] = [
  { title: "Accordion", href: "/docs/components/accordion" },
  { title: "Alert", href: "/docs/components/alert" },
  { title: "Alert Dialog", href: "/docs/components/alert-dialog" },
  { title: "Aspect Ratio", href: "/docs/components/aspect-ratio" },
  { title: "Avatar", href: "/docs/components/avatar" },
  { title: "Badge", href: "/docs/components/badge" },
  { title: "Breadcrumb", href: "/docs/components/breadcrumb" },
  { title: "Button", href: "/docs/components/button" },
  { title: "Button Group", href: "/docs/components/button-group" },
  { title: "Calendar", href: "/docs/components/calendar" },
  { title: "Card", href: "/docs/components/card" },
  { title: "Carousel", href: "/docs/components/carousel" },
  { title: "Chart", href: "/docs/components/chart" },
  { title: "Checkbox", href: "/docs/components/checkbox" },
  { title: "Collapsible", href: "/docs/components/collapsible" },
  { title: "Combobox", href: "/docs/components/combobox" },
  { title: "Command", href: "/docs/components/command" },
  { title: "Context Menu", href: "/docs/components/context-menu" },
  { title: "Dialog", href: "/docs/components/dialog" },
  { title: "Drawer", href: "/docs/components/drawer" },
  { title: "Dropdown Menu", href: "/docs/components/dropdown-menu" },
  { title: "Empty", href: "/docs/components/empty" },
  { title: "Field", href: "/docs/components/field" },
  { title: "Hover Card", href: "/docs/components/hover-card" },
  { title: "Input", href: "/docs/components/input" },
  { title: "Input Group", href: "/docs/components/input-group" },
  { title: "Input OTP", href: "/docs/components/input-otp" },
  { title: "Item", href: "/docs/components/item" },
  { title: "Kbd", href: "/docs/components/kbd" },
  { title: "Label", href: "/docs/components/label" },
  { title: "Menubar", href: "/docs/components/menubar" },
  {
    title: "Native Select",
    href: "/docs/components/native-select",
    badge: "Legacy",
  },
  { title: "Navbar", href: "/docs/components/navbar" },
  { title: "Navigation Menu", href: "/docs/components/navigation-menu" },
  { title: "Pagination", href: "/docs/components/pagination" },
  { title: "Popover", href: "/docs/components/popover" },
  { title: "Progress", href: "/docs/components/progress" },
  { title: "Radio Group", href: "/docs/components/radio-group" },
  { title: "Resizable", href: "/docs/components/resizable" },
  { title: "Scroll Area", href: "/docs/components/scroll-area" },
  { title: "Select", href: "/docs/components/select" },
  { title: "Separator", href: "/docs/components/separator" },
  { title: "Sheet", href: "/docs/components/sheet" },
  { title: "Sidebar", href: "/docs/components/sidebar" },
  { title: "Skeleton", href: "/docs/components/skeleton" },
  { title: "Slider", href: "/docs/components/slider" },
  { title: "Spinner", href: "/docs/components/spinner" },
  { title: "Switch", href: "/docs/components/switch" },
  { title: "Table", href: "/docs/components/table" },
  { title: "Tabs", href: "/docs/components/tabs" },
  { title: "Textarea", href: "/docs/components/textarea" },
  { title: "Toast", href: "/docs/components/toast" },
  { title: "Toggle", href: "/docs/components/toggle" },
  { title: "Toggle Group", href: "/docs/components/toggle-group" },
  { title: "Tooltip", href: "/docs/components/tooltip" },
]

export const DOCS_NAV_GROUPS: DocsNavGroup[] = [
  {
    title: "Guide",
    groupKey: "gettingStarted",
    items: GETTING_STARTED_NAV,
  },
  {
    title: "System",
    groupKey: "system",
    items: SYSTEM_NAV,
  },
  {
    title: "Components",
    groupKey: "components",
    items: COMPONENT_NAV,
  },
]
