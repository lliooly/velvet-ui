"use client"

import * as React from "react"

import {
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSeparator,
  MenubarShortcut,
  MenubarTrigger,
} from "@/components/ui/menubar"

export function MenubarDemo() {
  const [showMinimap, setShowMinimap] = React.useState(true)
  const [density, setDensity] = React.useState("default")

  return (
    <Menubar>
      <MenubarMenu>
        <MenubarTrigger>File</MenubarTrigger>
        <MenubarContent>
          <MenubarItem>
            New Project <MenubarShortcut>⌘N</MenubarShortcut>
          </MenubarItem>
          <MenubarItem>
            Export Report <MenubarShortcut>⌘E</MenubarShortcut>
          </MenubarItem>
          <MenubarSeparator />
          <MenubarItem variant="destructive">Archive Workspace</MenubarItem>
        </MenubarContent>
      </MenubarMenu>

      <MenubarMenu>
        <MenubarTrigger>View</MenubarTrigger>
        <MenubarContent>
          <MenubarCheckboxItem checked={showMinimap} onCheckedChange={setShowMinimap}>
            Show Activity Feed
          </MenubarCheckboxItem>
          <MenubarSeparator />
          <MenubarRadioGroup value={density} onValueChange={setDensity}>
            <MenubarRadioItem value="compact">Compact Density</MenubarRadioItem>
            <MenubarRadioItem value="default">Default Density</MenubarRadioItem>
            <MenubarRadioItem value="comfortable">Comfortable Density</MenubarRadioItem>
          </MenubarRadioGroup>
        </MenubarContent>
      </MenubarMenu>

      <MenubarMenu>
        <MenubarTrigger>Deploy</MenubarTrigger>
        <MenubarContent>
          <MenubarItem>Deploy to Staging</MenubarItem>
          <MenubarItem>Promote to Production</MenubarItem>
          <MenubarItem>Rollback Previous Build</MenubarItem>
        </MenubarContent>
      </MenubarMenu>
    </Menubar>
  )
}
