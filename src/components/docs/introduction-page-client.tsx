"use client"

import Link from "next/link"
import {
  ArrowRightIcon,
  Code2Icon,
  LayersIcon,
  PaletteIcon,
  SparklesIcon,
  WindIcon,
} from "lucide-react"

import { useSiteTranslations } from "@/data/site-i18n"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"

const PRINCIPLE_ITEMS = [
  { key: "openCode", icon: Code2Icon },
  { key: "springPhysics", icon: WindIcon },
  { key: "baseUi", icon: LayersIcon },
  { key: "visualSystem", icon: PaletteIcon },
  { key: "aiAndCreate", icon: SparklesIcon },
] as const

const FAQ_ITEMS = [
  { id: "q1", q: "faq.q1", a: "faq.a1" },
  { id: "q2", q: "faq.q2", a: "faq.a2" },
  { id: "q3", q: "faq.q3", a: "faq.a3" },
  { id: "q4", q: "faq.q4", a: "faq.a4" },
] as const

export function IntroductionPageClient() {
  const t = useSiteTranslations("introductionPage")
  const tNav = useSiteTranslations("nav")

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-10 pb-16">
      {/* Header */}
      <header className="flex flex-col gap-3">
        <Breadcrumb>
          <BreadcrumbList className="text-xs">
            <BreadcrumbItem>
              <BreadcrumbLink render={<Link href="/docs/introduction" />}>
                {tNav("docs")}
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>{t("title")}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <h1 className="text-3xl font-semibold tracking-tight text-foreground">
          {t("title")}
        </h1>
        <p className="text-base leading-relaxed text-muted-foreground">
          {t("subtitle")}
        </p>
      </header>

      {/* Editorial Lead */}
      <section className="flex flex-col gap-5">
        <p className="text-sm leading-7 text-foreground/90">{t("lead")}</p>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            nativeButton={false}
            render={<Link href="/docs/installation" />}
          >
            {t("ctaNext")}
            <ArrowRightIcon data-icon="inline-end" />
          </Button>
          <Button
            variant="outline"
            nativeButton={false}
            render={<Link href="/docs/components" />}
          >
            {t("ctaComponents")}
          </Button>
          <Button
            variant="ghost"
            nativeButton={false}
            render={<Link href="/create" />}
          >
            <SparklesIcon data-icon="inline-start" className="size-3.5" />
            {t("ctaCreate")}
          </Button>
        </div>
      </section>

      <Separator />

      {/* Core Principles */}
      <section className="flex flex-col gap-6">
        <h2 className="text-xl font-semibold tracking-tight text-foreground">
          {t("principlesHeading")}
        </h2>

        <div className="flex flex-col gap-7">
          {PRINCIPLE_ITEMS.map(({ key, icon: Icon }) => (
            <div key={key} className="flex items-start gap-3.5">
              <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-2xl border border-border/75 bg-card/70 text-foreground">
                <Icon className="size-4" />
              </span>
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <h3 className="text-base font-semibold tracking-tight text-foreground">
                  {t(`principles.${key}.title`)}
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {t(`principles.${key}.description`)}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <Separator />

      {/* FAQ */}
      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-semibold tracking-tight text-foreground">
          {t("faqHeading")}
        </h2>
        <Accordion defaultValue={["q1"]} className="w-full">
          {FAQ_ITEMS.map((item) => (
            <AccordionItem key={item.id} value={item.id}>
              <AccordionTrigger>{t(item.q)}</AccordionTrigger>
              <AccordionContent className="text-sm leading-relaxed text-muted-foreground">
                {t(item.a)}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>

      <Separator />

      {/* Footer Pagination */}
      <nav
        aria-label="Guide pagination"
        className="flex items-center justify-end gap-4"
      >
        <Button
          variant="outline"
          nativeButton={false}
          render={<Link href="/docs/installation" />}
        >
          {t("ctaNext")}
          <ArrowRightIcon data-icon="inline-end" />
        </Button>
      </nav>
    </div>
  )
}
