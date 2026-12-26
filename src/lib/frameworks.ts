/**
 * The web frameworks Lite has components for, in tab order; React comes first and is the reference. A new framework
 * needs an entry here, its folder in `src/lib/registry.ts` and one example per component in `examples`.
 */
export const FRAMEWORKS = {
  react: { name: "React", package: "@liteds/react", language: "tsx", examples: null },
  vue: { name: "Vue", package: "@liteds/vue", language: "vue", examples: "packages/vue/examples" },
  svelte: { name: "Svelte", package: "@liteds/svelte", language: "svelte", examples: "packages/svelte/examples" },
  astro: { name: "Astro", package: "@liteds/astro", language: "astro", examples: "packages/astro/examples" },
} as const;

export type Framework = keyof typeof FRAMEWORKS;
export const FRAMEWORK_IDS = Object.keys(FRAMEWORKS) as Framework[];

/** The visitor's pick, shared by every code example on every page (and every browser tab). */
export const FRAMEWORK_STORAGE_KEY = "liteds:framework";
