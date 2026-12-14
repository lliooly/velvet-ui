"use client"

import {
  InlineCitation,
  SourceItem,
  Sources,
  SourcesContent,
  SourcesTrigger,
} from "@/components/ui/sources"

const REFERENCES = [
  {
    index: 1,
    title: "Velvet Motion Architecture",
    href: "https://velvet.shishishi.cc/docs/system/motion",
    domain: "velvet.shishishi.cc",
    excerpt:
      "Four quasi-critical spring presets with timeScale calibration and automatic prefers-reduced-motion fallback.",
  },
  {
    index: 2,
    title: "Base UI Accessible Primitives",
    href: "https://base-ui.com",
    domain: "base-ui.com",
    excerpt:
      "Unstyled, accessible React components designed for composable design systems.",
  },
]

export function SourcesDemo() {
  return (
    <div className="flex w-full max-w-lg flex-col gap-4">
      <p className="text-sm leading-7 text-foreground">
        Velvet UI pairs quasi-critical spring physics
        <InlineCitation
          label={1}
          title={REFERENCES[0].title}
          href={REFERENCES[0].href}
          domain={REFERENCES[0].domain}
          excerpt={REFERENCES[0].excerpt}
        />{" "}
        with accessible Base UI primitives
        <InlineCitation
          label={2}
          title={REFERENCES[1].title}
          href={REFERENCES[1].href}
          domain={REFERENCES[1].domain}
          excerpt={REFERENCES[1].excerpt}
        />{" "}
        so AI surfaces stay calm and predictable during streaming updates.
      </p>

      <Sources defaultOpen>
        <SourcesTrigger count={REFERENCES.length} />
        <SourcesContent>
          {REFERENCES.map((ref) => (
            <SourceItem
              key={ref.index}
              index={ref.index}
              title={ref.title}
              href={ref.href}
              domain={ref.domain}
              excerpt={ref.excerpt}
            />
          ))}
        </SourcesContent>
      </Sources>
    </div>
  )
}
