import { Suspense } from "react"
import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"

import { COMPONENT_DOCS, getComponentDoc } from "@/data/components"
import {
  COMPONENT_SLUGS,
  isAIElementSlug,
  ORDERED_COMPONENT_SLUGS,
  type ComponentSlug,
} from "@/data/docs-nav"
import { readDemoSource, readUiComponentSource } from "@/data/docs-source"
import {
  buildVelvetPackageInstallTarget,
  rewriteImportToVelvetPackage,
} from "@/lib/cli-commands"
import { highlightCliCommands, highlightCode } from "@/lib/highlight-code"
import { DemoRenderer, type DemoId } from "@/components/demos"
import { CodeBlock } from "@/components/docs/code-block"
import { ComponentPreview } from "@/components/docs/component-preview"
import {
  DocsChromeLabel,
  type DocsChromeKey,
} from "@/components/docs/docs-chrome-label"
import { InstallationTabs } from "@/components/docs/installation-tabs"
import { PropsTable } from "@/components/docs/props-table"
import { Badge } from "@/components/ui/badge"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import { ButtonGroup } from "@/components/ui/button-group"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"

export function generateStaticParams() {
  return COMPONENT_SLUGS.map((slug) => ({ slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const doc = getComponentDoc(slug)
  if (!doc) return { title: "Component Not Found — Velvet UI" }
  return {
    title: `${doc.title} — Velvet UI`,
    description: doc.description,
  }
}

function ComponentDocSkeleton() {
  return (
    <div className="mx-auto flex w-full max-w-5xl items-start gap-10 pb-16">
      <div className="min-w-0 flex-1 space-y-10">
        <div className="flex flex-col gap-4">
          <Skeleton className="h-4 w-44 rounded-full" />
          <div className="flex flex-col gap-2.5">
            <Skeleton className="h-9 w-56 rounded-2xl" />
            <Skeleton className="h-4 w-full max-w-xl rounded-full" />
          </div>
        </div>
        <Skeleton className="h-72 w-full rounded-3xl" />
        <Skeleton className="h-40 w-full rounded-3xl" />
      </div>
      <aside className="hidden w-44 shrink-0 xl:block">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-4 w-24 rounded-full" />
          <Skeleton className="h-3.5 w-20 rounded-full" />
          <Skeleton className="h-3.5 w-24 rounded-full" />
          <Skeleton className="h-3.5 w-16 rounded-full" />
        </div>
      </aside>
    </div>
  )
}

async function ComponentDocContent({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const doc = getComponentDoc(slug)
  if (!doc) notFound()

  const hasDemo = doc.hasDemo !== false
  const previewDemoId = hasDemo ? (`${doc.slug}-demo` as DemoId) : null
  const previewCode = previewDemoId ? readDemoSource(previewDemoId) : null
  const sourceCode = readUiComponentSource(doc.slug)
  const highlightedPreviewCode = previewCode
    ? highlightCode(previewCode, "tsx")
    : null
  const highlightedSourceCode = highlightCode(sourceCode, "tsx")
  const highlightedPackageCommands = highlightCliCommands(
    "install",
    buildVelvetPackageInstallTarget(doc.dependencies)
  )
  const packageImportCode = rewriteImportToVelvetPackage(doc.usageImport)
  const highlightedPackageImport = highlightCode(packageImportCode, "tsx")
  const highlightedCliCommands = highlightCliCommands(
    "velvet-add",
    doc.registryUrl
  )
  const highlightedInstallCommands =
    doc.dependencies.length > 0
      ? highlightCliCommands("install", doc.dependencies.join(" "))
      : undefined
  const highlightedUsageImport = highlightCode(doc.usageImport, "tsx")
  const highlightedUsageCode = highlightCode(doc.usageCode, "tsx")
  const examplesWithCode = doc.examples.map((example) => {
    const code = readDemoSource(example.id)
    return {
      example,
      code,
      highlightedCode: highlightCode(code, "tsx"),
    }
  })
  const index = ORDERED_COMPONENT_SLUGS.indexOf(doc.slug as ComponentSlug)
  const prevSlug = index > 0 ? ORDERED_COMPONENT_SLUGS[index - 1] : null
  const nextSlug =
    index >= 0 && index < ORDERED_COMPONENT_SLUGS.length - 1
      ? ORDERED_COMPONENT_SLUGS[index + 1]
      : null
  const isAIElement = isAIElementSlug(doc.slug)

  const prevDoc = prevSlug ? COMPONENT_DOCS[prevSlug] : null
  const nextDoc = nextSlug ? COMPONENT_DOCS[nextSlug] : null

  const tocItems: { href: string; labelKey: DocsChromeKey }[] = [
    ...(hasDemo
      ? [{ href: "#preview", labelKey: "docsChrome.preview" as const }]
      : []),
    { href: "#installation", labelKey: "docsChrome.installation" },
    { href: "#usage", labelKey: "docsChrome.usage" },
    ...(doc.examples.length > 0
      ? [{ href: "#examples", labelKey: "docsChrome.examples" as const }]
      : []),
    { href: "#api-reference", labelKey: "docsChrome.apiReference" },
  ]

  return (
    <div className="mx-auto flex w-full max-w-5xl items-start gap-10 pb-16">
      {/* Main Article */}
      <article className="min-w-0 flex-1 flex-col space-y-10">
        {/* Header */}
        <header className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-4">
            <Breadcrumb>
              <BreadcrumbList className="text-xs">
                <BreadcrumbItem>
                  <BreadcrumbLink render={<Link href="/docs/introduction" />}>
                    <DocsChromeLabel id="nav.docs" />
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbLink
                    render={
                      <Link
                        href={
                          isAIElement
                            ? "/docs/components#ai"
                            : "/docs/components"
                        }
                      />
                    }
                  >
                    <DocsChromeLabel
                      id={
                        isAIElement
                          ? "nav.groups.aiElements"
                          : "nav.groups.components"
                      }
                    />
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage>{doc.title}</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>

            {prevDoc || nextDoc ? (
              <div className="hidden sm:block">
                <ButtonGroup>
                  {prevDoc ? (
                    <Button
                      variant="outline"
                      size="icon-sm"
                      nativeButton={false}
                      aria-label={`Previous: ${prevDoc.title}`}
                      render={
                        <Link href={`/docs/components/${prevDoc.slug}`} />
                      }
                    >
                      <ChevronLeftIcon />
                    </Button>
                  ) : null}
                  {nextDoc ? (
                    <Button
                      variant="outline"
                      size="icon-sm"
                      nativeButton={false}
                      aria-label={`Next: ${nextDoc.title}`}
                      render={
                        <Link href={`/docs/components/${nextDoc.slug}`} />
                      }
                    >
                      <ChevronRightIcon />
                    </Button>
                  ) : null}
                </ButtonGroup>
              </div>
            ) : null}
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-3xl font-semibold tracking-tight text-foreground">
                {doc.title}
              </h1>
              {doc.badge ? (
                <Badge
                  variant="outline"
                  disableMotion
                  className="h-5 px-2 font-mono text-[10.5px] text-muted-foreground"
                >
                  {doc.badge}
                </Badge>
              ) : null}
            </div>
            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
              {doc.description}
            </p>
          </div>
        </header>

        {/* 1. Primary Preview & Code */}
        {previewDemoId && previewCode && highlightedPreviewCode ? (
          <section id="preview" className="scroll-mt-20">
            <ComponentPreview
              title={doc.previewTitle}
              spring={doc.spring}
              fullBleed={doc.slug === "sidebar" || doc.slug === "navbar"}
              code={previewCode}
              highlightedCode={highlightedPreviewCode}
              filename={`${previewDemoId}.tsx`}
            >
              <DemoRenderer id={previewDemoId} />
            </ComponentPreview>
          </section>
        ) : null}

        {/* 2. Installation (CLI + Manual live source) */}
        <section id="installation" className="flex scroll-mt-20 flex-col gap-4">
          <h2 className="text-xl font-semibold tracking-tight text-foreground">
            <DocsChromeLabel id="docsChrome.installation" />
          </h2>
          <InstallationTabs
            slug={doc.slug}
            registryUrl={doc.registryUrl}
            dependencies={doc.dependencies}
            sourceCode={sourceCode}
            highlightedSourceCode={highlightedSourceCode}
            highlightedPackageCommands={highlightedPackageCommands}
            packageImportCode={packageImportCode}
            highlightedPackageImport={highlightedPackageImport}
            highlightedCliCommands={highlightedCliCommands}
            highlightedInstallCommands={highlightedInstallCommands}
            sourceFilePath={doc.sourcePath}
          />
        </section>

        {/* 3. Usage */}
        <section id="usage" className="flex scroll-mt-20 flex-col gap-4">
          <h2 className="text-xl font-semibold tracking-tight text-foreground">
            <DocsChromeLabel id="docsChrome.usage" />
          </h2>
          <div className="flex flex-col gap-3">
            <CodeBlock
              code={doc.usageImport}
              highlightedHtml={highlightedUsageImport}
              language="tsx"
              filename="import"
            />
            <CodeBlock
              code={doc.usageCode}
              highlightedHtml={highlightedUsageCode}
              language="tsx"
              filename="usage"
            />
          </div>
        </section>

        {/* 4. Additional Examples */}
        {doc.examples.length > 0 ? (
          <section id="examples" className="flex scroll-mt-20 flex-col gap-6">
            <h2 className="text-xl font-semibold tracking-tight text-foreground">
              <DocsChromeLabel id="docsChrome.examples" />
            </h2>
            <div className="flex flex-col gap-8">
              {examplesWithCode.map(({ example, code, highlightedCode }) => (
                <div key={example.id} className="flex flex-col gap-3">
                  <h3 className="text-base font-semibold text-foreground">
                    {example.title}
                  </h3>
                  <ComponentPreview
                    title={example.title}
                    spring={doc.spring}
                    code={code}
                    highlightedCode={highlightedCode}
                    filename={`${example.id}.tsx`}
                  >
                    <DemoRenderer id={example.id} />
                  </ComponentPreview>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        {/* 5. API Reference */}
        <section
          id="api-reference"
          className="flex scroll-mt-20 flex-col gap-4"
        >
          <h2 className="text-xl font-semibold tracking-tight text-foreground">
            <DocsChromeLabel id="docsChrome.apiReference" />
          </h2>
          <PropsTable propsList={doc.props} />
        </section>

        <Separator />

        {/* Prev / Next Footer using Velvet Button */}
        <nav
          aria-label="Component pagination"
          className="flex items-center justify-between gap-4"
        >
          {prevDoc ? (
            <Button
              variant="outline"
              nativeButton={false}
              render={<Link href={`/docs/components/${prevDoc.slug}`} />}
            >
              <ChevronLeftIcon data-icon="inline-start" />
              {prevDoc.title}
            </Button>
          ) : (
            <div />
          )}

          {nextDoc ? (
            <Button
              variant="outline"
              nativeButton={false}
              render={<Link href={`/docs/components/${nextDoc.slug}`} />}
            >
              {nextDoc.title}
              <ChevronRightIcon data-icon="inline-end" />
            </Button>
          ) : (
            <div />
          )}
        </nav>
      </article>

      {/* Right Sticky On-This-Page TOC */}
      <aside className="sticky top-24 hidden w-44 shrink-0 xl:block">
        <div className="flex flex-col gap-2">
          <h4 className="text-xs font-semibold text-foreground">
            <DocsChromeLabel id="docsChrome.onThisPage" />
          </h4>
          <ul className="flex flex-col gap-1.5 border-l border-border/80 pl-3 text-xs text-muted-foreground">
            {tocItems.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  className="transition-colors hover:text-foreground"
                >
                  <DocsChromeLabel id={item.labelKey} />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  )
}

export default function ComponentDocPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  return (
    <Suspense fallback={<ComponentDocSkeleton />}>
      <ComponentDocContent params={params} />
    </Suspense>
  )
}
