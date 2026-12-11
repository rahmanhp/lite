// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Calendar } from "../calendar";
import { Checkbox } from "../checkbox";
import { Field, FieldControl, FieldLabel, FieldMessage } from "../field";
import { Input } from "../input";
import { Label } from "../label";
import { RadioGroup, RadioGroupItem } from "../radio-group";
import { Switch } from "../switch";
import { Textarea } from "../textarea";

describe("Label", () => {
  it("marks required with a hidden asterisk and shows a hint", () => {
    const { container } = render(
      <Label required hint="(optional)">
        Email
      </Label>,
    );
    expect(container.querySelector('[aria-hidden="true"]')).toHaveTextContent("*");
    expect(screen.getByText("(optional)")).toBeInTheDocument();
  });
});

describe("Field", () => {
  it("labels the control and links its message", () => {
    render(
      <Field invalid>
        <FieldLabel>Email</FieldLabel>
        <FieldControl>
          <Input />
        </FieldControl>
        <FieldMessage>Enter an email.</FieldMessage>
      </Field>,
    );
    const input = screen.getByRole("textbox", { name: "Email" });
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription("Enter an email.");
  });

  it("disables the control", () => {
    render(
      <Field disabled>
        <FieldLabel>About</FieldLabel>
        <FieldControl>
          <Textarea />
        </FieldControl>
      </Field>,
    );
    expect(screen.getByRole("textbox", { name: "About" })).toBeDisabled();
  });
});

describe("Input", () => {
  it("uses the size and wraps a decorative leading icon", () => {
    const { container } = render(<Input size="lg" aria-label="Search" leadingIcon={<svg />} />);
    expect(screen.getByRole("textbox", { name: "Search" }).className).toContain("h-11");
    expect(container.querySelector('[data-slot="input-group"] [aria-hidden="true"] svg')).not.toBeNull();
  });
});

describe("Checkbox, Radio Group and Switch", () => {
  it("toggles a checkbox and shows mixed", async () => {
    render(
      <>
        <Checkbox aria-label="Terms" />
        <Checkbox aria-label="All" defaultChecked="indeterminate" />
      </>,
    );
    const box = screen.getByRole("checkbox", { name: "Terms" });
    await userEvent.click(box);
    expect(box).toHaveAttribute("aria-checked", "true");
    expect(screen.getByRole("checkbox", { name: "All" })).toHaveAttribute("aria-checked", "mixed");
  });

  it("selects one radio", async () => {
    render(
      <RadioGroup aria-label="Billing" defaultValue="m">
        <RadioGroupItem value="m" aria-label="Monthly" />
        <RadioGroupItem value="y" aria-label="Yearly" />
      </RadioGroup>,
    );
    await userEvent.click(screen.getByRole("radio", { name: "Yearly" }));
    expect(screen.getByRole("radio", { name: "Yearly" })).toBeChecked();
    expect(screen.getByRole("radio", { name: "Monthly" })).not.toBeChecked();
  });

  it("switches on", async () => {
    render(<Switch aria-label="Notifications" size="sm" />);
    const control = screen.getByRole("switch", { name: "Notifications" });
    await userEvent.click(control);
    expect(control).toBeChecked();
    expect(control.className).toContain("w-7");
  });
});

describe("Calendar", () => {
  it("offers month and year dropdowns with the dropdown caption", async () => {
    render(
      <Calendar mode="single" captionLayout="dropdown" startMonth={new Date(2020, 0)} endMonth={new Date(2030, 11)} defaultMonth={new Date(2026, 2)} />,
    );
    const [month, year] = screen.getAllByRole("combobox");
    expect(month).toHaveValue("2");
    expect(year).toHaveValue("2026");
    await userEvent.selectOptions(year, "2028");
    expect(screen.getByRole("grid")).toHaveAccessibleName(/March 2028/);
  });
});
