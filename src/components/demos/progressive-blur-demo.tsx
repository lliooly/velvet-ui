"use client"

import * as React from "react"

import { ProgressiveBlur } from "@/components/ui/progressive-blur"
import { Slider } from "@/components/ui/slider"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"

export function ProgressiveBlurDemo() {
  const [mode, setMode] = React.useState<"top" | "bottom" | "both">("both")
  const [blur, setBlur] = React.useState(20)

  const feedItems = [
    { version: "v2.14.0", title: "Edge KV read replicas", accent: "from-sky-500/25 to-indigo-500/10" },
    { version: "v2.13.4", title: "Zero-downtime Postgres failover", accent: "from-emerald-500/25 to-teal-500/10" },
    { version: "v2.13.0", title: "Automated PR preview branches", accent: "from-violet-500/25 to-purple-500/10" },
    { version: "v2.12.2", title: "SAML SSO & SCIM directory sync", accent: "from-amber-500/25 to-orange-500/10" },
    { version: "v2.11.0", title: "Real-time distributed trace viewer", accent: "from-rose-500/25 to-pink-500/10" },
    { version: "v2.10.5", title: "Custom webhook retry backoff", accent: "from-cyan-500/25 to-blue-500/10" },
  ]

  return (
    <div className="flex w-full flex-col">
      {/* Interactive Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border/70 bg-muted/20 px-5 py-3">
        <Tabs
          value={mode}
          onValueChange={(v) => setMode(v as "top" | "bottom" | "both")}
        >
          <TabsList className="h-8 p-0.5">
            <TabsTrigger value="top" className="px-3 py-0 text-xs">
              Top
            </TabsTrigger>
            <TabsTrigger value="bottom" className="px-3 py-0 text-xs">
              Bottom
            </TabsTrigger>
            <TabsTrigger value="both" className="px-3 py-0 text-xs">
              Top &amp; Bottom
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="flex w-48 items-center gap-3">
          <span className="shrink-0 font-mono text-xs text-muted-foreground">
            Blur {blur}px
          </span>
          <Slider
            min={8}
            max={32}
            step={2}
            value={blur}
            onValueChange={(v) => setBlur(v as number)}
            formatValue={(v) => `${v}px`}
          />
        </div>
      </div>

      {/* Scrollable Surface with ProgressiveBlur Overlays */}
      <div className="relative h-[380px] w-full overflow-hidden bg-background">
        {mode === "top" || mode === "both" ? (
          <ProgressiveBlur
            direction="top"
            blur={blur}
            className="z-10 h-24"
          />
        ) : null}

        {mode === "bottom" || mode === "both" ? (
          <ProgressiveBlur
            direction="bottom"
            blur={blur}
            className="z-10 h-24"
          />
        ) : null}

        <div className="no-scrollbar h-full overflow-y-auto px-6 py-14">
          <div className="mx-auto grid max-w-xl grid-cols-1 gap-3.5 sm:grid-cols-2">
            {feedItems.map((item) => (
              <div
                key={item.version}
                className={`flex flex-col gap-1.5 rounded-3xl border border-border/75 bg-gradient-to-br ${item.accent} p-4`}
              >
                <span className="font-mono text-[11px] font-medium text-muted-foreground">
                  {item.version}
                </span>
                <span className="text-sm font-semibold text-foreground">
                  {item.title}
                </span>
                <span className="text-xs text-muted-foreground">
                  Scroll smoothly past the top and bottom edges to inspect the
                  stepped blur fade.
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
