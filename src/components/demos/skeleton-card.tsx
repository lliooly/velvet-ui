import { Skeleton } from "@/components/ui/skeleton"

export function SkeletonCardDemo() {
  return (
    <div className="flex w-full max-w-xs flex-col gap-3">
      <Skeleton className="h-32 w-full rounded-2xl" />
      <div className="flex flex-col gap-2">
        <Skeleton className="h-4 w-5/6 rounded-full" />
        <Skeleton className="h-3.5 w-2/3 rounded-full" />
      </div>
    </div>
  )
}
