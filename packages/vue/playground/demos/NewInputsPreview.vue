<script setup lang="ts">
import { h } from "vue";
import { CheckboxTree } from "@/components/ui/checkbox-tree";
import { ColorPicker } from "@/components/ui/color-picker";
import { CopyField } from "@/components/ui/copy-field";
import { CountryPicker } from "@/components/ui/country-picker";
import { CurrencyInput } from "@/components/ui/currency-input";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { MentionInput } from "@/components/ui/mention-input";
import { NumberInput } from "@/components/ui/number-input";
import { PasswordInput } from "@/components/ui/password-input";
import { PeoplePicker } from "@/components/ui/people-picker";
import { PhoneInput } from "@/components/ui/phone-input";
import { Poll } from "@/components/ui/poll";
import { Rating } from "@/components/ui/rating";
import { SearchInput } from "@/components/ui/search-input";
import { SignaturePad } from "@/components/ui/signature-pad";
import { SplitButton } from "@/components/ui/split-button";
import { TagInput } from "@/components/ui/tag-input";
import { TimePicker } from "@/components/ui/time-picker";
import { TransferList } from "@/components/ui/transfer-list";
import { inputsDemo as c } from "@/content/inputs-demo";
import { preview as copy } from "@/content/preview";
import AmountKeypadDemo from "./AmountKeypadDemo.vue";
import EmojiPickerDemo from "./EmojiPickerDemo.vue";
import FilterChipsDemo from "./FilterChipsDemo.vue";
import InlineEditDemo from "./InlineEditDemo.vue";
import KeypadDemo from "./KeypadDemo.vue";
import PreviewRow from "./PreviewRow.vue";
import PreviewSection from "./PreviewSection.vue";
import RichTextEditorDemo from "./RichTextEditorDemo.vue";

const s = copy.sections;

const st = copy.inputStates;

const FIELD = "w-80 max-w-full";

const menu = s.splitButton.menu.map((item) => h(DropdownMenuItem, { key: item }, () => [item]));

/** Inputs: the 23 components of the third wave of new components. */
</script>

<template>
  <PreviewSection id="number-input" :title="s.numberInput.title">
    <PreviewRow :label="st.default">
      <NumberInput :aria-label="s.numberInput.title" :default-value="2" :min="0" :max="12" class="w-36" />
    </PreviewRow>
    <PreviewRow :label="st.other">
      <NumberInput
        :aria-label="`${s.numberInput.title} (${st.other})`"
        :default-value="2.5"
        :step="0.5"
        :suffix="s.numberInput.suffix"
        class="w-44"
      />
    </PreviewRow>
    <PreviewRow :label="st.disabled">
      <NumberInput :aria-label="`${s.numberInput.title} (${st.disabled})`" :default-value="3" disabled class="w-36" />
    </PreviewRow>
  </PreviewSection>
  <PreviewSection id="password-input" :title="s.passwordInput.title">
    <PreviewRow :label="st.default">
      <PasswordInput :aria-label="s.passwordInput.title" :rules="c.rules" :class="FIELD" />
    </PreviewRow>
    <PreviewRow :label="st.disabled">
      <PasswordInput :aria-label="`${s.passwordInput.title} (${st.disabled})`" default-value="secret" disabled :class="FIELD" />
    </PreviewRow>
  </PreviewSection>
  <PreviewSection id="search-input" :title="s.searchInput.title">
    <PreviewRow :label="st.default">
      <SearchInput :aria-label="s.searchInput.title" :placeholder="s.searchInput.placeholder" :class="FIELD" />
    </PreviewRow>
    <PreviewRow :label="st.disabled">
      <SearchInput
        :aria-label="`${s.searchInput.title} (${st.disabled})`"
        :placeholder="s.searchInput.placeholder"
        disabled
        :class="FIELD"
      />
    </PreviewRow>
  </PreviewSection>
  <PreviewSection id="tag-input" :title="s.tagInput.title">
    <PreviewRow :label="st.default">
      <TagInput :aria-label="s.tagInput.title" :default-value="[...s.tagInput.tags]" :placeholder="s.tagInput.placeholder" :class="FIELD" />
    </PreviewRow>
    <PreviewRow :label="st.disabled">
      <TagInput :aria-label="`${s.tagInput.title} (${st.disabled})`" :default-value="[...s.tagInput.tags]" disabled :class="FIELD" />
    </PreviewRow>
  </PreviewSection>
  <PreviewSection id="phone-input" :title="s.phoneInput.title">
    <PreviewRow :label="st.default">
      <PhoneInput :aria-label="s.phoneInput.title" default-country="ID" :suggested="['ID', 'SG']" :class="FIELD" />
    </PreviewRow>
    <PreviewRow :label="st.error">
      <PhoneInput :aria-label="`${s.phoneInput.title} (${st.error})`" default-value="+65812" aria-invalid="true" :class="FIELD" />
    </PreviewRow>
    <PreviewRow :label="st.disabled">
      <PhoneInput :aria-label="`${s.phoneInput.title} (${st.disabled})`" default-country="JP" disabled :class="FIELD" />
    </PreviewRow>
  </PreviewSection>
  <PreviewSection id="currency-input" :title="s.currencyInput.title">
    <PreviewRow :label="st.default">
      <CurrencyInput :aria-label="s.currencyInput.title" currency="USD" :default-value="1250" class="w-44" />
    </PreviewRow>
    <PreviewRow :label="st.other">
      <CurrencyInput
        :aria-label="`${s.currencyInput.title} (${st.other})`"
        currency="IDR"
        locale="id-ID"
        :decimals="0"
        :default-value="1250000"
        class="w-44"
      />
    </PreviewRow>
    <PreviewRow :label="st.disabled">
      <CurrencyInput :aria-label="`${s.currencyInput.title} (${st.disabled})`" currency="USD" :default-value="99" disabled class="w-44" />
    </PreviewRow>
  </PreviewSection>
  <PreviewSection id="mention-input" :title="s.mentionInput.title">
    <PreviewRow :label="st.default">
      <MentionInput :aria-label="s.mentionInput.title" :people="c.people" :default-value="s.mentionInput.text" :class="FIELD" />
    </PreviewRow>
    <PreviewRow :label="st.disabled">
      <MentionInput
        :aria-label="`${s.mentionInput.title} (${st.disabled})`"
        :people="c.people"
        :default-value="s.mentionInput.text"
        disabled
        :class="FIELD"
      />
    </PreviewRow>
  </PreviewSection>
  <PreviewSection id="rich-text-editor" :title="s.richTextEditor.title">
    <PreviewRow :label="st.default">
      <RichTextEditorDemo />
    </PreviewRow>
  </PreviewSection>
  <PreviewSection id="time-picker" :title="s.timePicker.title">
    <PreviewRow :label="st.default">
      <TimePicker :aria-label="s.timePicker.title" default-value="09:30" />
    </PreviewRow>
    <PreviewRow :label="st.other">
      <TimePicker :aria-label="`${s.timePicker.title} (${st.other})`" :hour12="false" :step="15" default-value="18:45" />
    </PreviewRow>
    <PreviewRow :label="st.disabled">
      <TimePicker :aria-label="`${s.timePicker.title} (${st.disabled})`" default-value="12:00" disabled />
    </PreviewRow>
  </PreviewSection>
  <PreviewSection id="color-picker" :title="s.colorPicker.title">
    <PreviewRow :label="st.default">
      <ColorPicker :aria-label="s.colorPicker.title" default-value="#1955ff" :presets="c.presets" class="w-48" />
    </PreviewRow>
    <PreviewRow :label="st.disabled">
      <ColorPicker :aria-label="`${s.colorPicker.title} (${st.disabled})`" default-value="#1955ff" disabled class="w-48" />
    </PreviewRow>
  </PreviewSection>
  <PreviewSection id="emoji-picker" :title="s.emojiPicker.title">
    <PreviewRow :label="st.default">
      <EmojiPickerDemo />
    </PreviewRow>
  </PreviewSection>
  <PreviewSection id="people-picker" :title="s.peoplePicker.title">
    <PreviewRow :label="st.default">
      <PeoplePicker :aria-label="s.peoplePicker.title" :people="c.people" :default-value="['ayu']" :class="FIELD" />
    </PreviewRow>
    <PreviewRow :label="st.disabled">
      <PeoplePicker
        :aria-label="`${s.peoplePicker.title} (${st.disabled})`"
        :people="c.people"
        :default-value="['ayu']"
        disabled
        :class="FIELD"
      />
    </PreviewRow>
  </PreviewSection>
  <PreviewSection id="country-picker" :title="s.countryPicker.title">
    <PreviewRow :label="st.default">
      <CountryPicker :aria-label="s.countryPicker.title" :suggested="['ID', 'SG']" :class="FIELD" />
    </PreviewRow>
    <PreviewRow :label="st.disabled">
      <CountryPicker :aria-label="`${s.countryPicker.title} (${st.disabled})`" default-value="ID" disabled :class="FIELD" />
    </PreviewRow>
  </PreviewSection>
  <PreviewSection id="rating" :title="s.rating.title">
    <PreviewRow :label="st.default">
      <Rating :aria-label="s.rating.title" :default-value="4" />
    </PreviewRow>
    <PreviewRow :label="st.other">
      <Rating read-only :model-value="4.3" size="sm" />
    </PreviewRow>
    <PreviewRow :label="st.disabled">
      <Rating :aria-label="`${s.rating.title} (${st.disabled})`" icon="heart" :default-value="3" disabled />
    </PreviewRow>
  </PreviewSection>
  <PreviewSection id="inline-edit" :title="s.inlineEdit.title">
    <PreviewRow :label="st.default">
      <InlineEditDemo :class="FIELD" />
    </PreviewRow>
    <PreviewRow :label="st.error">
      <InlineEditDemo failing :class="FIELD" />
    </PreviewRow>
  </PreviewSection>
  <PreviewSection id="copy-field" :title="s.copyField.title">
    <PreviewRow :label="st.default">
      <CopyField :aria-label="s.copyField.title" :value="s.copyField.link" :class="FIELD" />
    </PreviewRow>
    <PreviewRow :label="st.other">
      <CopyField :aria-label="`${s.copyField.title} (${st.other})`" secret :value="s.copyField.key" :class="FIELD" />
    </PreviewRow>
  </PreviewSection>
  <PreviewSection id="signature-pad" :title="s.signaturePad.title">
    <PreviewRow :label="st.default">
      <SignaturePad :class="FIELD" />
    </PreviewRow>
  </PreviewSection>
  <PreviewSection id="keypad" :title="s.keypad.title">
    <PreviewRow :label="st.default">
      <KeypadDemo />
    </PreviewRow>
    <PreviewRow :label="st.other">
      <AmountKeypadDemo />
    </PreviewRow>
  </PreviewSection>
  <PreviewSection id="checkbox-tree" :title="s.checkboxTree.title">
    <PreviewRow :label="st.default">
      <CheckboxTree
        :aria-label="s.checkboxTree.title"
        :items="c.tree"
        :default-expanded="['projects']"
        :default-value="['files', 'edit']"
        :class="FIELD"
      />
    </PreviewRow>
  </PreviewSection>
  <PreviewSection id="transfer-list" :title="s.transferList.title">
    <PreviewRow :label="st.default">
      <TransferList :items="c.columns" :default-value="['id', 'name']" class="w-140 max-w-full" />
    </PreviewRow>
  </PreviewSection>
  <PreviewSection id="filter-chips" :title="s.filterChips.title">
    <PreviewRow :label="st.default">
      <FilterChipsDemo />
    </PreviewRow>
  </PreviewSection>
  <PreviewSection id="poll" :title="s.poll.title">
    <PreviewRow :label="st.default">
      <Poll v-bind="c.poll" :class="FIELD" />
    </PreviewRow>
    <PreviewRow :label="st.other">
      <Poll v-bind="c.poll" closed :default-value="['pizza']" :class="FIELD" />
    </PreviewRow>
  </PreviewSection>
  <PreviewSection id="split-button" :title="s.splitButton.title">
    <PreviewRow :label="st.default">
      <SplitButton
        >{{ s.splitButton.action }}<template #menu><component :is="() => menu" /></template
      ></SplitButton>
    </PreviewRow>
    <PreviewRow :label="st.other">
      <SplitButton variant="secondary"
        >{{ s.splitButton.action }}<template #menu><component :is="() => menu" /></template
      ></SplitButton>
    </PreviewRow>
    <PreviewRow :label="st.disabled">
      <SplitButton disabled
        >{{ s.splitButton.action }}<template #menu><component :is="() => menu" /></template
      ></SplitButton>
    </PreviewRow>
  </PreviewSection>
</template>
