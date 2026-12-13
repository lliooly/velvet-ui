"use client"

import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox"

const FRAMEWORKS = [
  "Next.js",
  "Vite",
  "Astro",
  "TanStack Start",
  "React Router",
  "Remix",
]

export function ComboboxDemo() {
  return (
    <Combobox items={FRAMEWORKS}>
      <ComboboxInput
        placeholder="Search framework..."
        showClear
        className="w-64"
      />
      <ComboboxContent>
        <ComboboxEmpty>No framework found.</ComboboxEmpty>
        <ComboboxList>
          {(item) => (
            <ComboboxItem key={item} value={item}>
              {item}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}
