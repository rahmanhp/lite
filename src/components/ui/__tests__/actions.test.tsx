// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cn } from "@/lib/cn";
import { Button } from "../button";
import { ButtonGroup, ButtonGroupItem } from "../button-group";
import { IconButton } from "../icon-button";
import { DropdownMenuItem } from "../dropdown-menu";
import { Link } from "../link";
import { SplitButton } from "../split-button";
import { Toggle } from "../toggle";
import { ToggleGroup, ToggleGroupItem } from "../toggle-group";

afterEach(() => {
  cleanup();
  // An open menu turns the page off for the pointer; a test that ends with one gives it back.
  document.body.style.pointerEvents = "";
});

describe("cn", () => {
  it("lets a later Lite utility win over one of the same kind", () => {
    expect(cn("text-small text-fg", "text-body")).toBe("text-fg text-body");
    expect(cn("bg-primary", "bg-danger")).toBe("bg-danger");
    expect(cn("rounded-md", "rounded-lg")).toBe("rounded-lg");
  });
});

describe("SplitButton", () => {
  it("opens and closes its menu from outside", async () => {
    const onOpenChange = vi.fn();
    const menu = <DropdownMenuItem>Save as a copy</DropdownMenuItem>;
    const { rerender } = render(<SplitButton menu={menu} open={false} onOpenChange={onOpenChange}>Save</SplitButton>);
    await userEvent.click(screen.getByRole("button", { name: "More options" }));
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(screen.queryByRole("menu")).toBeNull();
    rerender(<SplitButton menu={menu} open onOpenChange={onOpenChange}>Save</SplitButton>);
    expect(screen.getByRole("menuitem", { name: "Save as a copy" })).toBeInTheDocument();
  });

  it("stops both parts while loading", () => {
    render(<SplitButton menu={null} loading>Save</SplitButton>);
    for (const button of screen.getAllByRole("button")) expect(button).toBeDisabled();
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

  it("takes no clicks while loading, and keeps its name", async () => {
    const onClick = vi.fn();
    render(<Button loading onClick={onClick}>Save</Button>);
    const button = screen.getByRole("button", { name: "Save" });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("aria-busy", "true");
    await userEvent.click(button, { pointerEventsCheck: 0 });
    expect(onClick).not.toHaveBeenCalled();
  });

  it("marks a loading link as disabled for assistive tech", () => {
    render(
      <Button asChild loading>
        <a href="https://example.com/docs">Docs</a>
      </Button>,
    );
    expect(screen.getByRole("link", { name: "Docs" })).toHaveAttribute("aria-disabled", "true");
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
