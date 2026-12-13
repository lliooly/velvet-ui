import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"

export function RadioInlineDemo() {
  return (
    <RadioGroup defaultValue="comfortable" className="w-fit">
      <label className="flex cursor-pointer items-center gap-2.5 text-sm">
        <RadioGroupItem value="default" />
        <span>Default</span>
      </label>
      <label className="flex cursor-pointer items-center gap-2.5 text-sm">
        <RadioGroupItem value="comfortable" />
        <span>Comfortable</span>
      </label>
      <label className="flex cursor-pointer items-center gap-2.5 text-sm">
        <RadioGroupItem value="compact" />
        <span>Compact</span>
      </label>
    </RadioGroup>
  )
}
