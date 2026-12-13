"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { createPortal } from "react-dom"
import { animate, motion, useMotionValue, useReducedMotion } from "motion/react"

import { useSiteTranslations } from "@/data/site-i18n"
import {
  COLOR_MODE_PRESETS,
  useColorMode,
  type ColorModeId,
} from "@/lib/color-mode"
import { useVelvetMotion } from "@/lib/motion"
import {
  VelvetLogo,
  type VelvetLogoHandle,
} from "@/components/docs/velvet-logo"
import { toast } from "@/components/ui/toast"

const UNLOCK_CLICKS = 5
const COMBO_WINDOW_MS = 1600
const MAX_PARTICLES = 64
const GRAVITY = 1320
const CURSOR_RADIUS = 40
const EASTER_EGG_TOAST_ID = "velvet-logo-easter-egg"

const VIBRANT_PRESETS = COLOR_MODE_PRESETS.filter((p) => p.id !== "neutral")

interface OrbParticle {
  kind: "orb" | "pill"
  x: number
  y: number
  vx: number
  vy: number
  r: number
  halfLen: number
  angle: number
  omega: number
  squash: number
  squashAngle: number
  color: string
  age: number
  maxAge: number
}

interface BurstRequest {
  x: number
  y: number
  count: number
  mini?: boolean
}

function getVelvetPalette(): string[] {
  const isDark =
    typeof document !== "undefined" &&
    document.documentElement.classList.contains("dark")

  const primary =
    typeof document !== "undefined"
      ? getComputedStyle(document.documentElement)
          .getPropertyValue("--primary")
          .trim()
      : ""

  const swatches = VIBRANT_PRESETS.map((preset) =>
    isDark ? preset.darkSwatch : preset.swatch
  )

  return primary ? [primary, primary, ...swatches] : swatches
}

function createBurstParticles({
  x,
  y,
  count,
  mini = false,
}: BurstRequest): OrbParticle[] {
  const palette = getVelvetPalette()
  const out: OrbParticle[] = []

  for (let i = 0; i < count; i++) {
    const isPill = !mini && i % 4 === 1
    // Launch cone centered along 45° ↗ (-0.92 rad .. +0.62 rad) so particles arc gracefully from top-left logo
    const spread = mini
      ? -0.78 + (Math.random() - 0.5) * 0.9
      : -0.95 + Math.random() * 1.55
    const speed = mini
      ? 240 + Math.random() * 190
      : 420 + Math.random() * 540
    const r = mini
      ? 3.8 + Math.random() * 2.4
      : isPill
        ? 4.6 + Math.random() * 1.8
        : 6.5 + Math.random() * 6

    out.push({
      kind: isPill ? "pill" : "orb",
      x: x + (Math.random() - 0.5) * 8,
      y: y + (Math.random() - 0.5) * 8,
      vx: Math.cos(spread) * speed,
      vy: Math.sin(spread) * speed - (mini ? 60 : 120),
      r,
      halfLen: isPill ? r * 1.85 : 0,
      angle: -Math.PI / 4 + (Math.random() - 0.5) * 0.35,
      omega: (Math.random() - 0.5) * 8,
      squash: mini ? 0.14 : 0.22,
      squashAngle: spread,
      color: palette[Math.floor(Math.random() * palette.length)] ?? "#171717",
      age: 0,
      maxAge: mini ? 0.85 + Math.random() * 0.45 : 4.2 + Math.random() * 1.4,
    })
  }

  return out
}

function drawParticle(ctx: CanvasRenderingContext2D, p: OrbParticle) {
  const fadeWindow = 0.38
  const remaining = p.maxAge - p.age
  const fade = remaining < fadeWindow ? Math.max(0, remaining / fadeWindow) : 1
  const entry = Math.min(1, p.age / 0.08)
  const scale = entry * (1 - (1 - fade) * (1 - fade))
  if (scale <= 0.01) return

  ctx.save()
  ctx.globalAlpha = Math.min(1, fade * 1.25)
  ctx.translate(p.x, p.y)

  if (p.kind === "pill") {
    ctx.rotate(p.angle)
    ctx.scale(scale, scale)

    ctx.shadowColor = "rgba(0, 0, 0, 0.16)"
    ctx.shadowBlur = 10
    ctx.shadowOffsetY = 3

    ctx.strokeStyle = p.color
    ctx.lineWidth = p.r * 2
    ctx.lineCap = "round"
    ctx.beginPath()
    ctx.moveTo(-p.halfLen, 0)
    ctx.lineTo(p.halfLen, 0)
    ctx.stroke()

    // Subtle frosted highlight along upper capsule rim
    ctx.shadowColor = "transparent"
    ctx.strokeStyle = "rgba(255, 255, 255, 0.36)"
    ctx.lineWidth = Math.max(1.2, p.r * 0.42)
    ctx.beginPath()
    ctx.moveTo(-p.halfLen * 0.72, -p.r * 0.32)
    ctx.lineTo(p.halfLen * 0.72, -p.r * 0.32)
    ctx.stroke()
  } else {
    const sx = (1 - p.squash) * scale
    const sy = (1 + p.squash * 0.82) * scale
    ctx.rotate(p.squashAngle)
    ctx.scale(sx, sy)
    ctx.rotate(-p.squashAngle)

    ctx.shadowColor = "rgba(0, 0, 0, 0.16)"
    ctx.shadowBlur = 12
    ctx.shadowOffsetY = 4

    ctx.fillStyle = p.color
    ctx.beginPath()
    ctx.arc(0, 0, p.r, 0, Math.PI * 2)
    ctx.fill()

    // Frosted glass sheen highlight
    ctx.shadowColor = "transparent"
    const highlight = ctx.createRadialGradient(
      -p.r * 0.32,
      -p.r * 0.34,
      p.r * 0.08,
      0,
      0,
      p.r
    )
    highlight.addColorStop(0, "rgba(255, 255, 255, 0.56)")
    highlight.addColorStop(0.55, "rgba(255, 255, 255, 0.08)")
    highlight.addColorStop(1, "rgba(255, 255, 255, 0)")
    ctx.fillStyle = highlight
    ctx.beginPath()
    ctx.arc(0, 0, p.r, 0, Math.PI * 2)
    ctx.fill()

    ctx.strokeStyle = "rgba(255, 255, 255, 0.24)"
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.arc(0, 0, p.r - 0.5, 0, Math.PI * 2)
    ctx.stroke()
  }

  ctx.restore()
}

interface OrbCanvasHandle {
  spawn: (request: BurstRequest) => void
  hasActiveOrbs: () => boolean
}

function VelvetOrbPhysicsOverlay({
  ref,
}: {
  ref: React.Ref<OrbCanvasHandle>
}) {
  const { timeScale } = useVelvetMotion()
  const timeScaleRef = React.useRef(timeScale)
  const [mountedCanvas, setMountedCanvas] = React.useState(false)

  const canvasRef = React.useRef<HTMLCanvasElement | null>(null)
  const particlesRef = React.useRef<OrbParticle[]>([])
  const rafRef = React.useRef<number | null>(null)
  const lastTimeRef = React.useRef(0)
  const pointerRef = React.useRef({
    x: -9999,
    y: -9999,
    vx: 0,
    vy: 0,
    active: false,
    lastMove: 0,
  })

  React.useEffect(() => {
    timeScaleRef.current = timeScale > 0 ? timeScale : 1
  }, [timeScale])

  const startLoop = React.useCallback(() => {
    if (rafRef.current !== null) return
    lastTimeRef.current = performance.now()

    const tick = (now: number) => {
      const rawDt = Math.min(0.032, Math.max(0.004, (now - lastTimeRef.current) / 1000))
      lastTimeRef.current = now
      const dt = rawDt * timeScaleRef.current

      const canvas = canvasRef.current
      const list = particlesRef.current

      if (!canvas || list.length === 0) {
        rafRef.current = null
        if (list.length === 0) {
          setMountedCanvas(false)
        }
        return
      }

      const ctx = canvas.getContext("2d")
      if (!ctx) {
        rafRef.current = null
        return
      }

      const width = window.innerWidth
      const height = window.innerHeight
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      const targetW = Math.round(width * dpr)
      const targetH = Math.round(height * dpr)
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW
        canvas.height = targetH
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, width, height)

      const ptr = pointerRef.current
      const pointerFresh = ptr.active && now - ptr.lastMove < 140

      // 1. Integrate motion, walls, and passive cursor batting
      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i]
        p.age += dt
        if (p.age >= p.maxAge) {
          list.splice(i, 1)
          continue
        }

        p.vy += GRAVITY * dt
        const drag = Math.pow(0.992, dt * 60)
        p.vx *= drag
        p.vy *= drag
        p.x += p.vx * dt
        p.y += p.vy * dt
        p.angle += p.omega * dt
        p.squash *= Math.pow(0.84, dt * 60)

        const hitRadius = p.kind === "pill" ? p.r * 1.45 : p.r

        // Viewport elastic wall bounces with squash-and-stretch
        if (p.x - hitRadius < 0) {
          p.x = hitRadius
          p.vx = Math.abs(p.vx) * 0.78
          p.omega = (Math.random() - 0.5) * 7
          p.squash = Math.min(0.36, Math.abs(p.vx) / 1400)
          p.squashAngle = 0
        } else if (p.x + hitRadius > width) {
          p.x = width - hitRadius
          p.vx = -Math.abs(p.vx) * 0.78
          p.omega = (Math.random() - 0.5) * 7
          p.squash = Math.min(0.36, Math.abs(p.vx) / 1400)
          p.squashAngle = 0
        }

        if (p.y - hitRadius < 0) {
          p.y = hitRadius
          p.vy = Math.abs(p.vy) * 0.72
          p.squash = Math.min(0.34, Math.abs(p.vy) / 1400)
          p.squashAngle = Math.PI / 2
        } else if (p.y + hitRadius > height) {
          p.y = height - hitRadius
          const impact = Math.abs(p.vy)
          p.vy = -impact * 0.74
          p.vx *= 0.94
          p.omega *= 0.88
          if (impact > 90) {
            p.squash = Math.min(0.36, impact / 1350)
            p.squashAngle = Math.PI / 2
          } else {
            p.vy = 0
          }
        }

        // Passive cursor batting: sweep cursor through orbs to flick & juggle them
        if (pointerFresh) {
          const dx = p.x - ptr.x
          const dy = p.y - ptr.y
          const distSq = dx * dx + dy * dy
          const minDist = CURSOR_RADIUS + hitRadius
          if (distSq < minDist * minDist && distSq > 0.01) {
            const dist = Math.sqrt(distSq)
            const nx = dx / dist
            const ny = dy / dist
            const overlap = minDist - dist
            p.x += nx * overlap * 0.65
            p.y += ny * overlap * 0.65

            const flickVx = ptr.vx * 0.42 + nx * 240
            const flickVy = ptr.vy * 0.42 + ny * 240 - 110
            p.vx = Math.max(-1350, Math.min(1350, p.vx * 0.35 + flickVx))
            p.vy = Math.max(-1350, Math.min(1350, p.vy * 0.35 + flickVy))
            p.omega = (Math.random() - 0.5) * 12
            p.squash = 0.28
            p.squashAngle = Math.atan2(ny, nx)
            // Reward playful juggling by gently extending remaining lifetime
            p.age = Math.min(p.age, Math.max(0, p.maxAge - 2.3))
          }
        }
      }

      // 2. Elastic orb-to-orb collisions
      for (let i = 0; i < list.length; i++) {
        const a = list[i]
        const ra = a.kind === "pill" ? a.r * 1.45 : a.r
        for (let j = i + 1; j < list.length; j++) {
          const b = list[j]
          const rb = b.kind === "pill" ? b.r * 1.45 : b.r
          const dx = b.x - a.x
          const dy = b.y - a.y
          const minDist = ra + rb
          const distSq = dx * dx + dy * dy

          if (distSq < minDist * minDist && distSq > 0.01) {
            const dist = Math.sqrt(distSq)
            const nx = dx / dist
            const ny = dy / dist
            const overlap = (minDist - dist) * 0.5

            a.x -= nx * overlap
            a.y -= ny * overlap
            b.x += nx * overlap
            b.y += ny * overlap

            const rvx = b.vx - a.vx
            const rvy = b.vy - a.vy
            const velAlongNormal = rvx * nx + rvy * ny
            if (velAlongNormal < 0) {
              const impulse = -(1 + 0.76) * velAlongNormal * 0.5
              a.vx -= impulse * nx
              a.vy -= impulse * ny
              b.vx += impulse * nx
              b.vy += impulse * ny
              if (Math.abs(velAlongNormal) > 120) {
                const sq = Math.min(0.24, Math.abs(velAlongNormal) / 1800)
                const ang = Math.atan2(ny, nx)
                a.squash = Math.max(a.squash, sq)
                a.squashAngle = ang
                b.squash = Math.max(b.squash, sq)
                b.squashAngle = ang
              }
            }
          }
        }
      }

      // 3. Paint all surviving Velvet orbs & pills
      for (let i = 0; i < list.length; i++) {
        drawParticle(ctx, list[i])
      }

      if (list.length > 0) {
        rafRef.current = requestAnimationFrame(tick)
      } else {
        rafRef.current = null
        setMountedCanvas(false)
      }
    }

    rafRef.current = requestAnimationFrame(tick)
  }, [])

  React.useEffect(() => {
    if (!mountedCanvas) return

    let prevX = 0
    let prevY = 0
    let prevT = 0

    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now()
      const dt = Math.max(0.008, (now - prevT) / 1000)
      if (prevT > 0 && dt < 0.15) {
        pointerRef.current.vx = (e.clientX - prevX) / dt
        pointerRef.current.vy = (e.clientY - prevY) / dt
      } else {
        pointerRef.current.vx = 0
        pointerRef.current.vy = 0
      }
      pointerRef.current.x = e.clientX
      pointerRef.current.y = e.clientY
      pointerRef.current.active = true
      pointerRef.current.lastMove = now
      prevX = e.clientX
      prevY = e.clientY
      prevT = now
    }

    window.addEventListener("pointermove", onPointerMove, { passive: true })
    startLoop()

    return () => {
      window.removeEventListener("pointermove", onPointerMove)
    }
  }, [mountedCanvas, startLoop])

  React.useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current)
        rafRef.current = null
      }
    }
  }, [])

  React.useImperativeHandle(
    ref,
    () => ({
      spawn: (request) => {
        const next = createBurstParticles(request)
        particlesRef.current.push(...next)
        if (particlesRef.current.length > MAX_PARTICLES) {
          particlesRef.current.splice(
            0,
            particlesRef.current.length - MAX_PARTICLES
          )
        }
        setMountedCanvas(true)
        if (canvasRef.current) {
          startLoop()
        }
      },
      hasActiveOrbs: () => particlesRef.current.length > 0,
    }),
    [startLoop]
  )

  if (!mountedCanvas || typeof document === "undefined") {
    return null
  }

  return createPortal(
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[100] size-full"
    />,
    document.body
  )
}

export interface VelvetBrandLinkProps {
  onNavigate?: () => void
}

/**
 * Interactive Velvet UI sidebar brand lockup with hidden "Orb Escape" Easter egg:
 * - Hover / Click 1: signature ↗ Liquid Pulse logo animation + normal home navigation
 * - Rapid clicks 2–4: builds spring charge ring + preview spark droplets
 * - Click 5+: unleashes interactive 2D bouncing Velvet orbs & mini-capsules + celebratory toast
 */
export function VelvetBrandLink({ onNavigate }: VelvetBrandLinkProps) {
  const pathname = usePathname()
  const { colorMode, setColorMode } = useColorMode()
  const { disabled: globalMotionDisabled } = useVelvetMotion()
  const prefersReducedMotion = useReducedMotion()
  const tEasterEgg = useSiteTranslations("easterEgg")

  const isStatic = globalMotionDisabled || Boolean(prefersReducedMotion)
  const colorModeRef = React.useRef(colorMode)

  React.useEffect(() => {
    colorModeRef.current = colorMode
  }, [colorMode])

  const badgeRef = React.useRef<HTMLSpanElement | null>(null)
  const logoRef = React.useRef<VelvetLogoHandle>(null)
  const canvasRef = React.useRef<OrbCanvasHandle>(null)
  const comboRef = React.useRef(0)
  const resetTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null)
  const [chargeLevel, setChargeLevel] = React.useState(0)

  const badgeScale = useMotionValue(1)
  const badgeRotate = useMotionValue(0)

  const clearResetTimer = React.useCallback(() => {
    if (resetTimerRef.current !== null) {
      clearTimeout(resetTimerRef.current)
      resetTimerRef.current = null
    }
  }, [])

  React.useEffect(() => clearResetTimer, [clearResetTimer])

  const getBadgeCenter = React.useCallback(() => {
    const rect = badgeRef.current?.getBoundingClientRect()
    if (!rect) return { x: 40, y: 32 }
    return {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    }
  }, [])

  const rollRandomAccent = React.useCallback(() => {
    const current = colorModeRef.current
    const candidates = VIBRANT_PRESETS.filter((p) => p.id !== current)
    const picked =
      candidates[Math.floor(Math.random() * candidates.length)] ??
      VIBRANT_PRESETS[0]
    if (!picked) return
    setColorMode(picked.id as ColorModeId, {
      origin: getBadgeCenter(),
      animate: !isStatic,
    })
  }, [setColorMode, getBadgeCenter, isStatic])

  const popBadge = React.useCallback(
    (strength: number, celebrate = false) => {
      if (isStatic) return
      animate(badgeScale, 1, {
        type: "spring",
        velocity: 4.5 * strength,
        stiffness: 340,
        damping: 16,
        mass: 0.75,
      })
      if (celebrate) {
        badgeRotate.set(0)
        animate(badgeRotate, 360, {
          type: "spring",
          stiffness: 180,
          damping: 18,
          mass: 0.9,
          onComplete: () => badgeRotate.set(0),
        })
      } else {
        const dir = comboRef.current % 2 === 0 ? 1 : -1
        animate(badgeRotate, 0, {
          type: "spring",
          velocity: dir * 130 * strength,
          stiffness: 320,
          damping: 14,
          mass: 0.7,
        })
      }
    },
    [isStatic, badgeScale, badgeRotate]
  )

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const nextCombo = comboRef.current + 1
    comboRef.current = nextCombo

    clearResetTimer()
    resetTimerRef.current = setTimeout(() => {
      comboRef.current = 0
      setChargeLevel(0)
    }, COMBO_WINDOW_MS)

    // Keep single-click navigation completely normal; stay in place if already home or rapid multi-tapping
    if (nextCombo === 1) {
      logoRef.current?.play(1)
      if (pathname !== "/") {
        onNavigate?.()
      } else {
        e.preventDefault()
      }
      return
    }

    if (pathname === "/" || nextCombo >= 2) {
      e.preventDefault()
    }

    const origin = getBadgeCenter()

    if (nextCombo < UNLOCK_CLICKS) {
      const progress = nextCombo - 1 // 1, 2, 3
      setChargeLevel(progress)
      logoRef.current?.play(1 + progress * 0.35)
      popBadge(1 + progress * 0.25, false)

      // Teaser spark droplets on taps 3 & 4 hinting something is about to pop
      if (!isStatic && nextCombo >= 3) {
        canvasRef.current?.spawn({
          x: origin.x,
          y: origin.y,
          count: nextCombo === 3 ? 2 : 3,
          mini: true,
        })
      }
      return
    }

    // Click 5+: Orb Escape unlocked!
    setChargeLevel(0)
    const isInitialUnlock = nextCombo === UNLOCK_CLICKS
    logoRef.current?.play(2.3)
    popBadge(2.1, isInitialUnlock)

    if (!isStatic) {
      canvasRef.current?.spawn({
        x: origin.x,
        y: origin.y,
        count: isInitialUnlock ? 18 : 6,
      })
    }

    if (isInitialUnlock) {
      toast.add({
        id: EASTER_EGG_TOAST_ID,
        title: tEasterEgg("title"),
        description: isStatic
          ? tEasterEgg("reducedMotionDescription")
          : tEasterEgg("description"),
        type: "info",
        timeout: 6500,
        actionProps: {
          children: tEasterEgg("rollTheme"),
          onClick: () => rollRandomAccent(),
        },
      })
    }
  }

  // SVG ring circumference for r=16 (viewBox 0 0 36 36)
  const ringCircumference = 2 * Math.PI * 16
  const chargeRatio = chargeLevel / (UNLOCK_CLICKS - 2)

  return (
    <>
      <Link
        href="/"
        onClick={handleClick}
        onPointerEnter={() => logoRef.current?.play(1)}
        className="group/brand flex items-center gap-2.5 select-none"
      >
        <motion.span
          ref={badgeRef}
          whileTap={isStatic ? undefined : { scale: 0.92 }}
          style={
            isStatic
              ? undefined
              : { scale: badgeScale, rotate: badgeRotate }
          }
          className="relative flex size-7 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-[0_2px_8px_rgba(0,0,0,0.12)]"
        >
          {/* Subtle charge halo only visible during rapid multi-tap buildup */}
          <svg
            viewBox="0 0 36 36"
            fill="none"
            aria-hidden="true"
            className="pointer-events-none absolute -inset-1 size-9 -rotate-90 transition-opacity duration-200"
            style={{ opacity: chargeLevel > 0 ? 1 : 0 }}
          >
            <circle
              cx="18"
              cy="18"
              r="16"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeDasharray={ringCircumference}
              strokeDashoffset={ringCircumference * (1 - chargeRatio)}
              className="text-primary/70 transition-[stroke-dashoffset] duration-200 ease-out"
            />
          </svg>

          <VelvetLogo
            ref={logoRef}
            interactive={false}
            playOnMount
            className="size-4"
          />
        </motion.span>
        <span className="text-sm font-semibold tracking-tight text-foreground">
          Velvet UI
        </span>
      </Link>

      <VelvetOrbPhysicsOverlay ref={canvasRef} />
    </>
  )
}
