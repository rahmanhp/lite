// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DocsSidebar } from "@/components/site/docs-sidebar";
import { ThemeToggle } from "@/components/site/theme-toggle";
import { findPages } from "@/components/site/site-search";

afterEach(() => {
  cleanup();
  localStorage.clear();
});

const at = vi.hoisted(() => ({ pathname: "/foundations", push: vi.fn() }));
vi.mock("next/navigation", () => ({ usePathname: () => at.pathname, useRouter: () => ({ push: at.push }) }));

describe("DocsSidebar", () => {
  it("opens the current section, marks the page and filters by name", async () => {
    at.pathname = "/foundations";
    const user = userEvent.setup();
    render(<DocsSidebar />);
    expect(screen.getByRole("link", { name: "Foundations" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("button", { name: "Show Foundations" })).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("button", { name: "Show Tools" })).toHaveAttribute("aria-expanded", "false");

    await user.type(screen.getByRole("searchbox", { name: "Find a page" }), "elev");
    expect(screen.getByRole("link", { name: "Elevation" })).toBeVisible();
    expect(screen.queryByRole("link", { name: "Color" })).toBeNull();

    await user.clear(screen.getByRole("searchbox"));
    await user.type(screen.getByRole("searchbox"), "zzz");
    expect(screen.getByText("No pages match.")).toBeInTheDocument();
  });

  it("lists the components of the platform of the page and remembers it", () => {
    at.pathname = "/android/components/actions/button";
    const { unmount } = render(<DocsSidebar />);
    expect(screen.getByRole("combobox", { name: "Platform" })).toHaveTextContent("Android");
    expect(screen.getByRole("link", { name: "Button" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Actions" })).toHaveAttribute("href", "/android/components/actions");
    unmount();
    at.pathname = "/foundations";
    render(<DocsSidebar />);
    expect(screen.getByRole("link", { name: /^Components/ })).toHaveAttribute("href", "/android/components");
  });

  it("focuses Find a page with /", async () => {
    const user = userEvent.setup();
    render(<DocsSidebar />);
    const input = screen.getByRole("searchbox");
    // jsdom has no layout, so tell the sidebar the field is visible.
    Object.defineProperty(input, "offsetParent", { get: () => document.body });
    await user.keyboard("/");
    expect(input).toHaveFocus();
  });
});

describe("search", () => {
  it("puts the page of the picked platform first", () => {
    expect(findPages("button", "web", null)[0].href).toBe("/web/components/actions/button");
    expect(findPages("button", "ios", null)[0].href).toBe("/ios/components/actions/button");
    expect(findPages("sign in", "macos", null)[0].href).toBe("/macos/blocks/authentication/sign-in");
    expect(findPages("color", "web", null)[0].href).toBe("/foundations/color");
  });

  it("finds the sections inside a page, and nothing for nonsense", () => {
    const sections = { "/web/components/actions/button": [{ id: "loading-state", label: "Loading state" }] };
    expect(findPages("loading state", "web", sections).map((one) => one.href)).toContain("/web/components/actions/button#loading-state");
    expect(findPages("zzzzqq", "web", sections)).toEqual([]);
  });
});

describe("ThemeToggle", () => {
  it("switches the theme and remembers it", async () => {
    window.matchMedia = vi.fn().mockReturnValue({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() }) as unknown as typeof window.matchMedia;
    const user = userEvent.setup();
    render(<ThemeToggle />);
    await user.click(screen.getByRole("button"));
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(localStorage.getItem("liteds:theme")).toBe("dark");
    await user.click(screen.getByRole("button"));
    expect(document.documentElement.dataset.theme).toBe("light");
  });
});
