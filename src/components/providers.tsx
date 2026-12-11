"use client"

import * as React from "react"
import { ThemeProvider } from "next-themes"

import { VelvetMotionProvider } from "@/lib/motion"
import { TooltipProvider } from "@/components/ui/tooltip"

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <VelvetMotionProvider>
        <TooltipProvider delay={180}>{children}</TooltipProvider>
      </VelvetMotionProvider>
    </ThemeProvider>
  )
}
