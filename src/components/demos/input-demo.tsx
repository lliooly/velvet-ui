"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export function InputDemo() {
  const [email, setEmail] = React.useState("")
  const [invalid, setInvalid] = React.useState(false)

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="doc-email" className="text-xs font-medium">
          Email
        </label>
        <Input
          id="doc-email"
          type="email"
          placeholder="you@velvet-ui.dev"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value)
            if (invalid) setInvalid(false)
          }}
          aria-invalid={invalid || undefined}
        />
      </div>
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs text-muted-foreground">
          {invalid ? "Invalid email address" : "Try clicking or triggering error"}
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
