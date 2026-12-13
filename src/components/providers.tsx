"use client"

import * as React from "react"

import { SiteI18nProvider } from "@/data/site-i18n"
import { ColorModeProvider } from "@/lib/color-mode"
import { VelvetMotionProvider } from "@/lib/motion"
import { DarkModeProvider } from "@/components/ui/dark-mode"
import { Toaster } from "@/components/ui/toast"
import { TooltipProvider } from "@/components/ui/tooltip"

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <DarkModeProvider>
      <ColorModeProvider>
        <SiteI18nProvider>
          <VelvetMotionProvider>
            <TooltipProvider delay={180}>
              <Toaster>{children}</Toaster>
            </TooltipProvider>
          </VelvetMotionProvider>
        </SiteI18nProvider>
      </ColorModeProvider>
    </DarkModeProvider>
  )
}
