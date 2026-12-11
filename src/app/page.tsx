import Link from "next/link"
import { ArrowRightIcon, CheckIcon, LayersIcon } from "lucide-react"

import { COMPONENT_DOCS } from "@/data/components"
import { COMPONENT_SLUGS } from "@/data/docs-nav"
import { MotionLab } from "@/components/playground/motion-lab"
import { SpringShowcase } from "@/components/playground/spring-showcase"
import { Button } from "@/components/ui/button"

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
      { name: "Dialog", done: false },
      { name: "AlertDialog", done: false },
      { name: "Sheet & Drawer", done: false },
      { name: "Popover", done: false },
      { name: "Tooltip & HoverCard", done: false },
      { name: "DropdownMenu", done: false },
      { name: "ContextMenu", done: false },
      { name: "Select & Combobox", done: false },
      { name: "Command", done: false },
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
        <div className="inline-flex w-fit items-center gap-1.5 rounded-full border border-border bg-muted/50 px-3 py-1 text-xs font-medium text-muted-foreground">
          <LayersIcon className="size-3.5" />
          Phase 1 · 13 Components · 1× / 0.5× / 0.25× Slow-Motion Lab
        </div>
        <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          Motion-crafted shadcn/ui components with a tactile, restrained feel.
        </h1>
        <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
          Built on Base UI (base-luma) and unified Motion spring physics. Browse
          any component in the sidebar to inspect live demos, slow-motion
          playback, CLI install commands, and full source code.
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
              All 13 Phase 1 components ready to preview and install via shadcn
              CLI or manual copy.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {COMPONENT_SLUGS.map((slug) => {
            const doc = COMPONENT_DOCS[slug]
            return (
              <Link
                key={slug}
                href={`/docs/components/${slug}`}
                className="group flex flex-col justify-between gap-3 rounded-2xl border border-border bg-card p-4 transition-colors hover:border-foreground/25 hover:bg-muted/30"
              >
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-foreground">
                      {doc.title}
                    </span>
                    <span className="rounded-md border border-border bg-muted/50 px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                      {doc.spring}
                    </span>
                  </div>
                  <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                    {doc.description}
                  </p>
                </div>

                <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors group-hover:text-foreground">
                  View docs
                  <ArrowRightIcon className="size-3 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            )
          })}
        </div>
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
          {ROADMAP.map((group) => (
            <div
              key={group.phase}
              className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-medium text-muted-foreground">
                  {group.phase}
                </span>
                <span className="text-xs text-muted-foreground">
                  {group.items.filter((i) => i.done).length}/
                  {group.items.length}
                </span>
              </div>
              <h3 className="text-sm font-semibold text-foreground">
                {group.title}
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {group.items.map((item) => (
                  <span
                    key={item.name}
                    className={
                      item.done
                        ? "inline-flex items-center gap-1 rounded-full border border-primary/20 bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-foreground"
                        : "inline-flex items-center rounded-full border border-border bg-muted/40 px-2.5 py-0.5 text-xs text-muted-foreground"
                    }
                  >
                    {item.done ? <CheckIcon className="size-3" /> : null}
                    {item.name}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
