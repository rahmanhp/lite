// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { NavDrawer, NavDrawerTrigger } from "../nav-drawer";
import { PageNav } from "../page-nav";

afterEach(cleanup);

beforeAll(() => {
  window.matchMedia ??= ((query: string) => ({
    matches: false,
    media: query,
    addEventListener() {},
    removeEventListener() {},
  })) as unknown as typeof window.matchMedia;
});

const ITEMS = [
  { id: "one", label: "One" },
  { id: "two", label: "Two" },
];

describe("Page Nav", () => {
  it("marks the first section and opens the floating list", async () => {
    render(<PageNav items={ITEMS} label="On this page" />);
    const button = screen.getByRole("button", { name: /On this page/ });
    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(button).toHaveTextContent("One");
    const current = document.querySelectorAll('[aria-current="location"]');
    expect(current).toHaveLength(2);
    expect(current[0]).toHaveTextContent("One");

    await userEvent.click(button);
    expect(button).toHaveAttribute("aria-expanded", "true");
    await userEvent.keyboard("{Escape}");
    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(button).toHaveFocus();
  });
});

function Drawer() {
  const [open, setOpen] = useState(false);
  return (
    <NavDrawer
      open={open}
      onOpenChange={setOpen}
      title="Docs"
      trigger={<NavDrawerTrigger>Menu</NavDrawerTrigger>}
    >
      <a href="#next">Next page</a>
    </NavDrawer>
  );
}

describe("Nav Drawer", () => {
  it("opens as a named dialog and closes when a link is picked", async () => {
    render(<Drawer />);
    await userEvent.click(screen.getByRole("button", { name: "Menu" }));
    expect(screen.getByRole("dialog", { name: "Docs" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("link", { name: "Next page" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
