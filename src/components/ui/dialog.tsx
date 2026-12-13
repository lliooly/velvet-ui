"use client"

import * as React from "react"
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog"
import { XIcon } from "lucide-react"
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

interface DialogContextValue {
  open: boolean
  isMorphing: boolean
  morphId: string
  hasTrigger: boolean
  registerTrigger: () => void
  triggerSize: { width: number; height: number } | null
  captureTriggerSize: (el: HTMLElement | null) => void
}

const DialogContext = React.createContext<DialogContextValue>({
  open: false,
  isMorphing: false,
  morphId: "velvet-dialog",
  hasTrigger: false,
  registerTrigger: () => {},
  triggerSize: null,
  captureTriggerSize: () => {},
})

function Dialog({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  children,
  ...props
}: DialogPrimitive.Root.Props) {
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
    <LayoutGroup id={`dialog-group-${morphId}`} inherit={false}>
      <DialogContext.Provider
        value={{
          open,
          isMorphing,
          morphId: `dialog-morph-${morphId}`,
          hasTrigger,
          registerTrigger,
          triggerSize,
          captureTriggerSize,
        }}
      >
        <DialogPrimitive.Root
          data-slot="dialog"
          open={open}
          onOpenChange={(nextOpen, details) => {
            if (!isControlled) setUncontrolledOpen(nextOpen)
            onOpenChange?.(nextOpen, details)
          }}
          {...props}
        >
          {children}
        </DialogPrimitive.Root>
      </DialogContext.Provider>
    </LayoutGroup>
  )
}

function DialogTrigger({
  className,
  onPointerDown,
  onClick,
  onKeyDown,
  ...props
}: DialogPrimitive.Trigger.Props) {
  const {
    open,
    isMorphing,
    morphId,
    registerTrigger,
    triggerSize,
    captureTriggerSize,
  } = React.useContext(DialogContext)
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
      <DialogPrimitive.Trigger
        data-slot="dialog-trigger"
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

function DialogPortal({ ...props }: DialogPrimitive.Portal.Props) {
  return <DialogPrimitive.Portal data-slot="dialog-portal" {...props} />
}

function DialogClose({ ...props }: DialogPrimitive.Close.Props) {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />
}

function DialogOverlay({
  className,
  ...props
}: DialogPrimitive.Backdrop.Props) {
  const { disabled: globalDisabled } = useVelvetMotion()
  const fadeTransition = useVelvetTransition({
    duration: 0.28,
    ease: velvetEase,
  })

  return (
    <DialogPrimitive.Backdrop
      data-slot="dialog-overlay"
      render={
        <motion.div
          initial={globalDisabled ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={globalDisabled ? undefined : { opacity: 0 }}
          transition={globalDisabled ? { duration: 0 } : fadeTransition}
        />
      }
      className={cn(
        "fixed inset-0 isolate z-50 bg-black/28 will-change-[opacity] transform-gpu supports-backdrop-filter:backdrop-blur-sm",
        className
      )}
      {...props}
    />
  )
}

function DialogMorphPopup({
  morphId,
  className,
  showCloseButton,
  children,
  ...props
}: DialogPrimitive.Popup.Props & {
  morphId: string
  showCloseButton: boolean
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
      <DialogPrimitive.Popup
        data-slot="dialog-content"
        render={
          <motion.div
            layoutId={morphId}
            style={{ borderRadius: 28 }}
            transition={gentle}
            onLayoutAnimationComplete={() => setMorphSettled(true)}
          />
        }
        className={cn(
          "pointer-events-auto relative grid w-full max-w-[calc(100%-2rem)] gap-6 overflow-hidden rounded-4xl bg-popover/88 p-6 text-sm text-popover-foreground shadow-2xl ring-1 ring-foreground/8 backdrop-blur-lg will-change-transform transform-gpu outline-none sm:max-w-md dark:bg-popover/84 dark:ring-white/12",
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
        {showCloseButton && (
          <DialogPrimitive.Close
            data-slot="dialog-close"
            render={
              <Button
                variant="ghost"
                className="absolute top-4 right-4 bg-secondary/80"
                size="icon-sm"
              />
            }
          >
            <XIcon />
            <span className="sr-only">Close</span>
          </DialogPrimitive.Close>
        )}
      </DialogPrimitive.Popup>
    </div>
  )
}

function DialogContent({
  className,
  children,
  showCloseButton = true,
  disableMotion = false,
  ...props
}: DialogPrimitive.Popup.Props & {
  showCloseButton?: boolean
  disableMotion?: boolean
}) {
  const { open, morphId, hasTrigger } = React.useContext(DialogContext)
  const { disabled: globalDisabled } = useVelvetMotion()
  const gentle = useVelvetSpring("gentle")
  const fallbackExit = useVelvetTransition({
    duration: 0.18,
    ease: velvetEase,
  })

  const isStatic = disableMotion || globalDisabled
  const useMorph = !isStatic && hasTrigger

  return (
    <DialogPortal keepMounted>
      {/* Backdrop always fades smoothly via AnimatePresence */}
      <AnimatePresence>
        {open ? <DialogOverlay key="dialog-overlay" /> : null}
      </AnimatePresence>

      {/* True shared-element layoutId morph when opened from DialogTrigger */}
      {useMorph ? (
        open ? (
          <DialogMorphPopup
            morphId={morphId}
            className={className}
            showCloseButton={showCloseButton}
            {...props}
          >
            {children}
          </DialogMorphPopup>
        ) : null
      ) : (
        /* Fallback centered scale+blur animation when controlled without DialogTrigger */
        <AnimatePresence>
          {open ? (
            <motion.div
              key="dialog-fallback-wrap"
              layoutRoot
              className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center p-4"
            >
              <DialogPrimitive.Popup
                data-slot="dialog-content"
                render={
                  <motion.div
                    initial={
                      isStatic
                        ? false
                        : { opacity: 0, scale: 0.92, y: 12, filter: "blur(6px)" }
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
                            scale: 0.94,
                            y: 8,
                            filter: "blur(4px)",
                            transition: fallbackExit,
                          }
                    }
                    transition={isStatic ? { duration: 0 } : gentle}
                  />
                }
                className={cn(
                  "pointer-events-auto relative grid w-full max-w-[calc(100%-2rem)] gap-6 overflow-hidden rounded-4xl bg-popover/88 p-6 text-sm text-popover-foreground shadow-2xl ring-1 ring-foreground/8 backdrop-blur-lg will-change-transform transform-gpu outline-none sm:max-w-md dark:bg-popover/84 dark:ring-white/12",
                  className
                )}
                {...props}
              >
                {children}
                {showCloseButton && (
                  <DialogPrimitive.Close
                    data-slot="dialog-close"
                    render={
                      <Button
                        variant="ghost"
                        className="absolute top-4 right-4 bg-secondary/80"
                        size="icon-sm"
                      />
                    }
                  >
                    <XIcon />
                    <span className="sr-only">Close</span>
                  </DialogPrimitive.Close>
                )}
              </DialogPrimitive.Popup>
            </motion.div>
          ) : null}
        </AnimatePresence>
      )}
    </DialogPortal>
  )
}

function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-header"
      className={cn("flex flex-col gap-1.5", className)}
      {...props}
    />
  )
}

function DialogFooter({
  className,
  showCloseButton = false,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  showCloseButton?: boolean
}) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn(
        "flex flex-col-reverse gap-2 sm:flex-row sm:justify-end",
        className
      )}
      {...props}
    >
      {children}
      {showCloseButton && (
        <DialogPrimitive.Close render={<Button variant="outline" />}>
          Close
        </DialogPrimitive.Close>
      )}
    </div>
  )
}

function DialogTitle({ className, ...props }: DialogPrimitive.Title.Props) {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn(
        "font-heading text-base leading-none font-medium",
        className
      )}
      {...props}
    />
  )
}

function DialogDescription({
  className,
  ...props
}: DialogPrimitive.Description.Props) {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn(
        "text-sm text-muted-foreground *:[a]:underline *:[a]:underline-offset-3 *:[a]:hover:text-foreground",
        className
      )}
      {...props}
    />
  )
}

export {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
}
