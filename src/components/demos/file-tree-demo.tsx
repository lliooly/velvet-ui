"use client"

import * as React from "react"
import { FileCode2Icon, FileJsonIcon } from "lucide-react"

import {
  FileTree,
  FileTreeFile,
  FileTreeFolder,
} from "@/components/ui/file-tree"

export function FileTreeDemo() {
  const [selected, setSelected] = React.useState("src/lib/motion.tsx")

  return (
    <div className="flex w-full max-w-md flex-col gap-2.5">
      <FileTree
        defaultExpanded={["src", "src/components/ui", "src/lib"]}
        selectedPath={selected}
        onSelect={setSelected}
      >
        <FileTreeFolder path="src" name="src" meta="5 changes">
          <FileTreeFolder path="src/lib" name="lib">
            <FileTreeFile
              path="src/lib/motion.tsx"
              name="motion.tsx"
              icon={<FileCode2Icon className="text-sky-500" />}
              status="modified"
              additions={221}
              deletions={4}
            />
          </FileTreeFolder>

          <FileTreeFolder path="src/components/ui" name="components/ui">
            <FileTreeFile
              path="src/components/ui/model-selector.tsx"
              name="model-selector.tsx"
              icon={<FileCode2Icon className="text-sky-500" />}
              status="added"
              additions={312}
            />
            <FileTreeFile
              path="src/components/ui/tool-call.tsx"
              name="tool-call.tsx"
              icon={<FileCode2Icon className="text-sky-500" />}
              status="modified"
              additions={182}
              deletions={117}
            />
            <FileTreeFile
              path="src/components/ui/registry.json"
              name="registry.json"
              icon={<FileJsonIcon className="text-amber-500" />}
              status="modified"
              additions={84}
              deletions={3}
            />
          </FileTreeFolder>
        </FileTreeFolder>
      </FileTree>

      <div className="px-2 font-mono text-[11px] text-muted-foreground">
        Selected: <span className="text-foreground">{selected}</span>
      </div>
    </div>
  )
}
