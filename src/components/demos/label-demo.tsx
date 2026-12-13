import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"

export function LabelDemo() {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2.5">
        <Checkbox id="velvet-label-demo" defaultChecked />
        <Label htmlFor="velvet-label-demo">
          Receive production deployment notifications
        </Label>
      </div>
      <div className="flex items-center gap-2.5">
        <Checkbox id="velvet-label-disabled" disabled />
        <Label htmlFor="velvet-label-disabled">
          Disabled peer automatically dims label
        </Label>
      </div>
    </div>
  )
}
