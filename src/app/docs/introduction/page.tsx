import type { Metadata } from "next"

import { IntroductionPageClient } from "@/components/docs/introduction-page-client"

export const metadata: Metadata = {
  title: "Introduction — Velvet UI",
  description:
    "Motion-crafted shadcn/ui component registry powered by Base UI, Motion, and Tailwind CSS v4.",
}

export default function IntroductionPage() {
  return <IntroductionPageClient />
}
