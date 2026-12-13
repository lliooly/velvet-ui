"use client"

import Link from "next/link"
import { ArrowRightIcon } from "lucide-react"

import { SYSTEM_NAV } from "@/data/docs-nav"
import { SiteLocalizedText, useSiteTranslations } from "@/data/site-i18n"
import {
  ComponentDirectory,
  type DirectoryItem,
} from "@/components/docs/component-directory"
import { MotionLab } from "@/components/playground/motion-lab"
import { SpringShowcase } from "@/components/playground/spring-showcase"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Kbd, KbdGroup } from "@/components/ui/kbd"
import { Separator } from "@/components/ui/separator"

const SYSTEM_CARD_KEYS = [
  { key: "motion", href: "/docs/system/motion" },
  { key: "progressiveBlur", href: "/docs/system/progressive-blur" },
  { key: "darkMode", href: "/docs/system/dark-mode" },
  { key: "colorMode", href: "/docs/system/color-mode" },
  { key: "localization", href: "/docs/system/localization" },
] as const

export function HomePageClient({ items }: { items: DirectoryItem[] }) {
  const t = useSiteTranslations("home")

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-12 pb-16">
      {/* Hero */}
      <section className="flex max-w-2xl flex-col gap-4 pt-2">
        <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          {t("heroTitle")}
        </h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          <SiteLocalizedText
            id="home.heroSubtitle"
            values={{
              count: items.length,
              systemCount: SYSTEM_NAV.length,
              kbd: (
                <KbdGroup className="mx-0.5 align-middle">
                  <Kbd className="h-5 min-w-5 px-1 text-[10.5px]">⌘</Kbd>
                  <Kbd className="h-5 min-w-5 px-1 text-[10.5px]">K</Kbd>
                </KbdGroup>
              ),
            }}
          />
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <Button nativeButton={false} render={<Link href="/docs/installation" />}>
            {t("ctaGetStarted")}
            <ArrowRightIcon data-icon="inline-end" />
          </Button>
          <Button
            variant="outline"
            nativeButton={false}
            render={<Link href="/docs/components/button" />}
          >
            {t("ctaBrowseComponents")}
          </Button>
          <Button
            variant="ghost"
            nativeButton={false}
            render={<Link href="/docs/playground" />}
          >
            {t("ctaShowcase")}
          </Button>
        </div>
      </section>

      <Separator />

      {/* System */}
      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold tracking-tight text-foreground">
          {t("systemSectionTitle")}
        </h2>
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {SYSTEM_CARD_KEYS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="block rounded-3xl outline-none focus-visible:ring-3 focus-visible:ring-ring/40"
            >
              <Card
                interactive
                size="sm"
                className="h-full rounded-3xl bg-card/65 shadow-none"
              >
                <CardHeader className="gap-1.5">
                  <CardTitle className="text-sm">
                    {t(`systemCards.${item.key}.title`)}
                  </CardTitle>
                  <CardDescription className="line-clamp-2 text-xs leading-relaxed">
                    {t(`systemCards.${item.key}.description`)}
                  </CardDescription>
                </CardHeader>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      <Separator />

      {/* Components */}
      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold tracking-tight text-foreground">
          {t("componentsSectionTitle")}
        </h2>
        <ComponentDirectory items={items} />
      </section>

      <Separator />

      {/* Spring Presets */}
      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold tracking-tight text-foreground">
          {t("physicsSectionTitle")}
        </h2>
        <MotionLab title={t("physicsSectionTitle")} spring="velvet">
          <SpringShowcase />
        </MotionLab>
      </section>
    </div>
  )
}
