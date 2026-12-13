"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"

export function ButtonLoadingDemo() {
  const [submitting, setSubmitting] = React.useState(false)

  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Button
        variant="outline"
        disabled={submitting}
        onClick={() => {
          setSubmitting(true)
          setTimeout(() => setSubmitting(false), 1400)
        }}
      >
        {submitting ? <Spinner /> : null}
        {submitting ? "Saving..." : "Click to Load"}
      </Button>
      <Button disabled>Disabled</Button>
    </div>
  )
}
