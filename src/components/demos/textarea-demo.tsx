"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"

export function TextareaDemo() {
  const [bio, setBio] = React.useState("")
  const [invalid, setInvalid] = React.useState(false)

  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="doc-notes" className="text-xs font-medium">
          Notes
        </label>
        <Textarea
          id="doc-notes"
          placeholder="Click to feel the subtle elastic pop..."
          value={bio}
          onChange={(e) => {
            setBio(e.target.value)
            if (invalid) setInvalid(false)
          }}
          aria-invalid={invalid || undefined}
        />
      </div>
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs text-muted-foreground">
          {invalid
            ? "Please enter a valid note"
            : "Click or trigger validation shake"}
        </span>
        <Button
          size="sm"
          variant={invalid ? "secondary" : "outline"}
          onClick={() => setInvalid((prev) => !prev)}
        >
          {invalid ? "Clear Error" : "Trigger Error"}
        </Button>
      </div>
    </div>
  )
}
