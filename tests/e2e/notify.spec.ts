import { expect, test, type Page } from "@playwright/test";
import { openPage } from "./helpers";

/** Answers /api/notify with a fixed result, so the form never reaches Redis in tests. */
async function mockNotify(page: Page, result: string, status: number) {
  const requests: unknown[] = [];
  await page.route("**/api/notify", async (route) => {
    requests.push(route.request().postDataJSON());
    await route.fulfill({ status, json: { result } });
  });
  return requests;
}

test("signing up shows a thank-you message", async ({ page }) => {
  await openPage(page, "/");
  const requests = await mockNotify(page, "ok", 200);
  await page.getByLabel("Email", { exact: true }).fill("nama@contoh.com");
  await page.getByRole("button", { name: "Kabari aku" }).click();
  await expect(page.getByRole("status")).toHaveText("Sip, kamu akan dapat kabar saat Lite UI rilis.");
  expect(requests).toEqual([{ email: "nama@contoh.com", website: "" }]);
});

test("an invalid email shows an error linked to the field", async ({ page }) => {
  await openPage(page, "/");
  await mockNotify(page, "invalid", 400);
  const field = page.getByLabel("Email", { exact: true });
  await field.fill("bukan-email");
  await field.press("Enter");
  await expect(page.getByRole("main").getByRole("alert")).toHaveText(/alamat email yang valid/);
  await expect(field).toHaveAttribute("aria-invalid", "true");
});

test("rate limits and an unavailable list show their own messages", async ({ page }) => {
  await openPage(page, "/");
  await mockNotify(page, "rate_limited", 429);
  await page.getByLabel("Email", { exact: true }).fill("nama@contoh.com");
  await page.getByRole("button", { name: "Kabari aku" }).click();
  await expect(page.getByRole("main").getByRole("alert")).toHaveText(/Terlalu banyak percobaan/);

  await page.unroute("**/api/notify");
  await mockNotify(page, "unavailable", 503);
  await page.getByRole("button", { name: "Kabari aku" }).click();
  await expect(page.getByRole("main").getByRole("alert")).toHaveText(/sedang tidak tersedia/);
});

test("the API rejects bad input and answers JSON", async ({ request }) => {
  const invalid = await request.post("/api/notify", { data: { email: "bukan-email" } });
  expect(invalid.status()).toBe(400);
  expect(await invalid.json()).toEqual({ result: "invalid" });
  const bot = await request.post("/api/notify", { data: { email: "bot@spam.com", website: "https://spam" } });
  expect(await bot.json()).toEqual({ result: "ok" });
});
