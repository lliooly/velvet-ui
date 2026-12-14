"use client"

import * as React from "react"
import {
  BanIcon,
  CheckCircle2Icon,
  ShieldAlertIcon,
} from "lucide-react"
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

export type ConfirmationState =
  | "pending"
  | "approved"
  | "approved-always"
  | "denied"

interface ConfirmationContextValue {
  state: ConfirmationState
  disableMotion: boolean
}

const ConfirmationContext = React.createContext<ConfirmationContextValue>({
  state: "pending",
  disableMotion: false,
})

export function useConfirmation() {
  return React.useContext(ConfirmationContext)
}

export interface ConfirmationProps extends React.ComponentProps<"div"> {
  /** Current approval lifecycle state */
  state?: ConfirmationState
  /** Disables Velvet spring transitions */
  disableMotion?: boolean
}

function Confirmation({
  state = "pending",
  disableMotion = false,
  className,
  children,
  ...props
}: ConfirmationProps) {
  const { disabled: globalDisabled } = useVelvetMotion()
  const bouncy = useVelvetSpring("bouncy")
  const fadeTransition = useVelvetTransition({
    duration: velvetDuration.fast,
    ease: velvetEase,
  })
  const isStatic = disableMotion || globalDisabled

  const ctx = React.useMemo<ConfirmationContextValue>(
    () => ({ state, disableMotion }),
    [state, disableMotion]
  )

  const baseClassName = cn(
    "flex w-full min-w-0 flex-col gap-2.5 rounded-3xl border px-4 py-3 text-xs backdrop-blur-md transition-colors duration-200",
    state === "pending" &&
      "border-amber-500/35 bg-amber-500/[0.06] dark:border-amber-400/30 dark:bg-amber-400/[0.06]",
    (state === "approved" || state === "approved-always") &&
      "border-emerald-500/30 bg-emerald-500/[0.05] dark:border-emerald-400/25",
    state === "denied" && "border-border/75 bg-muted/40",
    className
  )

  return (
    <ConfirmationContext.Provider value={ctx}>
      {isStatic ? (
        <div
          data-slot="confirmation"
          data-state={state}
          className={baseClassName}
          {...props}
        >
          {children}
        </div>
      ) : (
        <motion.div
          data-slot="confirmation"
          data-state={state}
          initial={{ opacity: 0, y: 10, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{
            y: bouncy,
            scale: bouncy,
            opacity: fadeTransition,
          }}
          className={baseClassName}
          {...(props as React.ComponentProps<typeof motion.div>)}
        >
          {children}
        </motion.div>
      )}
    </ConfirmationContext.Provider>
  )
}

function ConfirmationHeader({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  const { state, disableMotion } = useConfirmation()
  const { disabled: globalDisabled } = useVelvetMotion()
  const snappy = useVelvetSpring("snappy")
  const isStatic = disableMotion || globalDisabled

  const icon =
    state === "approved" || state === "approved-always" ? (
      <CheckCircle2Icon className="size-4 text-emerald-600 dark:text-emerald-400" />
    ) : state === "denied" ? (
      <BanIcon className="size-4 text-muted-foreground" />
    ) : (
      <ShieldAlertIcon className="size-4 text-amber-600 dark:text-amber-400" />
    )

  return (
    <div
      data-slot="confirmation-header"
      className={cn("flex items-start gap-2.5", className)}
      {...props}
    >
      <span className="mt-0.5 inline-flex size-4 shrink-0 items-center justify-center">
        {isStatic ? (
          icon
        ) : (
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={state}
              initial={{ opacity: 0, scale: 0.55 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.55 }}
              transition={snappy}
              className="inline-flex items-center justify-center"
            >
              {icon}
            </motion.span>
          </AnimatePresence>
        )}
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">{children}</div>
    </div>
  )
}

function ConfirmationTitle({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="confirmation-title"
      className={cn("text-xs font-semibold text-foreground", className)}
      {...props}
    />
  )
}

function ConfirmationDescription({
  className,
  ...props
}: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="confirmation-description"
      className={cn("text-xs leading-relaxed text-muted-foreground", className)}
      {...props}
    />
  )
}

function ConfirmationCommand({
  className,
  ...props
}: React.ComponentProps<"pre">) {
  return (
    <pre
      data-slot="confirmation-command"
      className={cn(
        "m-0 overflow-x-auto rounded-2xl border border-border/70 bg-background/70 px-3 py-2 font-mono text-[11.5px] leading-relaxed text-foreground/95",
        className
      )}
      {...props}
    />
  )
}

function ConfirmationActions({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  const { state, disableMotion } = useConfirmation()
  const { disabled: globalDisabled } = useVelvetMotion()
  const fadeTransition = useVelvetTransition({
    duration: velvetDuration.fast,
    ease: velvetEase,
  })
  const isStatic = disableMotion || globalDisabled

  if (state !== "pending") return null

  if (isStatic) {
    return (
      <div
        data-slot="confirmation-actions"
        className={cn("flex flex-wrap items-center justify-end gap-1.5", className)}
        {...props}
      >
        {children}
      </div>
    )
  }

  return (
    <motion.div
      data-slot="confirmation-actions"
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={fadeTransition}
      className={cn("flex flex-wrap items-center justify-end gap-1.5", className)}
      {...(props as React.ComponentProps<typeof motion.div>)}
    >
      {children}
    </motion.div>
  )
}

function ConfirmationAction({
  size = "xs",
  disableMotion: localDisableMotion = false,
  ...props
}: ButtonProps) {
  const { disableMotion: rootDisableMotion } = useConfirmation()
  return (
    <Button
      type="button"
      data-slot="confirmation-action"
      size={size}
      disableMotion={localDisableMotion || rootDisableMotion}
      {...props}
    />
  )
}

function ConfirmationStatus({
  approvedLabel = "Approved — running action",
  approvedAlwaysLabel = "Always allowed for this session",
  deniedLabel = "Denied by user",
  className,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  approvedLabel?: React.ReactNode
  approvedAlwaysLabel?: React.ReactNode
  deniedLabel?: React.ReactNode
}) {
  const { state } = useConfirmation()
  if (state === "pending") return null

  const text =
    children ??
    (state === "approved-always"
      ? approvedAlwaysLabel
      : state === "approved"
        ? approvedLabel
        : deniedLabel)

  return (
    <div
      data-slot="confirmation-status"
      className={cn(
        "text-[11.5px] font-medium",
        state === "denied"
          ? "text-muted-foreground"
          : "text-emerald-700 dark:text-emerald-300",
        className
      )}
      {...props}
    >
      {text}
    </div>
  )
}

export {
  Confirmation,
  ConfirmationAction,
  ConfirmationActions,
  ConfirmationCommand,
  ConfirmationDescription,
  ConfirmationHeader,
  ConfirmationStatus,
  ConfirmationTitle,
}
