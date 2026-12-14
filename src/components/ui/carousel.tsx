"use client"

import * as React from "react"
import useEmblaCarousel, {
  type UseEmblaCarouselType,
} from "embla-carousel-react"
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"
import {
  LayoutGroup,
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
} from "motion/react"

import {
  isTouchPointer,
  useVelvetLayoutEnabled,
  useVelvetMotion,
  useVelvetSpring,
} from "@/lib/motion"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

type CarouselApi = UseEmblaCarouselType[1]
type UseCarouselParameters = Parameters<typeof useEmblaCarousel>
type CarouselOptions = UseCarouselParameters[0]
type CarouselPlugin = UseCarouselParameters[1]

type CarouselProps = {
  opts?: CarouselOptions
  plugins?: CarouselPlugin
  orientation?: "horizontal" | "vertical"
  setApi?: (api: CarouselApi) => void
}

type CarouselContextProps = {
  carouselRef: ReturnType<typeof useEmblaCarousel>[0]
  api: ReturnType<typeof useEmblaCarousel>[1]
  scrollPrev: () => void
  scrollNext: () => void
  canScrollPrev: boolean
  canScrollNext: boolean
  selectedIndex: number
  scrollSnaps: number[]
  scrollTo: (index: number) => void
} & CarouselProps

const CarouselContext = React.createContext<CarouselContextProps | null>(null)

function useCarousel() {
  const context = React.useContext(CarouselContext)

  if (!context) {
    throw new Error("useCarousel must be used within a <Carousel />")
  }

  return context
}

function Carousel({
  orientation = "horizontal",
  opts,
  setApi,
  plugins,
  className,
  children,
  ...props
}: React.ComponentProps<"div"> & CarouselProps) {
  const { timeScale, disabled } = useVelvetMotion()
  const emblaDuration = disabled
    ? 0
    : Math.round((opts?.duration ?? 28) / Math.max(timeScale, 0.25))

  const [carouselRef, api] = useEmblaCarousel(
    {
      ...opts,
      duration: emblaDuration,
      axis: orientation === "horizontal" ? "x" : "y",
    },
    plugins
  )
  const [canScrollPrev, setCanScrollPrev] = React.useState(false)
  const [canScrollNext, setCanScrollNext] = React.useState(false)
  const [selectedIndex, setSelectedIndex] = React.useState(0)
  const [scrollSnaps, setScrollSnaps] = React.useState<number[]>([])

  const onSelect = React.useCallback((emblaApi: CarouselApi) => {
    if (!emblaApi) return
    setCanScrollPrev(emblaApi.canScrollPrev())
    setCanScrollNext(emblaApi.canScrollNext())
    setSelectedIndex(emblaApi.selectedScrollSnap())
    setScrollSnaps(emblaApi.scrollSnapList())
  }, [])

  const scrollPrev = React.useCallback(() => {
    api?.scrollPrev()
  }, [api])

  const scrollNext = React.useCallback(() => {
    api?.scrollNext()
  }, [api])

  const scrollTo = React.useCallback(
    (index: number) => {
      api?.scrollTo(index)
    },
    [api]
  )

  const handleKeyDown = React.useCallback(
    (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (event.key === "ArrowLeft") {
        event.preventDefault()
        scrollPrev()
      } else if (event.key === "ArrowRight") {
        event.preventDefault()
        scrollNext()
      }
    },
    [scrollPrev, scrollNext]
  )

  React.useEffect(() => {
    if (!api || !setApi) return
    setApi(api)
  }, [api, setApi])

  React.useEffect(() => {
    if (!api) return
    const frame = requestAnimationFrame(() => onSelect(api))
    api.on("reInit", onSelect)
    api.on("select", onSelect)

    return () => {
      cancelAnimationFrame(frame)
      api.off("reInit", onSelect)
      api.off("select", onSelect)
    }
  }, [api, onSelect])

  return (
    <CarouselContext.Provider
      value={{
        carouselRef,
        api,
        opts,
        orientation:
          orientation || (opts?.axis === "y" ? "vertical" : "horizontal"),
        scrollPrev,
        scrollNext,
        canScrollPrev,
        canScrollNext,
        selectedIndex,
        scrollSnaps,
        scrollTo,
      }}
    >
      <div
        onKeyDownCapture={handleKeyDown}
        className={cn("relative", className)}
        role="region"
        aria-roledescription="carousel"
        data-slot="carousel"
        {...props}
      >
        {children}
      </div>
    </CarouselContext.Provider>
  )
}

function CarouselContent({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const { carouselRef, orientation } = useCarousel()

  return (
    <div
      ref={carouselRef}
      className="overflow-hidden"
      data-slot="carousel-content"
    >
      <div
        className={cn(
          "flex",
          orientation === "horizontal" ? "-ml-4" : "-mt-4 flex-col",
          className
        )}
        {...props}
      />
    </div>
  )
}

function CarouselItem({
  className,
  children,
  disableMotion = false,
  disableSheen = false,
  ...props
}: React.ComponentProps<"div"> & {
  disableMotion?: boolean
  disableSheen?: boolean
}) {
  const { orientation, selectedIndex } = useCarousel()
  const { timeScale, disabled: globalDisabled } = useVelvetMotion()
  const gentle = useVelvetSpring("gentle")
  const itemRef = React.useRef<HTMLDivElement | null>(null)
  const [slideIndex, setSlideIndex] = React.useState<number | null>(null)

  React.useLayoutEffect(() => {
    const el = itemRef.current
    if (!el?.parentElement) return
    const idx = Array.from(el.parentElement.children).indexOf(el)
    setSlideIndex(idx)
  }, [])

  const isStatic = disableMotion || globalDisabled
  const showSheen = !disableSheen && !isStatic
  const isActive = slideIndex === null || slideIndex === selectedIndex

  const sheenX = useMotionValue(0)
  const sheenY = useMotionValue(0)
  const sheenRadius = useMotionValue(220)
  const sheenOpacity = useMotionValue(0)
  const smoothOpacity = useSpring(sheenOpacity, { stiffness: 220, damping: 24 })
  const sheenBackground = useMotionTemplate`radial-gradient(${sheenRadius}px circle at ${sheenX}px ${sheenY}px, color-mix(in oklch, var(--foreground) 14%, white 86%), transparent 72%)`
  const isTouchPressedRef = React.useRef(false)
  const touchPulseTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(
    null
  )

  React.useEffect(() => {
    return () => {
      if (touchPulseTimerRef.current !== null) {
        clearTimeout(touchPulseTimerRef.current)
      }
    }
  }, [])

  const updateSheen = React.useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!showSheen) return
      const rect = e.currentTarget.getBoundingClientRect()
      sheenX.set(e.clientX - rect.left)
      sheenY.set(e.clientY - rect.top)
    },
    [showSheen, sheenX, sheenY]
  )

  return (
    <div
      ref={itemRef}
      role="group"
      aria-roledescription="slide"
      data-slot="carousel-item"
      data-active={isActive || undefined}
      className={cn(
        "min-w-0 shrink-0 grow-0 basis-full",
        orientation === "horizontal" ? "pl-4" : "pt-4",
        className
      )}
      {...props}
    >
      {isStatic ? (
        children
      ) : (
        <motion.div
          animate={{
            scale: isActive ? 1 : 0.94,
            opacity: isActive ? 1 : 0.55,
          }}
          transition={gentle}
          onPointerEnter={(e) => {
            if (!showSheen || isTouchPointer(e)) return
            sheenRadius.set(220)
            updateSheen(e)
            sheenOpacity.set(0.16)
          }}
          onPointerMove={(e) => {
            if (isTouchPointer(e) && !isTouchPressedRef.current) return
            updateSheen(e)
          }}
          onPointerDown={(e) => {
            if (!showSheen) return
            if (touchPulseTimerRef.current !== null) {
              clearTimeout(touchPulseTimerRef.current)
              touchPulseTimerRef.current = null
            }
            if (isTouchPointer(e)) {
              isTouchPressedRef.current = true
              sheenRadius.set(280)
            } else {
              sheenRadius.set(220)
            }
            updateSheen(e)
            sheenOpacity.set(0.22)
          }}
          onPointerUp={(e) => {
            if (!showSheen) return
            if (isTouchPointer(e)) {
              isTouchPressedRef.current = false
              touchPulseTimerRef.current = setTimeout(() => {
                touchPulseTimerRef.current = null
                if (!isTouchPressedRef.current) {
                  sheenOpacity.set(0)
                }
              }, Math.round(115 / Math.max(0.25, timeScale)))
              return
            }
            sheenOpacity.set(0.14)
          }}
          onPointerCancel={() => {
            isTouchPressedRef.current = false
            if (touchPulseTimerRef.current !== null) {
              clearTimeout(touchPulseTimerRef.current)
              touchPulseTimerRef.current = null
            }
            sheenOpacity.set(0)
          }}
          onPointerLeave={(e) => {
            if (isTouchPointer(e)) return
            sheenOpacity.set(0)
          }}
          className="relative h-full overflow-hidden rounded-4xl will-change-transform"
        >
          {showSheen ? (
            <motion.span
              aria-hidden="true"
              style={{
                background: sheenBackground,
                opacity: smoothOpacity,
              }}
              className="pointer-events-none absolute inset-0 z-20 rounded-[inherit]"
            />
          ) : null}
          {children}
        </motion.div>
      )}
    </div>
  )
}

function CarouselPrevious({
  className,
  variant = "outline",
  size = "icon-sm",
  ...props
}: React.ComponentProps<typeof Button>) {
  const { orientation, scrollPrev, canScrollPrev } = useCarousel()

  return (
    <Button
      data-slot="carousel-previous"
      variant={variant}
      size={size}
      className={cn(
        "absolute touch-manipulation rounded-full",
        orientation === "horizontal"
          ? "inset-y-0 -left-12 my-auto"
          : "-top-12 left-1/2 -translate-x-1/2 rotate-90",
        className
      )}
      disabled={!canScrollPrev}
      onClick={scrollPrev}
      {...props}
    >
      <ChevronLeftIcon />
      <span className="sr-only">Previous slide</span>
    </Button>
  )
}

function CarouselNext({
  className,
  variant = "outline",
  size = "icon-sm",
  ...props
}: React.ComponentProps<typeof Button>) {
  const { orientation, scrollNext, canScrollNext } = useCarousel()

  return (
    <Button
      data-slot="carousel-next"
      variant={variant}
      size={size}
      className={cn(
        "absolute touch-manipulation rounded-full",
        orientation === "horizontal"
          ? "inset-y-0 -right-12 my-auto"
          : "-bottom-12 left-1/2 -translate-x-1/2 rotate-90",
        className
      )}
      disabled={!canScrollNext}
      onClick={scrollNext}
      {...props}
    >
      <ChevronRightIcon />
      <span className="sr-only">Next slide</span>
    </Button>
  )
}

function CarouselDots({ className }: { className?: string }) {
  const { scrollSnaps, selectedIndex, scrollTo } = useCarousel()
  const layoutEnabled = useVelvetLayoutEnabled()
  const spring = useVelvetSpring("velvet")
  const id = React.useId()

  if (scrollSnaps.length <= 1) return null

  return (
    <LayoutGroup id={`velvet-carousel-dots-${id}`} inherit={false}>
      <div
        data-slot="carousel-dots"
        role="tablist"
        aria-label="Slide pagination"
        className={cn(
          "mt-3 flex items-center justify-center gap-1.5",
          className
        )}
      >
        {scrollSnaps.map((_, idx) => {
          const active = idx === selectedIndex
          return (
            <button
              key={idx}
              type="button"
              role="tab"
              aria-selected={active}
              aria-label={`Go to slide ${idx + 1}`}
              onClick={() => scrollTo(idx)}
              className="relative flex h-4 cursor-pointer items-center justify-center rounded-full px-1 outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
            >
              <motion.span
                layout={layoutEnabled}
                transition={spring}
                className={cn(
                  "block h-1.5 rounded-full transition-colors duration-200",
                  active
                    ? "w-5 bg-foreground"
                    : "w-1.5 bg-foreground/25 hover:bg-foreground/45"
                )}
              />
            </button>
          )
        })}
      </div>
    </LayoutGroup>
  )
}

export {
  type CarouselApi,
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselPrevious,
  CarouselNext,
  CarouselDots,
  useCarousel,
}
