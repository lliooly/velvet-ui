import type { Metadata, Viewport } from "next"
import { Geist_Mono, Inter } from "next/font/google"

import { cn } from "@/lib/utils"
import { SiteShell } from "@/components/docs/site-shell"
import { Providers } from "@/components/providers"
import "./globals.css"

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" })

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
})

export const viewport: Viewport = {
  colorScheme: "light dark",
}

export const metadata: Metadata = {
  title: "Velvet UI — Motion-Crafted shadcn/ui Components",
  description:
    "Fluid, elastic, and restrained animated shadcn/ui components and system primitives powered by Base UI and Motion.",
}

const COLOR_MODE_HEAD_INIT = `(function(){try{var v=localStorage.getItem("velvet-color-mode");if(v&&v!=="neutral"){document.documentElement.setAttribute("data-accent",v);}}catch(e){}})();`

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(
        "min-h-full",
        "antialiased",
        geistMono.variable,
        "font-sans",
        inter.variable
      )}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: COLOR_MODE_HEAD_INIT }} />
      </head>
      <body className="flex min-h-dvh flex-col bg-background text-foreground">
        <Providers>
          <SiteShell>{children}</SiteShell>
        </Providers>
      </body>
    </html>
  )
}
