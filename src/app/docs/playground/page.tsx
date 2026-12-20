"use client"

import Link from "next/link"

import { useSiteTranslations } from "@/data/site-i18n"
import { MotionLab } from "@/components/playground/motion-lab"
import { Phase1Demos } from "@/components/playground/phase1-demos"
import { SpringShowcase } from "@/components/playground/spring-showcase"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"

export default function PlaygroundPage() {
  const t = useSiteTranslations("playgroundPage")
  const tNav = useSiteTranslations("nav")

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-10 pb-16">
      <div className="flex flex-col gap-3">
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
      </div>

      <MotionLab title={t("springTitle")} spring="velvet">
        <SpringShowcase />
      </MotionLab>

      <Phase1Demos />
    </div>
  )
}
