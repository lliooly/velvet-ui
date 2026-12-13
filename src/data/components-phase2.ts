import type { ComponentDoc } from "@/data/components"

const REGISTRY_BASE = "https://velvet.shishishi.cc/r"

export type Phase2Slug =
  | "alert-dialog"
  | "combobox"
  | "command"
  | "context-menu"
  | "dialog"
  | "drawer"
  | "dropdown-menu"
  | "hover-card"
  | "popover"
  | "select"
  | "sheet"
  | "tooltip"

export const PHASE2_COMPONENT_DOCS: Record<Phase2Slug, ComponentDoc> = {
  dialog: {
    slug: "dialog",
    title: "Dialog",
    description:
      "Frosted glass modal dialog with Button-to-Card shared morph, restrained scale, and smooth exit.",
    spring: "gentle",
    dependencies: ["@base-ui/react", "lucide-react", "motion"],
    registryUrl: `${REGISTRY_BASE}/dialog.json`,
    sourcePath: "src/components/ui/dialog.tsx",
    usageImport: `import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"`,
    usageCode: `<Dialog>
  <DialogTrigger render={<Button variant="outline" />}>
    Open Dialog
  </DialogTrigger>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Edit profile</DialogTitle>
      <DialogDescription>Make changes to your profile here.</DialogDescription>
    </DialogHeader>
    <DialogFooter showCloseButton>
      <Button>Save changes</Button>
    </DialogFooter>
  </DialogContent>
</Dialog>`,
    previewTitle: "Frosted Morphing Dialog",
    previewDescription:
      "Backdrop blur fade paired with Q-elastic scale + y-glide + blur settle. Switch to 0.25× to inspect the entrance and exit.",
    previewCode: `<Dialog>
  <DialogTrigger render={<Button variant="outline" />}>
    Edit Profile
  </DialogTrigger>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Edit profile</DialogTitle>
      <DialogDescription>
        Update your display name and motion preferences.
      </DialogDescription>
    </DialogHeader>
    <div className="flex flex-col gap-3">
      <Input defaultValue="Velvet Designer" />
      <Input defaultValue="hello@velvet-ui.dev" />
    </div>
    <DialogFooter showCloseButton>
      <Button>Save changes</Button>
    </DialogFooter>
  </DialogContent>
</Dialog>`,
    examples: [],
    props: [
      {
        name: "open",
        type: "boolean",
        description: "Controlled open state of the dialog.",
      },
      {
        name: "showCloseButton",
        type: "boolean",
        defaultValue: "true",
        description: "Renders the top-right frosted close button in DialogContent.",
      },
      {
        name: "disableMotion",
        type: "boolean",
        defaultValue: "false",
        description: "Disables Motion spring entrance and exit animations.",
      },
    ],
  },

  "alert-dialog": {
    slug: "alert-dialog",
    title: "Alert Dialog",
    description:
      "Frosted glass confirmation modal for destructive or high-stakes actions with smooth spring transition.",
    spring: "gentle",
    dependencies: ["@base-ui/react", "motion"],
    registryUrl: `${REGISTRY_BASE}/alert-dialog.json`,
    sourcePath: "src/components/ui/alert-dialog.tsx",
    usageImport: `import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"`,
    usageCode: `<AlertDialog>
  <AlertDialogTrigger render={<Button variant="destructive" />}>
    Delete Project
  </AlertDialogTrigger>
  <AlertDialogContent>
    <AlertDialogHeader>
      <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
      <AlertDialogDescription>
        This action cannot be undone.
      </AlertDialogDescription>
    </AlertDialogHeader>
    <AlertDialogFooter>
      <AlertDialogCancel>Cancel</AlertDialogCancel>
      <AlertDialogAction variant="destructive">Continue</AlertDialogAction>
    </AlertDialogFooter>
  </AlertDialogContent>
</AlertDialog>`,
    previewTitle: "Confirmation Alert Dialog",
    previewDescription:
      "Restrained scale morph with frosted backdrop and tactile action buttons.",
    previewCode: `<AlertDialog>
  <AlertDialogTrigger render={<Button variant="destructive" />}>
    Delete Workspace
  </AlertDialogTrigger>
  <AlertDialogContent>
    <AlertDialogHeader>
      <AlertDialogTitle>Delete this workspace?</AlertDialogTitle>
      <AlertDialogDescription>
        All components, tokens, and registry builds will be permanently removed.
      </AlertDialogDescription>
    </AlertDialogHeader>
    <AlertDialogFooter>
      <AlertDialogCancel>Cancel</AlertDialogCancel>
      <AlertDialogAction variant="destructive">Delete</AlertDialogAction>
    </AlertDialogFooter>
  </AlertDialogContent>
</AlertDialog>`,
    examples: [],
    props: [
      {
        name: "size",
        type: `"default" | "sm"`,
        defaultValue: `"default"`,
        description: "Controls modal width and footer button layout.",
      },
      {
        name: "disableMotion",
        type: "boolean",
        defaultValue: "false",
        description: "Disables Motion animations on AlertDialogContent.",
      },
    ],
  },

  sheet: {
    slug: "sheet",
    title: "Sheet",
    description:
      "Side-aware frosted glass slide-over panel supporting right, left, top, and bottom edges with Q-elastic spring glide.",
    spring: "gentle",
    dependencies: ["@base-ui/react", "lucide-react", "motion"],
    registryUrl: `${REGISTRY_BASE}/sheet.json`,
    sourcePath: "src/components/ui/sheet.tsx",
    usageImport: `import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"`,
    usageCode: `<Sheet>
  <SheetTrigger render={<Button variant="outline" />}>
    Open Sheet
  </SheetTrigger>
  <SheetContent side="right">
    <SheetHeader>
      <SheetTitle>Inspector</SheetTitle>
      <SheetDescription>Tune motion parameters on the fly.</SheetDescription>
    </SheetHeader>
  </SheetContent>
</Sheet>`,
    previewTitle: "Four-Edge Frosted Sheets",
    previewDescription:
      "Slide in smoothly from any screen edge with frosted glass backdrop and Q-elastic settle.",
    previewCode: `{(["right", "left", "top", "bottom"] as const).map((side) => (
  <Sheet key={side}>
    <SheetTrigger render={<Button variant="outline" />}>
      {side}
    </SheetTrigger>
    <SheetContent side={side}>
      <SheetHeader>
        <SheetTitle>Sheet ({side})</SheetTitle>
        <SheetDescription>Frosted panel sliding from {side}.</SheetDescription>
      </SheetHeader>
    </SheetContent>
  </Sheet>
))}`,
    examples: [],
    props: [
      {
        name: "side",
        type: `"top" | "right" | "bottom" | "left"`,
        defaultValue: `"right"`,
        description: "Screen edge the sheet slides in from.",
      },
      {
        name: "showCloseButton",
        type: "boolean",
        defaultValue: "true",
        description: "Shows the top-right close icon button.",
      },
      {
        name: "disableMotion",
        type: "boolean",
        defaultValue: "false",
        description: "Disables Motion spring slide transitions.",
      },
    ],
  },

  drawer: {
    slug: "drawer",
    title: "Drawer",
    description:
      "Native Base UI swipe-to-dismiss drawer enhanced with frosted glass surface, Q-elastic settle curve, and drag handle.",
    spring: "gentle",
    dependencies: ["@base-ui/react", "motion"],
    registryUrl: `${REGISTRY_BASE}/drawer.json`,
    sourcePath: "src/components/ui/drawer.tsx",
    usageImport: `import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"`,
    usageCode: `<Drawer>
  <DrawerTrigger render={<Button variant="outline" />}>
    Open Drawer
  </DrawerTrigger>
  <DrawerContent>
    <DrawerHeader>
      <DrawerTitle>Quick Settings</DrawerTitle>
      <DrawerDescription>
        Drag down anywhere on the handle to dismiss.
      </DrawerDescription>
    </DrawerHeader>
    <DrawerFooter>
      <DrawerClose render={<Button />}>Done</DrawerClose>
    </DrawerFooter>
  </DrawerContent>
</Drawer>`,
    previewTitle: "Swipeable Frosted Drawer",
    previewDescription:
      "Drag down on the top handle or content to feel native gesture-following physics with frosted glass.",
    previewCode: `<Drawer>
  <DrawerTrigger render={<Button variant="outline" />}>
    Open Bottom Drawer
  </DrawerTrigger>
  <DrawerContent>
    <DrawerHeader>
      <DrawerTitle>Display Settings</DrawerTitle>
      <DrawerDescription>
        Drag downward smoothly to dismiss, or release to spring back.
      </DrawerDescription>
    </DrawerHeader>
    <div className="p-4">
      <Slider defaultValue={65} />
    </div>
    <DrawerFooter>
      <DrawerClose render={<Button />}>Apply</Button></DrawerClose>
    </DrawerFooter>
  </DrawerContent>
</Drawer>`,
    examples: [],
    props: [
      {
        name: "swipeDirection",
        type: `"down" | "up" | "left" | "right"`,
        defaultValue: `"down"`,
        description: "Direction the user swipes to dismiss the drawer.",
      },
      {
        name: "showSwipeHandle",
        type: "boolean",
        defaultValue: "true",
        description: "Displays the frosted drag pill handle.",
      },
    ],
  },

  popover: {
    slug: "popover",
    title: "Popover",
    description:
      "Side-aware frosted glass popover with directional Q-elastic spring pop and subtle blur exit.",
    spring: "gentle",
    dependencies: ["@base-ui/react", "motion"],
    registryUrl: `${REGISTRY_BASE}/popover.json`,
    sourcePath: "src/components/ui/popover.tsx",
    usageImport: `import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover"`,
    usageCode: `<Popover>
  <PopoverTrigger render={<Button variant="outline" />}>
    Open Popover
  </PopoverTrigger>
  <PopoverContent>
    <PopoverHeader>
      <PopoverTitle>Dimensions</PopoverTitle>
      <PopoverDescription>
        Set the spring stiffness and damping.
      </PopoverDescription>
    </PopoverHeader>
  </PopoverContent>
</Popover>`,
    previewTitle: "Frosted Floating Popover",
    previewDescription:
      "Direction-aware entrance offset anchored to the trigger with frosted blur and Q-elastic settle.",
    previewCode: `<Popover>
  <PopoverTrigger render={<Button variant="outline" />}>
    Motion Settings
  </PopoverTrigger>
  <PopoverContent className="w-80">
    <PopoverHeader>
      <PopoverTitle>Spring Tuning</PopoverTitle>
      <PopoverDescription>
        Adjust feel across interactive surfaces.
      </PopoverDescription>
    </PopoverHeader>
    <Slider defaultValue={60} />
  </PopoverContent>
</Popover>`,
    examples: [],
    props: [
      {
        name: "side",
        type: `"top" | "bottom" | "left" | "right"`,
        defaultValue: `"bottom"`,
        description: "Preferred side relative to the trigger (drives entry offset).",
      },
      {
        name: "sideOffset",
        type: "number",
        defaultValue: "6",
        description: "Distance in pixels from the trigger.",
      },
      {
        name: "disableMotion",
        type: "boolean",
        defaultValue: "false",
        description: "Disables Motion spring pop animations.",
      },
    ],
  },

  tooltip: {
    slug: "tooltip",
    title: "Tooltip",
    description:
      "Frosted pill tooltip with side-aware directional spring pop and smooth AnimatePresence exit.",
    spring: "gentle",
    dependencies: ["@base-ui/react", "motion"],
    registryUrl: `${REGISTRY_BASE}/tooltip.json`,
    sourcePath: "src/components/ui/tooltip.tsx",
    usageImport: `import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"`,
    usageCode: `<TooltipProvider>
  <Tooltip>
    <TooltipTrigger render={<Button variant="outline" />}>
      Hover me
    </TooltipTrigger>
    <TooltipContent>Frosted Velvet Tooltip</TooltipContent>
  </Tooltip>
</TooltipProvider>`,
    previewTitle: "Directional Frosted Tooltips",
    previewDescription:
      "Hover across all four sides to see directional offset and Q-elastic scale settle.",
    previewCode: `<TooltipProvider>
  <div className="flex flex-wrap items-center gap-3">
    {(["top", "bottom", "left", "right"] as const).map((side) => (
      <Tooltip key={side}>
        <TooltipTrigger render={<Button variant="outline" size="sm" />}>
          {side}
        </TooltipTrigger>
        <TooltipContent side={side}>Tooltip on {side}</TooltipContent>
      </Tooltip>
    ))}
  </div>
</TooltipProvider>`,
    examples: [],
    props: [
      {
        name: "side",
        type: `"top" | "bottom" | "left" | "right"`,
        defaultValue: `"top"`,
        description: "Preferred tooltip placement side.",
      },
      {
        name: "delay",
        type: "number",
        defaultValue: "120",
        description: "Delay in ms on TooltipProvider before opening.",
      },
      {
        name: "disableMotion",
        type: "boolean",
        defaultValue: "false",
        description: "Disables Motion animations on TooltipContent.",
      },
    ],
  },

  "hover-card": {
    slug: "hover-card",
    title: "Hover Card",
    description:
      "Frosted glass preview card with side-aware spring entrance and smooth fade-out.",
    spring: "gentle",
    dependencies: ["@base-ui/react", "motion"],
    registryUrl: `${REGISTRY_BASE}/hover-card.json`,
    sourcePath: "src/components/ui/hover-card.tsx",
    usageImport: `import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card"`,
    usageCode: `<HoverCard>
  <HoverCardTrigger render={<Button variant="link" />}>
    @velvet-ui
  </HoverCardTrigger>
  <HoverCardContent>
    Liquid frosted glass components powered by Base UI and Motion.
  </HoverCardContent>
</HoverCard>`,
    previewTitle: "Rich Preview Hover Card",
    previewDescription:
      "Hover over the handle to preview rich frosted content with directional spring motion.",
    previewCode: `<HoverCard>
  <HoverCardTrigger render={<Button variant="outline" />}>
    @velvet-ui
  </HoverCardTrigger>
  <HoverCardContent className="w-76">
    <div className="flex flex-col gap-2">
      <div className="text-sm font-semibold">Velvet UI</div>
      <p className="text-xs text-muted-foreground">
        Motion-crafted shadcn/ui components built on Base UI and Motion springs.
      </p>
    </div>
  </HoverCardContent>
</HoverCard>`,
    examples: [],
    props: [
      {
        name: "side",
        type: `"top" | "bottom" | "left" | "right"`,
        defaultValue: `"bottom"`,
        description: "Preferred side relative to the trigger.",
      },
      {
        name: "disableMotion",
        type: "boolean",
        defaultValue: "false",
        description: "Disables Motion entrance and exit transitions.",
      },
    ],
  },

  "dropdown-menu": {
    slug: "dropdown-menu",
    title: "Dropdown Menu",
    description:
      "Frosted glass menu with shared layoutId gliding hover highlight pill, submenus, checkboxes, and Q-elastic pop.",
    spring: "gentle",
    dependencies: ["@base-ui/react", "lucide-react", "motion"],
    registryUrl: `${REGISTRY_BASE}/dropdown-menu.json`,
    sourcePath: "src/components/ui/dropdown-menu.tsx",
    usageImport: `import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"`,
    usageCode: `<DropdownMenu>
  <DropdownMenuTrigger render={<Button variant="outline" />}>
    Open Menu
  </DropdownMenuTrigger>
  <DropdownMenuContent>
    <DropdownMenuGroup>
      <DropdownMenuLabel>My Account</DropdownMenuLabel>
      <DropdownMenuItem>Profile</DropdownMenuItem>
      <DropdownMenuItem>Settings</DropdownMenuItem>
    </DropdownMenuGroup>
  </DropdownMenuContent>
</DropdownMenu>`,
    previewTitle: "Gliding Highlight Dropdown Menu",
    previewDescription:
      "Sweep your pointer across items to see the shared layoutId highlight pill glide smoothly across the frosted surface.",
    previewCode: `<DropdownMenu>
  <DropdownMenuTrigger render={<Button variant="outline" />}>
    Open Menu
  </DropdownMenuTrigger>
  <DropdownMenuContent className="w-56">
    <DropdownMenuGroup>
      <DropdownMenuLabel>Workspace</DropdownMenuLabel>
      <DropdownMenuItem>Profile</DropdownMenuItem>
      <DropdownMenuItem>Billing</DropdownMenuItem>
      <DropdownMenuItem>Keyboard Shortcuts</DropdownMenuItem>
    </DropdownMenuGroup>
    <DropdownMenuSeparator />
    <DropdownMenuGroup>
      <DropdownMenuItem variant="destructive">Sign out</DropdownMenuItem>
    </DropdownMenuGroup>
  </DropdownMenuContent>
</DropdownMenu>`,
    examples: [],
    props: [
      {
        name: "side",
        type: `"top" | "bottom" | "left" | "right"`,
        defaultValue: `"bottom"`,
        description: "Menu placement side relative to the trigger.",
      },
      {
        name: "disableMotion",
        type: "boolean",
        defaultValue: "false",
        description: "Disables popup and gliding hover pill animations.",
      },
    ],
  },

  "context-menu": {
    slug: "context-menu",
    title: "Context Menu",
    description:
      "Right-click frosted glass context menu with shared layoutId gliding hover highlight and Q-elastic pop.",
    spring: "gentle",
    dependencies: ["@base-ui/react", "lucide-react", "motion"],
    registryUrl: `${REGISTRY_BASE}/context-menu.json`,
    sourcePath: "src/components/ui/context-menu.tsx",
    usageImport: `import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "@/components/ui/context-menu"`,
    usageCode: `<ContextMenu>
  <ContextMenuTrigger
    className="flex h-36 w-72 items-center justify-center rounded-3xl border border-dashed"
  >
    Right click here
  </ContextMenuTrigger>
  <ContextMenuContent>
    <ContextMenuItem>Back</ContextMenuItem>
    <ContextMenuItem>Reload</ContextMenuItem>
  </ContextMenuContent>
</ContextMenu>`,
    previewTitle: "Right-Click Frosted Context Menu",
    previewDescription:
      "Right-click inside the dashed zone to spawn the frosted menu with gliding item highlights.",
    previewCode: `<ContextMenu>
  <ContextMenuTrigger
    className="flex h-36 w-72 items-center justify-center rounded-3xl border border-dashed bg-background/60 text-sm text-muted-foreground"
  >
    Right-click anywhere here
  </ContextMenuTrigger>
  <ContextMenuContent className="w-52">
    <ContextMenuItem>Copy Layer</ContextMenuItem>
    <ContextMenuItem>Duplicate</ContextMenuItem>
    <ContextMenuSeparator />
    <ContextMenuItem variant="destructive">Delete</ContextMenuItem>
  </ContextMenuContent>
</ContextMenu>`,
    examples: [],
    props: [
      {
        name: "disableMotion",
        type: "boolean",
        defaultValue: "false",
        description: "Disables popup and gliding item highlight animations.",
      },
    ],
  },

  select: {
    slug: "select",
    title: "Select",
    description:
      "Animated Base UI select with frosted trigger, rotating chevron, fluid popup, and gliding item highlight.",
    spring: "gentle",
    dependencies: ["@base-ui/react", "lucide-react", "motion"],
    registryUrl: `${REGISTRY_BASE}/select.json`,
    sourcePath: "src/components/ui/select.tsx",
    usageImport: `import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"`,
    usageCode: `const items = [
  { label: "Select a spring...", value: null },
  { label: "Gentle", value: "gentle" },
  { label: "Velvet", value: "velvet" },
]

<Select items={items} defaultValue="gentle">
  <SelectTrigger className="w-48">
    <SelectValue />
  </SelectTrigger>
  <SelectContent>
    <SelectGroup>
      {items
        .filter((i) => i.value !== null)
        .map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
    </SelectGroup>
  </SelectContent>
</Select>`,
    previewTitle: "Animated Select",
    previewDescription:
      "Press-lift trigger with smooth chevron rotation, frosted menu popup, and gliding hover highlight.",
    previewCode: `const springs = [
  { label: "Select a preset...", value: null },
  { label: "Gentle (Q-elastic)", value: "gentle" },
  { label: "Velvet (Balanced)", value: "velvet" },
  { label: "Snappy (Crisp)", value: "snappy" },
  { label: "Micro (Fast)", value: "micro" },
]

<Select items={springs} defaultValue="gentle">
  <SelectTrigger className="w-56">
    <SelectValue />
  </SelectTrigger>
  <SelectContent>
    <SelectGroup>
      {springs.filter((s) => s.value !== null).map((item) => (
        <SelectItem key={item.value} value={item.value}>
          {item.label}
        </SelectItem>
      ))}
    </SelectGroup>
  </SelectContent>
</Select>`,
    examples: [],
    props: [
      {
        name: "items",
        type: "Array<{ label: string; value: T | null }>",
        description: "Base UI items list for value label lookup and placeholder.",
      },
      {
        name: "size",
        type: `"default" | "sm"`,
        defaultValue: `"default"`,
        description: "Height of SelectTrigger.",
      },
      {
        name: "disableMotion",
        type: "boolean",
        defaultValue: "false",
        description: "Disables trigger and popup Motion animations.",
      },
    ],
  },

  combobox: {
    slug: "combobox",
    title: "Combobox",
    description:
      "Searchable Base UI combobox with frosted glass popup, gliding item highlight, and layout-animated multi-select chips.",
    spring: "gentle",
    dependencies: ["@base-ui/react", "lucide-react", "motion"],
    registryUrl: `${REGISTRY_BASE}/combobox.json`,
    sourcePath: "src/components/ui/combobox.tsx",
    usageImport: `import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox"`,
    usageCode: `const frameworks = ["Next.js", "Vite", "Astro", "Remix"]

<Combobox items={frameworks}>
  <ComboboxInput placeholder="Search framework..." showClear />
  <ComboboxContent>
    <ComboboxEmpty>No framework found.</ComboboxEmpty>
    <ComboboxList>
      {(item) => (
        <ComboboxItem key={item} value={item}>{item}</ComboboxItem>
      )}
    </ComboboxList>
  </ComboboxContent>
</Combobox>`,
    previewTitle: "Searchable Frosted Combobox",
    previewDescription:
      "Type to filter options inside a frosted glass popup with gliding highlight.",
    previewCode: `const frameworks = [
  "Next.js",
  "Vite",
  "Astro",
  "TanStack Start",
  "React Router",
]

<Combobox items={frameworks}>
  <ComboboxInput
    placeholder="Pick a framework..."
    showClear
    className="w-64"
  />
  <ComboboxContent>
    <ComboboxEmpty>No results found.</ComboboxEmpty>
    <ComboboxList>
      {(item) => (
        <ComboboxItem key={item} value={item}>
          {item}
        </ComboboxItem>
      )}
    </ComboboxList>
  </ComboboxContent>
</Combobox>`,
    examples: [],
    props: [
      {
        name: "items",
        type: "readonly T[]",
        description: "Filterable items passed to Combobox root.",
      },
      {
        name: "showClear",
        type: "boolean",
        defaultValue: "false",
        description: "Displays a clear button inside ComboboxInput.",
      },
      {
        name: "disableMotion",
        type: "boolean",
        defaultValue: "false",
        description: "Disables popup and gliding item animations.",
      },
    ],
  },

  command: {
    slug: "command",
    title: "Command",
    description:
      "Frosted glass command palette with shared layoutId hover highlight and animated CommandDialog modal.",
    spring: "gentle",
    dependencies: ["cmdk", "lucide-react", "motion"],
    registryUrl: `${REGISTRY_BASE}/command.json`,
    sourcePath: "src/components/ui/command.tsx",
    usageImport: `import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"`,
    usageCode: `<Command className="max-w-md">
  <CommandInput placeholder="Type a command or search..." />
  <CommandList>
    <CommandEmpty>No results found.</CommandEmpty>
    <CommandGroup heading="Suggestions">
      <CommandItem>Calendar</CommandItem>
      <CommandItem>Settings</CommandItem>
    </CommandGroup>
  </CommandList>
</Command>`,
    previewTitle: "Frosted Command Palette",
    previewDescription:
      "Hover or filter commands to see the gliding layoutId highlight, or launch the full frosted CommandDialog.",
    previewCode: `<Command className="max-w-md">
  <CommandInput placeholder="Search commands..." />
  <CommandList>
    <CommandEmpty>No results found.</CommandEmpty>
    <CommandGroup heading="Quick Actions">
      <CommandItem>New Component</CommandItem>
      <CommandItem>Toggle Theme</CommandItem>
      <CommandItem>Open Showcase</CommandItem>
    </CommandGroup>
  </CommandList>
</Command>`,
    examples: [
      {
        id: "command-dialog",
        title: "Command Dialog",
        description:
          "Command palette wrapped inside Velvet's frosted morphing Dialog.",
        code: `const [open, setOpen] = React.useState(false)

<Button variant="outline" onClick={() => setOpen(true)}>
  Open Command Palette
</Button>
<CommandDialog open={open} onOpenChange={setOpen}>
  <Command>
    <CommandInput placeholder="Type a command or search..." />
    <CommandList>
      <CommandEmpty>No results found.</CommandEmpty>
      <CommandGroup heading="Navigation">
        <CommandItem onSelect={() => setOpen(false)}>Components</CommandItem>
        <CommandItem onSelect={() => setOpen(false)}>Motion Core</CommandItem>
      </CommandGroup>
    </CommandList>
  </Command>
</CommandDialog>`,
      },
    ],
    props: [
      {
        name: "disableMotion",
        type: "boolean",
        defaultValue: "false",
        description: "Disables gliding item highlight animation.",
      },
    ],
  },
}
