"use client"

import * as React from "react"
import { MonitorIcon, MoonIcon, SunIcon } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"
import { useTheme } from "next-themes"

import { useVelvetSpring } from "@/lib/motion"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

const emptySubscribe = () => () => {}

const THEME_LABELS: Record<string, string> = {
  light: "Theme: Light",
  dark: "Theme: Dark",
  system: "Theme: System",
}

export function ThemeToggle() {
  const { theme, setTheme } = useTheme()
  const mounted = React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  )
  const spring = useVelvetSpring("snappy")

  const currentTheme = mounted ? (theme ?? "system") : "system"

  return (
    <DropdownMenu>
      <Tooltip>
        <TooltipTrigger
          render={
            <DropdownMenuTrigger
              render={
                <Button
                  variant="outline"
                  size="icon-sm"
                  aria-label="Select theme"
                  className="relative overflow-hidden"
                >
                  <AnimatePresence mode="wait" initial={false}>
                    {currentTheme === "dark" ? (
                      <motion.span
                        key="moon"
                        initial={{ opacity: 0, rotate: -30, scale: 0.7 }}
                        animate={{ opacity: 1, rotate: 0, scale: 1 }}
                        exit={{ opacity: 0, rotate: 30, scale: 0.7 }}
                        transition={spring}
                        className="flex items-center justify-center"
                      >
                        <MoonIcon />
                      </motion.span>
                    ) : currentTheme === "light" ? (
                      <motion.span
                        key="sun"
                        initial={{ opacity: 0, rotate: 30, scale: 0.7 }}
                        animate={{ opacity: 1, rotate: 0, scale: 1 }}
                        exit={{ opacity: 0, rotate: -30, scale: 0.7 }}
                        transition={spring}
                        className="flex items-center justify-center"
                      >
                        <SunIcon />
                      </motion.span>
                    ) : (
                      <motion.span
                        key="system"
                        initial={{ opacity: 0, scale: 0.75 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.75 }}
                        transition={spring}
                        className="flex items-center justify-center"
                      >
                        <MonitorIcon />
                      </motion.span>
                    )}
                  </AnimatePresence>
                </Button>
              }
            />
          }
        />
        <TooltipContent side="bottom">
          {THEME_LABELS[currentTheme] ?? "Select theme"}
        </TooltipContent>
      </Tooltip>

      <DropdownMenuContent align="end" className="min-w-36">
        <DropdownMenuRadioGroup
          value={currentTheme}
          onValueChange={(value) => setTheme(value)}
        >
          <DropdownMenuRadioItem value="light">
            <SunIcon className="size-4 text-muted-foreground" />
            <span>Light</span>
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="dark">
            <MoonIcon className="size-4 text-muted-foreground" />
            <span>Dark</span>
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="system">
            <MonitorIcon className="size-4 text-muted-foreground" />
            <span>System</span>
          </DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
