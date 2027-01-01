/** Copy of the Resources components (`src/components/docs/resources.tsx`), from the Figma pages `Resources / …`. */
export const resources = {
  kits: {
    components: (n: number) => `${n} components`,
    community: "Free on Figma Community",
    open: "Open in Figma",
    items: [
      { name: "Lite Web UI Kit", count: 198, preview: "web" },
      { name: "Lite iOS and iPadOS UI Kit", count: 159, preview: "ios" },
      { name: "Lite macOS UI Kit", count: 164, preview: "macos" },
      { name: "Lite Android UI Kit", count: 161, preview: "android" },
      { name: "Lite Windows UI Kit", count: 162, preview: "windows" },
    ],
    previews: { web: "Get started", macos: "Automatic", windows: "New note", badge: "3" },
    more: { title: "Using more than one?", text: "All kits share the same variable names, so switching platforms keeps your theme." },
  },
  logos: {
    count: "2,516",
    unit: "brand logos",
    tags: ["Icon", "Wordmark", "SVG", "Figma file", "Updated monthly"],
    label: "What Lite Logos includes",
  },
  changelog: {
    latest: "Latest",
    sections: { Features: "New", "Bug Fixes": "Fixed", "Performance Improvements": "Faster", Reverts: "Reverted" } as Record<string, string>,
  },
} as const;
