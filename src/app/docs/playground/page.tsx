import { MotionLab } from "@/components/playground/motion-lab"
import { Phase1Demos } from "@/components/playground/phase1-demos"
import { SpringShowcase } from "@/components/playground/spring-showcase"
import { Badge } from "@/components/ui/badge"

export default function PlaygroundPage() {
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-10 pb-16">
      <div className="flex flex-col gap-2">
        <Badge
          variant="outline"
          disableMotion
          className="h-5 px-2.5 font-mono text-[11px] text-muted-foreground"
        >
          Interactive Sandbox
        </Badge>
        <h1 className="text-3xl font-semibold tracking-tight text-foreground">
          All-in-One Motion Lab
        </h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Test all 13 Phase 1 components side-by-side with 1× / 0.5× / 0.25×
          slow-motion playback and instant Static A/B comparison.
        </p>
      </div>

      <MotionLab
        title="Velvet Spring Presets"
        description="Use 0.25× slow-motion to inspect how each spring settles without excessive wobble."
        spring="velvet"
      >
        <SpringShowcase />
      </MotionLab>

      <Phase1Demos />
    </div>
  )
}
