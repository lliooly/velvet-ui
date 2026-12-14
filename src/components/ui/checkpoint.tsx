"use client"

import * as React from "react"
import { BookmarkIcon, CheckIcon, RotateCcwIcon } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import {
  useVelvetMotion,
  useVelvetSpring,
  useVelvetTransition,
  velvetDuration,
  velvetEase,
} from "@/lib/motion"
import { cn } from "@/lib/utils"
import { Button, type ButtonProps } from "@/components/ui/button"

interface CheckpointContextValue {
  disableMotion: boolean
}

const CheckpointContext = React.createContext<CheckpointContextValue>({
  disableMotion: false,
})

export interface CheckpointProps extends React.ComponentProps<"div"> {
  /** Disables Velvet entrance and restore feedback animations */
  disableMotion?: boolean
}

function Checkpoint({
  disableMotion = false,
  className,
  children,
  ...props
}: CheckpointProps) {
  const { disabled: globalDisabled } = useVelvetMotion()
  const gentle = useVelvetSpring("gentle")
  const fadeTransition = useVelvetTransition({
    duration: velvetDuration.fast,
    ease: velvetEase,
  })
  const isStatic = disableMotion || globalDisabled

  const ctx = React.useMemo<CheckpointContextValue>(
    () => ({ disableMotion }),
    [disableMotion]
  )

  const baseClassName = cn(
    "group/checkpoint relative flex w-full items-center gap-2.5 py-1 text-xs text-muted-foreground",
    className
  )

  return (
    <CheckpointContext.Provider value={ctx}>
      {isStatic ? (
        <div data-slot="checkpoint" className={baseClassName} {...props}>
          <div className="h-px flex-1 bg-border/75" />
          <div className="flex shrink-0 items-center gap-1.5">{children}</div>
          <div className="h-px flex-1 bg-border/75" />
        </div>
      ) : (
        <motion.div
          data-slot="checkpoint"
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ y: gentle, opacity: fadeTransition }}
          className={baseClassName}
          {...(props as React.ComponentProps<typeof motion.div>)}
        >
          <div className="h-px flex-1 bg-border/75 transition-colors group-hover/checkpoint:bg-border" />
          <div className="flex shrink-0 items-center gap-1.5">{children}</div>
          <div className="h-px flex-1 bg-border/75 transition-colors group-hover/checkpoint:bg-border" />
        </motion.div>
      )}
    </CheckpointContext.Provider>
  )
}

function CheckpointIcon({
  className,
  children,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="checkpoint-icon"
      className={cn(
        "inline-flex shrink-0 items-center justify-center text-muted-foreground/80 [&>svg]:size-3.5",
        className
      )}
      {...props}
    >
      {children ?? <BookmarkIcon />}
    </span>
  )
}

function CheckpointLabel({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="checkpoint-label"
      className={cn("text-[11.5px] font-medium text-muted-foreground", className)}
      {...props}
    />
  )
}

export interface CheckpointTriggerProps extends ButtonProps {
  /** Label shown after clicking restore (for brief confirmation feedback) */
  restoredLabel?: string
  /** Duration in ms to show the restored checkmark state */
  restoredDuration?: number
}

function CheckpointTrigger({
  restoredLabel = "Restored",
  restoredDuration = 1600,
  variant = "ghost",
  size = "xs",
  className,
  onClick,
  children = "Restore",
  disableMotion: localDisableMotion = false,
  ...props
}: CheckpointTriggerProps) {
  const { disableMotion: rootDisableMotion } =
    React.useContext(CheckpointContext)
  const { disabled: globalDisabled } = useVelvetMotion()
  const micro = useVelvetSpring("micro")
  const isStatic = localDisableMotion || rootDisableMotion || globalDisabled

  const [restored, setRestored] = React.useState(false)
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  React.useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [])

  const handleClick: NonNullable<ButtonProps["onClick"]> = (e) => {
    setRestored(true)
    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => setRestored(false), restoredDuration)
    onClick?.(e)
  }

  return (
    <Button
      type="button"
      data-slot="checkpoint-trigger"
      data-restored={restored ? "true" : "false"}
      variant={variant}
      size={size}
      disableMotion={localDisableMotion || rootDisableMotion}
      onClick={handleClick}
      className={cn(
        "h-6 rounded-full px-2 text-[11px] text-muted-foreground hover:text-foreground",
        restored && "text-emerald-600 dark:text-emerald-400",
        className
      )}
      {...props}
    >
      {isStatic ? (
        <>
          {restored ? (
            <CheckIcon className="size-3" />
          ) : (
            <RotateCcwIcon className="size-3" />
          )}
          <span>{restored ? restoredLabel : children}</span>
        </>
      ) : (
        <AnimatePresence mode="wait" initial={false}>
          {restored ? (
            <motion.span
              key="restored"
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.7 }}
              transition={micro}
              className="inline-flex items-center gap-1"
            >
              <CheckIcon className="size-3" />
              <span>{restoredLabel}</span>
            </motion.span>
          ) : (
            <motion.span
              key="idle"
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.7 }}
              transition={micro}
              className="inline-flex items-center gap-1"
            >
              <RotateCcwIcon className="size-3" />
              <span>{children}</span>
            </motion.span>
          )}
        </AnimatePresence>
      )}
    </Button>
  )
}

export { Checkpoint, CheckpointIcon, CheckpointLabel, CheckpointTrigger }
