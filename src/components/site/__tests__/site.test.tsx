// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ComingSoon } from "@/components/site/coming-soon";
import { DocsSidebar } from "@/components/site/docs-sidebar";
import { ThemeToggle } from "@/components/site/theme-toggle";
import type { NavGroup } from "@/lib/docs-nav";

afterEach(cleanup);

vi.mock("next/navigation", () => ({ usePathname: () => "/get-started/overview" }));

const GROUPS: NavGroup[] = [
  {
    slug: "get-started",
    label: "Get Started",
    href: "/get-started/overview",
    items: [
      { label: "Overview", href: "/get-started/overview", items: [] },
      { label: "Design", href: "/get-started/design", items: [] },
    ],
  },
  { slug: "foundations", label: "Foundations", href: "/foundations/color", items: [{ label: "Color", href: "/foundations/color", items: [] }] },
];

describe("ComingSoon (production until the full release)", () => {
  it("shows the hero line and the coming-soon badge, with no form", () => {
    const { container } = render(<ComingSoon />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Design and build light, clear products for every screen.");
    expect(screen.getByText("Coming soon")).toBeInTheDocument();
    expect(container.querySelector("form")).toBeNull();
  });
});

describe("DocsSidebar", () => {
  it("opens the current section, marks the page and filters by name", async () => {
    const user = userEvent.setup();
    render(<DocsSidebar groups={GROUPS} />);
    expect(screen.getByRole("link", { name: "Overview" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("button", { name: "Get Started" })).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("button", { name: "Foundations" })).toHaveAttribute("aria-expanded", "false");

    await user.type(screen.getByRole("searchbox", { name: "Find a page" }), "col");
    expect(screen.getByRole("link", { name: "Color" })).toBeVisible();
    expect(screen.queryByRole("link", { name: "Overview" })).toBeNull();

    await user.clear(screen.getByRole("searchbox"));
    await user.type(screen.getByRole("searchbox"), "zzz");
    expect(screen.getByText("No pages match.")).toBeInTheDocument();
  });

  it("focuses Find a page with /", async () => {
    const user = userEvent.setup();
    render(<DocsSidebar groups={GROUPS} />);
    const input = screen.getByRole("searchbox");
    // jsdom has no layout, so tell the sidebar the field is visible.
    Object.defineProperty(input, "offsetParent", { get: () => document.body });
    await user.keyboard("/");
    expect(input).toHaveFocus();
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
