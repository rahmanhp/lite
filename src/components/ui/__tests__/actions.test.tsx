// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { cn } from "@/lib/cn";
import { Button } from "../button";
import { ButtonGroup, ButtonGroupItem } from "../button-group";
import { IconButton } from "../icon-button";
import { Link } from "../link";
import { Toggle } from "../toggle";
import { ToggleGroup, ToggleGroupItem } from "../toggle-group";

describe("cn", () => {
  it("lets a later Lite utility win over one of the same kind", () => {
    expect(cn("text-small text-fg", "text-body")).toBe("text-fg text-body");
    expect(cn("bg-primary", "bg-danger")).toBe("bg-danger");
    expect(cn("rounded-md", "rounded-lg")).toBe("rounded-lg");
  });
});

describe("Button", () => {
  it("is a type=button with the primary md style by default", () => {
    render(<Button>Save</Button>);
    const button = screen.getByRole("button", { name: "Save" });
    expect(button).toHaveAttribute("type", "button");
    expect(button.className).toContain("bg-primary");
    expect(button.className).toContain("h-9");
  });

  it("renders its child with the button style when asChild", () => {
    render(
      <Button asChild variant="secondary" size="lg">
        <a href="https://example.com/docs">Docs</a>
      </Button>,
    );
    const link = screen.getByRole("link", { name: "Docs" });
    expect(link).toHaveAttribute("href", "https://example.com/docs");
    expect(link).not.toHaveAttribute("type");
    expect(link.className).toContain("border-line");
    expect(link.className).toContain("h-11");
  });
});

describe("IconButton", () => {
  it("is named by its aria-label", () => {
    render(
      <IconButton aria-label="Close" size="sm">
        <svg />
      </IconButton>,
    );
    expect(screen.getByRole("button", { name: "Close" }).className).toContain("size-8");
  });
});

describe("Link", () => {
  it("uses the muted tone", () => {
    render(
      <Link href="/" tone="muted">
        Home
      </Link>,
    );
    expect(screen.getByRole("link", { name: "Home" }).className).toContain("text-fg-muted");
  });
});

describe("Toggle", () => {
  it("switches aria-pressed on click", async () => {
    render(<Toggle>Bold</Toggle>);
    const toggle = screen.getByRole("button", { name: "Bold" });
    expect(toggle).toHaveAttribute("aria-pressed", "false");
    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-pressed", "true");
  });
});

describe("ToggleGroup", () => {
  it("keeps one option selected and passes its size to the items", async () => {
    render(
      <ToggleGroup type="single" size="lg" defaultValue="a" aria-label="View">
        <ToggleGroupItem value="a">List</ToggleGroupItem>
        <ToggleGroupItem value="b">Board</ToggleGroupItem>
      </ToggleGroup>,
    );
    const board = screen.getByRole("radio", { name: "Board" });
    expect(board.className).toContain("px-4");
    await userEvent.click(board);
    expect(board).toHaveAttribute("aria-checked", "true");
    expect(screen.getByRole("radio", { name: "List" })).toHaveAttribute("aria-checked", "false");
  });
});

describe("ButtonGroup", () => {
  it("is a labeled group of buttons", () => {
    render(
      <ButtonGroup aria-label="Range" size="sm">
        <ButtonGroupItem aria-pressed>Day</ButtonGroupItem>
        <ButtonGroupItem>Week</ButtonGroupItem>
      </ButtonGroup>,
    );
    expect(screen.getByRole("group", { name: "Range" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Day" }).className).toContain("px-3");
  });
});
