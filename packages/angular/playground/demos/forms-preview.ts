import { Component } from "@angular/core";
import { magnifyingStrokeIcon } from "@liteds/icons-angular";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldControl, FieldLabel, FieldMessage } from "@/components/ui/field";
import { Input, InputGroup } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { preview as copy } from "@/content/preview";
import { Icon } from "@/lib/icon";
import { PreviewRow } from "./preview-row";
import { PreviewSection } from "./preview-section";

const SIZES = ["sm", "md", "lg"] as const;

const TEXT = { sm: "text-caption", md: "text-small", lg: "text-body" } as const;

const s = copy.sections;

@Component({
  selector: "app-forms-preview",
  imports: [
    Checkbox,
    Field,
    FieldControl,
    FieldLabel,
    FieldMessage,
    Icon,
    Input,
    InputGroup,
    Label,
    PreviewRow,
    PreviewSection,
    RadioGroup,
    RadioGroupItem,
    Switch,
    Textarea,
  ],
  host: { class: "contents" },
  template: `
    <app-preview-section id="label" [title]="s.label.title">
      <app-preview-row [label]="s.label.types.default">
        <label liteLabel>{{ s.label.text }}</label>
      </app-preview-row>
      <app-preview-row [label]="s.label.types.required">
        <label liteLabel required>{{ s.label.text }}</label>
      </app-preview-row>
      <app-preview-row [label]="s.label.types.optional">
        <label liteLabel [hint]="s.label.optional">{{ s.label.text }}</label>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="field" [title]="s.field.title">
      <div class="grid gap-6 md:grid-cols-3">
        @for (state of ["default", "error", "disabled"]; track state) {
          <div liteField [invalid]="state === 'error'" [disabled]="state === 'disabled'" class="max-w-70">
            <label liteFieldLabel>{{ s.field.label }}</label>
            <input liteInput liteFieldControl size="sm" type="email" [attr.placeholder]="s.field.placeholder" />
            <p liteFieldMessage>{{ state === "error" ? s.field.error : s.field.help }}</p>
          </div>
        }
      </div>
    </app-preview-section>
    <app-preview-section id="input" [title]="s.input.title">
      @for (size of SIZES; track size) {
        <app-preview-row [label]="copy.sizes[size]">
          <input liteInput [size]="size" [aria-label]="s.input.label" [attr.placeholder]="s.input.placeholder" class="w-60" />
        </app-preview-row>
      }
      <app-preview-row [label]="s.input.withIcon">
        <div liteInputGroup class="w-60" [leadingIcon]="leadingIconContent">
          <ng-template #leadingIconContent> <svg [liteIcon]="magnifyingStrokeIcon"></svg> </ng-template
          ><input liteInput type="search" [aria-label]="s.input.label" [attr.placeholder]="s.input.label" />
        </div>
      </app-preview-row>
      <app-preview-row [label]="s.input.states.error">
        <input liteInput [aria-label]="s.input.label" aria-invalid="true" [value]="s.input.placeholder" class="w-60" />
      </app-preview-row>
      <app-preview-row [label]="copy.states.disabled">
        <input liteInput [aria-label]="s.input.label" [attr.placeholder]="s.input.placeholder" disabled class="w-60" />
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="textarea" [title]="s.textarea.title">
      @for (rows of [3, 5]; track rows) {
        <app-preview-row [label]="s.textarea.rows[rows]">
          <textarea
            liteTextarea
            [rows]="rows"
            [aria-label]="s.textarea.label"
            [attr.placeholder]="s.textarea.placeholder"
            class="w-70"
          ></textarea>
        </app-preview-row>
      }
      <app-preview-row [label]="copy.states.disabled">
        <textarea liteTextarea [aria-label]="s.textarea.label" [attr.placeholder]="s.textarea.placeholder" disabled class="w-70"></textarea>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="checkbox" [title]="s.checkbox.title">
      @for (size of SIZES; track size) {
        <app-preview-row [label]="copy.sizes[size]">
          @for (state of ["off", "on", "mixed"]; track state) {
            <div class="flex items-center gap-2">
              <button
                liteCheckbox
                [attr.id]="'checkbox-' + size + '-' + state"
                [size]="size"
                [checked]="state === 'on' ? true : state === 'mixed' ? 'indeterminate' : false"
              ></button>
              <label liteLabel [attr.for]="'checkbox-' + size + '-' + state" [class]="'font-regular ' + TEXT[size]">{{
                s.checkbox.states[state]
              }}</label>
            </div>
          }
          <div class="flex items-center gap-2">
            <button liteCheckbox [attr.id]="'checkbox-' + size + '-disabled'" [size]="size" disabled></button>
            <label liteLabel [attr.for]="'checkbox-' + size + '-disabled'" [class]="'font-regular ' + TEXT[size]">{{
              copy.states.disabled
            }}</label>
          </div>
        </app-preview-row>
      }
    </app-preview-section>
    <app-preview-section id="radio-group" [title]="s.radioGroup.title">
      @for (size of SIZES; track size) {
        <app-preview-row [label]="copy.sizes[size]">
          <div liteRadioGroup value="monthly" [aria-label]="s.radioGroup.label" class="flex flex-wrap gap-4">
            @for (option of ["monthly", "yearly"]; track option) {
              <div class="flex items-center gap-2">
                <button liteRadioGroupItem [attr.id]="'radio-' + size + '-' + option" [value]="option" [size]="size"></button>
                <label liteLabel [attr.for]="'radio-' + size + '-' + option" [class]="'font-regular ' + TEXT[size]">{{
                  s.radioGroup.options[option]
                }}</label>
              </div>
            }
            <div class="flex items-center gap-2">
              <button liteRadioGroupItem [attr.id]="'radio-' + size + '-disabled'" value="disabled" [size]="size" disabled></button>
              <label liteLabel [attr.for]="'radio-' + size + '-disabled'" [class]="'font-regular ' + TEXT[size]">{{
                copy.states.disabled
              }}</label>
            </div>
          </div>
        </app-preview-row>
      }
    </app-preview-section>
    <app-preview-section id="switch" [title]="s.switch.title">
      @for (size of ["sm", "md"]; track size) {
        <app-preview-row [label]="copy.sizes[size]">
          @for (state of ["off", "on"]; track state) {
            <div class="flex items-center gap-2">
              <button liteSwitch [attr.id]="'switch-' + size + '-' + state" [size]="size" [checked]="state === 'on'"></button>
              <label liteLabel [attr.for]="'switch-' + size + '-' + state" [class]="'font-regular ' + TEXT[size]">{{
                s.switch.label
              }}</label>
            </div>
          }
          <div class="flex items-center gap-2">
            <button liteSwitch [attr.id]="'switch-' + size + '-disabled'" [size]="size" disabled></button>
            <label liteLabel [attr.for]="'switch-' + size + '-disabled'" [class]="'font-regular ' + TEXT[size]">{{
              copy.states.disabled
            }}</label>
          </div>
        </app-preview-row>
      }
    </app-preview-section>
  `,
})
export class FormsPreview {
  protected readonly s = s;
  protected readonly SIZES = SIZES;
  protected readonly copy = copy;
  protected readonly magnifyingStrokeIcon = magnifyingStrokeIcon;
  protected readonly TEXT = TEXT;
}
