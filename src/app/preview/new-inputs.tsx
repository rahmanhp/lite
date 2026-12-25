import { AmountKeypadDemo, EmojiPickerDemo, FilterChipsDemo, InlineEditDemo, KeypadDemo, RichTextEditorDemo } from "@/components/docs/live-inputs";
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
import { PreviewRow, PreviewSection } from "./preview-ui";

const s = copy.sections;
const st = copy.inputStates;
const FIELD = "w-80 max-w-full";
const menu = s.splitButton.menu.map((item) => <DropdownMenuItem key={item}>{item}</DropdownMenuItem>);

/** Inputs: the 23 components of the third wave of new components. */
export function NewInputsPreview() {
  return (
    <>
      <PreviewSection id="number-input" title={s.numberInput.title}>
        <PreviewRow label={st.default}>
          <NumberInput aria-label={s.numberInput.title} defaultValue={2} min={0} max={12} className="w-36" />
        </PreviewRow>
        <PreviewRow label={st.other}>
          <NumberInput aria-label={`${s.numberInput.title} (${st.other})`} defaultValue={2.5} step={0.5} suffix={s.numberInput.suffix} className="w-44" />
        </PreviewRow>
        <PreviewRow label={st.disabled}>
          <NumberInput aria-label={`${s.numberInput.title} (${st.disabled})`} defaultValue={3} disabled className="w-36" />
        </PreviewRow>
      </PreviewSection>
      <PreviewSection id="password-input" title={s.passwordInput.title}>
        <PreviewRow label={st.default}>
          <PasswordInput aria-label={s.passwordInput.title} rules={c.rules} className={FIELD} />
        </PreviewRow>
        <PreviewRow label={st.disabled}>
          <PasswordInput aria-label={`${s.passwordInput.title} (${st.disabled})`} defaultValue="secret" disabled className={FIELD} />
        </PreviewRow>
      </PreviewSection>
      <PreviewSection id="search-input" title={s.searchInput.title}>
        <PreviewRow label={st.default}>
          <SearchInput aria-label={s.searchInput.title} placeholder={s.searchInput.placeholder} className={FIELD} />
        </PreviewRow>
        <PreviewRow label={st.disabled}>
          <SearchInput aria-label={`${s.searchInput.title} (${st.disabled})`} placeholder={s.searchInput.placeholder} disabled className={FIELD} />
        </PreviewRow>
      </PreviewSection>
      <PreviewSection id="tag-input" title={s.tagInput.title}>
        <PreviewRow label={st.default}>
          <TagInput aria-label={s.tagInput.title} defaultValue={[...s.tagInput.tags]} placeholder={s.tagInput.placeholder} className={FIELD} />
        </PreviewRow>
        <PreviewRow label={st.disabled}>
          <TagInput aria-label={`${s.tagInput.title} (${st.disabled})`} defaultValue={[...s.tagInput.tags]} disabled className={FIELD} />
        </PreviewRow>
      </PreviewSection>
      <PreviewSection id="phone-input" title={s.phoneInput.title}>
        <PreviewRow label={st.default}>
          <PhoneInput aria-label={s.phoneInput.title} defaultCountry="ID" suggested={["ID", "SG"]} className={FIELD} />
        </PreviewRow>
        <PreviewRow label={st.error}>
          <PhoneInput aria-label={`${s.phoneInput.title} (${st.error})`} defaultValue="+65812" aria-invalid="true" className={FIELD} />
        </PreviewRow>
        <PreviewRow label={st.disabled}>
          <PhoneInput aria-label={`${s.phoneInput.title} (${st.disabled})`} defaultCountry="JP" disabled className={FIELD} />
        </PreviewRow>
      </PreviewSection>
      <PreviewSection id="currency-input" title={s.currencyInput.title}>
        <PreviewRow label={st.default}>
          <CurrencyInput aria-label={s.currencyInput.title} currency="USD" defaultValue={1250} className="w-44" />
        </PreviewRow>
        <PreviewRow label={st.other}>
          <CurrencyInput aria-label={`${s.currencyInput.title} (${st.other})`} currency="IDR" locale="id-ID" decimals={0} defaultValue={1250000} className="w-44" />
        </PreviewRow>
        <PreviewRow label={st.disabled}>
          <CurrencyInput aria-label={`${s.currencyInput.title} (${st.disabled})`} currency="USD" defaultValue={99} disabled className="w-44" />
        </PreviewRow>
      </PreviewSection>
      <PreviewSection id="mention-input" title={s.mentionInput.title}>
        <PreviewRow label={st.default}>
          <MentionInput aria-label={s.mentionInput.title} people={c.people} defaultValue={s.mentionInput.text} className={FIELD} />
        </PreviewRow>
        <PreviewRow label={st.disabled}>
          <MentionInput aria-label={`${s.mentionInput.title} (${st.disabled})`} people={c.people} defaultValue={s.mentionInput.text} disabled className={FIELD} />
        </PreviewRow>
      </PreviewSection>
      <PreviewSection id="rich-text-editor" title={s.richTextEditor.title}>
        <PreviewRow label={st.default}>
          <RichTextEditorDemo />
        </PreviewRow>
      </PreviewSection>
      <PreviewSection id="time-picker" title={s.timePicker.title}>
        <PreviewRow label={st.default}>
          <TimePicker aria-label={s.timePicker.title} defaultValue="09:30" />
        </PreviewRow>
        <PreviewRow label={st.other}>
          <TimePicker aria-label={`${s.timePicker.title} (${st.other})`} hour12={false} step={15} defaultValue="18:45" />
        </PreviewRow>
        <PreviewRow label={st.disabled}>
          <TimePicker aria-label={`${s.timePicker.title} (${st.disabled})`} defaultValue="12:00" disabled />
        </PreviewRow>
      </PreviewSection>
      <PreviewSection id="color-picker" title={s.colorPicker.title}>
        <PreviewRow label={st.default}>
          <ColorPicker aria-label={s.colorPicker.title} defaultValue="#1955ff" presets={c.presets} className="w-48" />
        </PreviewRow>
        <PreviewRow label={st.disabled}>
          <ColorPicker aria-label={`${s.colorPicker.title} (${st.disabled})`} defaultValue="#1955ff" disabled className="w-48" />
        </PreviewRow>
      </PreviewSection>
      <PreviewSection id="emoji-picker" title={s.emojiPicker.title}>
        <PreviewRow label={st.default}>
          <EmojiPickerDemo />
        </PreviewRow>
      </PreviewSection>
      <PreviewSection id="people-picker" title={s.peoplePicker.title}>
        <PreviewRow label={st.default}>
          <PeoplePicker aria-label={s.peoplePicker.title} people={c.people} defaultValue={["ayu"]} className={FIELD} />
        </PreviewRow>
        <PreviewRow label={st.disabled}>
          <PeoplePicker aria-label={`${s.peoplePicker.title} (${st.disabled})`} people={c.people} defaultValue={["ayu"]} disabled className={FIELD} />
        </PreviewRow>
      </PreviewSection>
      <PreviewSection id="country-picker" title={s.countryPicker.title}>
        <PreviewRow label={st.default}>
          <CountryPicker aria-label={s.countryPicker.title} suggested={["ID", "SG"]} className={FIELD} />
        </PreviewRow>
        <PreviewRow label={st.disabled}>
          <CountryPicker aria-label={`${s.countryPicker.title} (${st.disabled})`} defaultValue="ID" disabled className={FIELD} />
        </PreviewRow>
      </PreviewSection>
      <PreviewSection id="rating" title={s.rating.title}>
        <PreviewRow label={st.default}>
          <Rating aria-label={s.rating.title} defaultValue={4} />
        </PreviewRow>
        <PreviewRow label={st.other}>
          <Rating readOnly value={4.3} size="sm" />
        </PreviewRow>
        <PreviewRow label={st.disabled}>
          <Rating aria-label={`${s.rating.title} (${st.disabled})`} icon="heart" defaultValue={3} disabled />
        </PreviewRow>
      </PreviewSection>
      <PreviewSection id="inline-edit" title={s.inlineEdit.title}>
        <PreviewRow label={st.default}>
          <InlineEditDemo className={FIELD} />
        </PreviewRow>
        <PreviewRow label={st.error}>
          <InlineEditDemo failing className={FIELD} />
        </PreviewRow>
      </PreviewSection>
      <PreviewSection id="copy-field" title={s.copyField.title}>
        <PreviewRow label={st.default}>
          <CopyField aria-label={s.copyField.title} value={s.copyField.link} className={FIELD} />
        </PreviewRow>
        <PreviewRow label={st.other}>
          <CopyField aria-label={`${s.copyField.title} (${st.other})`} secret value={s.copyField.key} className={FIELD} />
        </PreviewRow>
      </PreviewSection>
      <PreviewSection id="signature-pad" title={s.signaturePad.title}>
        <PreviewRow label={st.default}>
          <SignaturePad className={FIELD} />
        </PreviewRow>
      </PreviewSection>
      <PreviewSection id="keypad" title={s.keypad.title}>
        <PreviewRow label={st.default}>
          <KeypadDemo />
        </PreviewRow>
        <PreviewRow label={st.other}>
          <AmountKeypadDemo />
        </PreviewRow>
      </PreviewSection>
      <PreviewSection id="checkbox-tree" title={s.checkboxTree.title}>
        <PreviewRow label={st.default}>
          <CheckboxTree aria-label={s.checkboxTree.title} items={c.tree} defaultExpanded={["projects"]} defaultValue={["files", "edit"]} className={FIELD} />
        </PreviewRow>
      </PreviewSection>
      <PreviewSection id="transfer-list" title={s.transferList.title}>
        <PreviewRow label={st.default}>
          <TransferList items={c.columns} defaultValue={["id", "name"]} className="w-140 max-w-full" />
        </PreviewRow>
      </PreviewSection>
      <PreviewSection id="filter-chips" title={s.filterChips.title}>
        <PreviewRow label={st.default}>
          <FilterChipsDemo />
        </PreviewRow>
      </PreviewSection>
      <PreviewSection id="poll" title={s.poll.title}>
        <PreviewRow label={st.default}>
          <Poll {...c.poll} className={FIELD} />
        </PreviewRow>
        <PreviewRow label={st.other}>
          <Poll {...c.poll} closed defaultValue={["pizza"]} className={FIELD} />
        </PreviewRow>
      </PreviewSection>
      <PreviewSection id="split-button" title={s.splitButton.title}>
        <PreviewRow label={st.default}>
          <SplitButton menu={menu}>
            {s.splitButton.action}
          </SplitButton>
        </PreviewRow>
        <PreviewRow label={st.other}>
          <SplitButton variant="secondary" menu={menu}>
            {s.splitButton.action}
          </SplitButton>
        </PreviewRow>
        <PreviewRow label={st.disabled}>
          <SplitButton disabled menu={menu}>
            {s.splitButton.action}
          </SplitButton>
        </PreviewRow>
      </PreviewSection>
    </>
  );
}
