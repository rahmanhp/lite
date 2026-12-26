import { expect, test } from "@playwright/test";

test("registry serves the index and items as JSON", { tag: "@smoke" }, async ({ request }) => {
  const index = await request.get("/r/index.json");
  expect(index.ok()).toBe(true);
  const { items } = await index.json();
  expect(items.some((i: { name: string }) => i.name === "button")).toBe(true);
  const button = await (await request.get("/r/button.json")).json();
  expect(button.files[0].path).toBe("ui/button.tsx");
  expect(button.registryDependencies).toContain("cn");
  const vue = await (await request.get("/r/vue/button.json")).json();
  expect(vue.files.map((f: { path: string }) => f.path)).toContain("ui/button/Button.vue");
  const svelte = await (await request.get("/r/svelte/button.json")).json();
  expect(svelte.files.map((f: { path: string }) => f.path)).toContain("ui/button/Button.svelte");
  const astro = await (await request.get("/r/astro/button.json")).json();
  expect(astro.files.map((f: { path: string }) => f.path)).toContain("ui/button/Button.astro");
  const angular = await (await request.get("/r/angular/button.json")).json();
  expect(angular.files.map((f: { path: string }) => f.path)).toEqual(["ui/button.ts"]);
  const native = await (await request.get("/r/react-native/button.json")).json();
  expect(native.files.map((f: { path: string }) => f.path)).toEqual(["ui/button.tsx"]);
  expect((await request.get("/r/not-a-component.json")).status()).toBe(404);
});
