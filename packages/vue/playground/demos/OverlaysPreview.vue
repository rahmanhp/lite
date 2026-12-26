<script setup lang="ts">
import {
  ArchiveStrokeIcon,
  CopyStrokeIcon,
  DotsThreeHorizontalStrokeIcon,
  EditStrokeIcon,
  FileStrokeIcon,
  FolderStrokeIcon,
  GearStrokeIcon,
  LinkStrokeIcon,
  PersonStrokeIcon,
  ShareStrokeIcon,
  TrashStrokeIcon,
} from "@liteds/icons-vue";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Field, FieldControl, FieldLabel } from "@/components/ui/field";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card";
import { IconButton } from "@/components/ui/icon-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Link } from "@/components/ui/link";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { preview as copy } from "@/content/preview";
import PreviewRow from "./PreviewRow.vue";
import PreviewSection from "./PreviewSection.vue";

const s = copy.sections;

/** Wave 3 (C5 Overlays and C6 Menus): Dialog, Alert Dialog, Sheet, Popover, Tooltip, Hover Card, Dropdown Menu, Context Menu, Command. */
</script>

<template>
  <TooltipProvider>
    <PreviewSection id="dialog" :title="s.dialog.title">
      <PreviewRow :label="copy.sizes.md">
        <Dialog v-for="size in ['sm', 'md', 'lg'] as const" :key="size">
          <DialogTrigger as-child>
            <Button variant="secondary">{{ s.dialog.sizes[size] }}</Button>
          </DialogTrigger>
          <DialogContent :size="size" :close-label="s.dialog.close">
            <DialogHeader>
              <DialogTitle>{{ s.dialog.heading }}</DialogTitle>
              <DialogDescription>{{ s.dialog.description }}</DialogDescription>
            </DialogHeader>
            <Field>
              <FieldLabel>{{ s.dialog.field }}</FieldLabel>
              <FieldControl>
                <Input size="sm" :default-value="s.dialog.value" />
              </FieldControl>
            </Field>
            <DialogFooter>
              <DialogClose as-child>
                <Button variant="secondary" size="sm">{{ s.dialog.cancel }}</Button>
              </DialogClose>
              <DialogClose as-child>
                <Button size="sm">{{ s.dialog.save }}</Button>
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </PreviewRow>
    </PreviewSection>
    <PreviewSection id="alert-dialog" :title="s.alertDialog.title">
      <PreviewRow :label="copy.states.default">
        <AlertDialog v-for="tone in ['default', 'destructive'] as const" :key="tone">
          <AlertDialogTrigger as-child>
            <Button :variant="tone === 'destructive' ? 'danger' : 'secondary'">{{ s.alertDialog[tone].open }}</Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogTitle>{{ s.alertDialog[tone].heading }}</AlertDialogTitle>
            <AlertDialogDescription>{{ s.alertDialog[tone].description }}</AlertDialogDescription>
            <AlertDialogFooter>
              <AlertDialogCancel>{{ s.alertDialog[tone].cancel }}</AlertDialogCancel>
              <AlertDialogAction :tone="tone">{{ s.alertDialog[tone].action }}</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </PreviewRow>
    </PreviewSection>
    <PreviewSection id="sheet" :title="s.sheet.title">
      <PreviewRow :label="copy.states.default">
        <Sheet v-for="side in ['right', 'bottom'] as const" :key="side">
          <SheetTrigger as-child>
            <Button variant="secondary">{{ s.sheet.sides[side] }}</Button>
          </SheetTrigger>
          <SheetContent :side="side" :close-label="s.sheet.close">
            <SheetHeader>
              <SheetTitle>{{ s.sheet.heading }}</SheetTitle>
              <SheetDescription>{{ s.sheet.description }}</SheetDescription>
            </SheetHeader>
            <div class="flex flex-col gap-3">
              <div v-for="option in s.sheet.options" :key="option" class="flex items-center gap-2">
                <Checkbox :id="`sheet-${side}-${option}`" size="sm" />
                <Label :for="`sheet-${side}-${option}`" class="text-caption font-regular">{{ option }}</Label>
              </div>
            </div>
            <SheetFooter :class="side === 'bottom' ? 'mt-6' : undefined">
              <Button variant="ghost" size="sm">{{ s.sheet.reset }}</Button>
              <SheetClose as-child>
                <Button size="sm">{{ s.sheet.apply }}</Button>
              </SheetClose>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      </PreviewRow>
    </PreviewSection>
    <PreviewSection id="popover" :title="s.popover.title">
      <PreviewRow :label="copy.states.default">
        <Popover>
          <PopoverTrigger as-child>
            <Button variant="secondary" size="sm">{{ s.popover.open }}</Button>
          </PopoverTrigger>
          <PopoverContent>
            <p class="text-small font-semibold">{{ s.popover.heading }}</p>
            <div v-for="key in ['width', 'height'] as const" :key="key" class="flex items-center gap-3">
              <Label :for="`popover-${key}`" class="w-14 shrink-0 font-regular text-fg-muted">{{ s.popover[key] }}</Label>
              <Input :id="`popover-${key}`" size="sm" :default-value="s.popover.values[key]" />
            </div>
          </PopoverContent>
        </Popover>
      </PreviewRow>
    </PreviewSection>
    <PreviewSection id="tooltip" :title="s.tooltip.title">
      <PreviewRow :label="copy.states.default">
        <Tooltip v-for="side in ['top', 'right', 'bottom', 'left'] as const" :key="side">
          <TooltipTrigger as-child>
            <IconButton variant="secondary" :aria-label="`${s.tooltip.label} (${s.tooltip.sides[side]})`">
              <LinkStrokeIcon />
            </IconButton>
          </TooltipTrigger>
          <TooltipContent :side="side">{{ s.tooltip.label }}</TooltipContent>
        </Tooltip>
      </PreviewRow>
    </PreviewSection>
    <PreviewSection id="hover-card" :title="s.hoverCard.title">
      <PreviewRow :label="copy.states.default">
        <HoverCard>
          <HoverCardTrigger as-child>
            <Link href="#hover-card">{{ s.hoverCard.trigger }}</Link>
          </HoverCardTrigger>
          <HoverCardContent>
            <div class="flex items-center gap-3">
              <Avatar :size="40">
                <AvatarFallback>{{ s.hoverCard.initials }}</AvatarFallback>
              </Avatar>
              <div class="flex flex-col">
                <p class="text-small font-semibold">{{ s.hoverCard.name }}</p>
                <p class="text-caption text-fg-muted">{{ s.hoverCard.handle }}</p>
              </div>
            </div>
            <p class="text-small">{{ s.hoverCard.bio }}</p>
            <p class="text-caption text-fg-muted">{{ s.hoverCard.joined }}</p>
          </HoverCardContent>
        </HoverCard>
      </PreviewRow>
    </PreviewSection>
    <PreviewSection id="dropdown-menu" :title="s.dropdownMenu.title">
      <PreviewRow :label="copy.states.default">
        <DropdownMenu>
          <DropdownMenuTrigger as-child>
            <IconButton variant="secondary" :aria-label="s.dropdownMenu.open">
              <DotsThreeHorizontalStrokeIcon />
            </IconButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem>
              <EditStrokeIcon />{{ s.dropdownMenu.items.edit
              }}<DropdownMenuShortcut>{{ s.dropdownMenu.shortcuts.edit }}</DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuItem>
              <CopyStrokeIcon />{{ s.dropdownMenu.items.duplicate
              }}<DropdownMenuShortcut>{{ s.dropdownMenu.shortcuts.duplicate }}</DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuItem> <ShareStrokeIcon />{{ s.dropdownMenu.items.share }}</DropdownMenuItem>
            <DropdownMenuItem disabled> <ArchiveStrokeIcon />{{ s.dropdownMenu.items.archive }}</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem tone="danger"> <TrashStrokeIcon />{{ s.dropdownMenu.items.delete }}</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </PreviewRow>
    </PreviewSection>
    <PreviewSection id="context-menu" :title="s.contextMenu.title">
      <ContextMenu>
        <ContextMenuTrigger
          class="flex h-36 max-w-90 items-center justify-center rounded-lg border border-dashed border-line-strong text-small text-fg-muted"
          >{{ s.contextMenu.area }}</ContextMenuTrigger
        >
        <ContextMenuContent>
          <ContextMenuItem
            >{{ s.contextMenu.items.back }}<ContextMenuShortcut>{{ s.contextMenu.shortcuts.back }}</ContextMenuShortcut>
          </ContextMenuItem>
          <ContextMenuItem
            >{{ s.contextMenu.items.reload }}<ContextMenuShortcut>{{ s.contextMenu.shortcuts.reload }}</ContextMenuShortcut>
          </ContextMenuItem>
          <ContextMenuItem>{{ s.contextMenu.items.copy }}</ContextMenuItem>
          <ContextMenuSeparator />
          <ContextMenuItem>{{ s.contextMenu.items.inspect }}</ContextMenuItem>
          <ContextMenuSeparator />
          <ContextMenuItem tone="danger">{{ s.contextMenu.items.delete }}</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
    </PreviewSection>
    <PreviewSection id="command" :title="s.command.title">
      <Command :label="s.command.label" class="max-w-120">
        <CommandInput :aria-label="s.command.label" :placeholder="s.command.placeholder" />
        <CommandList :label="s.command.results">
          <CommandEmpty>{{ s.command.empty }}</CommandEmpty>
          <CommandGroup :heading="s.command.groups.suggestions">
            <CommandItem>
              <FolderStrokeIcon />{{ s.command.items.project }}<CommandShortcut>{{ s.command.shortcuts.project }}</CommandShortcut>
            </CommandItem>
            <CommandItem> <FileStrokeIcon />{{ s.command.items.search }}</CommandItem>
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup :heading="s.command.groups.settings">
            <CommandItem>
              <PersonStrokeIcon />{{ s.command.items.profile }}<CommandShortcut>{{ s.command.shortcuts.profile }}</CommandShortcut>
            </CommandItem>
            <CommandItem> <GearStrokeIcon />{{ s.command.items.theme }}</CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>
    </PreviewSection>
  </TooltipProvider>
</template>
