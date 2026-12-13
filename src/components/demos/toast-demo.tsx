"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import { createToastManager, Toaster } from "@/components/ui/toast"

export function ToastDemo() {
  const manager = React.useMemo(() => createToastManager(), [])

  return (
    <Toaster toastManager={manager}>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Button
          size="sm"
          variant="outline"
          onClick={() =>
            manager.add({
              title: "Invoice #1042 sent",
              description: "Delivered to finance@acme.com via Stripe.",
              type: "success",
            })
          }
        >
          Success
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() =>
            manager.add({
              title: "Preview ready",
              description: "Branch feat/billing deployed to staging.",
              type: "info",
            })
          }
        >
          Info
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() =>
            manager.add({
              title: "API quota at 85%",
              description: "Consider upgrading your workspace tier.",
              type: "warning",
            })
          }
        >
          Warning
        </Button>
        <Button
          size="sm"
          variant="destructive"
          onClick={() =>
            manager.add({
              title: "Deployment failed",
              description: "Typecheck error in src/server/billing.ts.",
              type: "error",
            })
          }
        >
          Error
        </Button>
        <Button
          size="sm"
          variant="secondary"
          onClick={() =>
            manager.add({
              title: "Building release...",
              description: "Compiling production bundle for us-east-1.",
              type: "loading",
            })
          }
        >
          Loading
        </Button>
      </div>
    </Toaster>
  )
}
