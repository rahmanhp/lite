/** Indonesian sample content: names, addresses, phone numbers and prices in rupiah. */
export type Kind = "names" | "addresses" | "phones" | "prices";

const FIRST = [
  "Adi", "Agus", "Andi", "Anisa", "Ayu", "Bayu", "Budi", "Citra", "Dewi", "Dimas", "Eka", "Fajar", "Fitri", "Gilang",
  "Hana", "Indah", "Intan", "Joko", "Kartika", "Lestari", "Made", "Maya", "Nadia", "Nur", "Putri", "Rahmat", "Rina",
  "Rizki", "Sari", "Siti", "Tari", "Teguh", "Wahyu", "Wulan", "Yoga", "Yusuf",
];
const LAST = [
  "Anggraini", "Firmansyah", "Gunawan", "Hakim", "Halim", "Hidayat", "Kurniawan", "Kusuma", "Lubis", "Maharani",
  "Nasution", "Nugroho", "Permata", "Pratama", "Purnomo", "Putra", "Rahayu", "Ramadhan", "Saputra", "Setiawan",
  "Siregar", "Sitompul", "Susanto", "Utami", "Wibowo", "Wijaya", "Wulandari", "Yulianti",
];
const STREETS = [
  "Jl. Merdeka", "Jl. Sudirman", "Jl. Gatot Subroto", "Jl. Diponegoro", "Jl. Gajah Mada", "Jl. Ahmad Yani",
  "Jl. Pemuda", "Jl. Pahlawan", "Jl. Cendrawasih", "Jl. Melati", "Jl. Kenanga", "Jl. Mawar", "Jl. Anggrek",
  "Jl. Veteran", "Jl. Hayam Wuruk", "Jl. Pattimura",
];
const CITIES = [
  "Jakarta Pusat", "Jakarta Selatan", "Bandung", "Surabaya", "Yogyakarta", "Semarang", "Medan", "Makassar",
  "Denpasar", "Malang", "Palembang", "Bogor", "Depok", "Tangerang", "Bekasi", "Balikpapan",
];
const PREFIXES = ["811", "812", "813", "815", "817", "819", "821", "822", "838", "852", "853", "857", "858", "878", "881", "895"];

/** A small seeded random generator (mulberry32), so Shuffle is repeatable in tests. */
export function random(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const pick = <T>(rand: () => number, list: readonly T[]) => list[Math.floor(rand() * list.length)];
const digits = (rand: () => number, n: number) => Array.from({ length: n }, () => Math.floor(rand() * 10)).join("");
const rupiah = (n: number) => `Rp ${n.toLocaleString("id-ID").replace(/,/g, ".")}`;

function one(kind: Kind, rand: () => number) {
  if (kind === "names") return `${pick(rand, FIRST)} ${pick(rand, LAST)}`;
  if (kind === "addresses") return `${pick(rand, STREETS)} No. ${1 + Math.floor(rand() * 120)}, ${pick(rand, CITIES)}`;
  if (kind === "phones") return `+62 ${pick(rand, PREFIXES)}-${digits(rand, 4)}-${digits(rand, 4)}`;
  return rupiah((5 + Math.floor(rand() * 495)) * 1000 + pick(rand, [0, 0, 500]));
}

/** `count` different values of a kind. */
export function generate(kind: Kind, count: number, seed: number) {
  const rand = random(seed);
  const values = new Set<string>();
  for (let tries = 0; values.size < count && tries < count * 50; tries++) values.add(one(kind, rand));
  return [...values];
}
