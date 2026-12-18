"use client"

import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"

const palettes = [
  { name: "Iris", colors: ["#93c5fd", "#a78bfa", "#f0abfc"] },
  { name: "Ember", colors: ["#fda4af", "#fb923c", "#fde68a"] },
  { name: "Lagoon", colors: ["#67e8f9", "#34d399", "#bef264"] },
] as const

export function VelvetExample() {
  const [palette, setPalette] = useState(0)
  const [amplitude, setAmplitude] = useState(68)
  const [playing, setPlaying] = useState(false)
  const { name, colors } = palettes[palette] ?? palettes[0]

  return (
    <main className="bg-background text-foreground grid min-h-svh place-items-center px-5 py-10">
      <div className="w-full max-w-md">
        <header className="mb-6 flex items-center justify-between">
          <h1 className="flex items-center gap-2 text-xl font-semibold tracking-tight">
            <svg aria-hidden="true" viewBox="0 0 256 256" className="size-8" fill="none" stroke="currentColor" strokeWidth="28" strokeLinecap="round">
              <path d="M40 58C52 106 62 168 86 168C114 168 144 108 204 48M136 210L168 178" />
              <circle cx="216" cy="130" r="15" fill="currentColor" stroke="none" />
            </svg>
            Velvet UI
          </h1>
          <a className="text-muted-foreground hover:text-foreground text-sm" href="https://velvet.shishishi.cc/docs/installation">
            Documentation ↗
          </a>
        </header>
        <section aria-label="Wave studio" className="bg-card text-card-foreground overflow-hidden rounded-3xl border shadow-sm">
          <div className="relative bg-[#101017] text-white">
            <svg aria-hidden="true" viewBox="0 0 440 230" className="w-full">
              <defs>
                <linearGradient id="velvet-wave">
                  {colors.map((color, i) => <stop key={color} offset={i / 2} stopColor={color} />)}
                </linearGradient>
              </defs>
              <g stroke="url(#velvet-wave)" fill="none" strokeWidth="1.2">
                {Array.from({ length: 36 }, (_, i) => {
                  const y = amplitude * (i / 35 - 0.5) * 4
                  return (
                    <path
                      key={i}
                      d={`M-20 115 C100 ${100 - y} 140 ${115 + y} 220 115 S340 ${115 + y} 460 115`}
                      style={playing ? { animation: `velvet-drift 2.8s ease-in-out ${-i / 15}s infinite alternate` } : undefined}
                    />
                  )
                })}
              </g>
            </svg>
            <style>{`@keyframes velvet-drift { from { transform: translateY(-14px) } to { transform: translateY(14px) } }`}</style>
            <p aria-live="polite" className="absolute bottom-4 left-6 font-mono text-xs">{name}</p>
          </div>
          <div className="space-y-5 p-6 text-sm font-medium">
            <div className="space-y-2">
              <div className="flex justify-between">
                <span id="amplitude">Amplitude</span>
                <span className="text-muted-foreground font-mono">{amplitude}%</span>
              </div>
              <Slider aria-labelledby="amplitude" value={amplitude} onValueChange={value => setAmplitude(Number(value))} />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <label className="flex items-center gap-3">
                <Switch checked={playing} onCheckedChange={setPlaying} />
                Animate
              </label>
              <Button onClick={() => setPalette((palette + 1) % palettes.length)}>Next palette</Button>
            </div>
          </div>
        </section>
      </div>
    </main>
  )
}
