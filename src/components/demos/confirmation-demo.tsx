"use client"

import * as React from "react"
import { RotateCcwIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Confirmation,
  ConfirmationAction,
  ConfirmationActions,
  ConfirmationCommand,
  ConfirmationDescription,
  ConfirmationHeader,
  ConfirmationStatus,
  ConfirmationTitle,
  type ConfirmationState,
} from "@/components/ui/confirmation"

export function ConfirmationDemo() {
  const [state, setState] = React.useState<ConfirmationState>("pending")

  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      {state !== "pending" ? (
        <div className="flex justify-end">
          <Button
            variant="ghost"
            size="xs"
            onClick={() => setState("pending")}
          >
            <RotateCcwIcon data-icon="inline-start" />
            Reset
          </Button>
        </div>
      ) : null}

      <Confirmation state={state}>
        <ConfirmationHeader>
          <ConfirmationTitle>Allow shell command execution?</ConfirmationTitle>
          <ConfirmationDescription>
            The agent wants to rebuild the component registry and verify package
            exports before publishing.
          </ConfirmationDescription>
        </ConfirmationHeader>

        <ConfirmationCommand>
          pnpm registry:build &amp;&amp; pnpm check
        </ConfirmationCommand>

        <ConfirmationActions>
          <ConfirmationAction
            variant="outline"
            onClick={() => setState("denied")}
          >
            Deny
          </ConfirmationAction>
          <ConfirmationAction
            variant="secondary"
            onClick={() => setState("approved-always")}
          >
            Always allow
          </ConfirmationAction>
          <ConfirmationAction
            variant="default"
            onClick={() => setState("approved")}
          >
            Allow
          </ConfirmationAction>
        </ConfirmationActions>

        <ConfirmationStatus />
      </Confirmation>
    </div>
  )
}
