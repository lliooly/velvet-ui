export type NavGroupKey =
  | "gettingStarted"
  | "system"
  | "components"
  | "aiElements"

export type NavItemKey =
  | "introduction"
  | "installation"
  | "componentsDirectory"
  | "playground"
  | "motion"
  | "progressiveBlur"
  | "darkMode"
  | "colorMode"
  | "localization"
  | "cli"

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
  {
    title: "Introduction",
    href: "/docs/introduction",
    navKey: "introduction",
  },
  {
    title: "Installation",
    href: "/docs/installation",
    navKey: "installation",
  },
  {
    title: "Components",
    href: "/docs/components",
    navKey: "componentsDirectory",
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
  {
    title: "CLI",
    href: "/docs/system/cli",
    navKey: "cli",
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
  "checkpoint",
  "code-block",
  "collapsible",
  "combobox",
  "command",
  "confirmation",
  "context",
  "context-menu",
  "conversation",
  "dialog",
  "drawer",
  "dropdown-menu",
  "empty",
  "field",
  "file-tree",
  "hover-card",
  "input",
  "input-group",
  "input-otp",
  "item",
  "kbd",
  "label",
  "menubar",
  "message",
  "model-selector",
  "native-select",
  "navbar",
  "navigation-menu",
  "pagination",
  "plan",
  "popover",
  "progress",
  "prompt-input",
  "prompt-suggestions",
  "queue",
  "radio-group",
  "reasoning",
  "resizable",
  "scroll-area",
  "select",
  "separator",
  "sheet",
  "shimmer",
  "sidebar",
  "skeleton",
  "slider",
  "sources",
  "spinner",
  "stack-trace",
  "subagent",
  "switch",
  "table",
  "tabs",
  "task",
  "terminal",
  "test-results",
  "textarea",
  "toast",
  "toggle",
  "toggle-group",
  "tool-call",
  "tooltip",
] as const

export type ComponentSlug = (typeof COMPONENT_SLUGS)[number]

export const AI_ELEMENT_SLUGS = [
  "checkpoint",
  "confirmation",
  "context",
  "conversation",
  "file-tree",
  "message",
  "model-selector",
  "plan",
  "prompt-input",
  "prompt-suggestions",
  "queue",
  "reasoning",
  "sources",
  "stack-trace",
  "subagent",
  "task",
  "terminal",
  "test-results",
  "tool-call",
] as const

export type AIElementSlug = (typeof AI_ELEMENT_SLUGS)[number]

export function isAIElementSlug(slug: string): slug is AIElementSlug {
  return (AI_ELEMENT_SLUGS as readonly string[]).includes(slug)
}

export const COMPONENT_PHASE_MAP: Record<ComponentSlug, 1 | 2 | 3 | 4 | 5> = {
  // Phase 1: Core & Form Micro-interactions (14)
  badge: 1,
  button: 1,
  checkbox: 1,
  input: 1,
  progress: 1,
  "radio-group": 1,
  shimmer: 1,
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

  // Phase 4: Feedback, Data Display & Composite (16)
  alert: 4,
  avatar: 4,
  "button-group": 4,
  calendar: 4,
  chart: 4,
  "code-block": 4,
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

  // Phase 5: AI Elements (19)
  checkpoint: 5,
  confirmation: 5,
  context: 5,
  conversation: 5,
  "file-tree": 5,
  message: 5,
  "model-selector": 5,
  plan: 5,
  "prompt-input": 5,
  "prompt-suggestions": 5,
  queue: 5,
  reasoning: 5,
  sources: 5,
  "stack-trace": 5,
  subagent: 5,
  task: 5,
  terminal: 5,
  "test-results": 5,
  "tool-call": 5,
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
  { title: "Code Block", href: "/docs/components/code-block" },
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
  { title: "Shimmer", href: "/docs/components/shimmer" },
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

export const AI_ELEMENTS_NAV: DocsNavItem[] = [
  { title: "Checkpoint", href: "/docs/components/checkpoint" },
  { title: "Confirmation", href: "/docs/components/confirmation" },
  { title: "Context", href: "/docs/components/context" },
  { title: "Conversation", href: "/docs/components/conversation" },
  { title: "File Tree", href: "/docs/components/file-tree" },
  { title: "Message", href: "/docs/components/message" },
  { title: "Model Selector", href: "/docs/components/model-selector" },
  { title: "Plan", href: "/docs/components/plan" },
  { title: "Prompt Input", href: "/docs/components/prompt-input" },
  { title: "Prompt Suggestions", href: "/docs/components/prompt-suggestions" },
  { title: "Queue", href: "/docs/components/queue" },
  { title: "Reasoning", href: "/docs/components/reasoning" },
  { title: "Sources", href: "/docs/components/sources" },
  { title: "Stack Trace", href: "/docs/components/stack-trace" },
  { title: "Subagent", href: "/docs/components/subagent" },
  { title: "Task", href: "/docs/components/task" },
  { title: "Terminal", href: "/docs/components/terminal" },
  { title: "Test Results", href: "/docs/components/test-results" },
  { title: "Tool Call", href: "/docs/components/tool-call" },
]

/** Ordered component slugs matching sidebar presentation (Components → AI Elements) */
export const ORDERED_COMPONENT_SLUGS: ComponentSlug[] = [
  ...COMPONENT_NAV.map(
    (item) => item.href.replace("/docs/components/", "") as ComponentSlug
  ),
  ...AI_ELEMENTS_NAV.map(
    (item) => item.href.replace("/docs/components/", "") as ComponentSlug
  ),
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
  {
    title: "AI Elements",
    groupKey: "aiElements",
    items: AI_ELEMENTS_NAV,
  },
]
