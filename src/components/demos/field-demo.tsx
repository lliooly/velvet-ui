"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"

export function FieldDemo() {
  const [invalid, setInvalid] = React.useState(false)

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <FieldGroup>
        <Field data-invalid={invalid || undefined}>
          <FieldLabel htmlFor="velvet-field-handle">Registry namespace</FieldLabel>
          <Input
            id="velvet-field-handle"
            defaultValue="@velvet"
            aria-invalid={invalid || undefined}
          />
          <FieldDescription>
            Used when installing components via shadcn CLI.
          </FieldDescription>
          <FieldError>
            {invalid ? "Namespace must contain only lowercase letters." : null}
          </FieldError>
        </Field>
      </FieldGroup>
      <div className="flex justify-end">
        <Button
          size="xs"
          variant={invalid ? "secondary" : "outline"}
          onClick={() => setInvalid((v) => !v)}
        >
          {invalid ? "Clear FieldError" : "Trigger FieldError"}
        </Button>
      </div>
    </div>
  )
}
