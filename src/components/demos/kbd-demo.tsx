"use client"

import * as React from "react"

import { Kbd, KbdGroup } from "@/components/ui/kbd"

export function KbdDemo() {
  const [pressedKey, setPressedKey] = React.useState<string | null>(null)

  React.useEffect(() => {
    const down = (e: KeyboardEvent) => setPressedKey(e.key.toLowerCase())
    const up = () => setPressedKey(null)
    window.addEventListener("keydown", down)
    window.addEventListener("keyup", up)
    return () => {
      window.removeEventListener("keydown", down)
      window.removeEventListener("keyup", up)
    }
  }, [])

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex flex-wrap items-center justify-center gap-4">
        <KbdGroup>
          <Kbd
            pressed={pressedKey === "meta"}
            onPointerDown={() => setPressedKey("meta")}
            onPointerUp={() => setPressedKey(null)}
            className="cursor-pointer"
          >
            ⌘
          </Kbd>
          <Kbd
            pressed={pressedKey === "k"}
            onPointerDown={() => setPressedKey("k")}
            onPointerUp={() => setPressedKey(null)}
            className="cursor-pointer"
          >
            K
          </Kbd>
        </KbdGroup>

        <KbdGroup>
          <Kbd
            pressed={pressedKey === "shift"}
            onPointerDown={() => setPressedKey("shift")}
            onPointerUp={() => setPressedKey(null)}
            className="cursor-pointer"
          >
            ⇧
          </Kbd>
          <Kbd
            pressed={pressedKey === "p"}
            onPointerDown={() => setPressedKey("p")}
            onPointerUp={() => setPressedKey(null)}
            className="cursor-pointer"
          >
            P
          </Kbd>
        </KbdGroup>
      </div>
      <span className="text-xs text-muted-foreground">
        Click any keycap or press ⌘ / Shift / K / P on your keyboard
      </span>
    </div>
  )
}
