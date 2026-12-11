import Link from "next/link"
import { ArrowRightIcon } from "lucide-react"

import { CliCommand } from "@/components/docs/cli-command"
import { CodeBlock } from "@/components/docs/code-block"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

const COMPONENTS_JSON_SNIPPET = `{
  "$schema": "https://ui.shadcn.com/schema.json",
  "style": "base-luma",
  "rsc": true,
  "tsx": true,
  "registries": {
    "@velvet": "https://velvet-ui.dev/r/{name}.json"
  }
}`

const PROVIDER_SNIPPET = `import { VelvetMotionProvider } from "@/lib/motion"

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <VelvetMotionProvider reducedMotion="user">
      {children}
    </VelvetMotionProvider>
  )
}`

export default function InstallationPage() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-10 pb-16">
      {/* Header */}
      <div className="flex flex-col gap-2">
        <Badge
          variant="outline"
          disableMotion
          className="h-5 px-2.5 font-mono text-[11px] text-muted-foreground"
        >
          Getting Started
        </Badge>
        <h1 className="text-3xl font-semibold tracking-tight text-foreground">
          Installation
        </h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          How to configure your project and add Velvet UI components via the
          shadcn CLI or manual copy.
        </p>
      </div>

      {/* Steps */}
      <div className="flex flex-col gap-8 border-l border-border pl-6">
        {/* Step 1 */}
        <section className="relative flex flex-col gap-3">
          <span className="absolute -left-[35px] flex size-6 items-center justify-center rounded-full border border-border bg-background font-mono text-xs font-medium text-foreground">
            1
          </span>
          <h2 className="text-base font-semibold text-foreground">
            Configure the Velvet Registry (Optional)
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Add the{" "}
            <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
              @velvet
            </code>{" "}
            namespace to your{" "}
            <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
              components.json
            </code>{" "}
            so you can install components with short names.
          </p>
          <CodeBlock
            code={COMPONENTS_JSON_SNIPPET}
            language="json"
            filename="components.json"
          />
        </section>

        {/* Step 2 */}
        <section className="relative flex flex-col gap-3">
          <span className="absolute -left-[35px] flex size-6 items-center justify-center rounded-full border border-border bg-background font-mono text-xs font-medium text-foreground">
            2
          </span>
          <h2 className="text-base font-semibold text-foreground">
            Install Velvet Motion Core
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            All Velvet UI components share unified spring presets and Liquid
            Glass interaction hooks from{" "}
            <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
              src/lib/motion.tsx
            </code>
            .
          </p>
          <CliCommand
            mode="shadcn-add"
            target="https://velvet-ui.dev/r/motion.json"
          />
        </section>

        {/* Step 3 */}
        <section className="relative flex flex-col gap-3">
          <span className="absolute -left-[35px] flex size-6 items-center justify-center rounded-full border border-border bg-background font-mono text-xs font-medium text-foreground">
            3
          </span>
          <h2 className="text-base font-semibold text-foreground">
            Wrap your app with VelvetMotionProvider
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Respect user reduced-motion preferences automatically and unlock
            optional global slow-motion or static toggles.
          </p>
          <CodeBlock
            code={PROVIDER_SNIPPET}
            language="tsx"
            filename="src/components/providers.tsx"
          />
        </section>

        {/* Step 4 */}
        <section className="relative flex flex-col gap-3">
          <span className="absolute -left-[35px] flex size-6 items-center justify-center rounded-full border border-border bg-background font-mono text-xs font-medium text-foreground">
            4
          </span>
          <h2 className="text-base font-semibold text-foreground">
            Add Components
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Install any component directly by URL or with the{" "}
            <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
              @velvet
            </code>{" "}
            prefix.
          </p>
          <CliCommand
            mode="shadcn-add"
            target="https://velvet-ui.dev/r/button.json"
          />
        </section>
      </div>

      {/* Next CTA */}
      <div className="flex items-center justify-between border-t border-border pt-6">
        <Link href="/docs/motion">
          <Button variant="outline">
            Explore Motion Core
            <ArrowRightIcon data-icon="inline-end" />
          </Button>
        </Link>
        <Link href="/docs/components/button">
          <Button>
            Browse Button
            <ArrowRightIcon data-icon="inline-end" />
          </Button>
        </Link>
      </div>
    </div>
  )
}
