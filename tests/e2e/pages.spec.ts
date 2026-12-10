import { expect, test } from "@playwright/test";
import { ROUTES, openPage } from "./helpers";

const INDEXNOW_KEY = "5ca681ef0edb2a2edeac7f938cd55cd6";

for (const path of ROUTES) {
  test(`${path} has a title, one H1, canonical, JSON-LD, English lang and no page errors`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await openPage(page, path);
    await expect(page).toHaveTitle(/Lite Design System/);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://litedesignsystem.vercel.app");
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /design system/i);
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /opengraph-image/);
    const jsonLd = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent()) ?? "{}");
    expect(jsonLd["@graph"].map((node: { "@type": string }) => node["@type"])).toEqual(["Organization", "WebSite"]);
    expect(errors).toEqual([]);
  });
}

test("the home page tells what is coming and links to the Lite ecosystem", async ({ page }) => {
  await openPage(page, "/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Design and build light, clear products for every screen.");
  await expect(page.getByText("Coming soon", { exact: true })).toBeVisible();
  await expect(page.locator("form")).toHaveCount(0);
  await expect(page.getByRole("img", { name: "Lite" }).first()).toBeVisible();
  const liteIcons = page.getByRole("link", { name: /Lite Icons/ });
  await expect(liteIcons).toHaveAttribute("href", "https://liteicons.vercel.app");
  await expect(liteIcons).toHaveAttribute("target", "_blank");
  await expect(page.getByText(/© \d{4} Lite Design System · Created by Rahman Haryanto/)).toBeVisible();
});

test("robots, sitemap, manifest, icon and share image are served", async ({ request }) => {
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain("Sitemap: https://litedesignsystem.vercel.app/sitemap.xml");
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain("<loc>https://litedesignsystem.vercel.app</loc>");
  expect(sitemap).toMatch(/<lastmod>\d{4}-\d{2}-\d{2}/);
  const manifest = await (await request.get("/manifest.webmanifest")).json();
  expect(manifest).toMatchObject({ name: "Lite Design System", short_name: "Lite", lang: "en" });
  expect(manifest.icons.map((icon: { src: string }) => icon.src)).toEqual(["/icon.svg", "/icon-192.png", "/icon-512.png", "/icon-maskable-512.png"]);
  for (const path of ["/icon.svg", "/apple-icon.png", "/icon-192.png", "/icon-512.png", "/icon-maskable-512.png"]) {
    expect((await request.get(path)).ok(), path).toBe(true);
  }
  const og = await request.get("/opengraph-image");
  expect(og.headers()["content-type"]).toBe("image/png");
});

test("the IndexNow key file is served as plain text", async ({ request }) => {
  const response = await request.get(`/${INDEXNOW_KEY}.txt`);
  expect(response.ok()).toBe(true);
  expect(response.headers()["content-type"]).toContain("text/plain");
  expect((await response.text()).trim()).toBe(INDEXNOW_KEY);
});

test("the Google Search Console verification file is served", async ({ request }) => {
  const response = await request.get("/google15f00b94d0e2a82c.html");
  expect(response.ok()).toBe(true);
  expect((await response.text()).trim()).toBe("google-site-verification: google15f00b94d0e2a82c.html");
});

test("an unknown URL is a real 404 that is not indexed", async ({ page }) => {
  const response = await page.goto("/not-a-page");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("This page could not be found");
  await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute("content", /noindex/);
  await page.getByRole("link", { name: "Go to the home page" }).click();
  await expect(page).toHaveURL("/");
});
