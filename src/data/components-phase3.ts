import type { ComponentDoc } from "@/data/components"

const REGISTRY_BASE = "https://velvet.shishishi.cc/r"

export type Phase3Slug =
  | "accordion"
  | "aspect-ratio"
  | "breadcrumb"
  | "card"
  | "carousel"
  | "collapsible"
  | "menubar"
  | "navbar"
  | "navigation-menu"
  | "pagination"
  | "resizable"
  | "scroll-area"
  | "separator"
  | "sidebar"
  | "tabs"

export const PHASE3_COMPONENT_DOCS: Record<Phase3Slug, ComponentDoc> = {
  tabs: {
    slug: "tabs",
    title: "Tabs",
    description:
      "Base UI tabs with an independent press-and-drag frosted thumb, scrub-to-switch support, and smooth indicator physics.",
    spring: "velvet",
    dependencies: ["@base-ui/react", "class-variance-authority", "motion"],
    registryUrl: `${REGISTRY_BASE}/tabs.json`,
    sourcePath: "src/components/ui/tabs.tsx",
    usageImport: `import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"`,
    usageCode: `<Tabs defaultValue="account">
  <TabsList>
    <TabsTrigger value="account">Account</TabsTrigger>
    <TabsTrigger value="motion">Motion</TabsTrigger>
  </TabsList>
  <TabsContent value="account">Account settings</TabsContent>
  <TabsContent value="motion">Spring presets</TabsContent>
</Tabs>`,
    previewTitle: "Draggable Gliding Pill & Line Tabs",
    previewDescription:
      "Click, press-hold to drag, or scrub across tabs to switch smoothly with shared layoutId Q-elastic springs.",
    previewCode: `<Tabs defaultValue="overview" className="w-full max-w-md">
  <TabsList>
    <TabsTrigger value="overview">Overview</TabsTrigger>
    <TabsTrigger value="physics">Physics</TabsTrigger>
    <TabsTrigger value="tokens">Tokens</TabsTrigger>
  </TabsList>
  <TabsContent value="overview">...</TabsContent>
</Tabs>`,
    examples: [
      {
        id: "tabs-line",
        title: "Underline Variant",
        description:
          "Use variant='line' on TabsList for a minimal gliding hairline indicator.",
        code: `<Tabs defaultValue="design">
  <TabsList variant="line">
    <TabsTrigger value="design">Design</TabsTrigger>
    <TabsTrigger value="code">Code</TabsTrigger>
    <TabsTrigger value="inspect">Inspect</TabsTrigger>
  </TabsList>
</Tabs>`,
      },
    ],
    props: [
      {
        name: "defaultValue",
        type: "unknown",
        description: "Initial active tab value.",
      },
      {
        name: "orientation",
        type: `"horizontal" | "vertical"`,
        defaultValue: `"horizontal"`,
        description: "Layout orientation of tabs and directional panel entrance.",
      },
      {
        name: "variant (TabsList)",
        type: `"default" | "line"`,
        defaultValue: `"default"`,
        description: "Chooses between frosted gliding pill or underline bar.",
      },
      {
        name: "disableMotion",
        type: "boolean",
        defaultValue: "false",
        description: "Disables layoutId indicator and panel entrance motion.",
      },
    ],
  },

  accordion: {
    slug: "accordion",
    title: "Accordion",
    description:
      "Frosted glass accordion with spring-driven auto-height expansion, rotating chevron, and VelvetLayoutGuard isolation.",
    spring: "gentle",
    dependencies: ["@base-ui/react", "lucide-react", "motion"],
    registryUrl: `${REGISTRY_BASE}/accordion.json`,
    sourcePath: "src/components/ui/accordion.tsx",
    usageImport: `import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"`,
    usageCode: `<Accordion defaultValue={["item-1"]}>
  <AccordionItem value="item-1">
    <AccordionTrigger>How does Velvet motion work?</AccordionTrigger>
    <AccordionContent>
      Every component shares calibrated Q-elastic spring presets.
    </AccordionContent>
  </AccordionItem>
</Accordion>`,
    previewTitle: "Elastic Auto-Height Accordion",
    previewDescription:
      "Toggle panels rapidly — height expansion and chevron rotation stay completely interruptible with zero layout jumps.",
    previewCode: `<Accordion defaultValue={["physics"]} className="w-full max-w-md">
  <AccordionItem value="physics">
    <AccordionTrigger>Why Q-elastic gentle springs?</AccordionTrigger>
    <AccordionContent>
      You are billed monthly based on active workspace editors.
    </AccordionContent>
  </AccordionItem>
</Accordion>`,
    examples: [],
    props: [
      {
        name: "defaultValue",
        type: "unknown[]",
        description: "Base UI array of initially expanded item values.",
      },
      {
        name: "multiple",
        type: "boolean",
        defaultValue: "false",
        description: "Allows multiple accordion panels to stay open simultaneously.",
      },
      {
        name: "disableMotion",
        type: "boolean",
        defaultValue: "false",
        description: "Disables height spring and chevron rotation.",
      },
    ],
  },

  collapsible: {
    slug: "collapsible",
    title: "Collapsible",
    description:
      "Base UI disclosure container with silky spring height expansion and opacity settle.",
    spring: "gentle",
    dependencies: ["@base-ui/react", "motion"],
    registryUrl: `${REGISTRY_BASE}/collapsible.json`,
    sourcePath: "src/components/ui/collapsible.tsx",
    usageImport: `import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"`,
    usageCode: `<Collapsible>
  <CollapsibleTrigger render={<Button variant="outline" size="sm" />}>
    Toggle Details
  </CollapsibleTrigger>
  <CollapsibleContent>Hidden content</CollapsibleContent>
</Collapsible>`,
    previewTitle: "Smooth Disclosure Panel",
    previewDescription:
      "Expands and collapses height with gentle spring physics and VelvetLayoutGuard protection.",
    previewCode: `<Collapsible open={open} onOpenChange={setOpen}>
  <CollapsibleTrigger render={<Button variant="outline" size="icon-sm" />}>
    <ChevronsUpDownIcon />
  </CollapsibleTrigger>
  <CollapsibleContent>...</CollapsibleContent>
</Collapsible>`,
    examples: [],
    props: [
      {
        name: "open",
        type: "boolean",
        description: "Controlled open state.",
      },
      {
        name: "defaultOpen",
        type: "boolean",
        defaultValue: "false",
        description: "Initial uncontrolled open state.",
      },
      {
        name: "disableMotion",
        type: "boolean",
        defaultValue: "false",
        description: "Disables spring height expansion.",
      },
    ],
  },

  navbar: {
    slug: "navbar",
    title: "Navbar",
    description:
      "Sticky navigation bar backed by multi-layer ProgressiveBlur and shared layoutId gliding navigation links.",
    spring: "gentle",
    dependencies: ["@base-ui/react", "motion"],
    registryUrl: `${REGISTRY_BASE}/navbar.json`,
    sourcePath: "src/components/ui/navbar.tsx",
    usageImport: `import {
  Navbar,
  NavbarActions,
  NavbarBrand,
  NavbarContent,
  NavbarLink,
  NavbarNav,
} from "@/components/ui/navbar"`,
    usageCode: `<Navbar>
  <NavbarContent>
    <NavbarBrand>Acme Cloud</NavbarBrand>
    <NavbarNav>
      <NavbarLink href="#overview" isActive>Overview</NavbarLink>
      <NavbarLink href="#pricing">Pricing</NavbarLink>
    </NavbarNav>
    <NavbarActions>
      <Button size="sm">Get Started</Button>
    </NavbarActions>
  </NavbarContent>
</Navbar>`,
    previewTitle: "Progressive Blur Sticky Navbar",
    previewDescription:
      "Scroll the preview container to see content dissolve seamlessly behind the header while navigation links glide smoothly.",
    previewCode: `<Navbar>
  <NavbarContent>
    <NavbarBrand>Acme Cloud</NavbarBrand>
    <NavbarNav>
      <NavbarLink href="#overview" isActive>Overview</NavbarLink>
      <NavbarLink href="#features">Features</NavbarLink>
      <NavbarLink href="#pricing">Pricing</NavbarLink>
    </NavbarNav>
    <NavbarActions>
      <Button size="xs" variant="ghost">Log in</Button>
      <Button size="xs">Get Started</Button>
    </NavbarActions>
  </NavbarContent>
</Navbar>`,
    examples: [],
    props: [
      {
        name: "sticky",
        type: "boolean",
        defaultValue: "true",
        description: "Pins the navbar to the top edge of its scroll container.",
      },
      {
        name: "showBlur",
        type: "boolean",
        defaultValue: "true",
        description: "Renders the underlying ProgressiveBlur backdrop.",
      },
      {
        name: "blur",
        type: "number",
        defaultValue: "20",
        description: "Peak backdrop blur radius in pixels passed to ProgressiveBlur.",
      },
      {
        name: "isActive (NavbarLink)",
        type: "boolean",
        defaultValue: "false",
        description: "Anchors the shared layoutId gliding highlight pill when not hovering another link.",
      },
    ],
  },

  "navigation-menu": {
    slug: "navigation-menu",
    title: "Navigation Menu",
    description:
      "Frosted floating navigation menu with gliding hover pill triggers and silky directional viewport morphing.",
    spring: "velvet",
    dependencies: ["@base-ui/react", "class-variance-authority", "lucide-react", "motion"],
    registryUrl: `${REGISTRY_BASE}/navigation-menu.json`,
    sourcePath: "src/components/ui/navigation-menu.tsx",
    usageImport: `import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu"`,
    usageCode: `<NavigationMenu>
  <NavigationMenuList>
    <NavigationMenuItem>
      <NavigationMenuTrigger>Components</NavigationMenuTrigger>
      <NavigationMenuContent>...</NavigationMenuContent>
    </NavigationMenuItem>
  </NavigationMenuList>
</NavigationMenu>`,
    previewTitle: "Morphing Frosted Navigation",
    previewDescription:
      "Hover across top-level triggers to watch the shared layoutId pill glide and the frosted viewport smoothly resize.",
    previewCode: `<NavigationMenu>
  <NavigationMenuList>
    <NavigationMenuItem>
      <NavigationMenuTrigger>Getting Started</NavigationMenuTrigger>
      <NavigationMenuContent>...</NavigationMenuContent>
    </NavigationMenuItem>
  </NavigationMenuList>
</NavigationMenu>`,
    examples: [],
    props: [
      {
        name: "align",
        type: `"start" | "center" | "end"`,
        defaultValue: `"start"`,
        description: "Horizontal alignment of the floating viewport.",
      },
    ],
  },

  menubar: {
    slug: "menubar",
    title: "Menubar",
    description:
      "Desktop-style frosted pill menubar with gliding trigger highlight and droplet-morphing dropdown menus.",
    spring: "velvet",
    dependencies: ["@base-ui/react", "lucide-react", "motion"],
    registryUrl: `${REGISTRY_BASE}/menubar.json`,
    sourcePath: "src/components/ui/menubar.tsx",
    usageImport: `import {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarShortcut,
  MenubarTrigger,
} from "@/components/ui/menubar"`,
    usageCode: `<Menubar>
  <MenubarMenu>
    <MenubarTrigger>File</MenubarTrigger>
    <MenubarContent>
      <MenubarItem>New Tab <MenubarShortcut>⌘T</MenubarShortcut></MenubarItem>
    </MenubarContent>
  </MenubarMenu>
</Menubar>`,
    previewTitle: "Frosted Desktop Menubar",
    previewDescription:
      "Combines a gliding top-bar hover pill with droplet-morphing submenus and gliding menu item highlights.",
    previewCode: `<Menubar>
  <MenubarMenu>
    <MenubarTrigger>File</MenubarTrigger>
    <MenubarContent>...</MenubarContent>
  </MenubarMenu>
</Menubar>`,
    examples: [],
    props: [
      {
        name: "className",
        type: "string",
        description: "Custom styling for the frosted menubar container.",
      },
    ],
  },

  sidebar: {
    slug: "sidebar",
    title: "Sidebar",
    description:
      "Collapsible workspace sidebar with silky Velvet width transitions, floating frosted glass variant, and gliding active nav pill.",
    spring: "velvet",
    dependencies: ["@base-ui/react", "class-variance-authority", "lucide-react", "motion"],
    registryUrl: `${REGISTRY_BASE}/sidebar.json`,
    sourcePath: "src/components/ui/sidebar.tsx",
    usageImport: `import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"`,
    usageCode: `<SidebarProvider>
  <Sidebar variant="floating">
    <SidebarContent>
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton isActive>Dashboard</SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarContent>
  </Sidebar>
</SidebarProvider>`,
    previewTitle: "Interactive Sidebar Preview",
    previewDescription:
      "Switch active routes to see the shared layoutId active pill glide vertically, or toggle collapse.",
    previewCode: `<SidebarProvider>
  <Sidebar collapsible="icon" variant="floating">...</Sidebar>
</SidebarProvider>`,
    examples: [],
    props: [
      {
        name: "variant",
        type: `"sidebar" | "floating" | "inset"`,
        defaultValue: `"sidebar"`,
        description: "Sidebar container style; floating uses frosted glass chrome.",
      },
      {
        name: "collapsible",
        type: `"offcanvas" | "icon" | "none"`,
        defaultValue: `"offcanvas"`,
        description: "Collapse behavior on desktop.",
      },
      {
        name: "isActive (SidebarMenuButton)",
        type: "boolean",
        defaultValue: "false",
        description: "Activates the shared layoutId gliding background pill.",
      },
    ],
  },

  breadcrumb: {
    slug: "breadcrumb",
    title: "Breadcrumb",
    description:
      "Hierarchical path navigation with tactile pill hover links and gentle current-page entrance.",
    spring: "snappy",
    dependencies: ["@base-ui/react", "lucide-react", "motion"],
    registryUrl: `${REGISTRY_BASE}/breadcrumb.json`,
    sourcePath: "src/components/ui/breadcrumb.tsx",
    usageImport: `import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"`,
    usageCode: `<Breadcrumb>
  <BreadcrumbList>
    <BreadcrumbItem>
      <BreadcrumbLink href="#">Home</BreadcrumbLink>
    </BreadcrumbItem>
    <BreadcrumbSeparator />
    <BreadcrumbItem>
      <BreadcrumbPage>Components</BreadcrumbPage>
    </BreadcrumbItem>
  </BreadcrumbList>
</Breadcrumb>`,
    previewTitle: "Tactile Breadcrumb Trail",
    previewDescription:
      "Hover or click path segments to feel subtle spring pill feedback.",
    previewCode: `<Breadcrumb>
  <BreadcrumbList>
    <BreadcrumbItem>
      <BreadcrumbLink href="#">Workspace</BreadcrumbLink>
    </BreadcrumbItem>
    <BreadcrumbSeparator />
    <BreadcrumbItem>
      <BreadcrumbEllipsis />
    </BreadcrumbItem>
    <BreadcrumbSeparator />
    <BreadcrumbItem>
      <BreadcrumbPage>Motion</BreadcrumbPage>
    </BreadcrumbItem>
  </BreadcrumbList>
</Breadcrumb>`,
    examples: [],
    props: [
      {
        name: "disableMotion",
        type: "boolean",
        defaultValue: "false",
        description: "Available on BreadcrumbLink and BreadcrumbPage.",
      },
    ],
  },

  pagination: {
    slug: "pagination",
    title: "Pagination",
    description:
      "Page navigation powered by Velvet tactile buttons and a shared layoutId gliding active page pill.",
    spring: "velvet",
    dependencies: ["lucide-react", "motion"],
    registryUrl: `${REGISTRY_BASE}/pagination.json`,
    sourcePath: "src/components/ui/pagination.tsx",
    usageImport: `import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"`,
    usageCode: `<Pagination>
  <PaginationContent>
    <PaginationItem>
      <PaginationPrevious href="#" />
    </PaginationItem>
    <PaginationItem>
      <PaginationLink href="#" isActive>
        1
      </PaginationLink>
    </PaginationItem>
    <PaginationItem>
      <PaginationLink href="#">2</PaginationLink>
    </PaginationItem>
    <PaginationItem>
      <PaginationNext href="#" />
    </PaginationItem>
  </PaginationContent>
</Pagination>`,
    previewTitle: "Gliding Active Page Pill",
    previewDescription:
      "Click page numbers or Previous/Next to see the active frosted glass ring glide between slots.",
    previewCode: `<Pagination>
  <PaginationContent>
    {[1, 2, 3, 4, 5].map((p) => (
      <PaginationItem key={p}>
        <PaginationLink isActive={page === p} onClick={() => setPage(p)}>
          {p}
        </PaginationLink>
      </PaginationItem>
    ))}
  </PaginationContent>
</Pagination>`,
    examples: [],
    props: [
      {
        name: "isActive",
        type: "boolean",
        defaultValue: "false",
        description: "Marks the active page and anchors the shared layoutId pill.",
      },
    ],
  },

  card: {
    slug: "card",
    title: "Card",
    description:
      "Frosted glass container with clean full-wrap borders and an optional interactive tactile lens mode.",
    spring: "gentle",
    dependencies: ["motion"],
    registryUrl: `${REGISTRY_BASE}/card.json`,
    sourcePath: "src/components/ui/card.tsx",
    usageImport: `import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"`,
    usageCode: `<Card interactive>
  <CardHeader>
    <CardTitle>Velvet Glass</CardTitle>
    <CardDescription>
      Frosted surface with optional interactive hover sheen.
    </CardDescription>
  </CardHeader>
  <CardContent>...</CardContent>
</Card>`,
    previewTitle: "Standard & Interactive Frosted Cards",
    previewDescription:
      "Pass interactive={true} to enable subtle press-lift, magnetic drag, and pointer-following frosted sheen.",
    previewCode: `<Card interactive className="w-full max-w-sm">
  <CardHeader>
    <CardTitle>Pro Workspace</CardTitle>
    <CardDescription>
      Press and gently drag anywhere on this card.
    </CardDescription>
  </CardHeader>
</Card>`,
    examples: [],
    props: [
      {
        name: "size",
        type: `"default" | "sm"`,
        defaultValue: `"default"`,
        description: "Controls internal spacing density.",
      },
      {
        name: "interactive",
        type: "boolean",
        defaultValue: "false",
        description: "Enables subtle tactile press lift, bounded drag, and pointer sheen.",
      },
      {
        name: "disableMotion",
        type: "boolean",
        defaultValue: "false",
        description: "Disables interactive motion effects.",
      },
    ],
  },

  carousel: {
    slug: "carousel",
    title: "Carousel",
    description:
      "Touch-friendly Embla carousel paired with tactile arrows, pointer sheen, and morphing pill dots.",
    spring: "velvet",
    dependencies: ["embla-carousel-react", "lucide-react", "motion"],
    registryUrl: `${REGISTRY_BASE}/carousel.json`,
    sourcePath: "src/components/ui/carousel.tsx",
    usageImport: `import {
  Carousel,
  CarouselContent,
  CarouselDots,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel"`,
    usageCode: `<Carousel>
  <CarouselContent>
    <CarouselItem>Slide 1</CarouselItem>
    <CarouselItem>Slide 2</CarouselItem>
  </CarouselContent>
  <CarouselPrevious />
  <CarouselNext />
  <CarouselDots />
</Carousel>`,
    previewTitle: "Carousel with Morphing Pill Dots",
    previewDescription:
      "Swipe or click the arrows to watch neighboring slides scale cleanly and the pagination dot stretch into a pill.",
    previewCode: `<Carousel className="w-full max-w-xs">
  <CarouselContent>...</CarouselContent>
  <CarouselPrevious />
  <CarouselNext />
  <CarouselDots />
</Carousel>`,
    examples: [],
    props: [
      {
        name: "orientation",
        type: `"horizontal" | "vertical"`,
        defaultValue: `"horizontal"`,
        description: "Scroll axis of the carousel.",
      },
      {
        name: "opts",
        type: "EmblaOptionsType",
        description: "Embla carousel options such as loop or align.",
      },
    ],
  },

  resizable: {
    slug: "resizable",
    title: "Resizable",
    description:
      "Split-pane layout powered by react-resizable-panels with a spring-expanding tactile drag handle.",
    spring: "gentle",
    dependencies: ["react-resizable-panels", "motion"],
    registryUrl: `${REGISTRY_BASE}/resizable.json`,
    sourcePath: "src/components/ui/resizable.tsx",
    usageImport: `import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable"`,
    usageCode: `<ResizablePanelGroup orientation="horizontal">
  <ResizablePanel defaultSize={40}>Sidebar</ResizablePanel>
  <ResizableHandle withHandle />
  <ResizablePanel defaultSize={60}>Canvas</ResizablePanel>
</ResizablePanelGroup>`,
    previewTitle: "Tactile Resizable Split Panes",
    previewDescription:
      "Hover and drag the pill grip handle to feel its gentle Q-elastic expansion while resizing.",
    previewCode: `<ResizablePanelGroup
  orientation="horizontal"
  className="min-h-48 rounded-3xl border"
>
  <ResizablePanel defaultSize={38}>...</ResizablePanel>
  <ResizableHandle withHandle />
  <ResizablePanel defaultSize={62}>...</ResizablePanel>
</ResizablePanelGroup>`,
    examples: [],
    props: [
      {
        name: "orientation",
        type: `"horizontal" | "vertical"`,
        defaultValue: `"horizontal"`,
        description: "Split direction of the panel group.",
      },
      {
        name: "withHandle",
        type: "boolean",
        defaultValue: "false",
        description: "Renders the tactile spring-scaling pill grip on ResizableHandle.",
      },
    ],
  },

  "scroll-area": {
    slug: "scroll-area",
    title: "Scroll Area",
    description:
      "Base UI custom scroll area with soft-fading frosted pill scrollbars.",
    spring: "micro",
    dependencies: ["@base-ui/react"],
    registryUrl: `${REGISTRY_BASE}/scroll-area.json`,
    sourcePath: "src/components/ui/scroll-area.tsx",
    usageImport: `import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area"`,
    usageCode: `<ScrollArea className="h-56 w-64 rounded-3xl border p-4">
  {/* scrollable list */}
</ScrollArea>`,
    previewTitle: "Frosted Pill Scroll Area",
    previewDescription:
      "Hover or scroll the container to see the subtle translucent scrollbar fade smoothly into focus.",
    previewCode: `<ScrollArea
  className="h-56 w-full max-w-xs rounded-3xl border bg-card/80 p-4"
>
  ...
</ScrollArea>`,
    examples: [],
    props: [
      {
        name: "orientation (ScrollBar)",
        type: `"vertical" | "horizontal"`,
        defaultValue: `"vertical"`,
        description: "Axis of the custom scrollbar.",
      },
    ],
  },

  separator: {
    slug: "separator",
    title: "Separator",
    description:
      "Clean Base UI divider line with an optional center-outward spring draw animation.",
    spring: "gentle",
    dependencies: ["@base-ui/react", "motion"],
    registryUrl: `${REGISTRY_BASE}/separator.json`,
    sourcePath: "src/components/ui/separator.tsx",
    usageImport: `import { Separator } from "@/components/ui/separator"`,
    usageCode: `<Separator animated />`,
    previewTitle: "Animated Hairline Separator",
    previewDescription:
      "Pass animated={true} to smoothly draw horizontal or vertical dividers outward from center. Hit Replay to inspect.",
    previewCode: `<div className="flex flex-col gap-3">
  <Separator animated />
  <div className="flex h-5 items-center gap-3 text-sm">
    <span>Springs</span>
    <Separator orientation="vertical" animated />
    <span>Tokens</span>
    <Separator orientation="vertical" animated />
    <span>Registry</span>
  </div>
</div>`,
    examples: [],
    props: [
      {
        name: "orientation",
        type: `"horizontal" | "vertical"`,
        defaultValue: `"horizontal"`,
        description: "Orientation of the divider line.",
      },
      {
        name: "animated",
        type: "boolean",
        defaultValue: "false",
        description: "Enables center-outward spring draw animation on mount.",
      },
    ],
  },

  "aspect-ratio": {
    slug: "aspect-ratio",
    title: "Aspect Ratio",
    description:
      "Responsive ratio-locked media frame with optional gentle spring entrance.",
    spring: "gentle",
    dependencies: ["motion"],
    registryUrl: `${REGISTRY_BASE}/aspect-ratio.json`,
    sourcePath: "src/components/ui/aspect-ratio.tsx",
    usageImport: `import { AspectRatio } from "@/components/ui/aspect-ratio"`,
    usageCode: `<AspectRatio ratio={16 / 9} animated className="rounded-3xl">
  {/* media */}
</AspectRatio>`,
    previewTitle: "Multi-Ratio Media Frames",
    previewDescription:
      "Switch across 16:9, 4:3, 1:1, 21:9, and 3:4 presets to inspect smooth aspect-ratio transitions.",
    previewCode: `<AspectRatio
  ratio={16 / 9}
  animated
  className="rounded-3xl border bg-muted/40"
>
  ...
</AspectRatio>`,
    examples: [],
    props: [
      {
        name: "ratio",
        type: "number",
        description: "Target width-to-height ratio (e.g. 16 / 9, 4 / 3, 1).",
      },
      {
        name: "animated",
        type: "boolean",
        defaultValue: "false",
        description: "Enables gentle scale + opacity spring entrance.",
      },
    ],
  },
}
