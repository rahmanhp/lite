import { describe, expect, it } from "vitest";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { getCurrentRelease } from "@/lib/release";

describe("sitemap", () => {
  it("lists the home page and every ready docs page, with the live release's date from CHANGELOG.md", () => {
    const { isoDate } = getCurrentRelease();
    const entries = sitemap();
    const urls = entries.map((entry) => entry.url);
    expect(urls[0]).toBe("https://litedesignsystem.vercel.app");
    expect(urls).toContain("https://litedesignsystem.vercel.app/get-started/overview");
    for (const entry of entries) {
      expect(new Date(entry.lastModified!).toISOString()).toBe(new Date(`${isoDate}T00:00:00Z`).toISOString());
    }
  });

  it("is the same on every build", () => {
    expect(sitemap().map((entry) => String(entry.lastModified))).toEqual(sitemap().map((entry) => String(entry.lastModified)));
  });
});

describe("robots", () => {
  it("blocks previews and allows production", () => {
    const original = process.env.VERCEL_ENV;
    process.env.VERCEL_ENV = "preview";
    expect(robots().rules).toEqual({ userAgent: "*", disallow: "/" });
    process.env.VERCEL_ENV = "production";
    expect(robots()).toMatchObject({ sitemap: "https://litedesignsystem.vercel.app/sitemap.xml" });
    process.env.VERCEL_ENV = original;
  });
});
