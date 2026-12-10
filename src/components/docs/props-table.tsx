import * as React from "react"

export interface PropDoc {
  name: string
  type: string
  defaultValue?: string
  description: string
}

export function PropsTable({ propsList }: { propsList: PropDoc[] }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-card">
      <table className="w-full border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-border bg-muted/40 text-xs text-muted-foreground">
            <th className="px-4 py-2.5 font-medium">Prop</th>
            <th className="px-4 py-2.5 font-medium">Type</th>
            <th className="px-4 py-2.5 font-medium">Default</th>
            <th className="px-4 py-2.5 font-medium">Description</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border/70">
          {propsList.map((prop) => (
            <tr key={prop.name} className="align-top">
              <td className="px-4 py-3 font-mono text-xs font-medium whitespace-nowrap text-foreground">
                {prop.name}
              </td>
              <td className="px-4 py-3 font-mono text-[11.5px] text-muted-foreground">
                <code className="rounded bg-muted/60 px-1.5 py-0.5 text-foreground/85">
                  {prop.type}
                </code>
              </td>
              <td className="px-4 py-3 font-mono text-[11.5px] whitespace-nowrap text-muted-foreground">
                {prop.defaultValue ?? "—"}
              </td>
              <td className="px-4 py-3 text-xs leading-relaxed text-muted-foreground">
                {prop.description}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
