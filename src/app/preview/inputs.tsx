"use client";

import { useState } from "react";
import type { DateRange } from "react-day-picker";
import { Calendar } from "@/components/ui/calendar";
import { Combobox } from "@/components/ui/combobox";
import { DatePicker } from "@/components/ui/date-picker";
import { FileUpload, FileUploadItem } from "@/components/ui/file-upload";
import { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot } from "@/components/ui/input-otp";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { preview as copy } from "@/content/preview";
import { PreviewRow, PreviewSection } from "./preview-ui";

const s = copy.sections;
const SIZES = ["sm", "md", "lg"] as const;
const COUNTRIES = Object.entries(s.combobox.options).map(([value, label]) => ({ value, label }));
// A fixed month keeps the preview and its screenshots stable.
const MONTH = new Date(2026, 2, 1);

function Otp({ id, value, invalid }: { id: string; value: string; invalid?: boolean }) {
  return (
    <InputOTP id={id} maxLength={6} defaultValue={value} aria-label={s.inputOtp.label} aria-invalid={invalid || undefined}>
      <InputOTPGroup>
        {[0, 1, 2].map((i) => (
          <InputOTPSlot key={i} index={i} />
        ))}
      </InputOTPGroup>
      <InputOTPSeparator />
      <InputOTPGroup>
        {[3, 4, 5].map((i) => (
          <InputOTPSlot key={i} index={i} />
        ))}
      </InputOTPGroup>
    </InputOTP>
  );
}

/** Wave 4 (C3 Advanced inputs): Select, Combobox, Slider, Input OTP, Calendar, Date Picker, File Upload. */
export function InputsPreview() {
  const [day, setDay] = useState<Date | undefined>(new Date(2026, 2, 12));
  const [range, setRange] = useState<DateRange | undefined>({ from: new Date(2026, 2, 9), to: new Date(2026, 2, 13) });
  const [files, setFiles] = useState<string[]>([]);

  return (
    <>
      <PreviewSection id="select" title={s.select.title}>
        {SIZES.map((size) => (
          <PreviewRow key={size} label={copy.sizes[size]}>
            <Select defaultValue={size === "md" ? "light" : undefined}>
              <SelectTrigger size={size} aria-label={s.select.label} className="w-56">
                <SelectValue placeholder={s.select.placeholder} />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>{s.select.group}</SelectLabel>
                  {Object.entries(s.select.items).map(([value, label]) => (
                    <SelectItem key={value} value={value} disabled={value === "contrast"}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </PreviewRow>
        ))}
        <PreviewRow label={copy.states.disabled}>
          <Select disabled>
            <SelectTrigger aria-label={s.select.label} className="w-56">
              <SelectValue placeholder={s.select.placeholder} />
            </SelectTrigger>
            <SelectContent />
          </Select>
        </PreviewRow>
      </PreviewSection>

      <PreviewSection id="combobox" title={s.combobox.title}>
        <div className="flex max-w-70 flex-col gap-1.5">
          <Label id="combobox-label">{s.combobox.label}</Label>
          <Combobox
            options={COUNTRIES}
            aria-labelledby="combobox-label"
            placeholder={s.combobox.placeholder}
            emptyText={s.combobox.empty}
          />
        </div>
      </PreviewSection>

      <PreviewSection id="slider" title={s.slider.title}>
        <PreviewRow label={s.slider.types.single}>
          <Slider className="w-64" defaultValue={[60]} thumbLabels={[s.slider.volume]} />
        </PreviewRow>
        <PreviewRow label={s.slider.types.range}>
          <Slider className="w-64" defaultValue={[20, 80]} thumbLabels={[s.slider.min, s.slider.max]} />
        </PreviewRow>
        <PreviewRow label={copy.states.disabled}>
          <Slider className="w-64" defaultValue={[40]} thumbLabels={[s.slider.volume]} disabled />
        </PreviewRow>
      </PreviewSection>

      <PreviewSection id="input-otp" title={s.inputOtp.title}>
        <PreviewRow label={s.inputOtp.types.empty}>
          <Otp id="otp-empty" value="" />
        </PreviewRow>
        <PreviewRow label={s.inputOtp.types.filled}>
          <Otp id="otp-filled" value="482913" />
        </PreviewRow>
        <PreviewRow label={s.inputOtp.types.error}>
          <Otp id="otp-error" value="48291" invalid />
        </PreviewRow>
      </PreviewSection>

      <PreviewSection id="calendar" title={s.calendar.title}>
        <div className="flex flex-wrap gap-6">
          <div className="flex flex-col gap-3">
            <p className="text-caption text-fg-muted">{s.calendar.types.single}</p>
            <Calendar
              mode="single"
              selected={day}
              onSelect={setDay}
              defaultMonth={MONTH}
              className="rounded-lg border border-line p-3"
            />
          </div>
          <div className="flex flex-col gap-3">
            <p className="text-caption text-fg-muted">{s.calendar.types.range}</p>
            <Calendar
              mode="range"
              selected={range}
              onSelect={setRange}
              defaultMonth={MONTH}
              className="rounded-lg border border-line p-3"
            />
          </div>
          <div className="flex flex-col gap-3">
            <p className="text-caption text-fg-muted">{s.calendar.types.dropdown}</p>
            <Calendar
              mode="single"
              captionLayout="dropdown"
              startMonth={new Date(1950, 0)}
              endMonth={new Date(2035, 11)}
              defaultMonth={MONTH}
              className="rounded-lg border border-line p-3"
            />
          </div>
        </div>
      </PreviewSection>

      <PreviewSection id="date-picker" title={s.datePicker.title}>
        <PreviewRow label={s.datePicker.types.single}>
          <DatePicker className="w-60" aria-label={s.datePicker.single} placeholder={s.datePicker.placeholder} />
        </PreviewRow>
        <PreviewRow label={s.datePicker.types.range}>
          <DatePicker
            mode="range"
            className="w-72"
            aria-label={s.datePicker.range}
            placeholder={s.datePicker.rangePlaceholder}
            defaultValue={{ from: new Date(2026, 2, 9), to: new Date(2026, 2, 13) }}
          />
        </PreviewRow>
        <PreviewRow label={copy.states.disabled}>
          <DatePicker className="w-60" aria-label={s.datePicker.single} placeholder={s.datePicker.placeholder} disabled />
        </PreviewRow>
      </PreviewSection>

      <PreviewSection id="file-upload" title={s.fileUpload.title}>
        <div className="flex max-w-100 flex-col gap-1.5">
          <Label htmlFor="file-upload-input">{s.fileUpload.label}</Label>
          <FileUpload
            id="file-upload-input"
            multiple
            title={s.fileUpload.drop}
            hint={s.fileUpload.hint}
            onFiles={(picked) => setFiles((prev) => [...prev, ...picked.map((file) => file.name)])}
          >
            <FileUploadItem
              name={s.fileUpload.files.report}
              detail={s.fileUpload.details.report}
              removeLabel={`${s.fileUpload.remove} ${s.fileUpload.files.report}`}
              onRemove={() => {}}
            />
            <FileUploadItem
              name={s.fileUpload.files.photo}
              detail={s.fileUpload.details.photo}
              progress={64}
              removeLabel={`${s.fileUpload.remove} ${s.fileUpload.files.photo}`}
              onRemove={() => {}}
            />
            {files.map((name, i) => (
              <FileUploadItem
                key={`${name}-${i}`}
                name={name}
                removeLabel={`${s.fileUpload.remove} ${name}`}
                onRemove={() => setFiles((prev) => prev.filter((_, j) => j !== i))}
              />
            ))}
          </FileUpload>
        </div>
      </PreviewSection>
    </>
  );
}
