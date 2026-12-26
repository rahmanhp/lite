import { Component } from "@angular/core";
import { homeStrokeIcon } from "@liteds/icons-angular";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Avatar, AvatarFallback, AvatarGroup, AvatarGroupCount, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Kbd } from "@/components/ui/kbd";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator, SeparatorLabel } from "@/components/ui/separator";
import { preview as copy } from "@/content/preview";
import { Icon } from "@/lib/icon";
import { PreviewRow } from "./preview-row";
import { PreviewSection } from "./preview-section";

const s = copy.sections;

const AVATAR_SIZES = [24, 32, 40, 56] as const;

@Component({
  selector: "app-display-preview",
  imports: [
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
    AspectRatio,
    Avatar,
    AvatarFallback,
    AvatarGroup,
    AvatarGroupCount,
    AvatarImage,
    Button,
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
    Icon,
    Kbd,
    PreviewRow,
    PreviewSection,
    ResizableHandle,
    ResizablePanel,
    ResizablePanelGroup,
    ScrollArea,
    Separator,
    SeparatorLabel,
  ],
  host: { class: "contents" },
  template: `
    <app-preview-section id="card" [title]="s.card.title">
      <div class="grid gap-6 md:grid-cols-2">
        @for (variant of ["outlined", "elevated"]; track variant) {
          <div liteCard [variant]="variant" class="max-w-80">
            <div liteCardHeader>
              <h3 liteCardTitle>{{ s.card.plan }}</h3>
              <p liteCardDescription>{{ s.card.description }}</p>
            </div>
            <div liteCardContent>
              <p class="text-h3">{{ s.card.price }}</p>
            </div>
            <div liteCardFooter>
              <button liteButton size="sm">{{ s.card.action }}</button>
            </div>
          </div>
        }
      </div>
    </app-preview-section>
    <app-preview-section id="avatar" [title]="s.avatar.title">
      <app-preview-row [label]="s.avatar.types.initials">
        @for (size of AVATAR_SIZES; track size) {
          <span liteAvatar [size]="size">
            <span liteAvatarFallback>{{ s.avatar.initials }}</span>
          </span>
        }
      </app-preview-row>
      <app-preview-row [label]="s.avatar.types.image">
        @for (size of AVATAR_SIZES; track size) {
          <span liteAvatar [size]="size">
            <img liteAvatarImage src="/icon-maskable-512.png" [attr.alt]="s.avatar.name" />
            <span liteAvatarFallback>{{ s.avatar.initials }}</span>
          </span>
        }
      </app-preview-row>
      <app-preview-row [label]="s.avatar.types.icon">
        @for (size of AVATAR_SIZES; track size) {
          <span liteAvatar [size]="size">
            <span liteAvatarFallback>
              <svg [liteIcon]="homeStrokeIcon"></svg>
            </span>
          </span>
        }
      </app-preview-row>
      <app-preview-row [label]="s.avatar.types.group">
        <div liteAvatarGroup>
          <span liteAvatar>
            <span liteAvatarFallback>{{ s.avatar.initials }}</span>
          </span>
          <span liteAvatar>
            <img liteAvatarImage src="/icon-maskable-512.png" [attr.alt]="s.avatar.name" />
            <span liteAvatarFallback>{{ s.avatar.initials }}</span>
          </span>
          <span liteAvatar>
            <span liteAvatarFallback>
              <svg [liteIcon]="homeStrokeIcon"></svg>
            </span>
          </span>
          <span liteAvatarGroupCount [aria-label]="s.avatar.moreLabel">{{ s.avatar.more }}</span>
        </div>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="separator" [title]="s.separator.title">
      <app-preview-row [label]="s.separator.orientations.horizontal">
        <div liteSeparator class="w-80"></div>
      </app-preview-row>
      <app-preview-row [label]="s.separator.orientations.vertical">
        <div class="flex h-6 items-center gap-3 text-small">
          @for (item of s.separator.items; track item; let i = $index) {
            <div class="flex h-full items-center gap-3">
              @if (i > 0) {
                <div liteSeparator orientation="vertical"></div>
              }
              <span>{{ item }}</span>
            </div>
          }
        </div>
      </app-preview-row>
      <app-preview-row [label]="s.separator.orientations.label">
        <div liteSeparatorLabel class="w-80">{{ s.separator.or }}</div>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="kbd" [title]="s.kbd.title">
      @for (size of ["sm", "md"]; track size) {
        <app-preview-row [label]="copy.sizes[size]">
          @for (key of s.kbd.keys; track key) {
            <kbd liteKbd [size]="size">{{ key }}</kbd>
          }
        </app-preview-row>
      }
    </app-preview-section>
    <app-preview-section id="accordion" [title]="s.accordion.title">
      <div liteAccordion type="single" collapsible value="0" class="max-w-120">
        @for (item of s.accordion.items; track item.q; let i = $index) {
          <div liteAccordionItem [value]="String(i)">
            <h3 liteAccordionTrigger>{{ item.q }}</h3>
            <div liteAccordionContent>{{ item.a }}</div>
          </div>
        }
      </div>
    </app-preview-section>
    <app-preview-section id="collapsible" [title]="s.collapsible.title">
      <div liteCollapsible [open]="true" class="max-w-90">
        <button liteCollapsibleTrigger>{{ s.collapsible.show }}</button>
        <div liteCollapsibleContent class="flex flex-col gap-1 rounded-md bg-surface p-3 text-small text-fg-muted">
          @for (line of s.collapsible.lines; track line) {
            <p>{{ line }}</p>
          }
        </div>
      </div>
    </app-preview-section>
    <app-preview-section id="aspect-ratio" [title]="s.aspectRatio.title">
      <div class="flex flex-wrap items-start gap-6">
        @for (ratio of [16 / 9, 4 / 3, 1]; track ratio; let i = $index) {
          <div class="w-50">
            <div liteAspectRatio [ratio]="ratio">
              <div class="flex size-full items-center justify-center rounded-md bg-primary-subtle text-caption font-semibold text-link">
                {{ s.aspectRatio.ratios[i] }}
              </div>
            </div>
          </div>
        }
      </div>
    </app-preview-section>
    <app-preview-section id="scroll-area" [title]="s.scrollArea.title">
      <div class="flex flex-wrap items-start gap-6">
        <div liteScrollArea class="h-50 w-60 rounded-md border border-line" [aria-label]="s.scrollArea.label">
          <ul class="flex flex-col gap-3 p-4 text-small">
            @for (release of s.scrollArea.releases; track release) {
              <li>{{ s.scrollArea.release }}&ngsp;{{ release }}</li>
            }
          </ul>
        </div>
        <div liteScrollArea class="w-80 max-w-full rounded-md border border-line">
          <div class="flex w-max gap-3 p-5">
            @for (release of s.scrollArea.releases.slice(0, 6); track release) {
              <div class="h-14 w-24 shrink-0 rounded-md bg-muted"></div>
            }
          </div>
        </div>
      </div>
    </app-preview-section>
    <app-preview-section id="resizable" [title]="s.resizable.title">
      <div class="grid gap-6 md:grid-cols-2">
        @for (orientation of ["horizontal", "vertical"]; track orientation) {
          <div class="h-45 max-w-90 overflow-hidden rounded-md border border-line">
            <div liteResizablePanelGroup [orientation]="orientation">
              <div liteResizablePanel defaultSize="50" minSize="20">
                <div class="flex size-full items-center justify-center text-small text-fg-muted">{{ s.resizable.panes.one }}</div>
              </div>
              <div liteResizableHandle></div>
              <div liteResizablePanel defaultSize="50" minSize="20">
                <div class="flex size-full items-center justify-center text-small text-fg-muted">{{ s.resizable.panes.two }}</div>
              </div>
            </div>
          </div>
        }
      </div>
    </app-preview-section>
  `,
})
export class DisplayPreview {
  protected readonly s = s;
  protected readonly AVATAR_SIZES = AVATAR_SIZES;
  protected readonly homeStrokeIcon = homeStrokeIcon;
  protected readonly copy = copy;
  protected readonly String = String;
}
