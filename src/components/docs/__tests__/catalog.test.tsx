// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Categories, EntryTiles } from "@/components/docs/catalog";
import { PlatformTabs } from "@/components/docs/platform-tabs";
import { PREVIEWS } from "@/components/docs/previews";
import { categoriesOf, getDoc, READY_DOCS } from "@/lib/docs-nav";
import { drawingOf } from "@/lib/platforms";

vi.mock("next/navigation", () => ({ usePathname: () => "/macos/components", useRouter: () => ({ push: vi.fn() }) }));
afterEach(cleanup);

describe("component catalog", () => {
  it("has a drawing of every component", () => {
    for (const entry of READY_DOCS.filter((one) => one.kind === "component")) {
      const key = `${drawingOf(entry.platform!)}/${entry.slug}`;
      expect(PREVIEWS[key], key).toBeDefined();
    }
  });

  it("hides the drawing from assistive tech and names the tile", () => {
    render(<EntryTiles entries={[getDoc("components/ios/toggle")!]} />);
    const link = screen.getByRole("link", { name: "Toggle" });
    expect(link).toHaveAttribute("href", "/ios/components/forms/toggle");
    expect(link.querySelector("[aria-hidden='true'][inert]")).not.toBeNull();
  });

  it("opens a category in place, and its name leads to its page", async () => {
    const user = userEvent.setup();
    render(<Categories platform="web" kind="blocks" />);
    const [first, second] = categoriesOf("web", "blocks");
    expect(screen.getByRole("button", { name: `Show ${first.entry.label}` })).toHaveAttribute("aria-expanded", "true");
    expect(screen.queryByRole("link", { name: second.pages[0].label })).toBeNull();
    await user.click(screen.getByRole("button", { name: `Show ${second.entry.label}` }));
    expect(screen.getByRole("link", { name: second.pages[0].label })).toHaveAttribute("href", second.pages[0].href);
    expect(screen.getByRole("link", { name: second.entry.label })).toHaveAttribute("href", second.entry.href);
  });

  it("links the same page on every platform and marks the current one", () => {
    render(<PlatformTabs href="/macos/components/actions/button" />);
    const tabs = within(screen.getByRole("navigation", { name: "Platforms" }));
    expect(tabs.getAllByRole("link")).toHaveLength(6);
    expect(tabs.getByRole("link", { name: "macOS" })).toHaveAttribute("aria-current", "page");
    expect(tabs.getByRole("link", { name: "Web" })).toHaveAttribute("href", "/web/components/actions/button");
    expect(tabs.getByRole("link", { name: "Web" })).not.toHaveAttribute("aria-current");
  });
});
