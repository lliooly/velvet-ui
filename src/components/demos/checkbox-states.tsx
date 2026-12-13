import { Checkbox } from "@/components/ui/checkbox"

export function CheckboxStatesDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-6">
      <label className="flex cursor-pointer items-center gap-2 text-sm">
        <Checkbox defaultChecked />
        <span>Checked</span>
      </label>
      <label className="flex cursor-not-allowed items-center gap-2 text-sm text-muted-foreground">
        <Checkbox disabled defaultChecked />
        <span>Disabled</span>
      </label>
      <label className="flex cursor-pointer items-center gap-2 text-sm text-destructive">
        <Checkbox aria-invalid="true" />
        <span>Invalid</span>
      </label>
    </div>
  )
}
