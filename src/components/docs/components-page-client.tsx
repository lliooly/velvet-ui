"use client"

import Link from "next/link"
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"

import { useSiteTranslations } from "@/data/site-i18n"
import {
  ComponentDirectory,
  type DirectoryItem,
} from "@/components/docs/component-directory"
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

export function ComponentsPageClient({ items }: { items: DirectoryItem[] }) {
  const t = useSiteTranslations("componentsPage")
  const tNav = useSiteTranslations("nav")

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-8 pb-16">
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
        <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          {t("description", { count: items.length })}
        </p>
      </header>

      <ComponentDirectory items={items} showSearch />

      <Separator />

      {/* Footer Pagination */}
      <nav
        aria-label="Guide pagination"
        className="flex items-center justify-between gap-4"
      >
        <Button
          variant="outline"
          nativeButton={false}
          render={<Link href="/docs/installation" />}
        >
          <ChevronLeftIcon data-icon="inline-start" />
          {t("prevInstallation")}
        </Button>
        <Button
          variant="outline"
          nativeButton={false}
          render={<Link href="/docs/playground" />}
        >
          {t("nextShowcase")}
          <ChevronRightIcon data-icon="inline-end" />
        </Button>
      </nav>
    </div>
  )
}
