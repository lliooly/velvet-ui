"use client"

import * as React from "react"
import {
  ArrowUpRightIcon,
  CheckIcon,
  CopyIcon,
  LockIcon,
  Maximize2Icon,
  Minimize2Icon,
  MonitorIcon,
  MoonIcon,
  Redo2Icon,
  RotateCcwIcon,
  ShuffleIcon,
  SlidersHorizontalIcon,
  SmartphoneIcon,
  SunIcon,
  TabletIcon,
  TerminalIcon,
  Undo2Icon,
  UnlockIcon,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ButtonGroup } from "@/components/ui/button-group"
import { Card } from "@/components/ui/card"
import {
  ColorSwatchGlyph,
} from "@/components/ui/color-mode-picker"
import { type ColorModeId } from "@/lib/color-mode"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemTitle,
} from "@/components/ui/item"
import { Kbd, KbdGroup } from "@/components/ui/kbd"
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { toast } from "@/components/ui/toast"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import {
  color,
  decode,
  encode,
  fields,
  fontFamily,
  iconPackages,
  labels,
  presetKey,
  presets,
  shuffle,
  title,
  variables,
} from "../../../packages/cli/design.mjs"
import base from "../../../public/presets/velvet.json"
import { Glyph, Scenes } from "./scenes"

export type Design = typeof presets.velvet
type FieldKey = keyof Design

const SCENES = [
  "Components",
  "Dashboard",
  "Authentication",
  "Settings",
  "AI Chat",
] as const

const DEVICES = [
  { label: "Desktop (100%)", width: "100%", Icon: MonitorIcon },
  { label: "Tablet (768px)", width: "768px", Icon: TabletIcon },
  { label: "Mobile (390px)", width: "390px", Icon: SmartphoneIcon },
] as const

const RUNNERS = {
  pnpm: "pnpm dlx",
  npm: "npx",
  yarn: "yarn dlx",
  bun: "bunx",
} as const

type PackageManagerKey = keyof typeof RUNNERS

const PACKAGE_MANAGER_KEYS = Object.keys(RUNNERS) as PackageManagerKey[]

const FRAMEWORK_ITEMS = [
  { value: "next", label: "Next.js" },
  { value: "vite", label: "Vite" },
  { value: "astro", label: "Astro" },
  { value: "start", label: "TanStack Start" },
  { value: "react-router", label: "React Router" },
] as const

const PRESET_META: Record<
  string,
  { glyph: ColorModeId; note: string }
> = {
  velvet: { glyph: "neutral", note: "Inter · 10px" },
  slate: { glyph: "blue", note: "Geist · 6px" },
  bloom: { glyph: "rose", note: "DM Sans · 16px" },
  forest: { glyph: "emerald", note: "Manrope · 8px" },
  ember: { glyph: "orange", note: "Jakarta · 12px" },
  iris: { glyph: "violet", note: "Grotesk · 8px" },
}

const BASE_COLOR_SWATCHES: Record<string, string> = {
  neutral: "oklch(0.55 0 0)",
  slate: "oklch(0.55 0.024 258)",
  gray: "oklch(0.55 0.022 264)",
  zinc: "oklch(0.55 0.018 286)",
  stone: "oklch(0.56 0.02 56)",
}

const RADIUS_STOPS = ["0", "4", "6", "8", "10", "12", "16"] as const

const BASE_COLOR_ITEMS = fields.baseColor.map((v) => ({
  value: v,
  label: title(v),
}))

const SANS_ITEMS = fields.sans.map((v) => ({
  value: v,
  label: v === "custom" ? "Keep project font" : title(v),
}))

const HEADING_ITEMS = fields.heading.map((v) => ({
  value: v,
  label: v === "custom" ? "Keep project font" : title(v),
}))

const MONO_ITEMS = fields.mono.map((v) => ({
  value: v,
  label: v === "custom" ? "Keep project font" : title(v),
}))

const ICON_LIBRARY_ITEMS = fields.iconLibrary.map((v) => ({
  value: v,
  label: title(v),
}))

function isEditableElement(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false
  return (
    target.isContentEditable ||
    target.tagName === "INPUT" ||
    target.tagName === "TEXTAREA" ||
    target.tagName === "SELECT"
  )
}

function renderShellTokens(command: string) {
  const parts = command.split(/(\s+)/)
  let seenCommand = false

  return parts.map((part, index) => {
    if (!part) return null
    if (/^\s+$/.test(part)) {
      return <React.Fragment key={index}>{part}</React.Fragment>
    }

    let style: React.CSSProperties
    if (!seenCommand) {
      seenCommand = true
      style = {
        "--shiki-light": "#953800",
        "--shiki-dark": "#B392F0",
      } as React.CSSProperties
    } else if (part.startsWith("-")) {
      style = {
        "--shiki-light": "#0550AE",
        "--shiki-dark": "#79B8FF",
      } as React.CSSProperties
    } else {
      style = {
        "--shiki-light": "#0A3069",
        "--shiki-dark": "#9ECBFF",
      } as React.CSSProperties
    }

    return (
      <span key={index} style={style}>
        {part}
      </span>
    )
  })
}

function CreateProjectDialogContent({ code }: { code: string }) {
  const [mode, setMode] = React.useState<"new" | "existing">("new")
  const [name, setName] = React.useState("my-app")
  const [manager, setManager] = React.useState<PackageManagerKey>("pnpm")
  const [framework, setFramework] = React.useState<string>("next")
  const [mono, setMono] = React.useState(false)
  const [copiedCommand, setCopiedCommand] = React.useState("")
  const copyTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  React.useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current)
    }
  }, [])

  const fresh = mode === "new"
  const valid = !fresh || /^[a-z0-9][a-z0-9._-]{0,127}$/.test(name)
  const command = valid
    ? `${RUNNERS[manager]} velvet-cli@latest init --preset ${code}${fresh ? ` --template ${framework} --name ${name}${mono ? " --monorepo" : ""}` : ""}`
    : ""

  const isCopied = valid && copiedCommand === command

  const handleCopy = async () => {
    if (!valid || !command) return
    try {
      await navigator.clipboard.writeText(command)
      setCopiedCommand(command)
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current)
      copyTimerRef.current = setTimeout(() => setCopiedCommand(""), 2000)
      toast.add({
        title: "Command copied",
        description: fresh
          ? "Run from the parent directory to scaffold your project."
          : "Run inside your target application directory.",
        type: "success",
      })
    } catch {
      setCopiedCommand("manual")
    }
  }

  return (
    <DialogContent className="gap-5 sm:max-w-lg">
      <DialogHeader>
        <div className="flex flex-wrap items-center gap-2 pr-8">
          <DialogTitle className="text-base font-semibold">
            Create project
          </DialogTitle>
          <Badge variant="secondary" className="font-mono text-[11px]">
            --preset {code}
          </Badge>
        </div>
        <DialogDescription className="text-xs leading-relaxed">
          Scaffold a new application or initialize Velvet UI inside an existing
          codebase.
        </DialogDescription>
      </DialogHeader>

      <Tabs
        value={mode}
        onValueChange={(v) => setMode(v === "existing" ? "existing" : "new")}
        className="w-full"
      >
        <TabsList className="grid h-9 w-full grid-cols-2">
          <TabsTrigger value="new" className="text-xs">
            New project
          </TabsTrigger>
          <TabsTrigger value="existing" className="text-xs">
            Existing project
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {fresh ? (
        <FieldGroup className="gap-3.5">
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <Field data-invalid={!valid || undefined} className="gap-1.5">
              <FieldLabel htmlFor="vc-project-name" className="text-xs">
                Project name
              </FieldLabel>
              <Input
                id="vc-project-name"
                value={name}
                aria-invalid={!valid || undefined}
                onChange={(e) => setName(e.target.value)}
                placeholder="my-app"
                className="font-mono text-xs"
              />
            </Field>

            <Field className="gap-1.5">
              <FieldLabel htmlFor="vc-framework" className="text-xs">
                Framework
              </FieldLabel>
              <Select
                items={FRAMEWORK_ITEMS}
                value={framework}
                onValueChange={(v) => {
                  if (v) setFramework(v)
                }}
              >
                <SelectTrigger id="vc-framework" className="w-full text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-popover/96 dark:bg-popover/95">
                  <SelectGroup>
                    {FRAMEWORK_ITEMS.map((item) => (
                      <SelectItem
                        key={item.value}
                        value={item.value}
                        className="text-xs"
                      >
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>
          </div>

          <FieldError disableMotion className="text-xs">
            {!valid
              ? "Use a lowercase project name without spaces or slashes."
              : null}
          </FieldError>

          <Item variant="muted" size="xs">
            <ItemContent>
              <ItemTitle className="text-xs">Monorepo</ItemTitle>
              <ItemDescription className="text-xs">
                Create a workspace with <code className="font-mono">apps/web</code>{" "}
                and shared <code className="font-mono">packages/ui</code>.
              </ItemDescription>
            </ItemContent>
            <ItemActions>
              <Switch
                size="sm"
                checked={mono}
                onCheckedChange={setMono}
                aria-label="Monorepo"
              />
            </ItemActions>
          </Item>
        </FieldGroup>
      ) : null}

      {/* Velvet CLI Command Block */}
      <Card
        size="sm"
        className="gap-0 rounded-3xl bg-card/75 py-0 shadow-none"
      >
        <div className="flex items-center justify-between gap-2 border-b border-border/70 bg-muted/35 px-3.5 py-2">
          <div className="flex items-center gap-2">
            <TerminalIcon className="size-3.5 text-muted-foreground" />
            <Tabs
              value={manager}
              onValueChange={(v) => setManager(v as PackageManagerKey)}
            >
              <TabsList className="h-7 p-0.5">
                {PACKAGE_MANAGER_KEYS.map((pm) => (
                  <TabsTrigger
                    key={pm}
                    value={pm}
                    className="px-2.5 py-0 font-mono text-[11px]"
                  >
                    {pm}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          </div>

          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  variant="ghost"
                  size="xs"
                  disabled={!valid}
                  onClick={handleCopy}
                  aria-label="Copy CLI command"
                  className="h-7 gap-1.5 text-muted-foreground hover:text-foreground"
                >
                  {isCopied ? (
                    <>
                      <CheckIcon className="size-3.5 text-emerald-500" />
                      <span className="text-[11px] font-medium text-foreground">
                        Copied
                      </span>
                    </>
                  ) : (
                    <>
                      <CopyIcon className="size-3.5" />
                      <span className="text-[11px]">Copy</span>
                    </>
                  )}
                </Button>
              }
            />
            <TooltipContent side="top">
              {isCopied ? "Copied" : "Copy command"}
            </TooltipContent>
          </Tooltip>
        </div>

        <ScrollArea className="w-full">
          <div className="px-4 py-3">
            {valid ? (
              <div className="velvet-code" data-inline="true">
                <pre className="shiki">
                  <code className="select-all">
                    <span className="line">{renderShellTokens(command)}</span>
                  </code>
                </pre>
              </div>
            ) : (
              <p className="font-mono text-xs text-muted-foreground">
                Use a lowercase project name without spaces or slashes.
              </p>
            )}
          </div>
          <ScrollBar orientation="horizontal" />
        </ScrollArea>
      </Card>

      <DialogFooter className="items-center gap-3 sm:justify-between">
        <p className="text-xs text-muted-foreground">
          {fresh
            ? "Run from the parent directory."
            : "Run inside the target app directory."}
        </p>

        <Button
          disabled={!valid}
          onClick={handleCopy}
          className="w-full sm:w-auto"
        >
          {isCopied ? (
            <CheckIcon data-icon="inline-start" />
          ) : (
            <CopyIcon data-icon="inline-start" />
          )}
          {copiedCommand === "manual"
            ? "Select and copy above"
            : isCopied
              ? "Copied"
              : "Copy command"}
        </Button>
      </DialogFooter>
    </DialogContent>
  )
}

function CustomColorField({
  value,
  onChange,
}: {
  value: string
  onChange: (theme: string) => void
}) {
  const [draft, setDraft] = React.useState<string | null>(null)
  const [invalid, setInvalid] = React.useState(false)

  function handleEdit(input: string) {
    setDraft(input)
    try {
      const nextTheme = decode(
        encode({ ...presets.velvet, theme: input.trim() })
      ).theme
      if (!nextTheme.startsWith("#") && !nextTheme.startsWith("oklch")) {
        throw new Error("Invalid custom theme")
      }
      setInvalid(false)
      onChange(nextTheme)
    } catch {
      setInvalid(true)
    }
  }

  const pickerHex = value.startsWith("#") ? value : "#805ad5"

  return (
    <Field data-invalid={invalid || undefined} className="gap-1.5 pt-1.5">
      <InputGroup
        className={cn(
          "h-8",
          invalid &&
            "border-destructive ring-3 ring-destructive/20 dark:border-destructive/50 dark:ring-destructive/40"
        )}
      >
        <InputGroupAddon className="pl-2">
          <label
            aria-label="Pick a color"
            className="relative flex size-5 cursor-pointer items-center justify-center overflow-hidden rounded-full ring-1 ring-border transition-transform hover:scale-105"
            style={{ background: color(value) }}
          >
            <input
              aria-label="Pick a color"
              type="color"
              value={pickerHex}
              onChange={(e) => handleEdit(e.target.value)}
              className="absolute inset-0 cursor-pointer opacity-0"
            />
          </label>
        </InputGroupAddon>
        <InputGroupInput
          aria-label="HEX or OKLCH"
          value={draft ?? value}
          aria-invalid={invalid || undefined}
          onBlur={() => {
            if (!invalid) setDraft(null)
          }}
          onChange={(e) => handleEdit(e.target.value)}
          placeholder="#805ad5 or oklch(0.6 0.2 270)"
          className="font-mono text-xs md:text-xs"
        />
      </InputGroup>
      <FieldError disableMotion className="text-xs">
        {invalid ? "Use #805ad5 or oklch(0.6 0.2 270)." : null}
      </FieldError>
    </Field>
  )
}

function LockFieldHeader({
  fieldKey,
  htmlFor,
  locked,
  meta,
  onToggleLock,
}: {
  fieldKey: FieldKey
  htmlFor?: string
  locked: boolean
  meta?: string
  onToggleLock: (key: FieldKey) => void
}) {
  const label = labels[fieldKey]
  return (
    <div className="flex items-center justify-between gap-2">
      <FieldLabel htmlFor={htmlFor} className="text-xs font-medium">
        {label}
      </FieldLabel>
      <div className="flex items-center gap-1.5">
        {meta ? (
          <span className="font-mono text-[11px] text-muted-foreground">
            {meta}
          </span>
        ) : null}
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                type="button"
                variant={locked ? "secondary" : "ghost"}
                size="icon-xs"
                aria-pressed={locked}
                aria-label={`${locked ? "Unlock" : "Lock"} ${label}`}
                onClick={() => onToggleLock(fieldKey)}
                className={cn(
                  "rounded-full",
                  locked ? "text-foreground" : "text-muted-foreground"
                )}
              >
                {locked ? (
                  <LockIcon className="size-3" />
                ) : (
                  <UnlockIcon className="size-3" />
                )}
              </Button>
            }
          />
          <TooltipContent side="top">
            {locked ? `Unlock ${label}` : `Lock ${label} during shuffle`}
          </TooltipContent>
        </Tooltip>
      </div>
    </div>
  )
}

function DesignControls({
  design,
  code,
  locks,
  onSelectPreset,
  onChangeField,
  onToggleLock,
}: {
  design: Design
  code: string
  locks: FieldKey[]
  onSelectPreset: (preset: Design) => void
  onChangeField: (key: FieldKey, value: string) => void
  onToggleLock: (key: FieldKey) => void
}) {
  const panelId = React.useId()
  const isCustomTheme = !fields.theme.includes(design.theme)

  return (
    <div className="flex flex-col gap-5 p-4 pb-8">
      {/* Official Presets */}
      <section className="flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-semibold tracking-wider text-muted-foreground/85 uppercase">
            Presets
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {Object.entries(presets).map(([id, preset]) => {
            const active = code === id
            const meta = PRESET_META[id] ?? {
              glyph: "neutral" as ColorModeId,
              note: title(preset.sans),
            }
            return (
              <Button
                key={id}
                type="button"
                variant={active ? "secondary" : "outline"}
                size="sm"
                aria-pressed={active}
                onClick={() => onSelectPreset(preset)}
                className={cn(
                  "h-auto justify-start rounded-2xl px-3 py-2 text-left",
                  active &&
                    "border-foreground/30 bg-accent/80 ring-1 ring-foreground/20"
                )}
              >
                <span className="flex w-full items-center gap-2.5">
                  <ColorSwatchGlyph
                    id={meta.glyph}
                    color={color(preset.theme)}
                    checked={active}
                    className="size-4"
                  />
                  <span className="flex min-w-0 flex-1 flex-col leading-tight">
                    <span className="truncate text-xs font-medium text-foreground">
                      {title(id)}
                    </span>
                    <span className="truncate font-mono text-[10px] font-normal text-muted-foreground">
                      {meta.note}
                    </span>
                  </span>
                </span>
              </Button>
            )
          })}
        </div>
      </section>

      <Separator className="bg-border/70" />

      {/* Palette: Base Color & Theme */}
      <section className="flex flex-col gap-4">
        <span className="text-[11px] font-semibold tracking-wider text-muted-foreground/85 uppercase">
          Color
        </span>

        <Field className="gap-1.5">
          <LockFieldHeader
            fieldKey="baseColor"
            htmlFor={`${panelId}-baseColor`}
            locked={locks.includes("baseColor")}
            onToggleLock={onToggleLock}
          />
          <Select
            items={BASE_COLOR_ITEMS}
            value={design.baseColor}
            onValueChange={(v) => {
              if (v) onChangeField("baseColor", v)
            }}
          >
            <SelectTrigger
              id={`${panelId}-baseColor`}
              size="sm"
              className="w-full text-xs"
            >
              <span className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="size-2.5 shrink-0 rounded-full ring-1 ring-foreground/15"
                  style={{
                    background:
                      BASE_COLOR_SWATCHES[design.baseColor] ??
                      BASE_COLOR_SWATCHES.neutral,
                  }}
                />
                <SelectValue />
              </span>
            </SelectTrigger>
            <SelectContent className="bg-popover/96 dark:bg-popover/95">
              <SelectGroup>
                {fields.baseColor.map((v) => (
                  <SelectItem key={v} value={v} className="text-xs">
                    <span
                      aria-hidden="true"
                      className="size-2.5 shrink-0 rounded-full ring-1 ring-foreground/15"
                      style={{
                        background:
                          BASE_COLOR_SWATCHES[v] ?? BASE_COLOR_SWATCHES.neutral,
                      }}
                    />
                    <span>{title(v)}</span>
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </Field>

        <Field className="gap-2">
          <LockFieldHeader
            fieldKey="theme"
            locked={locks.includes("theme")}
            meta={isCustomTheme ? "Custom" : title(design.theme)}
            onToggleLock={onToggleLock}
          />

          <div
            id={`${panelId}-theme`}
            role="group"
            aria-label="Theme accent color"
            className="grid grid-cols-10 gap-1.5 py-0.5"
          >
            {fields.theme.map((t) => {
              const active =
                design.theme === t || (t === "custom" && isCustomTheme)
              const labelText = title(t)
              return (
                <Tooltip key={t}>
                  <TooltipTrigger
                    render={
                      <button
                        type="button"
                        aria-label={labelText}
                        aria-pressed={active}
                        onClick={() =>
                          onChangeField(
                            "theme",
                            t === "custom"
                              ? isCustomTheme
                                ? design.theme
                                : "#805ad5"
                              : t
                          )
                        }
                        style={{
                          background:
                            t === "custom"
                              ? "conic-gradient(from 90deg, #f43f5e, #f59e0b, #10b981, #3b82f6, #8b5cf6, #ec4899, #f43f5e)"
                              : color(t),
                        }}
                        className={cn(
                          "relative flex aspect-square w-full cursor-pointer items-center justify-center rounded-full ring-1 ring-foreground/15 transition-transform duration-150 outline-none hover:scale-110 focus-visible:ring-2 focus-visible:ring-ring",
                          active &&
                            "scale-105 ring-2 ring-foreground ring-offset-2 ring-offset-background"
                        )}
                      >
                        {active ? (
                          <CheckIcon
                            className="size-3 text-white drop-shadow-[0_1px_1px_rgba(0,0,0,0.45)]"
                            strokeWidth={2.75}
                          />
                        ) : null}
                      </button>
                    }
                  />
                  <TooltipContent side="top">{labelText}</TooltipContent>
                </Tooltip>
              )
            })}
          </div>

          {isCustomTheme ? (
            <CustomColorField
              value={design.theme}
              onChange={(v) => onChangeField("theme", v)}
            />
          ) : null}
        </Field>
      </section>

      <Separator className="bg-border/70" />

      {/* Typography: Sans, Heading, Mono */}
      <section className="flex flex-col gap-3.5">
        <span className="text-[11px] font-semibold tracking-wider text-muted-foreground/85 uppercase">
          Typography
        </span>

        {(
          [
            { key: "sans", items: SANS_ITEMS, mono: false },
            { key: "heading", items: HEADING_ITEMS, mono: false },
            { key: "mono", items: MONO_ITEMS, mono: true },
          ] as const
        ).map(({ key, items, mono }) => (
          <Field key={key} className="gap-1.5">
            <LockFieldHeader
              fieldKey={key}
              htmlFor={`${panelId}-${key}`}
              locked={locks.includes(key)}
              onToggleLock={onToggleLock}
            />
            <Select
              items={items}
              value={design[key]}
              onValueChange={(v) => {
                if (v) onChangeField(key, v)
              }}
            >
              <SelectTrigger
                id={`${panelId}-${key}`}
                size="sm"
                className="w-full text-xs"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-popover/96 dark:bg-popover/95">
                <SelectGroup>
                  {fields[key].map((v) => {
                    const previewFont =
                      v === "custom" || v === "inherit"
                        ? undefined
                        : fontFamily(v, mono)
                    return (
                      <SelectItem
                        key={v}
                        value={v}
                        style={
                          previewFont ? { fontFamily: previewFont } : undefined
                        }
                        className="text-xs"
                      >
                        {v === "custom" ? "Keep project font" : title(v)}
                      </SelectItem>
                    )
                  })}
                </SelectGroup>
              </SelectContent>
            </Select>
          </Field>
        ))}
      </section>

      <Separator className="bg-border/70" />

      {/* Icons & Radius */}
      <section className="flex flex-col gap-4">
        <span className="text-[11px] font-semibold tracking-wider text-muted-foreground/85 uppercase">
          Geometry & Icons
        </span>

        <Field className="gap-1.5">
          <LockFieldHeader
            fieldKey="iconLibrary"
            htmlFor={`${panelId}-iconLibrary`}
            locked={locks.includes("iconLibrary")}
            onToggleLock={onToggleLock}
          />
          <Select
            items={ICON_LIBRARY_ITEMS}
            value={design.iconLibrary}
            onValueChange={(v) => {
              if (v) onChangeField("iconLibrary", v)
            }}
          >
            <SelectTrigger
              id={`${panelId}-iconLibrary`}
              size="sm"
              className="w-full text-xs"
            >
              <span className="flex items-center gap-2">
                <Glyph
                  library={design.iconLibrary}
                  name="sparkles"
                  size={14}
                  className="text-foreground/80"
                />
                <SelectValue />
              </span>
            </SelectTrigger>
            <SelectContent
              side="top"
              className="bg-popover/96 dark:bg-popover/95"
            >
              <SelectGroup>
                {fields.iconLibrary.map((v) => (
                  <SelectItem key={v} value={v} className="text-xs">
                    <span className="flex size-4 shrink-0 items-center justify-center">
                      <Glyph
                        library={v}
                        name="sparkles"
                        size={14}
                        className="size-3.5"
                      />
                    </span>
                    <span className="w-20 shrink-0">{title(v)}</span>
                    <span className="font-mono text-[10.5px] text-muted-foreground">
                      {iconPackages[v as keyof typeof iconPackages]}
                    </span>
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </Field>

        <Field className="gap-2">
          <LockFieldHeader
            fieldKey="radius"
            locked={locks.includes("radius")}
            meta={
              design.radius === "10"
                ? "10px · Velvet"
                : `${design.radius}px`
            }
            onToggleLock={onToggleLock}
          />

          <Tabs
            value={design.radius}
            onValueChange={(v) => onChangeField("radius", String(v))}
            className="w-full"
          >
            <TabsList
              id={`${panelId}-radius`}
              aria-label="Border radius"
              className="grid h-8 w-full grid-cols-7 p-0.5"
            >
              {RADIUS_STOPS.map((stop) => (
                <TabsTrigger
                  key={stop}
                  value={stop}
                  className="px-0 py-0 font-mono text-[11px]"
                >
                  {stop}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </Field>
      </section>
    </div>
  )
}

function StudioSidebarActionsHeader({
  code,
  isOfficialPreset,
  canUndo,
  canRedo,
  canReset,
  onUndo,
  onRedo,
  onReset,
}: {
  code: string
  isOfficialPreset: boolean
  canUndo: boolean
  canRedo: boolean
  canReset: boolean
  onUndo: () => void
  onRedo: () => void
  onReset: () => void
}) {
  return (
    <div className="flex shrink-0 items-center justify-between gap-2 border-b border-border/75 bg-card/50 px-3.5 py-2.5">
      <Badge
        variant="secondary"
        className="max-w-36 truncate font-mono text-[11px]"
      >
        {isOfficialPreset ? title(code) : `Custom · ${code}`}
      </Badge>

      <div className="flex shrink-0 items-center gap-1.5">
        <ButtonGroup>
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  type="button"
                  variant="outline"
                  size="icon-xs"
                  aria-label="Undo"
                  disabled={!canUndo}
                  onClick={onUndo}
                  className="size-7"
                >
                  <Undo2Icon className="size-3.5" />
                </Button>
              }
            />
            <TooltipContent side="bottom">
              <span>Undo</span>
              <KbdGroup>
                <Kbd className="h-4.5 min-w-4.5 px-1 text-[10px]">⌘</Kbd>
                <Kbd className="h-4.5 min-w-4.5 px-1 text-[10px]">Z</Kbd>
              </KbdGroup>
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  type="button"
                  variant="outline"
                  size="icon-xs"
                  aria-label="Redo"
                  disabled={!canRedo}
                  onClick={onRedo}
                  className="size-7"
                >
                  <Redo2Icon className="size-3.5" />
                </Button>
              }
            />
            <TooltipContent side="bottom">
              <span>Redo</span>
              <KbdGroup>
                <Kbd className="h-4.5 min-w-4.5 px-1 text-[10px]">⇧</Kbd>
                <Kbd className="h-4.5 min-w-4.5 px-1 text-[10px]">⌘</Kbd>
                <Kbd className="h-4.5 min-w-4.5 px-1 text-[10px]">Z</Kbd>
              </KbdGroup>
            </TooltipContent>
          </Tooltip>
        </ButtonGroup>

        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                disabled={!canReset}
                onClick={onReset}
                aria-label="Reset design"
                className="size-7 text-muted-foreground hover:text-foreground"
              >
                <RotateCcwIcon className="size-3.5" />
              </Button>
            }
          />
          <TooltipContent side="bottom">Reset to Velvet default</TooltipContent>
        </Tooltip>
      </div>
    </div>
  )
}

function StudioSidebarActionsFooter({
  locksCount,
  onShuffle,
}: {
  locksCount: number
  onShuffle: () => void
}) {
  return (
    <div className="flex shrink-0 items-center gap-2 border-t border-border/75 bg-card/65 p-3 backdrop-blur-md">
      <Tooltip>
        <TooltipTrigger
          render={
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onShuffle}
              className="shrink-0"
            >
              <ShuffleIcon className="size-3.5" data-icon="inline-start" />
              <span>Shuffle</span>
              {locksCount > 0 ? (
                <Badge
                  variant="secondary"
                  disableMotion
                  className="ml-0.5 h-4 px-1.5 font-mono text-[10px]"
                >
                  {locksCount}
                </Badge>
              ) : null}
            </Button>
          }
        />
        <TooltipContent side="top">
          {locksCount > 0
            ? `Smart shuffle (${locksCount} locked)`
            : "Smart shuffle"}
        </TooltipContent>
      </Tooltip>

      <DialogTrigger
        render={
          <Button size="sm" className="min-w-0 flex-1">
            <span className="truncate">Create project</span>
            <ArrowUpRightIcon data-icon="inline-end" />
          </Button>
        }
      />
    </div>
  )
}

export function Studio() {
  const [history, setHistory] = React.useState<{
    items: Design[]
    index: number
  }>({
    items: [presets.velvet],
    index: 0,
  })
  const design = history.items[history.index]
  const [locks, setLocks] = React.useState<FieldKey[]>([])
  const [scene, setScene] = React.useState(0)
  const [device, setDevice] = React.useState(0)
  const [dark, setDark] = React.useState(false)
  const [full, setFull] = React.useState(false)
  const [drawerOpen, setDrawerOpen] = React.useState(false)
  const [installOpen, setInstallOpen] = React.useState(false)

  const code = presetKey(design)
  const isOfficialPreset = Object.hasOwn(presets, code)
  const canUndo = history.index > 0
  const canRedo = history.index < history.items.length - 1
  const canReset = code !== "velvet" || locks.length > 0

  const commit = React.useCallback((next: Design) => {
    setHistory((prev) => {
      const current = prev.items[prev.index]
      if (encode(next) === encode(current)) return prev
      const items = [...prev.items.slice(0, prev.index + 1), next].slice(-100)
      return { items, index: items.length - 1 }
    })
  }, [])

  const changeField = React.useCallback(
    (key: FieldKey, value: string) => {
      commit({ ...design, [key]: value })
    },
    [commit, design]
  )

  const toggleLock = React.useCallback((key: FieldKey) => {
    setLocks((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]
    )
  }, [])

  const resetDesign = React.useCallback(() => {
    commit(presets.velvet)
    setLocks([])
  }, [commit])

  const undo = React.useCallback(() => {
    setHistory((prev) =>
      prev.index > 0 ? { ...prev, index: prev.index - 1 } : prev
    )
  }, [])

  const redo = React.useCallback(() => {
    setHistory((prev) =>
      prev.index < prev.items.length - 1
        ? { ...prev, index: prev.index + 1 }
        : prev
    )
  }, [])

  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !installOpen) {
        if (drawerOpen) setDrawerOpen(false)
        else if (full) setFull(false)
        return
      }
      if (installOpen || isEditableElement(e.target)) return
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
        e.preventDefault()
        if (e.shiftKey) redo()
        else undo()
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "y") {
        e.preventDefault()
        redo()
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [installOpen, drawerOpen, full, undo, redo])

  const previewTokensStyle = React.useMemo(() => {
    const tokens = variables(
      design,
      { ...base.cssVars.light, ...(dark ? base.cssVars.dark : {}) },
      dark
    )
    const monoFont = fontFamily(design.mono, true)
    return {
      ...Object.fromEntries(
        Object.entries(tokens).map(([k, v]) => [`--${k}`, v])
      ),
      "--radius": `${Number(design.radius) / 16}rem`,
      "--font-sans": fontFamily(design.sans),
      "--font-mono": monoFont,
      "--font-geist-mono": monoFont,
      "--font-heading": fontFamily(design.heading),
      colorScheme: dark ? "dark" : "light",
    } as React.CSSProperties
  }, [design, dark])

  const previewStyle = React.useMemo(
    () =>
      ({
        ...previewTokensStyle,
        width: DEVICES[device]?.width ?? "100%",
      }) as React.CSSProperties,
    [previewTokensStyle, device]
  )

  return (
    <Dialog open={installOpen} onOpenChange={setInstallOpen}>
      <div
        data-full={full}
        className={cn(
          "flex w-full flex-col overflow-hidden bg-background text-foreground",
          full ? "fixed inset-0 z-50 h-dvh" : "h-[calc(100dvh-3.5rem)]"
        )}
      >
        {/* Mobile Config Drawer (Velvet Sheet) */}
        <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
          <SheetContent
            side="left"
            className="flex w-[min(336px,calc(100%-1.5rem))] flex-col gap-0 p-0 sm:max-w-[336px]"
          >
            <SheetHeader className="border-b border-border/70 px-4 py-3">
              <SheetTitle className="text-sm font-semibold">
                Design system
              </SheetTitle>
              <SheetDescription className="text-xs">
                Customize palette, typography, icons, and radius.
              </SheetDescription>
            </SheetHeader>
            <StudioSidebarActionsHeader
              code={code}
              isOfficialPreset={isOfficialPreset}
              canUndo={canUndo}
              canRedo={canRedo}
              canReset={canReset}
              onUndo={undo}
              onRedo={redo}
              onReset={resetDesign}
            />
            <ScrollArea className="min-h-0 flex-1">
              <DesignControls
                design={design}
                code={code}
                locks={locks}
                onSelectPreset={commit}
                onChangeField={changeField}
                onToggleLock={toggleLock}
              />
            </ScrollArea>
            <StudioSidebarActionsFooter
              locksCount={locks.length}
              onShuffle={() => commit(shuffle(design, locks))}
            />
          </SheetContent>
        </Sheet>

        {/* Main Workbench Body */}
        <div className="flex min-h-0 flex-1 overflow-hidden">
          {/* Desktop Independent Scrolling Config Sidebar */}
          {!full ? (
            <aside
              aria-label="Design controls"
              className="hidden h-full w-[308px] shrink-0 flex-col border-r border-border/75 bg-card/35 lg:flex"
            >
              <StudioSidebarActionsHeader
                code={code}
                isOfficialPreset={isOfficialPreset}
                canUndo={canUndo}
                canRedo={canRedo}
                canReset={canReset}
                onUndo={undo}
                onRedo={redo}
                onReset={resetDesign}
              />
              <ScrollArea className="min-h-0 flex-1">
                <DesignControls
                  design={design}
                  code={code}
                  locks={locks}
                  onSelectPreset={commit}
                  onChangeField={changeField}
                  onToggleLock={toggleLock}
                />
              </ScrollArea>
              <StudioSidebarActionsFooter
                locksCount={locks.length}
                onShuffle={() => commit(shuffle(design, locks))}
              />
            </aside>
          ) : null}

          {/* Right Preview Stage */}
          <section className="flex min-w-0 flex-1 flex-col overflow-hidden">
            {/* Stage Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/75 bg-muted/25 px-3 py-2 sm:px-4">
              <div className="flex min-w-0 flex-1 items-center gap-2">
                {!full ? (
                  <Button
                    variant="outline"
                    size="xs"
                    onClick={() => setDrawerOpen(true)}
                    className="h-8 shrink-0 px-2.5 lg:hidden"
                  >
                    <SlidersHorizontalIcon
                      className="size-3.5"
                      data-icon="inline-start"
                    />
                    Design
                  </Button>
                ) : null}

                <div className="no-scrollbar min-w-0 overflow-x-auto">
                  <Tabs
                    value={String(scene)}
                    onValueChange={(v) => setScene(Number(v))}
                  >
                    <TabsList className="h-8 p-0.5">
                      {SCENES.map((sceneName, index) => (
                        <TabsTrigger
                          key={sceneName}
                          value={String(index)}
                          className="px-3 py-0 text-xs"
                        >
                          {sceneName}
                        </TabsTrigger>
                      ))}
                    </TabsList>
                  </Tabs>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                <ToggleGroup
                  variant="outline"
                  size="sm"
                  spacing={0}
                  value={[String(device)]}
                  onValueChange={(values) => {
                    if (values.length > 0) {
                      setDevice(Number(values[values.length - 1]))
                    }
                  }}
                  aria-label="Preview viewport width"
                >
                  {DEVICES.map(({ label, Icon }, index) => (
                    <ToggleGroupItem
                      key={label}
                      value={String(index)}
                      aria-label={label}
                      title={label}
                      className="h-8 min-w-8 px-2.5"
                    >
                      <Icon className="size-3.5" />
                    </ToggleGroupItem>
                  ))}
                </ToggleGroup>

                <Tooltip>
                  <TooltipTrigger
                    render={
                      <Button
                        variant="outline"
                        size="icon-sm"
                        aria-label="Toggle preview theme"
                        onClick={() => setDark((prev) => !prev)}
                      >
                        {dark ? (
                          <SunIcon className="size-3.5" />
                        ) : (
                          <MoonIcon className="size-3.5" />
                        )}
                      </Button>
                    }
                  />
                  <TooltipContent side="bottom">
                    Preview: {dark ? "Switch to Light" : "Switch to Dark"}
                  </TooltipContent>
                </Tooltip>

                <Tooltip>
                  <TooltipTrigger
                    render={
                      <Button
                        variant={full ? "secondary" : "outline"}
                        size="icon-sm"
                        aria-label={full ? "Exit fullscreen" : "Fullscreen"}
                        onClick={() => {
                          setFull((prev) => !prev)
                          setDrawerOpen(false)
                        }}
                      >
                        {full ? (
                          <Minimize2Icon className="size-3.5" />
                        ) : (
                          <Maximize2Icon className="size-3.5" />
                        )}
                      </Button>
                    }
                  />
                  <TooltipContent side="bottom">
                    {full ? "Exit fullscreen (Esc)" : "Fullscreen preview"}
                  </TooltipContent>
                </Tooltip>
              </div>
            </div>

            {/* Preview Canvas */}
            <div
              className={cn(
                "flex min-h-0 flex-1 overflow-auto bg-muted/35 bg-[radial-gradient(circle_at_1px_1px,var(--border)_1px,transparent_0)] bg-[length:18px_18px]",
                full ? "p-0" : "p-2 sm:p-3"
              )}
            >
              <div
                data-velvet-preview=""
                style={previewStyle}
                className={cn(
                  "@container/preview mx-auto h-full max-w-full flex-none bg-background text-sm text-foreground transition-[width,border-radius] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                  scene === 4 ? "overflow-hidden" : "overflow-y-auto",
                  dark ? "dark" : "light",
                  full
                    ? "rounded-none border-0 shadow-none"
                    : "rounded-3xl border border-border shadow-[0_12px_36px_-14px_rgba(0,0,0,0.14)]"
                )}
              >
                <Scenes
                  scene={scene}
                  library={design.iconLibrary}
                  popupStyle={previewTokensStyle}
                  dark={dark}
                />
              </div>
            </div>
          </section>
        </div>

        {/* Create Project Modal (Velvet Dialog) */}
        <CreateProjectDialogContent code={code} />
      </div>
    </Dialog>
  )
}
