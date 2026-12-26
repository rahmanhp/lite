import { Component } from "@angular/core";
import { arrowRightStrokeIcon, heartSolidIcon, heartStrokeIcon, plusStrokeIcon, starStrokeIcon } from "@liteds/icons-angular";
import { Button } from "@/components/ui/button";
import { ButtonGroup, ButtonGroupItem } from "@/components/ui/button-group";
import { IconButton } from "@/components/ui/icon-button";
import { Link } from "@/components/ui/link";
import { Toggle } from "@/components/ui/toggle";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { preview as copy } from "@/content/preview";
import { Icon } from "@/lib/icon";
import { PreviewRow } from "./preview-row";
import { PreviewSection } from "./preview-section";

const SIZES = ["sm", "md", "lg"] as const;

const s = copy.sections;

@Component({
  selector: "app-actions-preview",
  imports: [Button, ButtonGroup, ButtonGroupItem, Icon, IconButton, Link, PreviewRow, PreviewSection, Toggle, ToggleGroup, ToggleGroupItem],
  host: { class: "contents" },
  template: `
    <app-preview-section id="button" [title]="s.button.title">
      @for (variant of ["primary", "secondary", "ghost", "danger"]; track variant) {
        <app-preview-row [label]="s.button.variants[variant]">
          @for (size of SIZES; track size) {
            <button liteButton [variant]="variant" [size]="size">{{ s.button.label }}</button>
          }
          <button liteButton [variant]="variant"><svg [liteIcon]="plusStrokeIcon"></svg>{{ s.button.withIcon }}</button>
          <button liteButton [variant]="variant" disabled>{{ copy.states.disabled }}</button>
        </app-preview-row>
      }
      <app-preview-row label="asChild">
        <a liteButton variant="secondary" href="/">{{ s.button.asLink }}<svg [liteIcon]="arrowRightStrokeIcon"></svg> </a>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="icon-button" [title]="s.iconButton.title">
      @for (variant of ["primary", "secondary", "ghost"]; track variant) {
        <app-preview-row [label]="s.iconButton.variants[variant]">
          @for (size of SIZES; track size) {
            <button liteIconButton [variant]="variant" [size]="size" [aria-label]="s.iconButton.label">
              <svg [liteIcon]="starStrokeIcon"></svg>
            </button>
          }
          <button liteIconButton [variant]="variant" [aria-label]="s.iconButton.label" disabled>
            <svg [liteIcon]="starStrokeIcon"></svg>
          </button>
        </app-preview-row>
      }
    </app-preview-section>
    <app-preview-section id="link" [title]="s.link.title">
      @for (tone of ["default", "muted"]; track tone) {
        <app-preview-row [label]="s.link.tones[tone]">
          <a liteLink [tone]="tone" href="/">{{ s.link.label }}</a>
          <a liteLink [tone]="tone" href="/">{{ s.link.label }}<svg [liteIcon]="arrowRightStrokeIcon"></svg> </a>
        </app-preview-row>
      }
    </app-preview-section>
    <app-preview-section id="toggle" [title]="s.toggle.title">
      @for (size of SIZES; track size) {
        <app-preview-row [label]="copy.sizes[size]">
          <button liteToggle [size]="size"><svg [liteIcon]="heartStrokeIcon"></svg>{{ s.toggle.label }}</button>
          <button liteToggle [size]="size" [pressed]="true"><svg [liteIcon]="heartSolidIcon"></svg>{{ s.toggle.label }}</button>
          <button liteToggle [size]="size" disabled><svg [liteIcon]="heartStrokeIcon"></svg>{{ copy.states.disabled }}</button>
        </app-preview-row>
      }
    </app-preview-section>
    <app-preview-section id="toggle-group" [title]="s.toggleGroup.title">
      @for (size of SIZES; track size) {
        <app-preview-row [label]="copy.sizes[size]">
          <div liteToggleGroup type="single" [size]="size" value="list" [aria-label]="s.toggleGroup.label">
            @for (value of ["list", "board", "calendar"]; track value) {
              <button liteToggleGroupItem [value]="value">{{ s.toggleGroup.options[value] }}</button>
            }
          </div>
        </app-preview-row>
      }
    </app-preview-section>
    <app-preview-section id="button-group" [title]="s.buttonGroup.title">
      @for (size of SIZES; track size) {
        <app-preview-row [label]="copy.sizes[size]">
          <div liteButtonGroup [size]="size" [aria-label]="s.buttonGroup.label">
            @for (value of ["day", "week", "month"]; track value) {
              <button liteButtonGroupItem [aria-pressed]="value === 'week'">{{ s.buttonGroup.options[value] }}</button>
            }
          </div>
        </app-preview-row>
      }
    </app-preview-section>
  `,
})
export class ActionsPreview {
  protected readonly s = s;
  protected readonly SIZES = SIZES;
  protected readonly plusStrokeIcon = plusStrokeIcon;
  protected readonly copy = copy;
  protected readonly arrowRightStrokeIcon = arrowRightStrokeIcon;
  protected readonly starStrokeIcon = starStrokeIcon;
  protected readonly heartStrokeIcon = heartStrokeIcon;
  protected readonly heartSolidIcon = heartSolidIcon;
}
