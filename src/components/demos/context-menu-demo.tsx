"use client"

import * as React from "react"
import { CopyIcon, LayersIcon, Trash2Icon } from "lucide-react"

import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuTrigger,
} from "@/components/ui/context-menu"

export function ContextMenuDemo() {
  const [showGrid, setShowGrid] = React.useState(true)

  return (
    <ContextMenu>
      <ContextMenuTrigger className="flex h-36 w-full max-w-sm cursor-context-menu flex-col items-center justify-center gap-1 rounded-3xl border border-dashed border-border bg-background/60 text-sm text-muted-foreground backdrop-blur-sm transition-colors hover:bg-muted/30">
        <span className="font-medium text-foreground">
          Right-click anywhere here
        </span>
        <span className="text-xs">
          Inspect the frosted menu &amp; gliding hover highlight
        </span>
      </ContextMenuTrigger>
      <ContextMenuContent className="w-52">
        <ContextMenuGroup>
          <ContextMenuLabel>Layer Actions</ContextMenuLabel>
          <ContextMenuItem>
            <CopyIcon />
            Duplicate
            <ContextMenuShortcut>⌘D</ContextMenuShortcut>
          </ContextMenuItem>
          <ContextMenuItem>
            <LayersIcon />
            Bring to Front
            <ContextMenuShortcut>⌘]</ContextMenuShortcut>
          </ContextMenuItem>
        </ContextMenuGroup>
        <ContextMenuSeparator />
        <ContextMenuGroup>
          <ContextMenuCheckboxItem
            checked={showGrid}
            onCheckedChange={setShowGrid}
          >
            Show dot grid
          </ContextMenuCheckboxItem>
        </ContextMenuGroup>
        <ContextMenuSeparator />
        <ContextMenuGroup>
          <ContextMenuItem variant="destructive">
            <Trash2Icon />
            Delete Layer
            <ContextMenuShortcut>⌫</ContextMenuShortcut>
          </ContextMenuItem>
        </ContextMenuGroup>
      </ContextMenuContent>
    </ContextMenu>
  )
}
