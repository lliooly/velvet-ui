import { readMotionCoreSource } from "@/data/docs-source"
import { InstallationTabs } from "@/components/docs/installation-tabs"
import { PropsTable } from "@/components/docs/props-table"
import { MotionLab } from "@/components/playground/motion-lab"
import { SpringShowcase } from "@/components/playground/spring-showcase"
import { Badge } from "@/components/ui/badge"
import { velvetSprings } from "@/lib/motion"

const MOTION_EXPORTS = [
  {
    name: "velvetSprings",
    type: "Record<VelvetSpringName, Spring>",
    defaultValue: "gentle | velvet | snappy | micro",
    description:
      "Four calibrated Liquid Glass spring presets shared across all components.",
  },
  {
    name: "VelvetMotionProvider",
    type: "React.FC<VelvetMotionProviderProps>",
    defaultValue: "timeScale=1, disabled=false",
    description:
      "Context provider controlling global playback speed, reducedMotion, and A/B static mode.",
  },
  {
    name: "useVelvetSpring(name)",
    type: "(name?: VelvetSpringName) => Transition",
    defaultValue: `"gentle"`,
    description:
      "Returns a timeScale-aware spring transition that preserves exact damping ratio.",
  },
  {
    name: "useVelvetTransition(t)",
    type: "<T extends Transition>(t: T) => T",
    defaultValue: "—",
    description:
      "Scales any Motion tween or spring transition by the active VelvetMotionProvider timeScale.",
  },
  {
    name: "useLiquidInteraction(opts)",
    type: "(opts?: LiquidInteractionOptions) => ...",
    defaultValue: "pressScale=1.04, maxDrag=8",
    description:
      "Shared Apple Liquid Glass hook providing press-lift, magnetic rubber-band drag, and pointer-following frosted sheen.",
  },
]

export default function MotionCorePage() {
  const motionSource = readMotionCoreSource()

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-10 pb-16">
      {/* Header */}
      <div className="flex flex-col gap-2">
        <Badge
          variant="outline"
          disableMotion
          className="h-5 px-2.5 font-mono text-[11px] text-muted-foreground"
        >
          Getting Started
        </Badge>
        <h1 className="text-3xl font-semibold tracking-tight text-foreground">
          Motion Core
        </h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Shared spring presets, time-scaled physics, and the{" "}
          <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
            useLiquidInteraction
          </code>{" "}
          hook powering every Velvet UI component.
        </p>
      </div>

      {/* Interactive Showcase */}
      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold tracking-tight text-foreground">
          Spring Presets Lab
        </h2>
        <MotionLab
          title="Velvet Spring Presets"
          description="Use 0.25× slow-motion to compare stiffness, damping, and settle behavior side-by-side."
          spring="velvet"
        >
          <SpringShowcase />
        </MotionLab>
      </section>

      {/* Spring Values Table */}
      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold tracking-tight text-foreground">
          Preset Parameters
        </h2>
        <div className="overflow-x-auto rounded-xl border border-border bg-card">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/40 text-xs text-muted-foreground">
                <th className="px-4 py-2.5 font-medium">Preset</th>
                <th className="px-4 py-2.5 font-medium">Stiffness (k)</th>
                <th className="px-4 py-2.5 font-medium">Damping (d)</th>
                <th className="px-4 py-2.5 font-medium">Mass (m)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70 font-mono text-xs">
              {(Object.keys(velvetSprings) as (keyof typeof velvetSprings)[]).map(
                (name) => {
                  const s = velvetSprings[name]
                  return (
                    <tr key={name}>
                      <td className="px-4 py-2.5 font-medium text-foreground">
                        {name}
                      </td>
                      <td className="px-4 py-2.5 text-muted-foreground">
                        {s.stiffness}
                      </td>
                      <td className="px-4 py-2.5 text-muted-foreground">
                        {s.damping}
                      </td>
                      <td className="px-4 py-2.5 text-muted-foreground">
                        {s.mass}
                      </td>
                    </tr>
                  )
                }
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Installation */}
      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold tracking-tight text-foreground">
          Installation
        </h2>
        <InstallationTabs
          slug="motion"
          registryUrl="https://velvet-ui.dev/r/motion.json"
          dependencies={["motion"]}
          sourceCode={motionSource}
          sourceFilePath="src/lib/motion.tsx"
          requiresMotionCore={false}
        />
      </section>

      {/* Exports Reference */}
      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold tracking-tight text-foreground">
          API Reference
        </h2>
        <PropsTable propsList={MOTION_EXPORTS} />
      </section>
    </div>
  )
}
