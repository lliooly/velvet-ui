"use client"

import * as React from "react"

import {
  RadioGroup,
  RadioGroupCard,
  RadioGroupItem,
} from "@/components/ui/radio-group"

export function RadioGroupDemo() {
  const [plan, setPlan] = React.useState("pro")

  return (
    <RadioGroup
      value={plan}
      onValueChange={(v) => setPlan(String(v))}
      className="w-full max-w-xs"
    >
      {[
        {
          value: "starter",
          label: "Starter · $19/mo",
          hint: "Up to 5 team members and 100 GB bandwidth",
        },
        {
          value: "pro",
          label: "Pro · $49/mo",
          hint: "Unlimited projects, previews, and analytics",
        },
        {
          value: "enterprise",
          label: "Enterprise · Custom",
          hint: "Dedicated clusters, SAML SSO, and SLA",
        },
      ].map((item) => (
        <RadioGroupCard key={item.value}>
          <RadioGroupItem value={item.value} className="mt-0.5" />
          <div className="flex flex-col gap-0.5">
            <span className="text-sm font-medium leading-none">
              {item.label}
            </span>
            <span className="text-xs text-muted-foreground">{item.hint}</span>
          </div>
        </RadioGroupCard>
      ))}
    </RadioGroup>
  )
}
