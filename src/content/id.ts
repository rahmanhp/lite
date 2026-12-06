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
  preview: {
    title: "Yang sedang disiapkan",
    items: [
      {
        name: "Design token",
        text: "Warna, tipografi, spacing, radius, bayangan, dan motion, siap dipakai sebagai CSS variables, tema Tailwind, JSON, dan Figma Variables.",
      },
      {
        name: "Komponen",
        text: "Komponen React yang aksesibel sesuai WCAG 2.1 AA, dengan mode terang dan gelap, dipasang lewat shadcn CLI.",
      },
      {
        name: "Blok",
        text: "Halaman siap pakai: autentikasi, dashboard, pengaturan, tabel data, dan section marketing.",
      },
      {
        name: "Tools",
        text: "Palette generator, contrast checker, type scale, token converter, dan theme editor, gratis dan berjalan di browser.",
      },
      {
        name: "Figma",
        text: "Library dan plugin Figma dengan nama, varian, dan properti yang sama dengan kode.",
      },
    ],
  },
  notify: {
    title: "Kabari aku saat rilis",
    text: "Tinggalkan email, nanti kamu dapat satu kabar saat Lite UI rilis.",
    label: "Email",
    placeholder: "nama@contoh.com",
    submit: "Kabari aku",
    submitting: "Mengirim…",
    privacy:
      "Email kamu hanya dipakai untuk kabar rilis Lite UI, tidak dibagikan ke siapa pun, dan situs ini tidak memakai cookie pelacak.",
    honeypot: "Jangan isi kolom ini",
    messages: {
      ok: "Sip, kamu akan dapat kabar saat Lite UI rilis.",
      invalid: "Masukkan alamat email yang valid, misalnya nama@contoh.com.",
      rate_limited: "Terlalu banyak percobaan. Tunggu sebentar, lalu coba lagi.",
      unavailable: "Pendaftaran sedang tidak tersedia. Coba lagi nanti, ya.",
      network: "Koneksi terputus. Periksa internetmu, lalu coba lagi.",
    },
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
