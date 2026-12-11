import Link from "next/link"
import { ArrowRightIcon, CheckIcon, LayersIcon } from "lucide-react"

import { COMPONENT_DOCS } from "@/data/components"
import { COMPONENT_NAV, COMPONENT_SLUGS } from "@/data/docs-nav"
import {
  ComponentDirectory,
  type DirectoryItem,
} from "@/components/docs/component-directory"
import { MotionLab } from "@/components/playground/motion-lab"
import { SpringShowcase } from "@/components/playground/spring-showcase"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"

const PHASE2_SLUGS = new Set(
  COMPONENT_NAV.filter((item) => item.badge === "New").map((item) =>
    item.href.replace("/docs/components/", "")
  )
)

const DIRECTORY_ITEMS: DirectoryItem[] = COMPONENT_SLUGS.map((slug) => {
  const doc = COMPONENT_DOCS[slug]
  return {
    slug,
    title: doc.title,
    description: doc.description,
    spring: doc.spring,
    phase: PHASE2_SLUGS.has(slug) ? 2 : 1,
  }
})

const ROADMAP = [
  {
    phase: "Phase 1",
    title: "Core & Form Micro-interactions",
    items: [
      { name: "Button", done: true },
      { name: "Switch", done: true },
      { name: "Checkbox", done: true },
      { name: "RadioGroup", done: true },
      { name: "Toggle & ToggleGroup", done: true },
      { name: "Slider", done: true },
      { name: "Input & Textarea", done: true },
      { name: "Badge & Progress", done: true },
      { name: "Skeleton & Spinner", done: true },
    ],
  },
  {
    phase: "Phase 2",
    title: "Overlays & Popups",
    items: [
      { name: "Dialog", done: true },
      { name: "AlertDialog", done: true },
      { name: "Sheet & Drawer", done: true },
      { name: "Popover", done: true },
      { name: "Tooltip & HoverCard", done: true },
      { name: "DropdownMenu", done: true },
      { name: "ContextMenu", done: true },
      { name: "Select & Combobox", done: true },
      { name: "Command", done: true },
    ],
  },
  {
    phase: "Phase 3",
    title: "Navigation & Containers",
    items: [
      { name: "Tabs", done: false },
      { name: "Accordion", done: false },
      { name: "Collapsible", done: false },
      { name: "NavigationMenu", done: false },
      { name: "Menubar & Sidebar", done: false },
      { name: "Breadcrumb & Pagination", done: false },
      { name: "Card & Carousel", done: false },
      { name: "Resizable & ScrollArea", done: false },
    ],
  },
  {
    phase: "Phase 4",
    title: "Feedback & Data Display",
    items: [
      { name: "Toast (Base UI)", done: false },
      { name: "Alert", done: false },
      { name: "Avatar", done: false },
      { name: "Calendar & DatePicker", done: false },
      { name: "InputOTP", done: false },
      { name: "Table & Chart", done: false },
      { name: "Field & InputGroup", done: false },
      { name: "Empty, Item & Kbd", done: false },
    ],
  },
] as const

export default function HomePage() {
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-12 pb-16">
      {/* Hero */}
      <section className="flex max-w-2xl flex-col gap-4">
        <Badge
          variant="outline"
          disableMotion
          className="h-6 gap-1.5 px-3 text-xs text-muted-foreground"
        >
          <LayersIcon className="size-3.5" />
          Phase 1 &amp; 2 · 25 Components · 1× / 0.5× / 0.25× Slow-Motion Lab
        </Badge>
        <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          Motion-crafted shadcn/ui components with a tactile, restrained feel.
        </h1>
        <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
          Built on Base UI (base-luma) and unified Motion spring physics. Browse
          any component in the sidebar or press{" "}
          <kbd className="rounded-full border border-border bg-muted/60 px-1.5 py-0.5 font-mono text-[11px] text-foreground">
            ⌘K
          </kbd>{" "}
          to inspect live demos, slow-motion playback, CLI install commands, and
          full source code.
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <Link href="/docs/installation">
            <Button>
              Get Started
              <ArrowRightIcon data-icon="inline-end" />
            </Button>
          </Link>
          <Link href="/docs/components/button">
            <Button variant="outline">Browse Components</Button>
          </Link>
          <Link href="/docs/playground">
            <Button variant="ghost">All-in-One Lab</Button>
          </Link>
        </div>
      </section>

      {/* Component Directory Grid */}
      <section className="flex flex-col gap-4">
        <div className="flex items-end justify-between gap-2">
          <div className="flex flex-col gap-1">
            <h2 className="text-lg font-semibold tracking-tight text-foreground">
              Components
            </h2>
            <p className="text-sm text-muted-foreground">
              All 25 Phase 1 &amp; 2 components ready to preview and install via
              shadcn CLI or manual copy.
            </p>
          </div>
        </div>

        <ComponentDirectory items={DIRECTORY_ITEMS} />
      </section>

      {/* Spring Physics Lab */}
      <section className="flex flex-col gap-3">
        <div className="flex flex-col gap-1">
          <h2 className="text-lg font-semibold tracking-tight text-foreground">
            Unified Spring Physics
          </h2>
          <p className="text-sm text-muted-foreground">
            Every Velvet UI component shares four calibrated spring presets.
          </p>
        </div>

        <MotionLab
          title="Velvet Spring Presets"
          description="Use 0.25× slow-motion to inspect how each spring settles without excessive wobble."
          spring="velvet"
        >
          <SpringShowcase />
        </MotionLab>
      </section>

      {/* Phased Roadmap */}
      <section className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <h2 className="text-lg font-semibold tracking-tight text-foreground">
            Component Transformation Roadmap
          </h2>
          <p className="text-sm text-muted-foreground">
            All shadcn/ui components redesigned in 4 focused phases.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {ROADMAP.map((group) => {
            const doneCount = group.items.filter((i) => i.done).length
            const percent = Math.round((doneCount / group.items.length) * 100)
            return (
              <div
                key={group.phase}
                className="flex flex-col gap-3.5 rounded-3xl border border-border/80 bg-card/85 p-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <Badge
                    variant={percent === 100 ? "secondary" : "outline"}
                    disableMotion
                    className="font-mono text-[10.5px]"
                  >
                    {group.phase}
                  </Badge>
                  <span className="font-mono text-xs text-muted-foreground">
                    {doneCount}/{group.items.length}
                  </span>
                </div>
                <h3 className="text-sm font-semibold text-foreground">
                  {group.title}
                </h3>
                <Progress value={percent} className="gap-0" />
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {group.items.map((item) => (
                    <Badge
                      key={item.name}
                      variant={item.done ? "secondary" : "outline"}
                      disableMotion
                      className={
                        item.done
                          ? "h-6 gap-1 px-2.5 text-xs font-medium text-foreground"
                          : "h-6 px-2.5 text-xs font-normal text-muted-foreground"
                      }
                    >
                      {item.done ? <CheckIcon className="size-3" /> : null}
                      {item.name}
                    </Badge>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}
