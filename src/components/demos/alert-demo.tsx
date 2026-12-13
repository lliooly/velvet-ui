"use client"

import * as React from "react"
import {
  AlertCircleIcon,
  PlusIcon,
  SparklesIcon,
  XIcon,
} from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import { useVelvetSpring } from "@/lib/motion"
import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert"
import { Button } from "@/components/ui/button"

const INITIAL_ALERTS = [
  {
    id: "deploy",
    variant: "default" as const,
    title: "Production deployment succeeded",
    description:
      "Release v2.14.0 is live across all edge regions with zero downtime.",
  },
  {
    id: "rate-limit",
    variant: "destructive" as const,
    title: "API quota at 90%",
    description:
      "Upgrade your billing plan or enable auto-scaling to avoid request throttling.",
  },
]

export function AlertDemo() {
  const [alerts, setAlerts] = React.useState(INITIAL_ALERTS)
  const [counter, setCounter] = React.useState(1)
  const gentle = useVelvetSpring("gentle")

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-3">
      <div className="flex w-full flex-col gap-3">
        <AnimatePresence mode="popLayout">
          {alerts.map((item) => (
            <Alert key={item.id} variant={item.variant}>
              {item.variant === "destructive" ? (
                <AlertCircleIcon />
              ) : (
                <SparklesIcon />
              )}
              <AlertTitle>{item.title}</AlertTitle>
              <AlertDescription>{item.description}</AlertDescription>
              <AlertAction>
                <Button
                  size="icon-xs"
                  variant="ghost"
                  aria-label={`Dismiss ${item.title}`}
                  onClick={() =>
                    setAlerts((prev) => prev.filter((a) => a.id !== item.id))
                  }
                >
                  <XIcon />
                </Button>
              </AlertAction>
            </Alert>
          ))}
        </AnimatePresence>
      </div>

      <motion.div
        layout
        transition={gentle}
        className="flex flex-wrap items-center justify-center gap-2 pt-1"
      >
        <Button
          size="xs"
          variant="outline"
          onClick={() => {
            setAlerts((prev) => [
              {
                id: `inserted-${counter}`,
                variant: "default",
                title: `Notice #${counter}`,
                description:
                  "Inserted at top — nudges sibling alerts down cleanly.",
              },
              ...prev,
            ])
            setCounter((c) => c + 1)
          }}
        >
          <PlusIcon data-icon="inline-start" />
          Insert at Top
        </Button>
        <Button
          size="xs"
          variant="outline"
          onClick={() => setAlerts(INITIAL_ALERTS)}
        >
          Reset Stack
        </Button>
      </motion.div>
    </div>
  )
}
