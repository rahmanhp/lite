import { FingerprintStrokeIcon } from "@liteds/icons-react-native";
import { useState } from "react";
import { Box } from "@/components/ui/box";
import { CheckboxTree } from "@/components/ui/checkbox-tree";
import { ColorPanel, ColorPicker } from "@/components/ui/color-picker";
import { CopyField } from "@/components/ui/copy-field";
import { CountryPicker } from "@/components/ui/country-picker";
import { CurrencyInput } from "@/components/ui/currency-input";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { EmojiPicker } from "@/components/ui/emoji-picker";
import { FilterChip, FilterChipMenu, FilterChips } from "@/components/ui/filter-chips";
import { IconButton } from "@/components/ui/icon-button";
import { InlineEdit } from "@/components/ui/inline-edit";
import { Keypad } from "@/components/ui/keypad";
import { MentionInput } from "@/components/ui/mention-input";
import { NumberInput } from "@/components/ui/number-input";
import { PasswordInput } from "@/components/ui/password-input";
import { PeoplePicker } from "@/components/ui/people-picker";
import { PhoneInput } from "@/components/ui/phone-input";
import { Poll } from "@/components/ui/poll";
import { Rating } from "@/components/ui/rating";
import { RichText, RichTextEditor } from "@/components/ui/rich-text-editor";
import { SearchInput } from "@/components/ui/search-input";
import { SignaturePad } from "@/components/ui/signature-pad";
import { SplitButton } from "@/components/ui/split-button";
import { TagInput } from "@/components/ui/tag-input";
import { Text } from "@/components/ui/text";
import { TimePicker } from "@/components/ui/time-picker";
import { TransferList } from "@/components/ui/transfer-list";

export const PEOPLE = [
  { id: "ayu", name: "Ayu Pratama", detail: "Design" },
  { id: "budi", name: "Budi Santoso", detail: "Engineering" },
  { id: "citra", name: "Citra Lestari", detail: "Product" },
  { id: "dewi", name: "Dewi Anggraini", detail: "Engineering" },
];
const RULES = [
  { label: "At least 8 characters", pattern: ".{8,}" },
  { label: "A small and a capital letter", pattern: "(?=.*\\p{Ll})(?=.*\\p{Lu})" },
  { label: "A number", pattern: "\\d" },
];
const COLORS = ["#1955ff", "#00843b", "#e2840d", "#ce0015", "#7a3fe0", "#141414"];
const HTML = '<h2>Launch plan</h2><p>We go live on <strong>Monday</strong>. Before that:</p><ul><li>Check every page on a phone</li><li>Read the <a href="https://litedesignsystem.vercel.app">guide</a> once more</li></ul>';
const QUESTION = {
  question: "Where should we have the team lunch?",
  options: [
    { id: "noodles", label: "Noodle bar", votes: 12 },
    { id: "pizza", label: "Pizza place", votes: 8 },
    { id: "garden", label: "Picnic in the garden", votes: 4 },
  ],
  note: "2 days left",
};

function KeypadDemo() {
  const [pin, setPin] = useState("12");
  const [wrong, setWrong] = useState(false);
  return (
    <Keypad
      length={4}
      value={pin}
      invalid={wrong}
      onValueChange={(next) => {
        setWrong(false);
        setPin(wrong ? next.slice(-1) : next);
      }}
      onComplete={(code) => setWrong(code !== "1234")}
      extraKey={
        <IconButton size="lg" aria-label="Use your fingerprint">
          <FingerprintStrokeIcon />
        </IconButton>
      }
    />
  );
}

function FiltersDemo() {
  const [mine, setMine] = useState(true);
  const [status, setStatus] = useState<string[]>(["open"]);
  const clear = () => {
    setMine(false);
    setStatus([]);
  };
  return (
    <FilterChips aria-label="Filter tasks" onClear={mine || status.length > 0 ? clear : undefined}>
      <FilterChip pressed={mine} onPressedChange={setMine} count={2}>
        My tasks
      </FilterChip>
      <FilterChip count={3}>Late</FilterChip>
      <FilterChipMenu
        label="Status"
        value={status}
        onValueChange={setStatus}
        options={[
          { value: "open", label: "Open" },
          { value: "review", label: "In review" },
          { value: "done", label: "Done" },
        ]}
      />
    </FilterChips>
  );
}

function EditorDemo() {
  const [html, setHtml] = useState(HTML);
  return (
    <Box gap={3}>
      <RichTextEditor aria-label="Description" value={html} onValueChange={setHtml} placeholder="Write something" />
      <RichText html={html} />
    </Box>
  );
}

export const inputs = {
  "number-input": () => (
    <Box gap={3}>
      <NumberInput aria-label="Guests" defaultValue={2} min={1} max={10} />
      <NumberInput aria-label="Weight" defaultValue={2.5} step={0.5} min={0} suffix="kg" />
      <NumberInput aria-label="Guests" defaultValue={2} disabled />
    </Box>
  ),
  "password-input": () => (
    <Box gap={3}>
      <PasswordInput aria-label="Password" defaultValue="secret" />
      <PasswordInput aria-label="New password" defaultValue="Night0wl" rules={RULES} />
    </Box>
  ),
  "search-input": () => (
    <Box gap={3}>
      <SearchInput aria-label="Search" placeholder="Search projects" />
      <SearchInput aria-label="Search" defaultValue="Website" loading />
    </Box>
  ),
  "tag-input": () => (
    <Box gap={3}>
      <TagInput aria-label="Topics" defaultValue={["design", "mobile", "tokens"]} placeholder="Add a topic" />
      <TagInput aria-label="Invite" defaultValue={["ayu@example.com", "budi"]} pattern="^\S+@\S+\.\S+$" />
    </Box>
  ),
  "phone-input": () => <PhoneInput aria-label="Phone number" defaultValue="+628123456789" suggested={["ID", "SG", "MY"]} />,
  "currency-input": () => (
    <Box gap={3}>
      <CurrencyInput aria-label="Price" currency="USD" defaultValue={1250.5} />
      <CurrencyInput aria-label="Harga" currency="IDR" locale="id-ID" decimals={0} defaultValue={1250000} />
      <CurrencyInput aria-label="Preis" currency="EUR" locale="de-DE" defaultValue={99.9} />
    </Box>
  ),
  "mention-input": () => <MentionInput aria-label="Comment" people={PEOPLE} defaultValue="Hi @Ayu Pratama, can you check this with @" />,
  "time-picker": () => (
    <Box gap={3}>
      <TimePicker aria-label="Start" defaultValue="14:30" />
      <TimePicker aria-label="End" hour12={false} />
    </Box>
  ),
  "color-picker": () => (
    <Box gap={3}>
      <ColorPicker aria-label="Brand color" defaultValue="#1955ff" presets={COLORS} />
      <ColorPanel defaultValue="#e2840d" presets={COLORS} />
    </Box>
  ),
  "emoji-picker": () => <EmojiPicker onSelect={() => {}} radius="card" border />,
  "people-picker": () => <PeoplePicker aria-label="Reviewers" people={PEOPLE} defaultValue={["ayu", "citra"]} />,
  "country-picker": () => (
    <Box gap={3}>
      <CountryPicker aria-label="Country" defaultValue="ID" suggested={["ID", "SG"]} />
      <CountryPicker aria-label="Country" />
    </Box>
  ),
  rating: () => (
    <Box gap={2}>
      <Rating defaultValue={4} />
      <Rating size="lg" icon="heart" defaultValue={2} />
      <Rating readOnly value={4.3} size="sm" />
    </Box>
  ),
  "inline-edit": () => (
    <Box gap={2}>
      <InlineEdit label="Project name" defaultValue="Website redesign" variant="h3" required />
      <InlineEdit label="Team name" placeholder="Add a name" onSave={() => Promise.reject(new Error("offline"))} />
    </Box>
  ),
  "copy-field": () => (
    <Box gap={3}>
      <CopyField aria-label="Link" value="https://litedesignsystem.vercel.app/docs/components" />
      <CopyField aria-label="API key" value="lite_test_4f9a2c7d1e8b" secret />
    </Box>
  ),
  "rich-text-editor": EditorDemo,
  "signature-pad": () => <SignaturePad />,
  keypad: KeypadDemo,
  "checkbox-tree": () => (
    <CheckboxTree
      aria-label="Permissions"
      defaultValue={["files", "support"]}
      defaultExpanded={["projects"]}
      items={[
        {
          id: "projects",
          label: "Projects",
          children: [
            { id: "files", label: "See files", detail: "3 people" },
            { id: "edit", label: "Edit files", detail: "2 people" },
            { id: "delete", label: "Delete files", detail: "1 person", disabled: true },
          ],
        },
        { id: "billing", label: "Billing", children: [{ id: "invoices", label: "See invoices" }] },
        { id: "support", label: "Contact support" },
      ]}
    />
  ),
  "transfer-list": () => (
    <TransferList
      defaultValue={["name"]}
      items={[
        { id: "name", label: "Name", detail: "Text" },
        { id: "email", label: "Email", detail: "Text" },
        { id: "plan", label: "Plan", detail: "Choice" },
        { id: "joined", label: "Joined", detail: "Date" },
        { id: "id", label: "Customer ID", detail: "Always on", disabled: true },
      ]}
    />
  ),
  "filter-chips": FiltersDemo,
  poll: () => (
    <Box gap={3}>
      <Poll {...QUESTION} />
      <Poll {...QUESTION} defaultValue={["pizza"]} />
    </Box>
  ),
  "split-button": () => (
    <Box gap={3}>
      <SplitButton menu={<DropdownMenuItem>Save as a copy</DropdownMenuItem>}>Save</SplitButton>
      <SplitButton variant="secondary" size="sm" menu={<DropdownMenuItem>Merge later</DropdownMenuItem>}>
        Merge
      </SplitButton>
      <Text variant="caption" color="fgMuted">
        The arrow opens the other ways.
      </Text>
    </Box>
  ),
};
