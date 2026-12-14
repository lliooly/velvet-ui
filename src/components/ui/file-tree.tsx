"use client"

import * as React from "react"
import {
  ChevronRightIcon,
  FileCode2Icon,
  FolderIcon,
  FolderOpenIcon,
} from "lucide-react"
import { motion } from "motion/react"

import {
  useLiquidInteraction,
  VelvetSpringCollapse,
} from "@/lib/motion"
import { cn } from "@/lib/utils"

export type FileTreeStatus = "added" | "modified" | "deleted"

interface FileTreeContextValue {
  expanded: Set<string>
  togglePath: (path: string) => void
  selectedPath?: string
  onSelect?: (path: string) => void
  disableMotion: boolean
}

const FileTreeContext = React.createContext<FileTreeContextValue>({
  expanded: new Set(),
  togglePath: () => {},
  selectedPath: undefined,
  onSelect: undefined,
  disableMotion: false,
})

export function useFileTree() {
  return React.useContext(FileTreeContext)
}

export interface FileTreeProps
  extends Omit<React.ComponentProps<"div">, "onSelect"> {
  /** Initially expanded folder paths */
  defaultExpanded?: string[]
  /** Currently selected file/folder path */
  selectedPath?: string
  /** Callback when a file or folder is selected */
  onSelect?: (path: string) => void
  disableMotion?: boolean
}

function FileTree({
  defaultExpanded = [],
  selectedPath: controlledSelected,
  onSelect,
  disableMotion = false,
  className,
  children,
  ...props
}: FileTreeProps) {
  const [expanded, setExpanded] = React.useState<Set<string>>(
    () => new Set(defaultExpanded)
  )
  const [uncontrolledSelected, setUncontrolledSelected] = React.useState<
    string | undefined
  >(controlledSelected)

  const selectedPath =
    controlledSelected !== undefined ? controlledSelected : uncontrolledSelected

  const togglePath = React.useCallback((path: string) => {
    setExpanded((prev) => {
      const next = new Set(prev)
      if (next.has(path)) {
        next.delete(path)
      } else {
        next.add(path)
      }
      return next
    })
  }, [])

  const handleSelect = React.useCallback(
    (path: string) => {
      if (controlledSelected === undefined) {
        setUncontrolledSelected(path)
      }
      onSelect?.(path)
    },
    [controlledSelected, onSelect]
  )

  const ctx = React.useMemo<FileTreeContextValue>(
    () => ({
      expanded,
      togglePath,
      selectedPath,
      onSelect: handleSelect,
      disableMotion,
    }),
    [expanded, togglePath, selectedPath, handleSelect, disableMotion]
  )

  return (
    <FileTreeContext.Provider value={ctx}>
      <div
        role="tree"
        data-slot="file-tree"
        className={cn(
          "flex w-full min-w-0 flex-col gap-0.5 text-xs select-none",
          className
        )}
        {...props}
      >
        {children}
      </div>
    </FileTreeContext.Provider>
  )
}

export interface FileTreeFolderProps extends React.ComponentProps<"div"> {
  /** Unique folder path used to track expanded state */
  path: string
  /** Display folder name */
  name: string
  /** Optional count badge or metadata */
  meta?: React.ReactNode
}

function FileTreeFolder({
  path,
  name,
  meta,
  className,
  children,
  ...props
}: FileTreeFolderProps) {
  const { expanded, togglePath, disableMotion } = useFileTree()
  const isOpen = expanded.has(path)

  const liquid = useLiquidInteraction({
    disabled: disableMotion,
    pressScale: 1.012,
    maxDrag: 3,
    dragFactor: 0.1,
    sheenSize: 140,
    sheenOpacity: 0.14,
  })

  const rowClassName = cn(
    "relative flex w-full cursor-pointer items-center justify-between gap-2 overflow-hidden rounded-xl px-2 py-1.5 text-left text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
  )

  const rowBody = (
    <>
      <span className="relative z-10 flex min-w-0 items-center gap-1.5">
        <ChevronRightIcon
          className={cn(
            "size-3.5 shrink-0 opacity-70 transition-transform duration-200",
            isOpen && "rotate-90"
          )}
        />
        {isOpen ? (
          <FolderOpenIcon className="size-3.5 shrink-0 text-primary/80" />
        ) : (
          <FolderIcon className="size-3.5 shrink-0 text-muted-foreground" />
        )}
        <span className="truncate font-mono text-xs font-medium text-foreground/90">
          {name}
        </span>
      </span>
      {meta ? (
        <span className="relative z-10 shrink-0 font-mono text-[10.5px] text-muted-foreground">
          {meta}
        </span>
      ) : null}
    </>
  )

  return (
    <div
      role="treeitem"
      aria-expanded={isOpen}
      aria-selected={false}
      data-slot="file-tree-folder"
      data-open={isOpen ? "true" : "false"}
      className={cn("flex flex-col", className)}
      {...props}
    >
      {liquid.isStatic ? (
        <button
          type="button"
          onClick={() => togglePath(path)}
          className={rowClassName}
        >
          {rowBody}
        </button>
      ) : (
        <motion.button
          type="button"
          style={liquid.motionStyle}
          onPointerEnter={liquid.handlers.onPointerEnter}
          onPointerMove={liquid.handlers.onPointerMove}
          onPointerLeave={liquid.handlers.onPointerLeave}
          onPointerDown={liquid.handlers.onPointerDown}
          onClick={() => togglePath(path)}
          className={rowClassName}
        >
          {liquid.isActive ? (
            <motion.span
              aria-hidden="true"
              style={liquid.sheenStyle}
              className="pointer-events-none absolute inset-0 rounded-[inherit]"
            />
          ) : null}
          {rowBody}
        </motion.button>
      )}

      <VelvetSpringCollapse open={isOpen} spring="bouncy" disableMotion={disableMotion}>
        <div
          role="group"
          className="ml-3.5 flex flex-col gap-0.5 border-l border-border/70 py-0.5 pl-2.5"
        >
          {children}
        </div>
      </VelvetSpringCollapse>
    </div>
  )
}

const STATUS_BADGE: Record<
  FileTreeStatus,
  { code: string; className: string }
> = {
  added: {
    code: "A",
    className: "text-emerald-600 dark:text-emerald-400",
  },
  modified: {
    code: "M",
    className: "text-amber-600 dark:text-amber-400",
  },
  deleted: {
    code: "D",
    className: "text-destructive",
  },
}

export interface FileTreeFileProps extends React.ComponentProps<"button"> {
  /** Unique file path */
  path: string
  /** Display file name */
  name: string
  /** Optional leading file-type icon */
  icon?: React.ReactNode
  /** Optional git-style change marker */
  status?: FileTreeStatus
  /** Optional added line count */
  additions?: number
  /** Optional removed line count */
  deletions?: number
}

function FileTreeFile({
  path,
  name,
  icon,
  status,
  additions,
  deletions,
  className,
  onClick,
  ...props
}: FileTreeFileProps) {
  const { selectedPath, onSelect, disableMotion } = useFileTree()
  const isSelected = selectedPath === path

  const liquid = useLiquidInteraction({
    disabled: disableMotion,
    pressScale: 1.012,
    maxDrag: 3,
    dragFactor: 0.1,
    sheenSize: 140,
    sheenOpacity: 0.14,
  })

  const rowClassName = cn(
    "relative flex w-full cursor-pointer items-center justify-between gap-2 overflow-hidden rounded-xl px-2 py-1.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
    isSelected
      ? "bg-muted/80 text-foreground"
      : "text-muted-foreground hover:bg-muted/55 hover:text-foreground",
    className
  )

  const badge = status ? STATUS_BADGE[status] : null

  const body = (
    <>
      <span className="relative z-10 flex min-w-0 items-center gap-1.5">
        <span className="inline-flex shrink-0 items-center text-muted-foreground [&>svg]:size-3.5">
          {icon ?? <FileCode2Icon />}
        </span>
        <span
          className={cn(
            "truncate font-mono text-xs",
            status === "deleted" && "line-through opacity-70"
          )}
        >
          {name}
        </span>
      </span>

      <span className="relative z-10 flex shrink-0 items-center gap-2 font-mono text-[11px] tabular-nums">
        {additions !== undefined || deletions !== undefined ? (
          <span className="inline-flex items-center gap-1">
            {additions !== undefined ? (
              <span className="text-emerald-600 dark:text-emerald-400">
                +{additions}
              </span>
            ) : null}
            {deletions !== undefined ? (
              <span className="text-destructive">-{deletions}</span>
            ) : null}
          </span>
        ) : null}
        {badge ? (
          <span className={cn("font-semibold", badge.className)}>
            {badge.code}
          </span>
        ) : null}
      </span>
    </>
  )

  if (liquid.isStatic) {
    return (
      <button
        type="button"
        role="treeitem"
        aria-selected={isSelected}
        data-slot="file-tree-file"
        data-selected={isSelected ? "true" : "false"}
        onClick={(e) => {
          onSelect?.(path)
          onClick?.(e)
        }}
        className={rowClassName}
        {...props}
      >
        {body}
      </button>
    )
  }

  return (
    <motion.button
      type="button"
      role="treeitem"
      aria-selected={isSelected}
      data-slot="file-tree-file"
      data-selected={isSelected ? "true" : "false"}
      style={liquid.motionStyle}
      onPointerEnter={liquid.handlers.onPointerEnter}
      onPointerMove={liquid.handlers.onPointerMove}
      onPointerLeave={liquid.handlers.onPointerLeave}
      onPointerDown={liquid.handlers.onPointerDown}
      onClick={(e) => {
        onSelect?.(path)
        onClick?.(e)
      }}
      className={rowClassName}
      {...(props as React.ComponentProps<typeof motion.button>)}
    >
      {liquid.isActive ? (
        <motion.span
          aria-hidden="true"
          style={liquid.sheenStyle}
          className="pointer-events-none absolute inset-0 rounded-[inherit]"
        />
      ) : null}
      {body}
    </motion.button>
  )
}

export { FileTree, FileTreeFile, FileTreeFolder }
