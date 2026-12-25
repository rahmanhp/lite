// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CheckboxTree } from "../checkbox-tree";
import { ColorPicker } from "../color-picker";
import { CopyField } from "../copy-field";
import { countryOfNumber } from "../countries";
import { CountryPicker } from "../country-picker";
import { CurrencyInput } from "../currency-input";
import { DropdownMenuItem } from "../dropdown-menu";
import { EmojiPicker } from "../emoji-picker";
import { FilterChip, FilterChipMenu, FilterChips } from "../filter-chips";
import { InlineEdit } from "../inline-edit";
import { Keypad } from "../keypad";
import { MentionInput } from "../mention-input";
import { NumberInput } from "../number-input";
import { PasswordInput } from "../password-input";
import { PeoplePicker } from "../people-picker";
import { PhoneInput } from "../phone-input";
import { Poll } from "../poll";
import { Rating } from "../rating";
import { SearchInput } from "../search-input";
import { SignaturePad } from "../signature-pad";
import { SplitButton } from "../split-button";
import { TagInput } from "../tag-input";
import { TimePicker } from "../time-picker";
import { TransferList } from "../transfer-list";

// jsdom has no layout: Radix menus only need these to exist.
Element.prototype.scrollIntoView ??= () => undefined;
Element.prototype.hasPointerCapture ??= () => false;
Element.prototype.scrollTo ??= () => undefined;
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

afterEach(cleanup);

const PEOPLE = [
  { id: "ayu", name: "Ayu Pratama", detail: "Design" },
  { id: "budi", name: "Budi Santoso", detail: "Engineering" },
];

describe("NumberInput", () => {
  it("steps with the keys and stays inside its range", async () => {
    const onValueChange = vi.fn();
    render(<NumberInput aria-label="Guests" defaultValue={2} min={1} max={3} onValueChange={onValueChange} />);
    const field = screen.getByRole("spinbutton", { name: "Guests" });
    await userEvent.click(field);
    await userEvent.keyboard("{ArrowUp}{ArrowUp}");
    expect(onValueChange).toHaveBeenLastCalledWith(3);
    expect(field).toHaveAttribute("aria-valuenow", "3");
    expect(screen.getByRole("button", { name: "Increase", hidden: true })).toBeDisabled();
    await userEvent.keyboard("{Home}");
    expect(onValueChange).toHaveBeenLastCalledWith(1);
  });

  it("adds decimals without rounding errors, and can be empty", async () => {
    const onValueChange = vi.fn();
    render(<NumberInput aria-label="Weight" defaultValue={0.2} step={0.1} onValueChange={onValueChange} />);
    const field = screen.getByRole("spinbutton");
    await userEvent.click(field);
    await userEvent.keyboard("{ArrowUp}");
    expect(onValueChange).toHaveBeenLastCalledWith(0.3);
    await userEvent.clear(field);
    await userEvent.tab();
    expect(onValueChange).toHaveBeenLastCalledWith(null);
  });
});

describe("PasswordInput", () => {
  it("shows the password and ticks off the rules", async () => {
    render(<PasswordInput aria-label="Password" rules={[{ label: "8 characters", pattern: ".{8,}" }, { label: "A number", pattern: "\\d" }]} />);
    const field = screen.getByLabelText("Password");
    expect(field).toHaveAttribute("type", "password");
    expect(field).toHaveAttribute("autocomplete", "new-password");
    await userEvent.type(field, "abc1");
    const [length, number] = screen.getAllByRole("listitem");
    expect(length).toHaveTextContent("Not met");
    expect(number).not.toHaveTextContent("Not met");
    await userEvent.click(screen.getByRole("button", { name: "Show password" }));
    expect(field).toHaveAttribute("type", "text");
  });
});

describe("SearchInput", () => {
  it("searches with Enter, clears with Escape and opens with its shortcut", async () => {
    const onSearch = vi.fn();
    render(<SearchInput aria-label="Search orders" shortcut="s" onSearch={onSearch} />);
    const field = screen.getByRole("searchbox", { name: "Search orders" });
    await userEvent.keyboard("s");
    expect(field).toHaveFocus();
    expect(field).toHaveValue("");
    await userEvent.keyboard("sofa{Enter}");
    expect(onSearch).toHaveBeenCalledWith("sofa");
    await userEvent.keyboard("{Escape}");
    expect(field).toHaveValue("");
    expect(field).toHaveFocus();
  });
});

describe("TagInput", () => {
  it("adds, splits a paste, refuses doubles and removes from the keyboard", async () => {
    const onValueChange = vi.fn();
    render(<TagInput aria-label="Labels" onValueChange={onValueChange} />);
    const field = screen.getByRole("textbox", { name: "Labels" });
    await userEvent.type(field, "Design{Enter}");
    expect(onValueChange).toHaveBeenLastCalledWith(["Design"]);
    await userEvent.paste("Website, Mobile\nDesign");
    expect(onValueChange).toHaveBeenLastCalledWith(["Design", "Website", "Mobile"]);
    await userEvent.keyboard("{Backspace}");
    expect(screen.getByRole("button", { name: "Remove Mobile" })).toHaveFocus();
    await userEvent.keyboard("{Backspace}");
    expect(onValueChange).toHaveBeenLastCalledWith(["Design", "Website"]);
  });
});

describe("PhoneInput", () => {
  it("gives the full number, without the 0 people dial at home", async () => {
    const onValueChange = vi.fn();
    render(<PhoneInput aria-label="Phone" defaultCountry="ID" onValueChange={onValueChange} />);
    const field = screen.getByRole("textbox", { name: "Phone" });
    await userEvent.type(field, "08123456789");
    expect(onValueChange).toHaveBeenLastCalledWith("+628123456789");
    await userEvent.clear(field);
    await userEvent.paste("+65 8123 4567");
    expect(onValueChange).toHaveBeenLastCalledWith("+6581234567");
    expect(screen.getByRole("button", { name: /Singapore/ })).toBeInTheDocument();
  });

  it("finds the country with the longest calling code", () => {
    expect(countryOfNumber("+62812")?.code).toBe("ID");
    expect(countryOfNumber("+14155550100")?.code).toBe("US");
  });
});

describe("CurrencyInput", () => {
  it("groups the amount as the country does", async () => {
    const onValueChange = vi.fn();
    render(<CurrencyInput aria-label="Price" currency="IDR" locale="id-ID" decimals={0} onValueChange={onValueChange} />);
    const field = screen.getByRole("textbox", { name: "Price" });
    await userEvent.type(field, "1250000");
    expect(field).toHaveValue("1.250.000");
    expect(onValueChange).toHaveBeenLastCalledWith(1250000);
    await userEvent.clear(field);
    expect(onValueChange).toHaveBeenLastCalledWith(null);
  });
});

describe("MentionInput", () => {
  it("offers people after an @ and puts the name in the text", async () => {
    const onValueChange = vi.fn();
    render(<MentionInput aria-label="Comment" people={PEOPLE} onValueChange={onValueChange} />);
    const field = screen.getByRole("textbox", { name: "Comment" });
    await userEvent.type(field, "Hi @bud");
    expect(screen.getByRole("option", { name: /Budi Santoso/ })).toBeInTheDocument();
    await userEvent.keyboard("{Enter}");
    expect(field).toHaveValue("Hi @Budi Santoso ");
    expect(onValueChange).toHaveBeenLastCalledWith("Hi @Budi Santoso ", ["budi"]);
    await userEvent.type(field, "me@example");
    expect(screen.queryByRole("option")).not.toBeInTheDocument();
  });
});

describe("TimePicker", () => {
  it("goes on to the next part and gives a 24-hour value", async () => {
    const onValueChange = vi.fn();
    render(<TimePicker aria-label="Start" onValueChange={onValueChange} />);
    await userEvent.click(screen.getByRole("spinbutton", { name: /Hour/ }));
    await userEvent.keyboard("230");
    await userEvent.keyboard("p");
    expect(onValueChange).toHaveBeenLastCalledWith("14:30");
  });
});

describe("ColorPicker", () => {
  it("takes a code, a preset and the arrow keys", async () => {
    const onValueChange = vi.fn();
    render(<ColorPicker aria-label="Brand" defaultValue="#1955ff" presets={["#00843b"]} onValueChange={onValueChange} />);
    await userEvent.click(screen.getByRole("button", { name: /Brand/ }));
    const hex = screen.getByRole("textbox", { name: "Hex code" });
    await userEvent.clear(hex);
    await userEvent.type(hex, "f00{Enter}");
    expect(onValueChange).toHaveBeenLastCalledWith("#ff0000");
    await userEvent.click(within(screen.getByRole("group", { name: "Presets" })).getByRole("button"));
    expect(onValueChange).toHaveBeenLastCalledWith("#00843b");
    screen.getByRole("slider", { name: "Hue" }).focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(onValueChange.mock.lastCall?.[0]).not.toBe("#00843b");
  });
});

describe("EmojiPicker", () => {
  it("finds an emoji by name and picks it with Enter", async () => {
    const onSelect = vi.fn();
    render(<EmojiPicker onSelect={onSelect} />);
    await userEvent.type(screen.getByRole("combobox", { name: "Search emoji" }), "pizza");
    await userEvent.keyboard("{Enter}");
    expect(onSelect).toHaveBeenCalledWith("🍕");
  });
});

describe("PeoplePicker", () => {
  it("adds and removes people from the keyboard", async () => {
    const onValueChange = vi.fn();
    render(<PeoplePicker aria-label="Invite" people={PEOPLE} onValueChange={onValueChange} />);
    await userEvent.type(screen.getByRole("combobox", { name: "Invite" }), "bud{Enter}");
    expect(onValueChange).toHaveBeenLastCalledWith(["budi"]);
    await userEvent.keyboard("{Backspace}{Backspace}");
    expect(onValueChange).toHaveBeenLastCalledWith([]);
  });

  it("replaces the person when only one is allowed", async () => {
    const onValueChange = vi.fn();
    render(<PeoplePicker aria-label="Assignee" max={1} defaultValue={["ayu"]} people={PEOPLE} onValueChange={onValueChange} />);
    await userEvent.type(screen.getByRole("combobox"), "bud{Enter}");
    expect(onValueChange).toHaveBeenLastCalledWith(["budi"]);
  });
});

describe("CountryPicker", () => {
  it("finds a country without its accents", async () => {
    const onValueChange = vi.fn();
    render(<CountryPicker aria-label="Country" onValueChange={onValueChange} />);
    await userEvent.click(screen.getByRole("button", { name: /Country/ }));
    await userEvent.type(screen.getByRole("combobox"), "cote d{Enter}");
    expect(onValueChange).toHaveBeenCalledWith("CI");
  });
});

describe("Rating", () => {
  it("gives a score and takes it back", async () => {
    const onValueChange = vi.fn();
    render(<Rating aria-label="Meal" onValueChange={onValueChange} />);
    await userEvent.click(screen.getByRole("radio", { name: "4 of 5" }));
    expect(onValueChange).toHaveBeenLastCalledWith(4);
    await userEvent.click(screen.getByRole("radio", { name: "4 of 5" }));
    expect(onValueChange).toHaveBeenLastCalledWith(0);
  });

  it("reads an average as one picture", () => {
    render(<Rating readOnly value={4.3} />);
    expect(screen.getByRole("img")).toHaveAccessibleName(/4\.3 out of 5/);
  });
});

describe("InlineEdit", () => {
  it("saves with Enter, cancels with Escape and stays open after an error", async () => {
    const onSave = vi.fn();
    render(<InlineEdit label="Name" defaultValue="Old" required onSave={onSave} />);
    await userEvent.click(screen.getByRole("button", { name: /Edit Name/ }));
    await userEvent.keyboard("New{Escape}");
    expect(onSave).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: /Old/ }));
    await userEvent.keyboard("New{Enter}");
    expect(onSave).toHaveBeenCalledWith("New");
    await waitFor(() => expect(screen.getByRole("button", { name: /New/ })).toHaveFocus());
    onSave.mockRejectedValueOnce(new Error("offline"));
    await userEvent.click(screen.getByRole("button", { name: /New/ }));
    await userEvent.keyboard("Newer{Enter}");
    expect(await screen.findByText(/was not saved/)).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Name" })).toHaveValue("Newer");
  });
});

describe("CopyField", () => {
  it("copies the real text of a hidden key", async () => {
    const user = userEvent.setup();
    render(<CopyField aria-label="API key" secret value="key-123" />);
    expect(screen.getByLabelText("API key")).not.toHaveValue("key-123");
    await user.click(screen.getByRole("button", { name: "Copy" }));
    expect(await navigator.clipboard.readText()).toBe("key-123");
    expect(screen.getByRole("status")).toHaveTextContent("Copied");
    await user.click(screen.getByRole("button", { name: "Show" }));
    expect(screen.getByLabelText("API key")).toHaveValue("key-123");
  });
});

describe("SignaturePad", () => {
  it("makes an SVG of a typed name, with its special characters escaped", async () => {
    const onValueChange = vi.fn();
    render(<SignaturePad onValueChange={onValueChange} />);
    await userEvent.click(screen.getByRole("radio", { name: "Type" }));
    await userEvent.type(screen.getByRole("textbox", { name: "Your full name" }), "Ayu <b>");
    const svg = onValueChange.mock.lastCall?.[0] as string;
    expect(svg).toMatch(/^<svg/);
    expect(svg).toContain("Ayu &#60;b&#62;");
    await userEvent.click(screen.getByRole("button", { name: "Clear" }));
    expect(onValueChange).toHaveBeenLastCalledWith(null);
  });
});

describe("Keypad", () => {
  it("fills a code from the buttons and the keyboard, and stops at its length", async () => {
    const onComplete = vi.fn();
    render(<Keypad aria-label="PIN" length={4} onComplete={onComplete} />);
    await userEvent.click(screen.getByRole("button", { name: "1" }));
    await userEvent.keyboard("29{Backspace}345");
    expect(onComplete).toHaveBeenCalledExactlyOnceWith("1234");
    expect(screen.getByRole("status")).toHaveTextContent("4 of 4 digits entered");
  });
});

describe("CheckboxTree", () => {
  const items = [{ id: "a", label: "Files", children: [{ id: "b", label: "See" }, { id: "c", label: "Edit" }] }];

  it("checks a branch, shows a part of it as mixed, and opens with the arrow keys", async () => {
    const onValueChange = vi.fn();
    render(<CheckboxTree aria-label="Rights" items={items} defaultValue={["b"]} onValueChange={onValueChange} />);
    const files = screen.getByRole("treeitem", { name: /Files/ });
    expect(files).toHaveAttribute("aria-checked", "mixed");
    act(() => files.focus());
    await userEvent.keyboard("{ArrowRight}{ArrowDown}");
    expect(screen.getByRole("treeitem", { name: "See" })).toHaveFocus();
    await userEvent.keyboard("{ArrowLeft} ");
    expect(onValueChange).toHaveBeenLastCalledWith(["b", "c"]);
  });
});

describe("TransferList", () => {
  it("moves what is selected and says so", async () => {
    const onValueChange = vi.fn();
    render(<TransferList items={[{ id: "a", label: "Name" }, { id: "b", label: "Email" }]} onValueChange={onValueChange} />);
    await userEvent.click(screen.getByRole("option", { name: "Email" }));
    await userEvent.click(screen.getByRole("button", { name: "Move selected to Chosen" }));
    expect(onValueChange).toHaveBeenLastCalledWith(["b"]);
    expect(within(screen.getByRole("listbox", { name: "Chosen" })).getByRole("option", { name: "Email" })).toBeInTheDocument();
    expect(screen.getByText("1 moved to Chosen")).toBeInTheDocument();
  });
});

describe("FilterChips", () => {
  it("turns filters on and shows the values of a menu", async () => {
    const onPressedChange = vi.fn();
    const onClear = vi.fn();
    render(
      <FilterChips aria-label="Filters" onClear={onClear}>
        <FilterChip onPressedChange={onPressedChange}>Late</FilterChip>
        <FilterChipMenu label="Status" options={[{ value: "open", label: "Open" }, { value: "done", label: "Done" }]} />
      </FilterChips>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Late" }));
    expect(onPressedChange).toHaveBeenCalledWith(true);
    expect(screen.getByRole("button", { name: "Late" })).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(screen.getByRole("button", { name: "Status" }));
    await userEvent.click(screen.getByRole("menuitemcheckbox", { name: "Open" }));
    await userEvent.keyboard("{Escape}");
    expect(screen.getByRole("button", { name: /Status.*Open/ })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Clear all" }));
    expect(onClear).toHaveBeenCalled();
  });
});

describe("Poll", () => {
  const options = [{ id: "a", label: "Pizza", votes: 1 }, { id: "b", label: "Noodles", votes: 2 }];

  it("shows the results only after the vote, with the vote in them", async () => {
    const onVote = vi.fn();
    render(<Poll question="Lunch?" options={options} onVote={onVote} />);
    expect(screen.queryByText(/%/)).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("radio", { name: "Pizza" }));
    await userEvent.click(screen.getByRole("button", { name: "Vote" }));
    expect(onVote).toHaveBeenCalledWith(["a"]);
    expect(screen.getAllByText("50%")).toHaveLength(2);
    expect(screen.getByText("4 votes")).toBeInTheDocument();
    expect(screen.getByRole("form", { name: "Lunch?" })).toHaveFocus();
  });
});

describe("SplitButton", () => {
  it("runs its action, and opens the other ones", async () => {
    const onClick = vi.fn();
    const onSelect = vi.fn();
    render(
      <SplitButton onClick={onClick} menu={<DropdownMenuItem onSelect={onSelect}>Save as a copy</DropdownMenuItem>}>
        Save
      </SplitButton>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(onClick).toHaveBeenCalledTimes(1);
    await userEvent.click(screen.getByRole("button", { name: "More options" }));
    await userEvent.click(screen.getByRole("menuitem", { name: "Save as a copy" }));
    expect(onSelect).toHaveBeenCalled();
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
