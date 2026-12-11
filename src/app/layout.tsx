import type { Metadata } from "next"
import { Geist_Mono, Inter } from "next/font/google"

import { SiteShell } from "@/components/docs/site-shell"
import { Providers } from "@/components/providers"
import "./globals.css"
import { cn } from "@/lib/utils";

const inter = Inter({subsets:['latin'],variable:'--font-sans'})

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
})

export const metadata: Metadata = {
  title: "Velvet UI — Motion-Crafted shadcn/ui Components",
  description:
    "Fluid, elastic, and restrained animated shadcn/ui components powered by Base UI and Motion.",
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn("h-full", "antialiased", geistMono.variable, "font-sans", inter.variable)}
    >
      <body className="flex min-h-full flex-col bg-background text-foreground">
        <Providers>
          <SiteShell>{children}</SiteShell>
        </Providers>
      </body>
    </html>
  )
}
