import type * as React from "react"

import { AccordionDemo } from "@/components/demos/accordion-demo"
import { AlertDemo } from "@/components/demos/alert-demo"
import { AlertDialogDemo } from "@/components/demos/alert-dialog-demo"
import { AspectRatioDemo } from "@/components/demos/aspect-ratio-demo"
import { AvatarDemo } from "@/components/demos/avatar-demo"
import { BadgeDemo } from "@/components/demos/badge-demo"
import { BadgeTagsDemo } from "@/components/demos/badge-tags"
import { BreadcrumbDemo } from "@/components/demos/breadcrumb-demo"
import { ButtonDemo } from "@/components/demos/button-demo"
import { ButtonGroupDemo } from "@/components/demos/button-group-demo"
import { ButtonLoadingDemo } from "@/components/demos/button-loading"
import { ButtonSizesDemo } from "@/components/demos/button-sizes"
import { CalendarDemo } from "@/components/demos/calendar-demo"
import { CardDemo } from "@/components/demos/card-demo"
import { CarouselDemo } from "@/components/demos/carousel-demo"
import { ChartAreaDemo } from "@/components/demos/chart-area"
import { ChartDemo } from "@/components/demos/chart-demo"
import { ChartLineDemo } from "@/components/demos/chart-line"
import { CheckboxDemo } from "@/components/demos/checkbox-demo"
import { CheckboxStatesDemo } from "@/components/demos/checkbox-states"
import { CheckpointDemo } from "@/components/demos/checkpoint-demo"
import { CodeBlockDemo } from "@/components/demos/code-block-demo"
import { CollapsibleDemo } from "@/components/demos/collapsible-demo"
import { ComboboxDemo } from "@/components/demos/combobox-demo"
import { CommandDemo } from "@/components/demos/command-demo"
import { CommandDialogDemo } from "@/components/demos/command-dialog"
import { ConfirmationDemo } from "@/components/demos/confirmation-demo"
import { ContextDemo } from "@/components/demos/context-demo"
import { ContextMenuDemo } from "@/components/demos/context-menu-demo"
import { ConversationDemo } from "@/components/demos/conversation-demo"
import { DialogDemo } from "@/components/demos/dialog-demo"
import { DrawerDemo } from "@/components/demos/drawer-demo"
import { DropdownMenuDemo } from "@/components/demos/dropdown-menu-demo"
import { EmptyDemo } from "@/components/demos/empty-demo"
import { FieldDemo } from "@/components/demos/field-demo"
import { FileTreeDemo } from "@/components/demos/file-tree-demo"
import { HoverCardDemo } from "@/components/demos/hover-card-demo"
import { InputDemo } from "@/components/demos/input-demo"
import { InputDisabledDemo } from "@/components/demos/input-disabled"
import { InputGroupDemo } from "@/components/demos/input-group-demo"
import { InputOtpDemo } from "@/components/demos/input-otp-demo"
import { ItemDemo } from "@/components/demos/item-demo"
import { KbdDemo } from "@/components/demos/kbd-demo"
import { LabelDemo } from "@/components/demos/label-demo"
import { MenubarDemo } from "@/components/demos/menubar-demo"
import { MessageDemo } from "@/components/demos/message-demo"
import { ModelSelectorDemo } from "@/components/demos/model-selector-demo"
import { NativeSelectDemo } from "@/components/demos/native-select-demo"
import { NavbarDemo } from "@/components/demos/navbar-demo"
import { NavigationMenuDemo } from "@/components/demos/navigation-menu-demo"
import { PaginationDemo } from "@/components/demos/pagination-demo"
import { PlanDemo } from "@/components/demos/plan-demo"
import { PopoverDemo } from "@/components/demos/popover-demo"
import { ProgressDemo } from "@/components/demos/progress-demo"
import { ProgressiveBlurDemo } from "@/components/demos/progressive-blur-demo"
import { PromptInputDemo } from "@/components/demos/prompt-input-demo"
import { PromptSuggestionsDemo } from "@/components/demos/prompt-suggestions-demo"
import { QueueDemo } from "@/components/demos/queue-demo"
import { RadioGroupDemo } from "@/components/demos/radio-group-demo"
import { RadioInlineDemo } from "@/components/demos/radio-inline"
import { ReasoningDemo } from "@/components/demos/reasoning-demo"
import { ResizableDemo } from "@/components/demos/resizable-demo"
import { ScrollAreaDemo } from "@/components/demos/scroll-area-demo"
import { SelectDemo } from "@/components/demos/select-demo"
import { SeparatorDemo } from "@/components/demos/separator-demo"
import { SheetDemo } from "@/components/demos/sheet-demo"
import { ShimmerDemo } from "@/components/demos/shimmer-demo"
import { SidebarDemo } from "@/components/demos/sidebar-demo"
import { SkeletonCardDemo } from "@/components/demos/skeleton-card"
import { SkeletonDemo } from "@/components/demos/skeleton-demo"
import { SliderDemo } from "@/components/demos/slider-demo"
import { SourcesDemo } from "@/components/demos/sources-demo"
import { SpinnerButtonDemo } from "@/components/demos/spinner-button"
import { SpinnerDemo } from "@/components/demos/spinner-demo"
import { StackTraceDemo } from "@/components/demos/stack-trace-demo"
import { SubagentDemo } from "@/components/demos/subagent-demo"
import { SwitchDemo } from "@/components/demos/switch-demo"
import { TableDemo } from "@/components/demos/table-demo"
import { TabsDemo } from "@/components/demos/tabs-demo"
import { TabsLineDemo } from "@/components/demos/tabs-line"
import { TaskDemo } from "@/components/demos/task-demo"
import { TerminalDemo } from "@/components/demos/terminal-demo"
import { TestResultsDemo } from "@/components/demos/test-results-demo"
import { TextareaDemo } from "@/components/demos/textarea-demo"
import { ToastDemo } from "@/components/demos/toast-demo"
import { ToggleDemo } from "@/components/demos/toggle-demo"
import { ToggleGroupDemo } from "@/components/demos/toggle-group-demo"
import { ToolCallDemo } from "@/components/demos/tool-call-demo"
import { TooltipDemo } from "@/components/demos/tooltip-demo"

export const DEMO_REGISTRY = {
  "accordion-demo": AccordionDemo,
  "alert-demo": AlertDemo,
  "alert-dialog-demo": AlertDialogDemo,
  "aspect-ratio-demo": AspectRatioDemo,
  "avatar-demo": AvatarDemo,
  "badge-demo": BadgeDemo,
  "badge-tags": BadgeTagsDemo,
  "breadcrumb-demo": BreadcrumbDemo,
  "button-demo": ButtonDemo,
  "button-group-demo": ButtonGroupDemo,
  "button-loading": ButtonLoadingDemo,
  "button-sizes": ButtonSizesDemo,
  "calendar-demo": CalendarDemo,
  "card-demo": CardDemo,
  "carousel-demo": CarouselDemo,
  "chart-area": ChartAreaDemo,
  "chart-demo": ChartDemo,
  "chart-line": ChartLineDemo,
  "checkbox-demo": CheckboxDemo,
  "checkbox-states": CheckboxStatesDemo,
  "checkpoint-demo": CheckpointDemo,
  "code-block-demo": CodeBlockDemo,
  "collapsible-demo": CollapsibleDemo,
  "combobox-demo": ComboboxDemo,
  "command-demo": CommandDemo,
  "command-dialog": CommandDialogDemo,
  "confirmation-demo": ConfirmationDemo,
  "context-demo": ContextDemo,
  "context-menu-demo": ContextMenuDemo,
  "conversation-demo": ConversationDemo,
  "dialog-demo": DialogDemo,
  "drawer-demo": DrawerDemo,
  "dropdown-menu-demo": DropdownMenuDemo,
  "empty-demo": EmptyDemo,
  "field-demo": FieldDemo,
  "file-tree-demo": FileTreeDemo,
  "hover-card-demo": HoverCardDemo,
  "input-demo": InputDemo,
  "input-disabled": InputDisabledDemo,
  "input-group-demo": InputGroupDemo,
  "input-otp-demo": InputOtpDemo,
  "item-demo": ItemDemo,
  "kbd-demo": KbdDemo,
  "label-demo": LabelDemo,
  "menubar-demo": MenubarDemo,
  "message-demo": MessageDemo,
  "model-selector-demo": ModelSelectorDemo,
  "native-select-demo": NativeSelectDemo,
  "navbar-demo": NavbarDemo,
  "navigation-menu-demo": NavigationMenuDemo,
  "pagination-demo": PaginationDemo,
  "plan-demo": PlanDemo,
  "popover-demo": PopoverDemo,
  "progress-demo": ProgressDemo,
  "progressive-blur-demo": ProgressiveBlurDemo,
  "prompt-input-demo": PromptInputDemo,
  "prompt-suggestions-demo": PromptSuggestionsDemo,
  "queue-demo": QueueDemo,
  "radio-group-demo": RadioGroupDemo,
  "radio-inline": RadioInlineDemo,
  "reasoning-demo": ReasoningDemo,
  "resizable-demo": ResizableDemo,
  "scroll-area-demo": ScrollAreaDemo,
  "select-demo": SelectDemo,
  "separator-demo": SeparatorDemo,
  "sheet-demo": SheetDemo,
  "shimmer-demo": ShimmerDemo,
  "sidebar-demo": SidebarDemo,
  "skeleton-card": SkeletonCardDemo,
  "skeleton-demo": SkeletonDemo,
  "slider-demo": SliderDemo,
  "sources-demo": SourcesDemo,
  "spinner-button": SpinnerButtonDemo,
  "spinner-demo": SpinnerDemo,
  "stack-trace-demo": StackTraceDemo,
  "subagent-demo": SubagentDemo,
  "switch-demo": SwitchDemo,
  "table-demo": TableDemo,
  "tabs-demo": TabsDemo,
  "tabs-line": TabsLineDemo,
  "task-demo": TaskDemo,
  "terminal-demo": TerminalDemo,
  "test-results-demo": TestResultsDemo,
  "textarea-demo": TextareaDemo,
  "toast-demo": ToastDemo,
  "toggle-demo": ToggleDemo,
  "toggle-group-demo": ToggleGroupDemo,
  "tool-call-demo": ToolCallDemo,
  "tooltip-demo": TooltipDemo,
} satisfies Record<string, React.ComponentType>

export type DemoId = keyof typeof DEMO_REGISTRY

export function DemoRenderer({ id }: { id: DemoId }) {
  const Demo = DEMO_REGISTRY[id]
  return <Demo />
}
