<script setup lang="ts">
import { shallowRef } from "vue";
import { Calendar, type DateRange } from "@/components/ui/calendar";
import { Combobox } from "@/components/ui/combobox";
import { DatePicker } from "@/components/ui/date-picker";
import { FileUpload, FileUploadItem } from "@/components/ui/file-upload";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { preview as copy } from "@/content/preview";
import { COUNTRIES, MONTH, s, SIZES } from "./inputs";
import Otp from "./Otp.vue";
import PreviewRow from "./PreviewRow.vue";
import PreviewSection from "./PreviewSection.vue";

/** Wave 4 (C3 Advanced inputs): Select, Combobox, Slider, Input OTP, Calendar, Date Picker, File Upload. */

const day = shallowRef<Date | undefined>(new Date(2026, 2, 12));
const range = shallowRef<DateRange | undefined>({ from: new Date(2026, 2, 9), to: new Date(2026, 2, 13) });
const files = shallowRef<string[]>([]);

function onFileUploadItemRemove() {}

function onFileUploadItemRemove2() {}
</script>

<template>
  <PreviewSection id="select" :title="s.select.title">
    <PreviewRow v-for="size in SIZES" :key="size" :label="copy.sizes[size]">
      <Select :default-value="size === 'md' ? 'light' : undefined">
        <SelectTrigger :size="size" :aria-label="s.select.label" class="w-56">
          <SelectValue :placeholder="s.select.placeholder" />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectLabel>{{ s.select.group }}</SelectLabel>
            <SelectItem
              v-for="[value, label] in Object.entries(s.select.items)"
              :key="value"
              :value="value"
              :disabled="value === 'contrast'"
            >
              {{ label }}
            </SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>
    </PreviewRow>
    <PreviewRow :label="copy.states.disabled">
      <Select disabled>
        <SelectTrigger :aria-label="s.select.label" class="w-56">
          <SelectValue :placeholder="s.select.placeholder" />
        </SelectTrigger>
        <SelectContent />
      </Select>
    </PreviewRow>
  </PreviewSection>
  <PreviewSection id="combobox" :title="s.combobox.title">
    <div class="flex max-w-70 flex-col gap-1.5">
      <Label id="combobox-label">{{ s.combobox.label }}</Label>
      <Combobox
        :options="COUNTRIES"
        aria-labelledby="combobox-label"
        :placeholder="s.combobox.placeholder"
        :empty-text="s.combobox.empty"
      />
    </div>
  </PreviewSection>
  <PreviewSection id="slider" :title="s.slider.title">
    <PreviewRow :label="s.slider.types.single">
      <Slider class="w-64" :default-value="[60]" :thumb-labels="[s.slider.volume]" />
    </PreviewRow>
    <PreviewRow :label="s.slider.types.range">
      <Slider class="w-64" :default-value="[20, 80]" :thumb-labels="[s.slider.min, s.slider.max]" />
    </PreviewRow>
    <PreviewRow :label="copy.states.disabled">
      <Slider class="w-64" :default-value="[40]" :thumb-labels="[s.slider.volume]" disabled />
    </PreviewRow>
  </PreviewSection>
  <PreviewSection id="input-otp" :title="s.inputOtp.title">
    <PreviewRow :label="s.inputOtp.types.empty">
      <Otp id="otp-empty" value="" />
    </PreviewRow>
    <PreviewRow :label="s.inputOtp.types.filled">
      <Otp id="otp-filled" value="482913" />
    </PreviewRow>
    <PreviewRow :label="s.inputOtp.types.error">
      <Otp id="otp-error" value="48291" invalid />
    </PreviewRow>
  </PreviewSection>
  <PreviewSection id="calendar" :title="s.calendar.title">
    <div class="flex flex-wrap gap-6">
      <div class="flex flex-col gap-3">
        <p class="text-caption text-fg-muted">{{ s.calendar.types.single }}</p>
        <Calendar mode="single" v-model="day" :default-month="MONTH" class="rounded-lg border border-line p-3" />
      </div>
      <div class="flex flex-col gap-3">
        <p class="text-caption text-fg-muted">{{ s.calendar.types.range }}</p>
        <Calendar
          mode="range"
          v-model="range"
          :default-month="MONTH"
          class="rounded-lg border border-line p-3"
        />
      </div>
      <div class="flex flex-col gap-3">
        <p class="text-caption text-fg-muted">{{ s.calendar.types.dropdown }}</p>
        <Calendar
          mode="single"
          caption-layout="dropdown"
          :start-month="new Date(1950, 0)"
          :end-month="new Date(2035, 11)"
          :default-month="MONTH"
          class="rounded-lg border border-line p-3"
        />
      </div>
    </div>
  </PreviewSection>
  <PreviewSection id="date-picker" :title="s.datePicker.title">
    <PreviewRow :label="s.datePicker.types.single">
      <DatePicker class="w-60" :aria-label="s.datePicker.single" :placeholder="s.datePicker.placeholder" />
    </PreviewRow>
    <PreviewRow :label="s.datePicker.types.range">
      <DatePicker
        mode="range"
        class="w-72"
        :aria-label="s.datePicker.range"
        :placeholder="s.datePicker.rangePlaceholder"
        :default-value="{ from: new Date(2026, 2, 9), to: new Date(2026, 2, 13) }"
      />
    </PreviewRow>
    <PreviewRow :label="copy.states.disabled">
      <DatePicker class="w-60" :aria-label="s.datePicker.single" :placeholder="s.datePicker.placeholder" disabled />
    </PreviewRow>
  </PreviewSection>
  <PreviewSection id="file-upload" :title="s.fileUpload.title">
    <div class="flex max-w-100 flex-col gap-1.5">
      <Label for="file-upload-input">{{ s.fileUpload.label }}</Label>
      <FileUpload
        id="file-upload-input"
        multiple
        :title="s.fileUpload.drop"
        :hint="s.fileUpload.hint"
        @files="files = [...files, ...$event.map((file) => file.name)]"
      >
        <FileUploadItem
          :name="s.fileUpload.files.report"
          :detail="s.fileUpload.details.report"
          :remove-label="`${s.fileUpload.remove} ${s.fileUpload.files.report}`"
          @remove="onFileUploadItemRemove"
        />
        <FileUploadItem
          :name="s.fileUpload.files.photo"
          :detail="s.fileUpload.details.photo"
          :progress="64"
          :remove-label="`${s.fileUpload.remove} ${s.fileUpload.files.photo}`"
          @remove="onFileUploadItemRemove2"
        />
        <FileUploadItem
          v-for="(name, i) in files"
          :key="`${name}-${i}`"
          :name="name"
          :remove-label="`${s.fileUpload.remove} ${name}`"
          @remove="files = files.filter((_, j) => j !== i)"
        />
      </FileUpload>
    </div>
  </PreviewSection>
</template>
