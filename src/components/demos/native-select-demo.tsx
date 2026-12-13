"use client"

import * as React from "react"
import { InfoIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select"

export function NativeSelectDemo() {
  const [invalid, setInvalid] = React.useState(false)

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-4">
      <div className="flex items-start gap-2.5 rounded-2xl border border-border/80 bg-muted/40 px-3.5 py-2.5 text-xs text-muted-foreground">
        <InfoIcon className="mt-0.5 size-3.5 shrink-0 text-foreground" />
        <span>
          <strong className="font-medium text-foreground">Not recommended:</strong>{" "}
          Native OS dropdowns cannot render custom animations or consistent theming. Prefer Velvet{" "}
          <strong className="font-medium text-foreground">Select</strong> or{" "}
          <strong className="font-medium text-foreground">Combobox</strong> whenever possible.
        </span>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <NativeSelect
          defaultValue="us-east"
          aria-invalid={invalid || undefined}
          onChange={() => invalid && setInvalid(false)}
        >
          <NativeSelectOption value="us-east">US East (Virginia)</NativeSelectOption>
          <NativeSelectOption value="eu-west">EU West (Frankfurt)</NativeSelectOption>
          <NativeSelectOption value="ap-east">Asia Pacific (Tokyo)</NativeSelectOption>
        </NativeSelect>
        <Button
          size="sm"
          variant={invalid ? "secondary" : "outline"}
          onClick={() => setInvalid((v) => !v)}
        >
          {invalid ? "Clear Error" : "Trigger Shake"}
        </Button>
      </div>
    </div>
  )
}
