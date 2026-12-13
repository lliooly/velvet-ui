"use client"

import Link from "next/link"
import { ArrowRightIcon } from "lucide-react"

import { useSiteTranslations } from "@/data/site-i18n"
import {
  INSTALLATION_COMPONENTS_JSON_SNIPPET,
  INSTALLATION_PROVIDER_SNIPPET,
} from "@/data/system-snippets"
import { type PackageManager } from "@/lib/cli-commands"
import { CliCommand } from "@/components/docs/cli-command"
import { CodeBlock } from "@/components/docs/code-block"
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

export interface InstallationPageClientProps {
  highlightedComponentsJson: string
  highlightedProvider: string
  highlightedMotionCli: Record<PackageManager, string>
  highlightedButtonCli: Record<PackageManager, string>
}

export function InstallationPageClient({
  highlightedComponentsJson,
  highlightedProvider,
  highlightedMotionCli,
  highlightedButtonCli,
}: InstallationPageClientProps) {
  const t = useSiteTranslations("installationPage")
  const tNav = useSiteTranslations("nav")

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-10 pb-16">
      <div className="flex flex-col gap-3">
        <Breadcrumb>
          <BreadcrumbList className="text-xs">
            <BreadcrumbItem>
              <BreadcrumbLink render={<Link href="/" />}>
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

      <div className="flex flex-col gap-8 border-l border-border pl-6">
        <section className="relative flex flex-col gap-3">
          <span className="absolute -left-[35px] flex size-6 items-center justify-center rounded-full border border-border bg-background font-mono text-xs font-medium text-foreground">
            1
          </span>
          <h2 className="text-base font-semibold text-foreground">
            {t("step1Title")}
          </h2>
          <CodeBlock
            code={INSTALLATION_COMPONENTS_JSON_SNIPPET}
            highlightedHtml={highlightedComponentsJson}
            language="json"
            filename="components.json"
          />
        </section>

        <section className="relative flex flex-col gap-3">
          <span className="absolute -left-[35px] flex size-6 items-center justify-center rounded-full border border-border bg-background font-mono text-xs font-medium text-foreground">
            2
          </span>
          <h2 className="text-base font-semibold text-foreground">
            {t("step2Title")}
          </h2>
          <CliCommand
            mode="shadcn-add"
            target="https://velvet.shishishi.cc/r/motion.json"
            highlightedCommands={highlightedMotionCli}
          />
        </section>

        <section className="relative flex flex-col gap-3">
          <span className="absolute -left-[35px] flex size-6 items-center justify-center rounded-full border border-border bg-background font-mono text-xs font-medium text-foreground">
            3
          </span>
          <h2 className="text-base font-semibold text-foreground">
            {t("step3Title")}
          </h2>
          <CodeBlock
            code={INSTALLATION_PROVIDER_SNIPPET}
            highlightedHtml={highlightedProvider}
            language="tsx"
            filename="src/components/providers.tsx"
          />
        </section>

        <section className="relative flex flex-col gap-3">
          <span className="absolute -left-[35px] flex size-6 items-center justify-center rounded-full border border-border bg-background font-mono text-xs font-medium text-foreground">
            4
          </span>
          <h2 className="text-base font-semibold text-foreground">
            {t("step4Title")}
          </h2>
          <CliCommand
            mode="shadcn-add"
            target="https://velvet.shishishi.cc/r/button.json"
            highlightedCommands={highlightedButtonCli}
          />
        </section>
      </div>

      <Separator />

      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          nativeButton={false}
          render={<Link href="/docs/system/motion" />}
        >
          {t("ctaSystem")}
          <ArrowRightIcon data-icon="inline-end" />
        </Button>
        <Button
          nativeButton={false}
          render={<Link href="/docs/components/button" />}
        >
          {t("ctaComponents")}
          <ArrowRightIcon data-icon="inline-end" />
        </Button>
      </div>
    </div>
  )
}
