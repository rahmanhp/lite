import { Component, signal } from "@angular/core";
import { Calendar, type DateRange } from "@/components/ui/calendar";
import { Combobox } from "@/components/ui/combobox";
import { DatePicker } from "@/components/ui/date-picker";
import { FileUpload, FileUploadItem } from "@/components/ui/file-upload";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { preview as copy } from "@/content/preview";
import { Portal } from "@/lib/overlay";
import { Otp } from "./otp";
import { PreviewRow } from "./preview-row";
import { PreviewSection } from "./preview-section";
import { s, SIZES, COUNTRIES, MONTH } from "./shared";

function onFileUploadItemRemove() {}

function onFileUploadItemRemove2() {}

/** Wave 4 (C3 Advanced inputs): Select, Combobox, Slider, Input OTP, Calendar, Date Picker, File Upload. */
@Component({
  selector: "app-inputs-preview",
  imports: [
    Calendar,
    Combobox,
    DatePicker,
    FileUpload,
    FileUploadItem,
    Label,
    Otp,
    Portal,
    PreviewRow,
    PreviewSection,
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectTrigger,
    SelectValue,
    Slider,
  ],
  host: { class: "contents" },
  template: `
    <app-preview-section id="select" [title]="s.select.title">
      @for (size of SIZES; track size) {
        <app-preview-row [label]="copy.sizes[size]">
          <ng-container liteSelect [value]="size === 'md' ? 'light' : undefined">
            <button liteSelectTrigger [size]="size" [aria-label]="s.select.label" class="w-56">
              <span liteSelectValue [placeholder]="s.select.placeholder"></span>
            </button>
            <div *litePortal liteSelectContent>
              <div liteSelectGroup>
                <div liteSelectLabel>{{ s.select.group }}</div>
                @for (item of Object.entries(s.select.items); track item[0]) {
                  @let value = item[0]; @let label = item[1];
                  <div liteSelectItem [value]="value" [disabled]="value === 'contrast'">{{ label }}</div>
                }
              </div>
            </div>
          </ng-container>
        </app-preview-row>
      }
      <app-preview-row [label]="copy.states.disabled">
        <ng-container liteSelect disabled>
          <button liteSelectTrigger [aria-label]="s.select.label" class="w-56">
            <span liteSelectValue [placeholder]="s.select.placeholder"></span>
          </button>
          <div *litePortal liteSelectContent></div>
        </ng-container>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="combobox" [title]="s.combobox.title">
      <div class="flex max-w-70 flex-col gap-1.5">
        <label liteLabel id="combobox-label">{{ s.combobox.label }}</label>
        <div
          liteCombobox
          [options]="COUNTRIES"
          aria-labelledby="combobox-label"
          [placeholder]="s.combobox.placeholder"
          [emptyText]="s.combobox.empty"
        ></div>
      </div>
    </app-preview-section>
    <app-preview-section id="slider" [title]="s.slider.title">
      <app-preview-row [label]="s.slider.types.single">
        <span liteSlider class="w-64" [value]="[60]" [thumbLabels]="[s.slider.volume]"></span>
      </app-preview-row>
      <app-preview-row [label]="s.slider.types.range">
        <span liteSlider class="w-64" [value]="[20, 80]" [thumbLabels]="[s.slider.min, s.slider.max]"></span>
      </app-preview-row>
      <app-preview-row [label]="copy.states.disabled">
        <span liteSlider class="w-64" [value]="[40]" [thumbLabels]="[s.slider.volume]" disabled></span>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="input-otp" [title]="s.inputOtp.title">
      <app-preview-row [label]="s.inputOtp.types.empty">
        <app-otp id="otp-empty" value=""></app-otp>
      </app-preview-row>
      <app-preview-row [label]="s.inputOtp.types.filled">
        <app-otp id="otp-filled" value="482913"></app-otp>
      </app-preview-row>
      <app-preview-row [label]="s.inputOtp.types.error">
        <app-otp id="otp-error" value="48291" invalid></app-otp>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="calendar" [title]="s.calendar.title">
      <div class="flex flex-wrap gap-6">
        <div class="flex flex-col gap-3">
          <p class="text-caption text-fg-muted">{{ s.calendar.types.single }}</p>
          <div liteCalendar mode="single" [(value)]="day" [defaultMonth]="MONTH" class="rounded-lg border border-line p-3"></div>
        </div>
        <div class="flex flex-col gap-3">
          <p class="text-caption text-fg-muted">{{ s.calendar.types.range }}</p>
          <div liteCalendar mode="range" [(value)]="range" [defaultMonth]="MONTH" class="rounded-lg border border-line p-3"></div>
        </div>
        <div class="flex flex-col gap-3">
          <p class="text-caption text-fg-muted">{{ s.calendar.types.dropdown }}</p>
          <div
            liteCalendar
            mode="single"
            captionLayout="dropdown"
            [startMonth]="value()"
            [endMonth]="value2()"
            [defaultMonth]="MONTH"
            class="rounded-lg border border-line p-3"
          ></div>
        </div>
      </div>
    </app-preview-section>
    <app-preview-section id="date-picker" [title]="s.datePicker.title">
      <app-preview-row [label]="s.datePicker.types.single">
        <button liteDatePicker class="w-60" [aria-label]="s.datePicker.single" [placeholder]="s.datePicker.placeholder"></button>
      </app-preview-row>
      <app-preview-row [label]="s.datePicker.types.range">
        <button
          liteDatePicker
          mode="range"
          class="w-72"
          [aria-label]="s.datePicker.range"
          [placeholder]="s.datePicker.rangePlaceholder"
          [value]="{ from: value3(), to: value4() }"
        ></button>
      </app-preview-row>
      <app-preview-row [label]="copy.states.disabled">
        <button liteDatePicker class="w-60" [aria-label]="s.datePicker.single" [placeholder]="s.datePicker.placeholder" disabled></button>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="file-upload" [title]="s.fileUpload.title">
      <div class="flex max-w-100 flex-col gap-1.5">
        <label liteLabel for="file-upload-input">{{ s.fileUpload.label }}</label>
        <div
          liteFileUpload
          id="file-upload-input"
          multiple
          [title]="s.fileUpload.drop"
          [hint]="s.fileUpload.hint"
          (files)="files.set([...files(), ...$event.map((file) => file.name)])"
        >
          <div
            liteFileUploadItem
            [name]="s.fileUpload.files.report"
            [detail]="s.fileUpload.details.report"
            [removeLabel]="s.fileUpload.remove + ' ' + s.fileUpload.files.report"
            [onRemove]="onFileUploadItemRemove"
          ></div>
          <div
            liteFileUploadItem
            [name]="s.fileUpload.files.photo"
            [detail]="s.fileUpload.details.photo"
            [progress]="64"
            [removeLabel]="s.fileUpload.remove + ' ' + s.fileUpload.files.photo"
            [onRemove]="onFileUploadItemRemove2"
          ></div>
          @for (name of files(); track name + "-" + $index; let i = $index) {
            <div
              liteFileUploadItem
              [name]="name"
              [removeLabel]="s.fileUpload.remove + ' ' + name"
              [onRemove]="() => files.set(files().filter((_, j) => j !== i))"
            ></div>
          }
        </div>
      </div>
    </app-preview-section>
  `,
})
export class InputsPreview {
  protected readonly day = signal<Date | undefined>(new Date(2026, 2, 12));
  protected readonly range = signal<DateRange | undefined>({ from: new Date(2026, 2, 9), to: new Date(2026, 2, 13) });
  protected readonly files = signal<string[]>([]);
  protected value() {
    return new Date(1950, 0);
  }
  protected value2() {
    return new Date(2035, 11);
  }
  protected value3() {
    return new Date(2026, 2, 9);
  }
  protected value4() {
    return new Date(2026, 2, 13);
  }
  protected readonly s = s;
  protected readonly SIZES = SIZES;
  protected readonly copy = copy;
  protected readonly Object = Object;
  protected readonly COUNTRIES = COUNTRIES;
  protected readonly MONTH = MONTH;
  protected readonly onFileUploadItemRemove = onFileUploadItemRemove;
  protected readonly onFileUploadItemRemove2 = onFileUploadItemRemove2;
}
