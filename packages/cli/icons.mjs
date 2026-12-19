import { dependency } from "./upstream.mjs"
import { iconPackages } from "./design.mjs"

const { parse } = dependency("@babel/parser")
const core = "@hugeicons/core-free-icons"
// Lucide, Tabler, Phosphor, Hugeicons, Remix. Local bindings stay unchanged.
export const mappings = `AlertTriangle AlertTriangle Warning Alert02 Alert
ArrowDown ArrowDown ArrowDown ArrowDown01 ArrowDown
ArrowUp ArrowUp ArrowUp ArrowUp01 ArrowUp
ArrowUpRight ArrowUpRight ArrowUpRight ArrowUpRight01 ArrowRightUp
Ban Ban Prohibit Unavailable Prohibited
BookOpen Book BookOpen BookOpen01 BookOpen
Bookmark Bookmark Bookmark Bookmark01 Bookmark
Bot Robot Robot Bot Robot
Brain Brain Brain Brain Brain
CheckCircle2 CircleCheck CheckCircle CheckmarkCircle02 CheckboxCircle
Check Check Check Tick02 Check
ChevronDown ChevronDown CaretDown ArrowDown01 ArrowDownS
ChevronLeft ChevronLeft CaretLeft ArrowLeft01 ArrowLeftS
ChevronRight ChevronRight CaretRight ArrowRight01 ArrowRightS
ChevronUp ChevronUp CaretUp ArrowUp01 ArrowUpS
CircleCheck CircleCheck CheckCircle CheckmarkCircle02 CheckboxCircle
CircleDot CircleDot DotOutline RadioButton RadioButton
Circle Circle Circle Circle Circle
Clock Clock Clock Clock01 Time
Copy Copy Copy Copy01 FileCopy
CornerDownRight CornerDownRight ArrowBendDownRight ArrowTurnForward ArrowRightDown
FileCode2 FileCode FileCode SourceCode FileCode
File File File File01 File
Folder Folder Folder Folder01 Folder
FolderOpen FolderOpen FolderOpen FolderOpen FolderOpen
Globe World Globe Globe02 Global
Info InfoCircle Info InformationCircle Information
ListChecks ListCheck ListChecks Task01 ListCheck
Loader2 Loader2 SpinnerGap Loading03 Loader4
MinusCircle CircleMinus MinusCircle MinusSignCircle Subtract
Minus Minus Minus MinusSign Subtract
Monitor DeviceDesktop Monitor Computer Computer
Moon Moon Moon Moon02 Moon
MoreHorizontal Dots DotsThree MoreHorizontal More
OctagonX AlertOctagon WarningOctagon CancelCircle CloseCircle
Palette Palette Palette PaintBoard Palette
PanelLeft LayoutSidebar Sidebar SidebarLeft SideBar
RotateCcw Rotate2 ArrowCounterClockwise RotateLeft01 ArrowGoBack
Search Search MagnifyingGlass Search01 Search
ShieldAlert ShieldExclamation ShieldWarning Shield01 Shield
Square Square Square Square Square
Sun Sun Sun Sun03 Sun
Terminal Terminal Terminal ComputerTerminal Terminal
Trash2 Trash Trash Delete02 DeleteBin
TriangleAlert AlertTriangle Warning Alert02 Alert
WrapText TextWrap TextAlignLeft TextWrap TextWrap
Wrench Tool Wrench Wrench01 Tools
XCircle CircleX XCircle CancelCircle CloseCircle
X X X Cancel01 Close
Zap Bolt Lightning Flash Flashlight`
  .split("\n")
  .map((line) => {
    const [l, t, p, h, r] = line.split(" ")
    return {
      lucide: l + "Icon",
      tabler: "Icon" + t,
      phosphor: p + "Icon",
      hugeicons: h + "Icon",
      remixicon: "Ri" + r + (["TextWrap", "ListCheck"].includes(r) ? "" : "Line"),
    }
  })

export function iconDependencies(library) {
  return library === "hugeicons" ? [iconPackages.hugeicons, core] : [iconPackages[library]]
}

function hugeAdapter(local, typed) {
  const type = typed ? ': import("@hugeicons/react").HugeiconsProps' : ""
  return `function ${local}(props${type}) { return <VelvetHugeIcon icon={VelvetGlyph${local}} {...props} /> }`
}

export function convertIcons(source, library, typed = true, warn = console.warn) {
  if (!Object.values(iconPackages).some((pkg) => source.includes(pkg))) return source
  const { program } = parse(source, { sourceType: "module", plugins: ["typescript", "jsx"] })
  const edits = []
  // The spinner forwards SVG props. Remix rejects children and Hugeicons narrows strokeWidth.
  if (
    typed &&
    ["hugeicons", "remixicon"].includes(library) &&
    program.body.some(
      (n) => n.type === "ImportDeclaration" && n.specifiers.some((s) => s.local.name === "Loader2Icon"),
    )
  ) {
    for (const { declaration } of program.body) {
      if (declaration?.type !== "TSInterfaceDeclaration" || declaration.id.name !== "SpinnerProps")
        continue
      for (const base of declaration.extends ?? []) {
        if (/^React\.ComponentProps<["']svg["']>$/.test(source.slice(base.start, base.end))) {
          edits.push([base.start, base.end, "React.ComponentProps<typeof Loader2Icon>"])
        }
      }
    }
  }
  let hugeAdded = false
  const runtime = 'import { HugeiconsIcon as VelvetHugeIcon } from "@hugeicons/react"'
  for (const node of program.body) {
    if (node.type !== "ImportDeclaration" || node.importKind === "type") continue
    const pkg = node.source.value
    const from =
      pkg === core ? "hugeicons" : Object.keys(iconPackages).find((k) => iconPackages[k] === pkg)
    if (!from || from === library || pkg === iconPackages.hugeicons) continue
    if (
      !node.specifiers.length ||
      node.specifiers.some((s) => s.type !== "ImportSpecifier" || s.importKind === "type")
    ) {
      warn(`Keeping unsupported import from ${pkg}.`)
      continue
    }
    const aliases = [],
      keep = [],
      adapters = []
    for (const spec of node.specifiers) {
      const name = spec.imported.name
      let local = spec.local.name
      if (from === "hugeicons") local = local.replace(/^VelvetGlyph/, "")
      const row =
        mappings.find((m) => m[from] === name && m.lucide === local) ??
        mappings.find((m) => m[from] === name)
      const wrapper =
        from === "hugeicons" &&
        program.body.find(
          (n) =>
            n.type === "FunctionDeclaration" &&
            source.slice(n.start, n.end) === hugeAdapter(local, typed),
        )
      if (!row || (from === "hugeicons" && !wrapper)) {
        warn(`No safe mapping for ${name} from ${pkg}. Keeping the original icon.`)
        keep.push(source.slice(spec.start, spec.end))
        continue
      }
      if (wrapper) edits.push([wrapper.start, wrapper.end, ""])
      if (library === "hugeicons") {
        adapters.push(hugeAdapter(local, typed))
        local = "VelvetGlyph" + local
      }
      aliases.push(row[library] === local ? local : row[library] + " as " + local)
    }
    if (!aliases.length) continue
    const lines = []
    if (keep.length) lines.push(`import { ${keep.join(", ")} } from "${pkg}"`)
    if (adapters.length && !hugeAdded && !source.includes(runtime)) {
      lines.push(runtime)
      hugeAdded = true
    }
    lines.push(
      `import { ${aliases.join(", ")} } from "${adapters.length ? core : iconPackages[library]}"`,
      ...adapters,
    )
    edits.push([node.start, node.end, lines.join("\n")])
  }
  for (const [start, end, text] of edits.sort((a, b) => b[0] - a[0]))
    source = source.slice(0, start) + text + source.slice(end)
  if (library !== "hugeicons" && source.split("VelvetHugeIcon").length === 2)
    source = source.replace(runtime, "")
  return source
}
