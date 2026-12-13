"use client"

import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"

const CHART_DATA = [
  { month: "Jan", desktop: 186, mobile: 80 },
  { month: "Feb", desktop: 305, mobile: 200 },
  { month: "Mar", desktop: 237, mobile: 120 },
  { month: "Apr", desktop: 273, mobile: 190 },
  { month: "May", desktop: 349, mobile: 240 },
  { month: "Jun", desktop: 414, mobile: 290 },
]

const CHART_CONFIG = {
  desktop: {
    label: "Desktop",
    color: "var(--chart-1)",
  },
  mobile: {
    label: "Mobile",
    color: "var(--chart-2)",
  },
} satisfies ChartConfig

export function ChartAreaDemo() {
  return (
    <Card size="sm" className="w-full max-w-lg">
      <CardHeader className="border-b border-border/60">
        <CardTitle className="text-sm">Area Chart — Gradient Series</CardTitle>
        <CardDescription className="text-xs">
          Smooth monotone area curves with SVG gradient fills and semantic chart tokens.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={CHART_CONFIG} className="h-56 w-full">
          <AreaChart data={CHART_DATA} accessibilityLayer>
            <defs>
              <linearGradient id="velvetDesktopGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-desktop)" stopOpacity={0.35} />
                <stop offset="95%" stopColor="var(--color-desktop)" stopOpacity={0.02} />
              </linearGradient>
              <linearGradient id="velvetMobileGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-mobile)" stopOpacity={0.35} />
                <stop offset="95%" stopColor="var(--color-mobile)" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} strokeDasharray="3 3" />
            <XAxis
              dataKey="month"
              tickLine={false}
              tickMargin={8}
              axisLine={false}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              width={32}
            />
            <ChartTooltip content={<ChartTooltipContent indicator="dot" />} />
            <ChartLegend content={<ChartLegendContent />} />
            <Area
              type="monotone"
              dataKey="mobile"
              stroke="var(--color-mobile)"
              strokeWidth={2}
              fill="url(#velvetMobileGrad)"
            />
            <Area
              type="monotone"
              dataKey="desktop"
              stroke="var(--color-desktop)"
              strokeWidth={2}
              fill="url(#velvetDesktopGrad)"
            />
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
