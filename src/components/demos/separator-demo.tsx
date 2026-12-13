import { Separator } from "@/components/ui/separator"

export function SeparatorDemo() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <div className="flex flex-col gap-0.5">
        <h4 className="text-sm font-medium text-foreground">Acme Cloud Console</h4>
        <p className="text-xs text-muted-foreground">
          Unified infrastructure management for engineering teams.
        </p>
      </div>
      <Separator animated />
      <div className="flex h-5 items-center gap-3 text-xs text-muted-foreground">
        <span>Docs</span>
        <Separator orientation="vertical" animated />
        <span>API</span>
        <Separator orientation="vertical" animated />
        <span>Status</span>
      </div>
    </div>
  )
}
