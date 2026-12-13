"use client"

import * as React from "react"
import { PlusIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

const INITIAL_ROWS = [
  { id: "INV-2041", customer: "Linear Labs", plan: "Enterprise", amount: "$2,400.00", status: "Paid" },
  { id: "INV-2042", customer: "Raycast Inc.", plan: "Pro Team", amount: "$490.00", status: "Paid" },
  { id: "INV-2043", customer: "Vercel Corp", plan: "Enterprise", amount: "$3,200.00", status: "Pending" },
  { id: "INV-2044", customer: "Supabase", plan: "Pro Team", amount: "$680.00", status: "Paid" },
]

export function TableDemo() {
  const [selected, setSelected] = React.useState<string>("INV-2041")
  const [rows, setRows] = React.useState(INITIAL_ROWS)

  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Invoice</TableHead>
            <TableHead>Customer</TableHead>
            <TableHead>Plan</TableHead>
            <TableHead className="text-right">Amount</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow
              key={row.id}
              animated
              data-state={selected === row.id ? "selected" : undefined}
              onClick={() => setSelected(row.id)}
              className="cursor-pointer"
            >
              <TableCell className="font-mono font-medium">{row.id}</TableCell>
              <TableCell>{row.customer}</TableCell>
              <TableCell>
                <Badge variant="outline" disableMotion className="text-[10.5px]">
                  {row.plan}
                </Badge>
              </TableCell>
              <TableCell className="text-right font-mono tabular-nums">
                {row.amount}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <div className="flex justify-end">
        <Button
          size="xs"
          variant="outline"
          onClick={() =>
            setRows((prev) =>
              prev.length > 4
                ? INITIAL_ROWS
                : [
                    ...prev,
                    {
                      id: "INV-2045",
                      customer: "Stripe Studio",
                      plan: "Enterprise",
                      amount: "$1,850.00",
                      status: "Paid",
                    },
                  ]
            )
          }
        >
          <PlusIcon data-icon="inline-start" />
          {rows.length > 4 ? "Reset Invoices" : "Add Invoice"}
        </Button>
      </div>
    </div>
  )
}
