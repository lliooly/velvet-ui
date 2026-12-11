import { Suspense } from "react"
import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  ExternalLinkIcon,
} from "lucide-react"

import { COMPONENT_DOCS, getComponentDoc } from "@/data/components"
import { COMPONENT_SLUGS, type ComponentSlug } from "@/data/docs-nav"
import { readUiComponentSource } from "@/data/docs-source"
import { CodeBlock } from "@/components/docs/code-block"
import {
  ComponentExampleDemo,
  ComponentPrimaryDemo,
} from "@/components/docs/component-demos"
import { ComponentPreview } from "@/components/docs/component-preview"
import { InstallationTabs } from "@/components/docs/installation-tabs"
import { PropsTable } from "@/components/docs/props-table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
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
          <div className="flex gap-2 pt-1">
            <Skeleton className="h-6 w-28 rounded-full" />
            <Skeleton className="h-6 w-32 rounded-full" />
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

  const sourceCode = readUiComponentSource(doc.slug)
  const index = COMPONENT_SLUGS.indexOf(doc.slug as ComponentSlug)
  const prevSlug = index > 0 ? COMPONENT_SLUGS[index - 1] : null
  const nextSlug =
    index >= 0 && index < COMPONENT_SLUGS.length - 1
      ? COMPONENT_SLUGS[index + 1]
      : null

  const prevDoc = prevSlug ? COMPONENT_DOCS[prevSlug] : null
  const nextDoc = nextSlug ? COMPONENT_DOCS[nextSlug] : null

  const tocItems = [
    { href: "#preview", label: "Preview" },
    { href: "#installation", label: "Installation" },
    { href: "#usage", label: "Usage" },
    ...(doc.examples.length > 0
      ? [{ href: "#examples", label: "Examples" }]
      : []),
    { href: "#api-reference", label: "API Reference" },
  ]

  return (
    <div className="mx-auto flex w-full max-w-5xl items-start gap-10 pb-16">
      {/* Main Article */}
      <article className="min-w-0 flex-1 flex-col space-y-10">
        {/* Header */}
        <header className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Link href="/" className="hover:text-foreground">
                Docs
              </Link>
              <span>/</span>
              <span>Components</span>
              <span>/</span>
              <span className="font-medium text-foreground">{doc.title}</span>
            </div>

            <div className="hidden items-center gap-1.5 sm:flex">
              {prevDoc ? (
                <Link href={`/docs/components/${prevDoc.slug}`}>
                  <Button
                    variant="outline"
                    size="icon-sm"
                    aria-label={`Previous: ${prevDoc.title}`}
                  >
                    <ChevronLeftIcon />
                  </Button>
                </Link>
              ) : null}
              {nextDoc ? (
                <Link href={`/docs/components/${nextDoc.slug}`}>
                  <Button
                    variant="outline"
                    size="icon-sm"
                    aria-label={`Next: ${nextDoc.title}`}
                  >
                    <ChevronRightIcon />
                  </Button>
                </Link>
              ) : null}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <h1 className="text-3xl font-semibold tracking-tight text-foreground">
              {doc.title}
            </h1>
            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
              {doc.description}
            </p>
          </div>

          {/* Metadata Badges using Velvet Badge */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <Badge
              variant="secondary"
              disableMotion
              className="h-6 px-2.5 font-mono text-[11px]"
            >
              spring: {doc.spring}
            </Badge>
            {doc.dependencies.map((dep) => (
              <Badge
                key={dep}
                variant="outline"
                disableMotion
                className="h-6 px-2.5 font-mono text-[11px] text-muted-foreground"
              >
                {dep}
              </Badge>
            ))}
            <a
              href={`/r/${doc.slug}.json`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex"
            >
              <Badge
                variant="outline"
                disableMotion
                className="h-6 gap-1 px-2.5 font-mono text-[11px] text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                registry.json
                <ExternalLinkIcon className="size-2.5" />
              </Badge>
            </a>
          </div>
        </header>

        {/* 1. Primary Preview & Code */}
        <section id="preview" className="scroll-mt-20">
          <ComponentPreview
            title={doc.previewTitle}
            description={doc.previewDescription}
            spring={doc.spring}
            code={doc.previewCode}
            filename={`${doc.slug}-demo.tsx`}
          >
            <ComponentPrimaryDemo slug={doc.slug} />
          </ComponentPreview>
        </section>

        {/* 2. Installation (CLI + Manual live source) */}
        <section id="installation" className="flex scroll-mt-20 flex-col gap-4">
          <h2 className="text-xl font-semibold tracking-tight text-foreground">
            Installation
          </h2>
          <InstallationTabs
            slug={doc.slug}
            registryUrl={doc.registryUrl}
            dependencies={doc.dependencies}
            sourceCode={sourceCode}
            sourceFilePath={doc.sourcePath}
          />
        </section>

        {/* 3. Usage */}
        <section id="usage" className="flex scroll-mt-20 flex-col gap-4">
          <h2 className="text-xl font-semibold tracking-tight text-foreground">
            Usage
          </h2>
          <div className="flex flex-col gap-3">
            <CodeBlock
              code={doc.usageImport}
              language="tsx"
              filename="import"
            />
            <CodeBlock code={doc.usageCode} language="tsx" filename="usage" />
          </div>
        </section>

        {/* 4. Additional Examples */}
        {doc.examples.length > 0 ? (
          <section id="examples" className="flex scroll-mt-20 flex-col gap-6">
            <h2 className="text-xl font-semibold tracking-tight text-foreground">
              Examples
            </h2>
            <div className="flex flex-col gap-8">
              {doc.examples.map((example) => (
                <div key={example.id} className="flex flex-col gap-3">
                  <div className="flex flex-col gap-1">
                    <h3 className="text-base font-semibold text-foreground">
                      {example.title}
                    </h3>
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      {example.description}
                    </p>
                  </div>
                  <ComponentPreview
                    title={example.title}
                    spring={doc.spring}
                    code={example.code}
                    filename={`${example.id}.tsx`}
                  >
                    <ComponentExampleDemo exampleId={example.id} />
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
            API Reference
          </h2>
          <PropsTable propsList={doc.props} />
        </section>

        {/* Prev / Next Footer using Velvet Button */}
        <nav
          aria-label="Component pagination"
          className="flex items-center justify-between gap-4 border-t border-border pt-6"
        >
          {prevDoc ? (
            <Link href={`/docs/components/${prevDoc.slug}`}>
              <Button variant="outline">
                <ChevronLeftIcon data-icon="inline-start" />
                {prevDoc.title}
              </Button>
            </Link>
          ) : (
            <div />
          )}

          {nextDoc ? (
            <Link href={`/docs/components/${nextDoc.slug}`}>
              <Button variant="outline">
                {nextDoc.title}
                <ChevronRightIcon data-icon="inline-end" />
              </Button>
            </Link>
          ) : (
            <div />
          )}
        </nav>
      </article>

      {/* Right Sticky On-This-Page TOC */}
      <aside className="sticky top-24 hidden w-44 shrink-0 xl:block">
        <div className="flex flex-col gap-2">
          <h4 className="text-xs font-semibold text-foreground">
            On This Page
          </h4>
          <ul className="flex flex-col gap-1.5 border-l border-border/80 pl-3 text-xs text-muted-foreground">
            {tocItems.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  className="transition-colors hover:text-foreground"
                >
                  {item.label}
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
