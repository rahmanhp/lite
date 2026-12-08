/**
 * Every visible string of the site, in Bahasa Indonesia. More languages come later: they get a file with the same
 * shape (`Copy`) next to this one, so no string lives inside a component.
 */
export const id = {
  meta: {
    title: "Lite Design System — Sistem desain yang ringan",
    description:
      "Lite Design System adalah design system gratis yang ringan: design token, komponen React yang aksesibel, blok UI siap pakai, tools untuk desainer, dan kit Figma untuk web, iOS, macOS, Android, dan Windows yang sama persis dengan kodenya. Segera hadir.",
    ogTitle: "Lite Design System — segera hadir",
    ogDescription: "Sistem desain yang ringan: design token, komponen React, blok UI, tools desain, dan kit Figma yang selaras dengan kode.",
    keywords: [
      "design system",
      "design system gratis",
      "komponen React",
      "UI kit",
      "design token",
      "Tailwind CSS",
      "shadcn",
      "Figma library",
      "Lite Design System",
      "sistem desain",
    ],
  },
  hero: {
    badge: "Segera hadir",
    title: "Sistem desain yang ringan",
    lead:
      "Design system gratis untuk React dan Figma: design token, komponen yang aksesibel, blok UI siap pakai, tools untuk desainer, dan kit Figma untuk web, iOS, macOS, Android, dan Windows yang sama persis dengan kodenya. Pasang komponennya lewat CLI, dan kodenya jadi milikmu sepenuhnya.",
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
    text: "Lite Design System masih disiapkan. Untuk sekarang, semua kabarnya ada di halaman utama.",
    back: "Ke halaman utama",
  },
} as const;

export type Copy = typeof id;
