"use client"

import { useEffect, useRef, useState } from "react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Kbd } from "@/components/ui/kbd"
import { Separator } from "@/components/ui/separator"

const ADD_COMMAND = "npx velvet-cli@latest add dialog"
const RADIAL_EASING = "cubic-bezier(0.22, 1, 0.36, 1)"
const TRANSITION_ATTR = "data-velvet-theme-transition"
const TRANSITION_STYLE_ID = "velvet-radial-theme-transition"
const TRANSITION_STYLES = `
html[${TRANSITION_ATTR}="radial"]::view-transition-old(root),
html[${TRANSITION_ATTR}="radial"]::view-transition-new(root) {
  animation: none;
  mix-blend-mode: normal;
}
html[${TRANSITION_ATTR}="radial"]::view-transition-old(root) { z-index: 1; }
html[${TRANSITION_ATTR}="radial"]::view-transition-new(root) { z-index: 9999; }
html[${TRANSITION_ATTR}="radial"] *,
html[${TRANSITION_ATTR}="radial"] *::before,
html[${TRANSITION_ATTR}="radial"] *::after {
  transition: none !important;
}
`

type ViewTransitionHandle = {
  ready: Promise<void>
  finished: Promise<void>
  skipTransition?: () => void
}

type DocumentWithViewTransition = Document & {
  startViewTransition?: (updateCallback: () => void) => ViewTransitionHandle
}

let activeTransition: ViewTransitionHandle | null = null
let activeAnimation: Animation | null = null
let transitionSeq = 0

function ensureTransitionStyles() {
  if (typeof document === "undefined") return
  if (document.getElementById(TRANSITION_STYLE_ID)) return
  const style = document.createElement("style")
  style.id = TRANSITION_STYLE_ID
  style.textContent = TRANSITION_STYLES
  document.head.appendChild(style)
}

function isEditableTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false
  return (
    target.isContentEditable ||
    target.tagName === "INPUT" ||
    target.tagName === "TEXTAREA" ||
    target.tagName === "SELECT"
  )
}

function toggleDarkClass() {
  const root = document.documentElement
  const nextDark = !root.classList.contains("dark")
  root.classList.toggle("dark", nextDark)
  root.classList.toggle("light", !nextDark)
  root.style.colorScheme = nextDark ? "dark" : "light"
}

function resolveOrigin(
  point?: { x: number; y: number },
  element?: HTMLElement | null
) {
  if (point && (point.x !== 0 || point.y !== 0)) return point
  if (element) {
    const rect = element.getBoundingClientRect()
    if (rect.width > 0 || rect.height > 0) {
      return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
    }
  }
  return { x: window.innerWidth / 2, y: window.innerHeight / 2 }
}

function toggleDarkWithRadialWave(
  point?: { x: number; y: number },
  element?: HTMLElement | null
) {
  const doc = document as DocumentWithViewTransition
  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches
  if (reducedMotion || !doc.startViewTransition) {
    toggleDarkClass()
    return
  }

  // Avoid overlapping View Transitions, which can destabilize Chromium's
  // compositor on rapid consecutive toggles.
  if (activeTransition) {
    const previous = activeTransition
    activeTransition = null
    transitionSeq += 1
    activeAnimation?.cancel()
    activeAnimation = null
    try {
      previous.skipTransition?.()
    } catch {
      // Ignore already-settled transitions.
    }
    document.documentElement.removeAttribute(TRANSITION_ATTR)
    toggleDarkClass()
    return
  }

  ensureTransitionStyles()

  const origin = resolveOrigin(point, element)
  const x = Math.round(origin.x)
  const y = Math.round(origin.y)
  const endRadius = Math.ceil(
    Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    )
  )

  const id = ++transitionSeq
  const root = document.documentElement
  root.setAttribute(TRANSITION_ATTR, "radial")

  let transition: ViewTransitionHandle
  try {
    transition = doc.startViewTransition(() => {
      toggleDarkClass()
    })
  } catch {
    if (id === transitionSeq) root.removeAttribute(TRANSITION_ATTR)
    toggleDarkClass()
    return
  }

  activeTransition = transition

  transition.ready
    .then(() => {
      if (id !== transitionSeq) return
      activeAnimation = root.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${endRadius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: 520,
          easing: RADIAL_EASING,
          pseudoElement: "::view-transition-new(root)",
        }
      )
    })
    .catch(() => {})

  transition.finished
    .finally(() => {
      if (id !== transitionSeq) return
      activeTransition = null
      activeAnimation = null
      root.removeAttribute(TRANSITION_ATTR)
    })
    .catch(() => {})
}

export function VelvetExample() {
  const [copied, setCopied] = useState(false)
  const [darkKeyPressed, setDarkKeyPressed] = useState(false)
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const kbdOriginRef = useRef<HTMLSpanElement | null>(null)

  useEffect(() => {
    ensureTransitionStyles()

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.repeat) return
      if (event.metaKey || event.ctrlKey || event.altKey) return
      if (isEditableTarget(event.target)) return
      if (event.key.toLowerCase() !== "d") return

      event.preventDefault()
      event.stopImmediatePropagation()
      setDarkKeyPressed(true)
      toggleDarkWithRadialWave(undefined, kbdOriginRef.current)
    }

    const onKeyUp = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === "d") setDarkKeyPressed(false)
    }

    const onBlur = () => setDarkKeyPressed(false)

    window.addEventListener("keydown", onKeyDown, true)
    window.addEventListener("keyup", onKeyUp)
    window.addEventListener("blur", onBlur)
    return () => {
      window.removeEventListener("keydown", onKeyDown, true)
      window.removeEventListener("keyup", onKeyUp)
      window.removeEventListener("blur", onBlur)
      if (copyTimer.current) clearTimeout(copyTimer.current)
    }
  }, [])

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(ADD_COMMAND)
      setCopied(true)
      if (copyTimer.current) clearTimeout(copyTimer.current)
      copyTimer.current = setTimeout(() => setCopied(false), 1800)
    } catch {
      // Clipboard API may be unavailable in restricted contexts.
    }
  }

  return (
    <main className="grid min-h-svh place-items-center bg-muted/35 px-4 py-10 text-foreground sm:px-6 dark:bg-background">
      <Card className="w-full max-w-[432px] gap-0 py-0">
        <CardHeader className="flex flex-col gap-5 px-6 pt-6 pb-5">
          <div className="flex w-full items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="grid size-8 shrink-0 place-items-center rounded-xl border border-border/80 bg-muted/50 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 256 256"
                  className="size-4.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="28"
                  strokeLinecap="round"
                >
                  <path d="M40 58C52 106 62 168 86 168C114 168 144 108 204 48M136 210L168 178" />
                  <circle
                    cx="216"
                    cy="130"
                    r="15"
                    fill="currentColor"
                    stroke="none"
                  />
                </svg>
              </span>
              <span className="text-sm font-medium tracking-tight">
                Velvet UI
              </span>
            </div>
            <Badge variant="secondary">Ready</Badge>
          </div>

          <div className="space-y-1.5">
            <CardTitle className="text-xl font-semibold tracking-tight">
              Project ready
            </CardTitle>
            <CardDescription className="text-[13.5px] leading-relaxed">
              Add components with the CLI or start editing this page.
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent className="space-y-3 px-6 pb-6">
          <div className="flex items-center justify-between gap-2 rounded-2xl border border-border/75 bg-muted/45 py-1.5 pr-1.5 pl-3.5 dark:bg-muted/30">
            <code className="min-w-0 truncate font-mono text-xs text-foreground/90">
              <span
                aria-hidden="true"
                className="mr-2 text-muted-foreground select-none"
              >
                $
              </span>
              {ADD_COMMAND}
            </code>
            <Button
              type="button"
              size="xs"
              variant="outline"
              onClick={handleCopy}
              aria-label={copied ? "Copied CLI command" : "Copy CLI command"}
              className="h-7 rounded-xl bg-background/90 px-2.5 text-xs shadow-none dark:bg-card/80"
            >
              {copied ? (
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  className="size-3"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M20 6 9 17l-5-5" />
                </svg>
              ) : (
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  className="size-3"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
                  <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
                </svg>
              )}
              {copied ? "Copied" : "Copy"}
            </Button>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <Button
              variant="default"
              className="w-full"
              nativeButton={false}
              render={
                <a
                  href="https://velvet.shishishi.cc/docs/components/button"
                  target="_blank"
                  rel="noreferrer"
                />
              }
            >
              Components
              <svg
                aria-hidden="true"
                data-icon="inline-end"
                viewBox="0 0 24 24"
                className="size-3.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M7 7h10v10" />
                <path d="M7 17 17 7" />
              </svg>
            </Button>
            <Button
              variant="outline"
              className="w-full"
              nativeButton={false}
              render={
                <a
                  href="https://velvet.shishishi.cc/docs/installation"
                  target="_blank"
                  rel="noreferrer"
                />
              }
            >
              Documentation
            </Button>
          </div>
        </CardContent>

        <Separator animated className="bg-border/70" />

        <CardFooter className="flex-wrap justify-between gap-3 bg-muted/30 px-6 py-3 text-xs text-muted-foreground dark:bg-muted/20">
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={(event) => {
              toggleDarkWithRadialWave(
                { x: event.clientX, y: event.clientY },
                kbdOriginRef.current
              )
            }}
            className="-ml-2 h-7 gap-1.5 rounded-xl px-2 text-xs font-normal text-muted-foreground hover:text-foreground"
          >
            <span>Press</span>
            <span ref={kbdOriginRef} className="inline-flex">
              <Kbd
                pressed={darkKeyPressed}
                className="h-5 min-w-5 rounded-md px-1.5 text-[11px]"
              >
                d
              </Kbd>
            </span>
            <span>for dark mode</span>
          </Button>
          <span className="font-mono text-[11px] text-muted-foreground/75">
            velvet-example.tsx
          </span>
        </CardFooter>
      </Card>
    </main>
  )
}
