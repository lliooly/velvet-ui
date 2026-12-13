"use client"

import * as React from "react"

import { useSiteTranslations } from "@/data/site-i18n"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

export interface PropDoc {
  name: string
  type: string
  defaultValue?: string
  description: string
}

export function PropsTable({ propsList }: { propsList: PropDoc[] }) {
  const tChrome = useSiteTranslations("docsChrome")

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{tChrome("tableProp")}</TableHead>
          <TableHead>{tChrome("tableType")}</TableHead>
          <TableHead>{tChrome("tableDefault")}</TableHead>
          <TableHead>{tChrome("tableDescription")}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {propsList.map((prop) => (
          <TableRow key={prop.name}>
            <TableCell className="font-mono text-xs font-medium text-foreground">
              {prop.name}
            </TableCell>
            <TableCell className="font-mono text-[11.5px] whitespace-normal text-muted-foreground">
              <code className="rounded-lg bg-muted/65 px-1.5 py-0.5 text-foreground/85">
                {prop.type}
              </code>
            </TableCell>
            <TableCell className="font-mono text-[11.5px] text-muted-foreground">
              {prop.defaultValue ?? "—"}
            </TableCell>
            <TableCell className="whitespace-normal text-xs leading-relaxed text-muted-foreground">
              {prop.description}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
