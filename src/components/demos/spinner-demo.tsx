import { Spinner } from "@/components/ui/spinner"

export function SpinnerDemo() {
  return (
    <div className="flex items-center gap-6">
      <div className="flex flex-col items-center gap-1.5">
        <Spinner className="size-3.5" />
        <span className="font-mono text-[10px] text-muted-foreground">sm</span>
      </div>
      <div className="flex flex-col items-center gap-1.5">
        <Spinner className="size-5" />
        <span className="font-mono text-[10px] text-muted-foreground">md</span>
      </div>
      <div className="flex flex-col items-center gap-1.5">
        <Spinner className="size-7" />
        <span className="font-mono text-[10px] text-muted-foreground">lg</span>
      </div>
    </div>
  )
}
