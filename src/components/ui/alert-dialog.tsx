"use client"

import * as React from "react"
import { AlertDialog as AlertDialogPrimitive } from "@base-ui/react/alert-dialog"
import { AnimatePresence, LayoutGroup, motion } from "motion/react"

import {
  VelvetLayoutGuard,
  useVelvetMotion,
  useVelvetSpring,
  useVelvetTransition,
  velvetEase,
} from "@/lib/motion"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

interface AlertDialogContextValue {
  open: boolean
  isMorphing: boolean
  morphId: string
  hasTrigger: boolean
  registerTrigger: () => void
  triggerSize: { width: number; height: number } | null
  captureTriggerSize: (el: HTMLElement | null) => void
}

const AlertDialogContext = React.createContext<AlertDialogContextValue>({
  open: false,
  isMorphing: false,
  morphId: "velvet-alert-dialog",
  hasTrigger: false,
  registerTrigger: () => {},
  triggerSize: null,
  captureTriggerSize: () => {},
})

function AlertDialog({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  children,
  ...props
}: AlertDialogPrimitive.Root.Props) {
  const { timeScale, disabled: globalDisabled } = useVelvetMotion()
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen)
  const [hasTrigger, setHasTrigger] = React.useState(false)
  const [triggerSize, setTriggerSize] = React.useState<{
    width: number
    height: number
  } | null>(null)

  const morphId = React.useId()
  const isControlled = controlledOpen !== undefined
  const open = isControlled ? controlledOpen : uncontrolledOpen

  const [prevOpen, setPrevOpen] = React.useState(open)
  const [isMorphing, setIsMorphing] = React.useState(false)

  if (open !== prevOpen) {
    setPrevOpen(open)
    setIsMorphing(true)
  }

  React.useEffect(() => {
    if (!isMorphing || open) return
    const ms = globalDisabled ? 0 : Math.round(520 / Math.max(0.25, timeScale))
    const timer = setTimeout(() => setIsMorphing(false), ms)
    return () => clearTimeout(timer)
  }, [isMorphing, open, globalDisabled, timeScale])

  const registerTrigger = React.useCallback(() => {
    setHasTrigger(true)
  }, [])

  const captureTriggerSize = React.useCallback((el: HTMLElement | null) => {
    if (!el) return
    const rect = el.getBoundingClientRect()
    if (rect.width > 0 && rect.height > 0) {
      setTriggerSize({ width: rect.width, height: rect.height })
    }
  }, [])

  return (
    <LayoutGroup id={`alert-dialog-group-${morphId}`} inherit={false}>
      <AlertDialogContext.Provider
        value={{
          open,
          isMorphing,
          morphId: `alert-dialog-morph-${morphId}`,
          hasTrigger,
          registerTrigger,
          triggerSize,
          captureTriggerSize,
        }}
      >
        <AlertDialogPrimitive.Root
          data-slot="alert-dialog"
          open={open}
          onOpenChange={(nextOpen, details) => {
            if (!isControlled) setUncontrolledOpen(nextOpen)
            onOpenChange?.(nextOpen, details)
          }}
          {...props}
        >
          {children}
        </AlertDialogPrimitive.Root>
      </AlertDialogContext.Provider>
    </LayoutGroup>
  )
}

function AlertDialogTrigger({
  className,
  onPointerDown,
  onClick,
  onKeyDown,
  ...props
}: AlertDialogPrimitive.Trigger.Props) {
  const {
    open,
    isMorphing,
    morphId,
    registerTrigger,
    triggerSize,
    captureTriggerSize,
  } = React.useContext(AlertDialogContext)
  const { disabled: globalDisabled } = useVelvetMotion()
  const gentle = useVelvetSpring("gentle")
  const wrapperRef = React.useRef<HTMLDivElement | null>(null)

  React.useEffect(() => {
    registerTrigger()
    captureTriggerSize(wrapperRef.current)
  }, [registerTrigger, captureTriggerSize])

  if (open && !globalDisabled) {
    return (
      <span
        aria-hidden="true"
        style={
          triggerSize
            ? { width: triggerSize.width, height: triggerSize.height }
            : undefined
        }
        className="inline-flex shrink-0"
      />
    )
  }

  return (
    <motion.div
      ref={wrapperRef}
      layoutId={globalDisabled ? undefined : morphId}
      style={{ borderRadius: 18 }}
      transition={globalDisabled || !isMorphing ? { duration: 0 } : gentle}
      className="relative z-40 inline-flex"
    >
      <AlertDialogPrimitive.Trigger
        data-slot="alert-dialog-trigger"
        onPointerDown={(e) => {
          captureTriggerSize(wrapperRef.current)
          onPointerDown?.(e)
        }}
        onClick={(e) => {
          captureTriggerSize(wrapperRef.current)
          onClick?.(e)
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            captureTriggerSize(wrapperRef.current)
          }
          onKeyDown?.(e)
        }}
        className={className}
        {...props}
      />
    </motion.div>
  )
}

function AlertDialogPortal({ ...props }: AlertDialogPrimitive.Portal.Props) {
  return (
    <AlertDialogPrimitive.Portal data-slot="alert-dialog-portal" {...props} />
  )
}

function AlertDialogOverlay({
  className,
  ...props
}: AlertDialogPrimitive.Backdrop.Props) {
  const { disabled: globalDisabled } = useVelvetMotion()
  const fadeTransition = useVelvetTransition({
    duration: 0.28,
    ease: velvetEase,
  })

  return (
    <AlertDialogPrimitive.Backdrop
      data-slot="alert-dialog-overlay"
      render={
        <motion.div
          initial={globalDisabled ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={globalDisabled ? undefined : { opacity: 0 }}
          transition={globalDisabled ? { duration: 0 } : fadeTransition}
        />
      }
      className={cn(
        "fixed inset-0 isolate z-50 bg-black/32 will-change-[opacity] transform-gpu supports-backdrop-filter:backdrop-blur-sm",
        className
      )}
      {...props}
    />
  )
}

function AlertDialogMorphPopup({
  morphId,
  size,
  className,
  children,
  ...props
}: AlertDialogPrimitive.Popup.Props & {
  morphId: string
  size: "default" | "sm"
}) {
  const { timeScale } = useVelvetMotion()
  const gentle = useVelvetSpring("gentle")
  const contentFade = useVelvetTransition({
    duration: 0.22,
    delay: 0.06,
    ease: velvetEase,
  })
  const [morphSettled, setMorphSettled] = React.useState(false)

  React.useEffect(() => {
    const fallbackMs = Math.round(460 / Math.max(0.25, timeScale))
    const timer = setTimeout(() => setMorphSettled(true), fallbackMs)
    return () => clearTimeout(timer)
  }, [timeScale])

  return (
    <div className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center p-4">
      <AlertDialogPrimitive.Popup
        data-slot="alert-dialog-content"
        data-size={size}
        render={
          <motion.div
            layoutId={morphId}
            style={{ borderRadius: 28 }}
            transition={gentle}
            onLayoutAnimationComplete={() => setMorphSettled(true)}
          />
        }
        className={cn(
          "group/alert-dialog-content pointer-events-auto relative grid w-full gap-6 overflow-hidden rounded-4xl bg-popover/88 p-6 text-popover-foreground shadow-2xl ring-1 ring-foreground/8 backdrop-blur-lg will-change-transform transform-gpu outline-none data-[size=default]:max-w-xs data-[size=sm]:max-w-xs data-[size=default]:sm:max-w-md dark:bg-popover/84 dark:ring-white/12",
          className
        )}
        {...props}
      >
        <VelvetLayoutGuard locked={!morphSettled}>
          <motion.div
            layoutRoot
            initial={{ opacity: 0 }}
            animate={{
              opacity: 1,
              transition: contentFade,
            }}
            className="grid gap-6"
          >
            {children}
          </motion.div>
        </VelvetLayoutGuard>
      </AlertDialogPrimitive.Popup>
    </div>
  )
}

function AlertDialogContent({
  className,
  size = "default",
  disableMotion = false,
  children,
  ...props
}: AlertDialogPrimitive.Popup.Props & {
  size?: "default" | "sm"
  disableMotion?: boolean
}) {
  const { open, morphId, hasTrigger } = React.useContext(AlertDialogContext)
  const { disabled: globalDisabled } = useVelvetMotion()
  const gentle = useVelvetSpring("gentle")
  const fallbackExit = useVelvetTransition({
    duration: 0.18,
    ease: velvetEase,
  })

  const isStatic = disableMotion || globalDisabled
  const useMorph = !isStatic && hasTrigger

  return (
    <AlertDialogPortal keepMounted>
      <AnimatePresence>
        {open ? <AlertDialogOverlay key="alert-dialog-overlay" /> : null}
      </AnimatePresence>

      {useMorph ? (
        open ? (
          <AlertDialogMorphPopup
            morphId={morphId}
            size={size}
            className={className}
            {...props}
          >
            {children}
          </AlertDialogMorphPopup>
        ) : null
      ) : (
        <AnimatePresence>
          {open ? (
            <motion.div
              key="alert-dialog-fallback-wrap"
              layoutRoot
              className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center p-4"
            >
              <AlertDialogPrimitive.Popup
                data-slot="alert-dialog-content"
                data-size={size}
                render={
                  <motion.div
                    initial={
                      isStatic
                        ? false
                        : { opacity: 0, scale: 0.93, y: 10, filter: "blur(6px)" }
                    }
                    animate={{
                      opacity: 1,
                      scale: 1,
                      y: 0,
                      filter: "blur(0px)",
                    }}
                    exit={
                      isStatic
                        ? undefined
                        : {
                            opacity: 0,
                            scale: 0.95,
                            y: 6,
                            filter: "blur(4px)",
                            transition: fallbackExit,
                          }
                    }
                    transition={isStatic ? { duration: 0 } : gentle}
                  />
                }
                className={cn(
                  "group/alert-dialog-content pointer-events-auto relative grid w-full gap-6 overflow-hidden rounded-4xl bg-popover/88 p-6 text-popover-foreground shadow-2xl ring-1 ring-foreground/8 backdrop-blur-lg will-change-transform transform-gpu outline-none data-[size=default]:max-w-xs data-[size=sm]:max-w-xs data-[size=default]:sm:max-w-md dark:bg-popover/84 dark:ring-white/12",
                  className
                )}
                {...props}
              >
                {children}
              </AlertDialogPrimitive.Popup>
            </motion.div>
          ) : null}
        </AnimatePresence>
      )}
    </AlertDialogPortal>
  )
}

function AlertDialogHeader({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-dialog-header"
      className={cn(
        "grid grid-rows-[auto_1fr] place-items-center gap-1.5 text-center has-data-[slot=alert-dialog-media]:grid-rows-[auto_auto_1fr] has-data-[slot=alert-dialog-media]:gap-x-6 sm:group-data-[size=default]/alert-dialog-content:place-items-start sm:group-data-[size=default]/alert-dialog-content:text-left sm:group-data-[size=default]/alert-dialog-content:has-data-[slot=alert-dialog-media]:grid-rows-[auto_1fr]",
        className
      )}
      {...props}
    />
  )
}

function AlertDialogFooter({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-dialog-footer"
      className={cn(
        "flex flex-col-reverse gap-2 group-data-[size=sm]/alert-dialog-content:grid group-data-[size=sm]/alert-dialog-content:grid-cols-2 sm:flex-row sm:justify-end",
        className
      )}
      {...props}
    />
  )
}

function AlertDialogMedia({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-dialog-media"
      className={cn(
        "mb-2 inline-flex size-16 items-center justify-center rounded-full bg-muted sm:group-data-[size=default]/alert-dialog-content:row-span-2 *:[svg:not([class*='size-'])]:size-8",
        className
      )}
      {...props}
    />
  )
}

function AlertDialogTitle({
  className,
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Title>) {
  return (
    <AlertDialogPrimitive.Title
      data-slot="alert-dialog-title"
      className={cn(
        "font-heading text-lg font-medium sm:group-data-[size=default]/alert-dialog-content:group-has-data-[slot=alert-dialog-media]/alert-dialog-content:col-start-2",
        className
      )}
      {...props}
    />
  )
}

function AlertDialogDescription({
  className,
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Description>) {
  return (
    <AlertDialogPrimitive.Description
      data-slot="alert-dialog-description"
      className={cn(
        "text-sm text-balance text-muted-foreground md:text-pretty *:[a]:underline *:[a]:underline-offset-3 *:[a]:hover:text-foreground",
        className
      )}
      {...props}
    />
  )
}

function AlertDialogAction({
  className,
  ...props
}: React.ComponentProps<typeof Button>) {
  return (
    <Button
      data-slot="alert-dialog-action"
      className={cn(className)}
      {...props}
    />
  )
}

function AlertDialogCancel({
  className,
  variant = "outline",
  size = "default",
  ...props
}: AlertDialogPrimitive.Close.Props &
  Pick<React.ComponentProps<typeof Button>, "variant" | "size">) {
  return (
    <AlertDialogPrimitive.Close
      data-slot="alert-dialog-cancel"
      className={cn(className)}
      render={<Button variant={variant} size={size} />}
      {...props}
    />
  )
}

export {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogOverlay,
  AlertDialogPortal,
  AlertDialogTitle,
  AlertDialogTrigger,
}
