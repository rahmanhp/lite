import { Component } from "@angular/core";
import { CheckboxTree } from "@/components/ui/checkbox-tree";
import { ColorPicker } from "@/components/ui/color-picker";
import { CopyField } from "@/components/ui/copy-field";
import { CountryPicker } from "@/components/ui/country-picker";
import { CurrencyInput } from "@/components/ui/currency-input";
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
import { Icon } from "@/lib/icon";
import { AmountKeypadDemo } from "./amount-keypad-demo";
import { EmojiPickerDemo } from "./emoji-picker-demo";
import { FilterChipsDemo } from "./filter-chips-demo";
import { InlineEditDemo } from "./inline-edit-demo";
import { KeypadDemo } from "./keypad-demo";
import { PreviewRow } from "./preview-row";
import { PreviewSection } from "./preview-section";
import { RichTextEditorDemo } from "./rich-text-editor-demo";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";

const s = copy.sections;

const st = copy.inputStates;

const FIELD = "w-80 max-w-full";

const menu = s.splitButton.menu;

@Component({
  selector: "app-new-inputs-preview",
  imports: [
    AmountKeypadDemo,
    CheckboxTree,
    ColorPicker,
    CopyField,
    CountryPicker,
    CurrencyInput,
    DropdownMenuItem,
    EmojiPickerDemo,
    FilterChipsDemo,
    Icon,
    InlineEditDemo,
    KeypadDemo,
    MentionInput,
    NumberInput,
    PasswordInput,
    PeoplePicker,
    PhoneInput,
    Poll,
    PreviewRow,
    PreviewSection,
    Rating,
    RichTextEditorDemo,
    SearchInput,
    SignaturePad,
    SplitButton,
    TagInput,
    TimePicker,
    TransferList,
  ],
  host: { class: "contents" },
  template: `
    <app-preview-section id="number-input" [title]="s.numberInput.title">
      <app-preview-row [label]="st.default">
        <div liteNumberInput [aria-label]="s.numberInput.title" [value]="2" [min]="0" [max]="12" class="w-36"></div>
      </app-preview-row>
      <app-preview-row [label]="st.other">
        <div
          liteNumberInput
          [aria-label]="s.numberInput.title + ' (' + st.other + ')'"
          [value]="2.5"
          [step]="0.5"
          [suffix]="s.numberInput.suffix"
          class="w-44"
        ></div>
      </app-preview-row>
      <app-preview-row [label]="st.disabled">
        <div liteNumberInput [aria-label]="s.numberInput.title + ' (' + st.disabled + ')'" [value]="3" disabled class="w-36"></div>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="password-input" [title]="s.passwordInput.title">
      <app-preview-row [label]="st.default">
        <div litePasswordInput [aria-label]="s.passwordInput.title" [rules]="c.rules" [class]="FIELD"></div>
      </app-preview-row>
      <app-preview-row [label]="st.disabled">
        <div
          litePasswordInput
          [aria-label]="s.passwordInput.title + ' (' + st.disabled + ')'"
          value="secret"
          disabled
          [class]="FIELD"
        ></div>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="search-input" [title]="s.searchInput.title">
      <app-preview-row [label]="st.default">
        <div liteSearchInput [aria-label]="s.searchInput.title" [placeholder]="s.searchInput.placeholder" [class]="FIELD"></div>
      </app-preview-row>
      <app-preview-row [label]="st.disabled">
        <div
          liteSearchInput
          [aria-label]="s.searchInput.title + ' (' + st.disabled + ')'"
          [placeholder]="s.searchInput.placeholder"
          disabled
          [class]="FIELD"
        ></div>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="tag-input" [title]="s.tagInput.title">
      <app-preview-row [label]="st.default">
        <div
          liteTagInput
          [aria-label]="s.tagInput.title"
          [value]="[...s.tagInput.tags]"
          [placeholder]="s.tagInput.placeholder"
          [class]="FIELD"
        ></div>
      </app-preview-row>
      <app-preview-row [label]="st.disabled">
        <div
          liteTagInput
          [aria-label]="s.tagInput.title + ' (' + st.disabled + ')'"
          [value]="[...s.tagInput.tags]"
          disabled
          [class]="FIELD"
        ></div>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="phone-input" [title]="s.phoneInput.title">
      <app-preview-row [label]="st.default">
        <div litePhoneInput [aria-label]="s.phoneInput.title" defaultCountry="ID" [suggested]="['ID', 'SG']" [class]="FIELD"></div>
      </app-preview-row>
      <app-preview-row [label]="st.error">
        <div
          litePhoneInput
          [aria-label]="s.phoneInput.title + ' (' + st.error + ')'"
          value="+65812"
          aria-invalid="true"
          [class]="FIELD"
        ></div>
      </app-preview-row>
      <app-preview-row [label]="st.disabled">
        <div litePhoneInput [aria-label]="s.phoneInput.title + ' (' + st.disabled + ')'" defaultCountry="JP" disabled [class]="FIELD"></div>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="currency-input" [title]="s.currencyInput.title">
      <app-preview-row [label]="st.default">
        <div liteCurrencyInput [aria-label]="s.currencyInput.title" currency="USD" [value]="1250" class="w-44"></div>
      </app-preview-row>
      <app-preview-row [label]="st.other">
        <div
          liteCurrencyInput
          [aria-label]="s.currencyInput.title + ' (' + st.other + ')'"
          currency="IDR"
          locale="id-ID"
          [decimals]="0"
          [value]="1250000"
          class="w-44"
        ></div>
      </app-preview-row>
      <app-preview-row [label]="st.disabled">
        <div
          liteCurrencyInput
          [aria-label]="s.currencyInput.title + ' (' + st.disabled + ')'"
          currency="USD"
          [value]="99"
          disabled
          class="w-44"
        ></div>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="mention-input" [title]="s.mentionInput.title">
      <app-preview-row [label]="st.default">
        <div liteMentionInput [aria-label]="s.mentionInput.title" [people]="c.people" [value]="s.mentionInput.text" [class]="FIELD"></div>
      </app-preview-row>
      <app-preview-row [label]="st.disabled">
        <div
          liteMentionInput
          [aria-label]="s.mentionInput.title + ' (' + st.disabled + ')'"
          [people]="c.people"
          [value]="s.mentionInput.text"
          disabled
          [class]="FIELD"
        ></div>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="rich-text-editor" [title]="s.richTextEditor.title">
      <app-preview-row [label]="st.default">
        <app-rich-text-editor-demo></app-rich-text-editor-demo>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="time-picker" [title]="s.timePicker.title">
      <app-preview-row [label]="st.default">
        <div liteTimePicker [aria-label]="s.timePicker.title" value="09:30"></div>
      </app-preview-row>
      <app-preview-row [label]="st.other">
        <div liteTimePicker [aria-label]="s.timePicker.title + ' (' + st.other + ')'" [hour12]="false" [step]="15" value="18:45"></div>
      </app-preview-row>
      <app-preview-row [label]="st.disabled">
        <div liteTimePicker [aria-label]="s.timePicker.title + ' (' + st.disabled + ')'" value="12:00" disabled></div>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="color-picker" [title]="s.colorPicker.title">
      <app-preview-row [label]="st.default">
        <button liteColorPicker [aria-label]="s.colorPicker.title" value="#1955ff" [presets]="c.presets" class="w-48"></button>
      </app-preview-row>
      <app-preview-row [label]="st.disabled">
        <button
          liteColorPicker
          [aria-label]="s.colorPicker.title + ' (' + st.disabled + ')'"
          value="#1955ff"
          disabled
          class="w-48"
        ></button>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="emoji-picker" [title]="s.emojiPicker.title">
      <app-preview-row [label]="st.default">
        <app-emoji-picker-demo></app-emoji-picker-demo>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="people-picker" [title]="s.peoplePicker.title">
      <app-preview-row [label]="st.default">
        <div litePeoplePicker [aria-label]="s.peoplePicker.title" [people]="c.people" [value]="['ayu']" [class]="FIELD"></div>
      </app-preview-row>
      <app-preview-row [label]="st.disabled">
        <div
          litePeoplePicker
          [aria-label]="s.peoplePicker.title + ' (' + st.disabled + ')'"
          [people]="c.people"
          [value]="['ayu']"
          disabled
          [class]="FIELD"
        ></div>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="country-picker" [title]="s.countryPicker.title">
      <app-preview-row [label]="st.default">
        <button liteCountryPicker [aria-label]="s.countryPicker.title" [suggested]="['ID', 'SG']" [class]="FIELD"></button>
      </app-preview-row>
      <app-preview-row [label]="st.disabled">
        <button
          liteCountryPicker
          [aria-label]="s.countryPicker.title + ' (' + st.disabled + ')'"
          value="ID"
          disabled
          [class]="FIELD"
        ></button>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="rating" [title]="s.rating.title">
      <app-preview-row [label]="st.default">
        <div liteRating [aria-label]="s.rating.title" [value]="4"></div>
      </app-preview-row>
      <app-preview-row [label]="st.other">
        <div liteRating readOnly [value]="4.3" size="sm"></div>
      </app-preview-row>
      <app-preview-row [label]="st.disabled">
        <div liteRating [aria-label]="s.rating.title + ' (' + st.disabled + ')'" icon="heart" [value]="3" disabled></div>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="inline-edit" [title]="s.inlineEdit.title">
      <app-preview-row [label]="st.default">
        <app-inline-edit-demo [class]="FIELD"></app-inline-edit-demo>
      </app-preview-row>
      <app-preview-row [label]="st.error">
        <app-inline-edit-demo failing [class]="FIELD"></app-inline-edit-demo>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="copy-field" [title]="s.copyField.title">
      <app-preview-row [label]="st.default">
        <div liteCopyField [aria-label]="s.copyField.title" [value]="s.copyField.link" [class]="FIELD"></div>
      </app-preview-row>
      <app-preview-row [label]="st.other">
        <div liteCopyField [aria-label]="s.copyField.title + ' (' + st.other + ')'" secret [value]="s.copyField.key" [class]="FIELD"></div>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="signature-pad" [title]="s.signaturePad.title">
      <app-preview-row [label]="st.default">
        <div liteSignaturePad [class]="FIELD"></div>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="keypad" [title]="s.keypad.title">
      <app-preview-row [label]="st.default">
        <app-keypad-demo></app-keypad-demo>
      </app-preview-row>
      <app-preview-row [label]="st.other">
        <app-amount-keypad-demo></app-amount-keypad-demo>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="checkbox-tree" [title]="s.checkboxTree.title">
      <app-preview-row [label]="st.default">
        <lite-checkbox-tree
          [aria-label]="s.checkboxTree.title"
          [items]="c.tree"
          [defaultExpanded]="['projects']"
          [value]="['files', 'edit']"
          [class]="FIELD"
        ></lite-checkbox-tree>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="transfer-list" [title]="s.transferList.title">
      <app-preview-row [label]="st.default">
        <div liteTransferList [items]="c.columns" [value]="['id', 'name']" class="w-140 max-w-full"></div>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="filter-chips" [title]="s.filterChips.title">
      <app-preview-row [label]="st.default">
        <app-filter-chips-demo></app-filter-chips-demo>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="poll" [title]="s.poll.title">
      <app-preview-row [label]="st.default">
        <form litePoll [question]="c.poll.question" [options]="c.poll.options" [note]="c.poll.note" [class]="FIELD"></form>
      </app-preview-row>
      <app-preview-row [label]="st.other">
        <form
          litePoll
          [question]="c.poll.question"
          [options]="c.poll.options"
          [note]="c.poll.note"
          closed
          [value]="['pizza']"
          [class]="FIELD"
        ></form>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="split-button" [title]="s.splitButton.title">
      <app-preview-row [label]="st.default">
        <div liteSplitButton [menu]="menuContent">
          <ng-template #menuContent>
            @for (item of menu; track item) {
              <div liteDropdownMenuItem>{{ item }}</div>
            }</ng-template
          >{{ s.splitButton.action }}
        </div>
      </app-preview-row>
      <app-preview-row [label]="st.other">
        <div liteSplitButton variant="secondary" [menu]="menuContent2">
          <ng-template #menuContent2>
            @for (item of menu; track item) {
              <div liteDropdownMenuItem>{{ item }}</div>
            }</ng-template
          >{{ s.splitButton.action }}
        </div>
      </app-preview-row>
      <app-preview-row [label]="st.disabled">
        <div liteSplitButton disabled [menu]="menuContent3">
          <ng-template #menuContent3>
            @for (item of menu; track item) {
              <div liteDropdownMenuItem>{{ item }}</div>
            }</ng-template
          >{{ s.splitButton.action }}
        </div>
      </app-preview-row>
    </app-preview-section>
  `,
})
export class NewInputsPreview {
  protected readonly s = s;
  protected readonly st = st;
  protected readonly c = c;
  protected readonly FIELD = FIELD;
  protected readonly menu = menu;
}
