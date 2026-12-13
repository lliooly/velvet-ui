import { ScrollArea } from "@/components/ui/scroll-area"

export function ScrollAreaDemo() {
  const releases = Array.from(
    { length: 16 },
    (_, i) => `v2.${16 - i}.0 — Production release`
  )

  return (
    <ScrollArea className="h-56 w-full max-w-xs rounded-3xl border border-border/80 bg-card/85 backdrop-blur-md">
      <div className="flex flex-col gap-2 p-4 pr-5">
        <h4 className="px-1 text-xs font-semibold tracking-tight text-foreground">
          Release History
        </h4>
        {releases.map((entry) => (
          <div
            key={entry}
            className="rounded-[11px] border border-border/60 bg-muted/35 px-3 py-2 font-mono text-xs text-muted-foreground"
          >
            {entry}
          </div>
        ))}
      </div>
    </ScrollArea>
  )
}
