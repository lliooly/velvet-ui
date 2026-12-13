import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable"

export function ResizableDemo() {
  return (
    <div className="h-48 w-full max-w-md overflow-hidden rounded-3xl border border-border/80 bg-card/85">
      <ResizablePanelGroup orientation="horizontal">
        <ResizablePanel defaultSize={38} minSize={25}>
          <div className="flex h-full flex-col items-center justify-center gap-1 p-4 text-center">
            <span className="text-xs font-semibold text-foreground">File Tree</span>
            <span className="text-[11px] text-muted-foreground">Drag divider</span>
          </div>
        </ResizablePanel>
        <ResizableHandle withHandle />
        <ResizablePanel defaultSize={62} minSize={30}>
          <div className="flex h-full flex-col items-center justify-center gap-1 bg-muted/20 p-4 text-center">
            <span className="text-xs font-semibold text-foreground">Code Editor</span>
            <span className="text-[11px] text-muted-foreground">
              Split-pane workspace view
            </span>
          </div>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  )
}
