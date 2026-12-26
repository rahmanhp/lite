<script lang="ts">
  import PreviewRow from "./PreviewRow.svelte";
  import PreviewSection from "./PreviewSection.svelte";
  import type { DateRange } from "react-day-picker";
  import { Calendar } from "@/components/ui/calendar";
  import { Combobox } from "@/components/ui/combobox";
  import { DatePicker } from "@/components/ui/date-picker";
  import { FileUpload, FileUploadItem } from "@/components/ui/file-upload";
  import { Label } from "@/components/ui/label";
  import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
  import { Slider } from "@/components/ui/slider";
  import { preview as copy } from "@/content/preview";
  import { COUNTRIES, MONTH, s, SIZES } from "./inputs";
  import Otp from "./Otp.svelte";

  /** Wave 4 (C3 Advanced inputs): Select, Combobox, Slider, Input OTP, Calendar, Date Picker, File Upload. */

  let day = $state.raw<Date | undefined>(new Date(2026, 2, 12));
  let range = $state.raw<DateRange | undefined>({ from: new Date(2026, 2, 9), to: new Date(2026, 2, 13) });
  let files = $state.raw<string[]>([]);
</script>

<PreviewSection id="select" title={s.select.title}>
  {#each SIZES as size (size)}
    <PreviewRow label={copy.sizes[size]}>
      <Select defaultValue={size === "md" ? "light" : undefined}>
        <SelectTrigger {size} aria-label={s.select.label} class="w-56">
          <SelectValue placeholder={s.select.placeholder} />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectLabel>
              {s.select.group}
            </SelectLabel>
            {#each Object.entries(s.select.items) as [value, label] (value)}
              <SelectItem {value} disabled={value === "contrast"}>
                {label}
              </SelectItem>
            {/each}
          </SelectGroup>
        </SelectContent>
      </Select>
    </PreviewRow>
  {/each}
  <PreviewRow label={copy.states.disabled}>
    <Select disabled>
      <SelectTrigger aria-label={s.select.label} class="w-56">
        <SelectValue placeholder={s.select.placeholder} />
      </SelectTrigger>
      <SelectContent />
    </Select>
  </PreviewRow>
</PreviewSection>
<PreviewSection id="combobox" title={s.combobox.title}>
  <div class="flex max-w-70 flex-col gap-1.5">
    <Label id="combobox-label">
      {s.combobox.label}
    </Label>
    <Combobox options={COUNTRIES} aria-labelledby="combobox-label" placeholder={s.combobox.placeholder} emptyText={s.combobox.empty} />
  </div>
</PreviewSection>
<PreviewSection id="slider" title={s.slider.title}>
  <PreviewRow label={s.slider.types.single}>
    <Slider class="w-64" defaultValue={[60]} thumbLabels={[s.slider.volume]} />
  </PreviewRow>
  <PreviewRow label={s.slider.types.range}>
    <Slider class="w-64" defaultValue={[20, 80]} thumbLabels={[s.slider.min, s.slider.max]} />
  </PreviewRow>
  <PreviewRow label={copy.states.disabled}>
    <Slider class="w-64" defaultValue={[40]} thumbLabels={[s.slider.volume]} disabled />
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
  <div class="flex flex-wrap gap-6">
    <div class="flex flex-col gap-3">
      <p class="text-caption text-fg-muted">{s.calendar.types.single}</p>
      <Calendar mode="single" bind:value={day} defaultMonth={MONTH} class="rounded-lg border border-line p-3" />
    </div>
    <div class="flex flex-col gap-3">
      <p class="text-caption text-fg-muted">{s.calendar.types.range}</p>
      <Calendar mode="range" bind:value={range} defaultMonth={MONTH} class="rounded-lg border border-line p-3" />
    </div>
    <div class="flex flex-col gap-3">
      <p class="text-caption text-fg-muted">{s.calendar.types.dropdown}</p>
      <Calendar
        mode="single"
        captionLayout="dropdown"
        startMonth={new Date(1950, 0)}
        endMonth={new Date(2035, 11)}
        defaultMonth={MONTH}
        class="rounded-lg border border-line p-3"
      />
    </div>
  </div>
</PreviewSection>
<PreviewSection id="date-picker" title={s.datePicker.title}>
  <PreviewRow label={s.datePicker.types.single}>
    <DatePicker class="w-60" aria-label={s.datePicker.single} placeholder={s.datePicker.placeholder} />
  </PreviewRow>
  <PreviewRow label={s.datePicker.types.range}>
    <DatePicker
      mode="range"
      class="w-72"
      aria-label={s.datePicker.range}
      placeholder={s.datePicker.rangePlaceholder}
      defaultValue={{ from: new Date(2026, 2, 9), to: new Date(2026, 2, 13) }}
    />
  </PreviewRow>
  <PreviewRow label={copy.states.disabled}>
    <DatePicker class="w-60" aria-label={s.datePicker.single} placeholder={s.datePicker.placeholder} disabled />
  </PreviewRow>
</PreviewSection>
<PreviewSection id="file-upload" title={s.fileUpload.title}>
  <div class="flex max-w-100 flex-col gap-1.5">
    <Label for="file-upload-input">
      {s.fileUpload.label}
    </Label>
    <FileUpload
      id="file-upload-input"
      multiple
      title={s.fileUpload.drop}
      hint={s.fileUpload.hint}
      onFiles={(picked) => (files = [...files, ...picked.map((file) => file.name)])}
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
      {#each files as name, i (`${name}-${i}`)}
        <FileUploadItem {name} removeLabel={`${s.fileUpload.remove} ${name}`} onRemove={() => (files = files.filter((_, j) => j !== i))} />
      {/each}
    </FileUpload>
  </div>
</PreviewSection>
