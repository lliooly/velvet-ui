// v1 wire format. Append values only, never reorder the existing indexes.
export const hues = {
  default: 0,
  red: 25,
  orange: 48,
  amber: 75,
  yellow: 95,
  lime: 125,
  green: 145,
  emerald: 163,
  teal: 180,
  cyan: 205,
  sky: 230,
  blue: 260,
  indigo: 277,
  violet: 293,
  purple: 310,
  fuchsia: 325,
  pink: 350,
  rose: 12,
}
const sans = ["inter", "geist", "manrope", "dm-sans", "roboto", "plus-jakarta-sans", "space-grotesk"]
export const fields = {
  baseColor: ["neutral", "slate", "gray", "zinc", "stone"],
  theme: [...Object.keys(hues), "custom"],
  sans: [...sans, "system", "custom"],
  heading: ["inherit", ...sans, "playfair-display", "lora", "outfit", "system", "custom"],
  mono: ["geist-mono", "jetbrains-mono", "fira-code", "ibm-plex-mono", "system", "custom"],
  iconLibrary: ["lucide", "tabler", "phosphor", "hugeicons", "remixicon"],
  radius: ["10", "0", "4", "6", "8", "12", "16"],
}
export const labels = {
  baseColor: "Base color",
  theme: "Theme",
  sans: "Sans",
  heading: "Heading",
  mono: "Mono",
  iconLibrary: "Icon library",
  radius: "Radius",
}
export function title(value) {
  return (
    {
      "dm-sans": "DM Sans",
      "ibm-plex-mono": "IBM Plex Mono",
      "jetbrains-mono": "JetBrains Mono",
      hugeicons: "Hugeicons",
      remixicon: "Remix Icon",
      inherit: "Follow Sans",
      custom: "Custom",
    }[value] ??
    (/^\d+$/.test(value)
      ? value + "px"
      : value.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()))
  )
}
const velvet = {
  baseColor: "neutral",
  theme: "default",
  sans: "inter",
  heading: "inherit",
  mono: "geist-mono",
  iconLibrary: "lucide",
  radius: "10",
}
export const presets = {
  velvet,
  slate: {
    ...velvet,
    baseColor: "slate",
    theme: "blue",
    sans: "geist",
    iconLibrary: "tabler",
    radius: "6",
  },
  bloom: {
    ...velvet,
    baseColor: "zinc",
    theme: "rose",
    sans: "dm-sans",
    iconLibrary: "phosphor",
    radius: "16",
  },
  forest: {
    ...velvet,
    baseColor: "stone",
    theme: "emerald",
    sans: "manrope",
    iconLibrary: "hugeicons",
    radius: "8",
  },
  ember: {
    ...velvet,
    baseColor: "gray",
    theme: "orange",
    sans: "plus-jakarta-sans",
    iconLibrary: "remixicon",
    radius: "12",
  },
  iris: {
    ...velvet,
    baseColor: "zinc",
    theme: "violet",
    sans: "space-grotesk",
    mono: "jetbrains-mono",
    radius: "8",
  },
}
export const iconPackages = {
  lucide: "lucide-react",
  tabler: "@tabler/icons-react",
  phosphor: "@phosphor-icons/react",
  hugeicons: "@hugeicons/react",
  remixicon: "@remixicon/react",
}
export function fontPackage(id) {
  return ["custom", "system", "inherit"].includes(id)
    ? null
    : (id === "ibm-plex-mono" ? "@fontsource/" : "@fontsource-variable/") + id
}
export function fontFamily(id, mono = false) {
  const fallback = mono ? "ui-monospace, monospace" : "ui-sans-serif, system-ui, sans-serif"
  if (id === "inherit") return "var(--font-sans)"
  return fontPackage(id)
    ? '"' + title(id) + (id === "ibm-plex-mono" ? "" : " Variable") + '", ' + fallback
    : fallback
}

const alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz"
const bits = [3, 5, 4, 4, 3, 3, 3]
function invalid() {
  throw new Error("Invalid Velvet preset. Use a preset name or valid v1 code.")
}
function colorParts(input) {
  if (/^#[a-f\d]{3}$/i.test(input)) input = "#" + [...input.slice(1)].map((c) => c + c).join("")
  if (/^#[a-f\d]{6}$/i.test(input))
    return [
      [0, 1],
      [parseInt(input.slice(1), 16), 24],
    ]
  const m = /^oklch\(\s*([\d.]+)(%?)\s+([\d.]+)\s+([\d.]+)(?:deg)?\s*\)$/i.exec(input)
  if (!m) invalid()
  const values = [+m[1] / (m[2] ? 100 : 1), +m[3], +m[4]]
  if (values.some((v, i) => !Number.isFinite(v) || v > [1, 0.5, 360][i])) invalid()
  return [
    [1, 1],
    [Math.round(values[0] * 10000), 14],
    [Math.round(values[1] * 10000), 13],
    [Math.round(values[2] * 100) % 36000, 16],
  ]
}
export function encode(design) {
  let packed = BigInt(1)
  function push(n, width) {
    if (n < 0 || n >= 2 ** width) invalid()
    packed = (packed << BigInt(width)) | BigInt(n)
  }
  const custom = !Object.hasOwn(hues, design.theme)
  Object.entries(fields).forEach(([key, options], i) =>
    push(options.indexOf(key === "theme" && custom ? "custom" : design[key]), bits[i]),
  )
  if (custom) for (const [n, width] of colorParts(design.theme)) push(n, width)
  let code = ""
  while (packed) {
    code = alphabet[Number(packed % BigInt(62))] + code
    packed /= BigInt(62)
  }
  return code
}
export function decode(code) {
  if (Object.hasOwn(presets, code)) return { ...presets[code] }
  if (typeof code !== "string" || !/^[A-Za-z0-9]{5,12}$/.test(code)) invalid()
  let packed = [...code].reduce((n, c) => n * BigInt(62) + BigInt(alphabet.indexOf(c)), BigInt(0))
  function pop(width) {
    const n = Number(BigInt.asUintN(width, packed))
    packed >>= BigInt(width)
    return n
  }
  const length = packed.toString(2).length
  let theme
  if (length === 51) {
    theme = "#" + pop(24).toString(16).padStart(6, "0")
    if (pop(1) !== 0) invalid()
  } else if (length === 70) {
    const h = pop(16) / 100,
      c = pop(13) / 10000,
      l = pop(14) / 10000
    theme = `oklch(${l} ${c} ${h})`
    if (pop(1) !== 1) invalid()
  }
  const result = { ...velvet }
  for (const [i, key] of [...Object.keys(fields).entries()].reverse()) {
    result[key] = fields[key][pop(bits[i])]
    if (!result[key]) invalid()
  }
  if (result.theme === "custom") result.theme = theme ?? invalid()
  if (packed !== BigInt(1) || encode(result) !== code) invalid()
  return result
}
export function presetKey(design) {
  const code = encode(design)
  return Object.keys(presets).find((name) => encode(presets[name]) === code) ?? code
}
export function shuffle(design, locked) {
  const next = { ...design }
  for (const [key, options] of Object.entries(fields)) {
    if (locked.includes(key)) continue
    const choices = options.filter((value) => !["system", "custom"].includes(value))
    next[key] = choices[Math.floor(Math.random() * choices.length)]
  }
  if (!locked.includes("heading"))
    next.heading =
      Math.random() < 0.75
        ? "inherit"
        : ["inter", "geist", "dm-sans"].includes(next.sans)
          ? "lora"
          : "outfit"
  return next
}
export function color(theme, dark = false) {
  if (theme === "default") return dark ? "oklch(0.922 0 0)" : "oklch(0.205 0 0)"
  if (Object.hasOwn(hues, theme)) return `oklch(${dark ? 0.76 : 0.48} 0.16 ${hues[theme]})`
  return dark ? `color-mix(in oklch, ${theme} 68%, white)` : theme
}
export function variables(design, source, dark = false) {
  const vars = { ...source }
  const hue = { slate: 258, gray: 264, zinc: 286, stone: 56 }[design.baseColor]
  if (hue)
    for (const [key, value] of Object.entries(vars)) {
      vars[key] = value.replace(
        /^oklch\((0\.\d+) 0 0\)$/,
        (_, l) => `oklch(${l} ${Math.min(0.024, (1 - l) * 0.24).toFixed(3)} ${hue})`,
      )
    }
  if (!dark) vars.radius = Number(design.radius) / 16 + "rem"
  if (design.theme !== "default") {
    const accent = color(design.theme, dark)
    let light = dark
    if (design.theme.startsWith("oklch"))
      light = Number(design.theme.split(" ")[0].slice(6)) * (dark ? 0.68 : 1) + (dark ? 0.32 : 0) > 0.59
    if (design.theme.startsWith("#")) {
      const [r, g, b] = design.theme
        .slice(1)
        .match(/../g)
        .map((x) => parseInt(x, 16))
      light = (0.2126 * r + 0.7152 * g + 0.0722 * b) * (dark ? 0.68 : 1) + (dark ? 82 : 0) > 145
    }
    for (const key of ["primary", "sidebar-primary", "ring", "sidebar-ring", "chart-1"])
      vars[key] = accent
    vars["primary-foreground"] = vars["sidebar-primary-foreground"] = light ? "#101010" : "#ffffff"
  }
  return vars
}
