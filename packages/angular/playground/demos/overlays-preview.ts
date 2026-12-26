import { Component } from "@angular/core";
import {
  archiveStrokeIcon,
  copyStrokeIcon,
  dotsThreeHorizontalStrokeIcon,
  editStrokeIcon,
  fileStrokeIcon,
  folderStrokeIcon,
  gearStrokeIcon,
  linkStrokeIcon,
  personStrokeIcon,
  shareStrokeIcon,
  trashStrokeIcon,
} from "@liteds/icons-angular";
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
import { Icon } from "@/lib/icon";
import { Portal } from "@/lib/overlay";
import { PreviewRow } from "./preview-row";
import { PreviewSection } from "./preview-section";

const s = copy.sections;

@Component({
  selector: "app-overlays-preview",
  imports: [
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogTitle,
    AlertDialogTrigger,
    Avatar,
    AvatarFallback,
    Button,
    Checkbox,
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
    CommandSeparator,
    CommandShortcut,
    ContextMenu,
    ContextMenuContent,
    ContextMenuItem,
    ContextMenuSeparator,
    ContextMenuShortcut,
    ContextMenuTrigger,
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuShortcut,
    DropdownMenuTrigger,
    Field,
    FieldControl,
    FieldLabel,
    HoverCard,
    HoverCardContent,
    HoverCardTrigger,
    Icon,
    IconButton,
    Input,
    Label,
    Link,
    Popover,
    PopoverContent,
    PopoverTrigger,
    Portal,
    PreviewRow,
    PreviewSection,
    Sheet,
    SheetClose,
    SheetContent,
    SheetDescription,
    SheetFooter,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
  ],
  host: { class: "contents" },
  template: `
    <ng-container liteTooltipProvider>
      <app-preview-section id="dialog" [title]="s.dialog.title">
        <app-preview-row [label]="copy.sizes.md">
          @for (size of ["sm", "md", "lg"]; track size) {
            <ng-container liteDialog>
              <button liteDialogTrigger liteButton variant="secondary">{{ s.dialog.sizes[size] }}</button>
              <div *litePortal liteDialogContent [size]="size" [closeLabel]="s.dialog.close">
                <div liteDialogHeader>
                  <h2 liteDialogTitle>{{ s.dialog.heading }}</h2>
                  <p liteDialogDescription>{{ s.dialog.description }}</p>
                </div>
                <div liteField>
                  <label liteFieldLabel>{{ s.dialog.field }}</label>
                  <input liteInput liteFieldControl size="sm" [value]="s.dialog.value" />
                </div>
                <div liteDialogFooter>
                  <button liteDialogClose liteButton variant="secondary" size="sm">{{ s.dialog.cancel }}</button>
                  <button liteDialogClose liteButton size="sm">{{ s.dialog.save }}</button>
                </div>
              </div>
            </ng-container>
          }
        </app-preview-row>
      </app-preview-section>
      <app-preview-section id="alert-dialog" [title]="s.alertDialog.title">
        <app-preview-row [label]="copy.states.default">
          @for (tone of ["default", "destructive"]; track tone) {
            <ng-container liteAlertDialog>
              <button liteAlertDialogTrigger liteButton [variant]="tone === 'destructive' ? 'danger' : 'secondary'">
                {{ s.alertDialog[tone].open }}
              </button>
              <div *litePortal liteAlertDialogContent>
                <h2 liteAlertDialogTitle>{{ s.alertDialog[tone].heading }}</h2>
                <p liteAlertDialogDescription>{{ s.alertDialog[tone].description }}</p>
                <div liteAlertDialogFooter>
                  <button liteAlertDialogCancel>{{ s.alertDialog[tone].cancel }}</button>
                  <button liteAlertDialogAction [tone]="tone">{{ s.alertDialog[tone].action }}</button>
                </div>
              </div>
            </ng-container>
          }
        </app-preview-row>
      </app-preview-section>
      <app-preview-section id="sheet" [title]="s.sheet.title">
        <app-preview-row [label]="copy.states.default">
          @for (side of ["right", "bottom"]; track side) {
            <ng-container liteSheet>
              <button liteSheetTrigger liteButton variant="secondary">{{ s.sheet.sides[side] }}</button>
              <div *litePortal liteSheetContent [side]="side" [closeLabel]="s.sheet.close">
                <div liteSheetHeader>
                  <h2 liteSheetTitle>{{ s.sheet.heading }}</h2>
                  <p liteSheetDescription>{{ s.sheet.description }}</p>
                </div>
                <div class="flex flex-col gap-3">
                  @for (option of s.sheet.options; track option) {
                    <div class="flex items-center gap-2">
                      <button liteCheckbox [attr.id]="'sheet-' + side + '-' + option" size="sm"></button>
                      <label liteLabel [attr.for]="'sheet-' + side + '-' + option" class="text-caption font-regular">{{ option }}</label>
                    </div>
                  }
                </div>
                <div liteSheetFooter [class]="side === 'bottom' ? 'mt-6' : ''">
                  <button liteButton variant="ghost" size="sm">{{ s.sheet.reset }}</button>
                  <button liteSheetClose liteButton size="sm">{{ s.sheet.apply }}</button>
                </div>
              </div>
            </ng-container>
          }
        </app-preview-row>
      </app-preview-section>
      <app-preview-section id="popover" [title]="s.popover.title">
        <app-preview-row [label]="copy.states.default">
          <ng-container litePopover>
            <button litePopoverTrigger liteButton variant="secondary" size="sm">{{ s.popover.open }}</button>
            <div *litePortal litePopoverContent>
              <p class="text-small font-semibold">{{ s.popover.heading }}</p>
              @for (key of ["width", "height"]; track key) {
                <div class="flex items-center gap-3">
                  <label liteLabel [attr.for]="'popover-' + key" class="w-14 shrink-0 font-regular text-fg-muted">{{
                    s.popover[key]
                  }}</label>
                  <input liteInput [attr.id]="'popover-' + key" size="sm" [value]="s.popover.values[key]" />
                </div>
              }
            </div>
          </ng-container>
        </app-preview-row>
      </app-preview-section>
      <app-preview-section id="tooltip" [title]="s.tooltip.title">
        <app-preview-row [label]="copy.states.default">
          @for (side of ["top", "right", "bottom", "left"]; track side) {
            <ng-container liteTooltip>
              <button
                liteTooltipTrigger
                liteIconButton
                variant="secondary"
                [aria-label]="s.tooltip.label + ' (' + s.tooltip.sides[side] + ')'"
              >
                <svg [liteIcon]="linkStrokeIcon"></svg>
              </button>
              <div *litePortal liteTooltipContent [side]="side">{{ s.tooltip.label }}</div>
            </ng-container>
          }
        </app-preview-row>
      </app-preview-section>
      <app-preview-section id="hover-card" [title]="s.hoverCard.title">
        <app-preview-row [label]="copy.states.default">
          <ng-container liteHoverCard>
            <a liteHoverCardTrigger liteLink href="#hover-card">{{ s.hoverCard.trigger }}</a>
            <div *litePortal liteHoverCardContent>
              <div class="flex items-center gap-3">
                <span liteAvatar [size]="40">
                  <span liteAvatarFallback>{{ s.hoverCard.initials }}</span>
                </span>
                <div class="flex flex-col">
                  <p class="text-small font-semibold">{{ s.hoverCard.name }}</p>
                  <p class="text-caption text-fg-muted">{{ s.hoverCard.handle }}</p>
                </div>
              </div>
              <p class="text-small">{{ s.hoverCard.bio }}</p>
              <p class="text-caption text-fg-muted">{{ s.hoverCard.joined }}</p>
            </div>
          </ng-container>
        </app-preview-row>
      </app-preview-section>
      <app-preview-section id="dropdown-menu" [title]="s.dropdownMenu.title">
        <app-preview-row [label]="copy.states.default">
          <ng-container liteDropdownMenu>
            <button liteDropdownMenuTrigger liteIconButton variant="secondary" [aria-label]="s.dropdownMenu.open">
              <svg [liteIcon]="dotsThreeHorizontalStrokeIcon"></svg>
            </button>
            <div *litePortal liteDropdownMenuContent>
              <div liteDropdownMenuItem>
                <svg [liteIcon]="editStrokeIcon"></svg>{{ s.dropdownMenu.items.edit
                }}<span liteDropdownMenuShortcut>{{ s.dropdownMenu.shortcuts.edit }}</span>
              </div>
              <div liteDropdownMenuItem>
                <svg [liteIcon]="copyStrokeIcon"></svg>{{ s.dropdownMenu.items.duplicate
                }}<span liteDropdownMenuShortcut>{{ s.dropdownMenu.shortcuts.duplicate }}</span>
              </div>
              <div liteDropdownMenuItem><svg [liteIcon]="shareStrokeIcon"></svg>{{ s.dropdownMenu.items.share }}</div>
              <div liteDropdownMenuItem disabled><svg [liteIcon]="archiveStrokeIcon"></svg>{{ s.dropdownMenu.items.archive }}</div>
              <div liteDropdownMenuSeparator></div>
              <div liteDropdownMenuItem tone="danger"><svg [liteIcon]="trashStrokeIcon"></svg>{{ s.dropdownMenu.items.delete }}</div>
            </div>
          </ng-container>
        </app-preview-row>
      </app-preview-section>
      <app-preview-section id="context-menu" [title]="s.contextMenu.title">
        <ng-container liteContextMenu>
          <div
            liteContextMenuTrigger
            class="flex h-36 max-w-90 items-center justify-center rounded-lg border border-dashed border-line-strong text-small text-fg-muted"
          >
            {{ s.contextMenu.area }}
          </div>
          <div *litePortal liteContextMenuContent>
            <div liteContextMenuItem>
              {{ s.contextMenu.items.back }}<span liteContextMenuShortcut>{{ s.contextMenu.shortcuts.back }}</span>
            </div>
            <div liteContextMenuItem>
              {{ s.contextMenu.items.reload }}<span liteContextMenuShortcut>{{ s.contextMenu.shortcuts.reload }}</span>
            </div>
            <div liteContextMenuItem>{{ s.contextMenu.items.copy }}</div>
            <div liteContextMenuSeparator></div>
            <div liteContextMenuItem>{{ s.contextMenu.items.inspect }}</div>
            <div liteContextMenuSeparator></div>
            <div liteContextMenuItem tone="danger">{{ s.contextMenu.items.delete }}</div>
          </div>
        </ng-container>
      </app-preview-section>
      <app-preview-section id="command" [title]="s.command.title">
        <div liteCommand [label]="s.command.label" class="max-w-120">
          <div liteCommandInput [aria-label]="s.command.label" [placeholder]="s.command.placeholder"></div>
          <div liteCommandList [label]="s.command.results">
            <div liteCommandEmpty>{{ s.command.empty }}</div>
            <div liteCommandGroup [heading]="s.command.groups.suggestions">
              <div liteCommandItem>
                <svg [liteIcon]="folderStrokeIcon"></svg>{{ s.command.items.project
                }}<span liteCommandShortcut>{{ s.command.shortcuts.project }}</span>
              </div>
              <div liteCommandItem><svg [liteIcon]="fileStrokeIcon"></svg>{{ s.command.items.search }}</div>
            </div>
            <div liteCommandSeparator></div>
            <div liteCommandGroup [heading]="s.command.groups.settings">
              <div liteCommandItem>
                <svg [liteIcon]="personStrokeIcon"></svg>{{ s.command.items.profile
                }}<span liteCommandShortcut>{{ s.command.shortcuts.profile }}</span>
              </div>
              <div liteCommandItem><svg [liteIcon]="gearStrokeIcon"></svg>{{ s.command.items.theme }}</div>
            </div>
          </div>
        </div>
      </app-preview-section>
    </ng-container>
  `,
})
export class OverlaysPreview {
  protected readonly s = s;
  protected readonly copy = copy;
  protected readonly linkStrokeIcon = linkStrokeIcon;
  protected readonly dotsThreeHorizontalStrokeIcon = dotsThreeHorizontalStrokeIcon;
  protected readonly editStrokeIcon = editStrokeIcon;
  protected readonly copyStrokeIcon = copyStrokeIcon;
  protected readonly shareStrokeIcon = shareStrokeIcon;
  protected readonly archiveStrokeIcon = archiveStrokeIcon;
  protected readonly trashStrokeIcon = trashStrokeIcon;
  protected readonly folderStrokeIcon = folderStrokeIcon;
  protected readonly fileStrokeIcon = fileStrokeIcon;
  protected readonly personStrokeIcon = personStrokeIcon;
  protected readonly gearStrokeIcon = gearStrokeIcon;
}
