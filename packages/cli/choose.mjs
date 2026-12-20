import { decode, fields, labels, presets, presetKey, title } from "./design.mjs"

export function validatePreset(input) {
  try {
    return presetKey(decode(input))
  } catch {
    throw new Error(
      "Invalid preset. Choose velvet, slate, bloom, forest, ember, iris or a valid design code.",
    )
  }
}

export async function choosePreset(options, { ask, interactive }, current) {
  if (options.preset) return validatePreset(options.preset)
  if (!interactive || options.yes || options.defaults || options.silent) return current ?? "velvet"
  const { preset } = await ask({
    type: "select",
    name: "preset",
    message: "Which preset would you like to use?",
    initial: 0,
    choices: [
      ...(current ? [{ title: "Keep current design", value: current }] : []),
      ...[...Object.keys(presets), "custom"].map((value) => ({ title: title(value), value })),
    ],
  })
  if (preset !== "custom") return preset
  const design = current ? decode(current) : { ...presets.velvet }
  for (const [key, values] of Object.entries(fields)) {
    const { choice } = await ask({
      type: "select",
      name: "choice",
      message: labels[key],
      initial: Math.max(0, values.indexOf(design[key])),
      choices: values.map((value) => ({ value, title: title(value) })),
    })
    if (!choice) return
    design[key] = choice
    if (key === "theme" && choice === "custom") {
      const { theme } = await ask({
        type: "text",
        name: "theme",
        message: "Custom color (HEX or OKLCH)",
        validate: (input) => {
          try {
            if (!/^(#|oklch\()/i.test(input)) return "Enter HEX or OKLCH."
            presetKey({ ...design, theme: input })
            return true
          } catch {
            return "Use #805ad5 or oklch(0.6 0.2 270)."
          }
        },
      })
      if (!theme) return
      design.theme = theme
    }
  }
  return presetKey(design)
}
