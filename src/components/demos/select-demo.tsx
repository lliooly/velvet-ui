"use client"

import * as React from "react"

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

const SPRING_ITEMS = [
  { label: "Select a spring...", value: null },
  { label: "Gentle (Q-elastic)", value: "gentle" },
  { label: "Velvet (Balanced)", value: "velvet" },
  { label: "Snappy (Crisp)", value: "snappy" },
  { label: "Micro (Fast)", value: "micro" },
]

export function SelectDemo() {
  const [value, setValue] = React.useState<string | null>("gentle")

  return (
    <Select
      items={SPRING_ITEMS}
      value={value}
      onValueChange={(v) => setValue(v)}
    >
      <SelectTrigger className="w-56">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectLabel>Spring Presets</SelectLabel>
          {SPRING_ITEMS.filter((item) => item.value !== null).map((item) => (
            <SelectItem key={item.value} value={item.value!}>
              {item.label}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  )
}
