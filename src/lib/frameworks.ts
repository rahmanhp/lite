/**
 * The frameworks Lite has components for, in tab order; React comes first and is the reference. A new framework
 * needs an entry here, its folder in `src/lib/registry.ts` and one example per component in `examples`. React Native
 * is a platform with pages of its own, so the Web pages have no tab for it.
 */
export const FRAMEWORKS = {
  react: { name: "React", package: "@liteds/react", language: "tsx", extension: "tsx", examples: null },
  vue: { name: "Vue", package: "@liteds/vue", language: "vue", extension: "vue", examples: "packages/vue/examples" },
  svelte: { name: "Svelte", package: "@liteds/svelte", language: "svelte", extension: "svelte", examples: "packages/svelte/examples" },
  astro: { name: "Astro", package: "@liteds/astro", language: "astro", extension: "astro", examples: "packages/astro/examples" },
  angular: { name: "Angular", package: "@liteds/angular", language: "angular-ts", extension: "ts", examples: "packages/angular/examples" },
  "react-native": { name: "React Native", package: "@liteds/react-native", language: "tsx", extension: "tsx", examples: "packages/react-native/examples" },
} as const;

export type Framework = keyof typeof FRAMEWORKS;
export const FRAMEWORK_IDS = Object.keys(FRAMEWORKS) as Framework[];

/** The frameworks of the Web pages, in tab order. */
export const WEB_FRAMEWORKS = FRAMEWORK_IDS.filter((id) => id !== "react-native");

export const FRAMEWORK_NAMES = Object.fromEntries(FRAMEWORK_IDS.map((id) => [id, FRAMEWORKS[id].name])) as Record<Framework, string>;

/** The visitor's pick, shared by every code example on every page (and every browser tab). */
export const FRAMEWORK_STORAGE_KEY = "liteds:framework";
