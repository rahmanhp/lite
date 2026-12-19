// @vitest-environment jsdom
import fs from "node:fs";
import path from "node:path";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ComponentGrid, ComponentTile, PlatformTabs } from "@/components/docs/catalog";
import { PREVIEWS } from "@/components/docs/previews";
import { getDoc } from "@/lib/docs-nav";

afterEach(cleanup);

const PLATFORMS = ["web", "ios", "macos", "android", "windows"] as const;
const mdx = (platform: string) => fs.readFileSync(path.join(process.cwd(), "src/content/docs/components", `${platform}.mdx`), "utf-8");

describe("component catalog", () => {
  it.each(PLATFORMS)("draws every %s tile", (platform) => {
    const keys = [...mdx(platform).matchAll(/preview="([^"]+)"/g)].map(([, key]) => key);
    expect(keys.length).toBeGreaterThan(0);
    for (const key of keys) expect(PREVIEWS[key], key).toBeDefined();
  });

  it.each(PLATFORMS)("lists as many %s tiles as its badge counts", (platform) => {
    const tiles = mdx(platform).match(/<ComponentTile /g)?.length;
    const badge = [getDoc(`components/${platform}`)?.page.badge].flat()[0];
    expect(badge).toBe(`${tiles} components`);
  });

  it.each(PLATFORMS)("links every %s tile to its own ready page, in the order of the sidebar", (platform) => {
    const links = [...mdx(platform).matchAll(/to="([^"]+)"/g)].map(([, to]) => to);
    const tiles = mdx(platform).match(/<ComponentTile /g)?.length;
    const pages = getDoc(`components/${platform}`)?.page.pages?.map((page) => `components/${platform}/${page.slug}`);
    expect(links).toHaveLength(tiles ?? 0);
    expect(links).toEqual(pages);
    for (const key of links) expect(getDoc(key)?.page.ready, key).toBe(true);
  });

  it("hides the drawing from assistive tech and names the tile", () => {
    render(
      <ComponentGrid>
        <ComponentTile name="Toggle" preview="ios/toggle" />
      </ComponentGrid>,
    );
    const item = screen.getByRole("listitem");
    expect(item).toHaveTextContent("Toggle");
    expect(item.querySelector("[aria-hidden='true'][inert]")).not.toBeNull();
    expect(screen.queryByRole("link")).toBeNull();
  });

  it("links the platform pages and marks the current one", () => {
    render(<PlatformTabs current="macos" />);
    const links = screen.getAllByRole("link");
    expect(links).toHaveLength(5);
    expect(screen.getByRole("link", { name: "macOS" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Web" })).not.toHaveAttribute("aria-current");
  });
});
