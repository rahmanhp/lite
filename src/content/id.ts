/**
 * Every visible string of the site, in Bahasa Indonesia. More languages come later: they get a file with the same
 * shape (`Copy`) next to this one, so no string lives inside a component.
 */
export const id = {
  meta: {
    title: "Lite UI — Design system gratis untuk React dan Figma",
    description:
      "Lite UI adalah design system gratis: design token, komponen React yang aksesibel, blok UI siap pakai, tools untuk desainer, dan library Figma yang sama persis dengan kodenya. Segera hadir.",
    ogTitle: "Lite UI — segera hadir",
    ogDescription: "Design token, komponen React, blok UI, tools desain, dan library Figma yang selaras dengan kode.",
    keywords: [
      "design system",
      "design system gratis",
      "komponen React",
      "UI kit",
      "design token",
      "Tailwind CSS",
      "shadcn",
      "Figma library",
      "Lite UI",
    ],
  },
  hero: {
    badge: "Segera hadir",
    title: "Design system gratis untuk React dan Figma",
    lead:
      "Design token, komponen React yang aksesibel, blok UI siap pakai, tools untuk desainer, dan library Figma yang sama persis dengan kodenya. Pasang komponennya lewat shadcn CLI, dan kodenya jadi milikmu sepenuhnya.",
  },
  footer: {
    family: "Keluarga Lite",
    soon: "segera hadir",
    newTab: "(buka di tab baru)",
    credit: "Created by",
  },
  notFound: {
    eyebrow: "404",
    title: "Halaman ini tidak ditemukan",
    text: "Lite UI masih disiapkan. Untuk sekarang, semua kabarnya ada di halaman utama.",
    back: "Ke halaman utama",
  },
} as const;

export type Copy = typeof id;
