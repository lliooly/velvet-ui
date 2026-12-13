"use client"

import * as React from "react"
import {
  PaletteIcon,
  SearchIcon,
  SettingsIcon,
  SparklesIcon,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"

export function CommandDialogDemo() {
  const [open, setOpen] = React.useState(false)

  return (
    <CommandDialog
      open={open}
      onOpenChange={setOpen}
      trigger={
        <Button variant="outline">
          <SearchIcon data-icon="inline-start" />
          Open Command Palette
        </Button>
      }
    >
      <Command>
        <CommandInput placeholder="Type a command or search..." />
        <CommandList>
          <CommandEmpty>No results found.</CommandEmpty>
          <CommandGroup heading="Quick Actions">
            <CommandItem onSelect={() => setOpen(false)}>
              <SparklesIcon />
              <span>Inspect Motion Core</span>
            </CommandItem>
            <CommandItem onSelect={() => setOpen(false)}>
              <PaletteIcon />
              <span>Switch Theme</span>
            </CommandItem>
            <CommandItem onSelect={() => setOpen(false)}>
              <SettingsIcon />
              <span>Open Settings</span>
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>
    </CommandDialog>
  )
}
