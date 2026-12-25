import type { FileItem } from "@/components/ui/file-manager";
import type { GridRow } from "@/components/ui/editable-grid";
import type { OrgPerson } from "@/components/ui/org-chart";

const ayu = { id: "ayu", name: "Ayu Pratama", detail: "Design" };
const budi = { id: "budi", name: "Budi Santoso", detail: "Engineering" };
const citra = { id: "citra", name: "Citra Lestari", detail: "Product" };
const dewi = { id: "dewi", name: "Dewi Anggraini", detail: "Engineering" };
const eko = { id: "eko", name: "Eko Wijaya", detail: "Support" };
const fitri = { id: "fitri", name: "Fitri Handayani", detail: "Marketing" };

const files: FileItem[] = [
  { id: "brand", name: "Brand", kind: "folder", modified: "Today", modifiedAt: "2026-12-25" },
  { id: "clients", name: "Clients", kind: "folder", modified: "Monday", modifiedAt: "2026-12-21" },
  { id: "plan", name: "Launch plan.txt", kind: "text", size: 18_400, modified: "Today", modifiedAt: "2026-12-25" },
  { id: "budget", name: "Budget 2027.pdf", kind: "pdf", size: 412_000, modified: "Yesterday", modifiedAt: "2026-12-24" },
  { id: "teaser", name: "Teaser.mp4", kind: "video", size: 48_600_000, modified: "12 Dec", modifiedAt: "2026-12-12" },
  { id: "old", name: "Old site.zip", kind: "zip", size: 126_000_000, modified: "3 Nov", modifiedAt: "2026-11-03" },
  { id: "logos", name: "Logos", kind: "folder", parent: "brand", modified: "Today", modifiedAt: "2026-12-25" },
  { id: "cover", name: "Cover photo.png", kind: "image", parent: "brand", size: 2_300_000, modified: "Yesterday", modifiedAt: "2026-12-24" },
  { id: "voice", name: "Tone of voice.txt", kind: "text", parent: "brand", size: 9_100, modified: "9 Dec", modifiedAt: "2026-12-09" },
  { id: "mark", name: "Mark.png", kind: "image", parent: "logos", size: 84_000, modified: "Today", modifiedAt: "2026-12-25" },
  { id: "contract", name: "Contract.pdf", kind: "pdf", parent: "clients", size: 230_000, modified: "Monday", modifiedAt: "2026-12-21" },
];
const stock: GridRow[] = [
  { id: "1", product: "Desk lamp", kind: "Lighting", stock: 24, price: 39, online: true },
  { id: "2", product: "Oak shelf", kind: "Storage", stock: 6, price: 120, online: true },
  { id: "3", product: "Wool rug", kind: "Textile", stock: 0, price: 210, online: false },
  { id: "4", product: "Floor lamp", kind: "Lighting", stock: 11, price: 89, online: true },
];
const team: OrgPerson = {
  id: "ratna",
  name: "Ratna Dewanti",
  detail: "Chief executive",
  reports: [
    { ...citra, detail: "Head of product", reports: [{ ...ayu, detail: "Designer" }, { id: "gita", name: "Gita Permata", detail: "Researcher" }] },
    { ...budi, detail: "Head of engineering", reports: [{ ...dewi, detail: "Web engineer" }, { id: "hadi", name: "Hadi Nugroho", detail: "App engineer" }] },
    { ...fitri, detail: "Head of marketing" },
  ],
};

/** Example text of the data and collaboration components: their docs demos and the component preview. */
export const dataDemo = {
  people: [ayu, budi, citra, dewi, eko, fitri],
  timeline: {
    order: [
      { title: "Order placed", time: "Mon 9:12", text: "We sent the receipt by email.", state: "done" },
      { title: "Packed", time: "Mon 15:40", text: "Three items in one box.", state: "done" },
      { title: "On its way", time: "Tue 8:05", text: "The driver is 4 stops away.", state: "current" },
      { title: "Delivered", time: "Tue 14:00", text: "", state: "upcoming" },
    ],
    company: [
      { title: "Two people and an idea", time: "March 2021", text: "The first version was a spreadsheet.", tone: "blue" },
      { title: "First 1,000 customers", time: "June 2023", text: "The team grew to twelve.", tone: "green" },
      { title: "New office in Bandung", time: "May 2025", text: "Close to the train station.", tone: "amber" },
    ],
  },
  carousel: {
    label: "Places to stay",
    quotes: "What customers say",
    places: [
      { name: "Lake house", detail: "Toba, 4 guests", price: "$120 a night" },
      { name: "City loft", detail: "Jakarta, 2 guests", price: "$85 a night" },
      { name: "Rice field villa", detail: "Ubud, 6 guests", price: "$210 a night" },
      { name: "Beach cabin", detail: "Lombok, 3 guests", price: "$95 a night" },
      { name: "Mountain lodge", detail: "Bromo, 5 guests", price: "$140 a night" },
    ],
    said: [
      { text: "We planned the whole move in one afternoon.", name: "Ayu Pratama" },
      { text: "My team stopped asking where the files are.", name: "Budi Santoso" },
      { text: "It does one thing, and it does it well.", name: "Citra Lestari" },
    ],
  },
  sortable: {
    label: "Tasks for today",
    items: [
      { id: "brief", label: "Read the brief", detail: "10 minutes" },
      { id: "sketch", label: "Sketch three ideas", detail: "1 hour" },
      { id: "review", label: "Review with the team", detail: "30 minutes" },
      { id: "send", label: "Send the notes", detail: "5 minutes" },
    ],
    plain: [
      { id: "email", label: "Email" },
      { id: "phone", label: "Phone" },
      { id: "address", label: "Address", detail: "Always last", disabled: true },
    ],
    plainLabel: "Fields in the form",
  },
  rolling: { change: "Change the number", visitors: "Visitors today", revenue: "Sales this month", rate: "Paid on time" },
  compare: { before: "The valley by day", after: "The same valley at night" },
  facts: {
    order: [
      { label: "Order number", value: "10482", copy: "10482" },
      { label: "Placed", value: "24 December 2026" },
      { label: "Total", value: "$148.00" },
      { label: "Paid with", value: "Visa ending in 4242" },
      { label: "Note for the driver" },
    ],
    server: [
      { label: "Region", value: "Singapore" },
      { label: "Memory", value: "16 GB" },
      { label: "Storage", value: "320 GB" },
      { label: "Address", value: "203.0.113.24", copy: "203.0.113.24" },
      { label: "System", value: "Ubuntu 26.04" },
      { label: "Running for", value: "42 days" },
    ],
  },
  plans: {
    caption: "Compare the plans",
    choose: "Choose",
    popular: "Popular",
    columns: [
      { id: "free", name: "Free", detail: "$0" },
      { id: "team", name: "Team", detail: "$12 a month for each person" },
      { id: "company", name: "Company", detail: "$28 a month for each person" },
    ],
    groups: [
      {
        title: "Work",
        rows: [
          { label: "Projects", values: { free: "3", team: "No limit", company: "No limit" } },
          { label: "Storage", detail: "For each person", values: { free: "2 GB", team: "100 GB", company: "1 TB" } },
          { label: "Guests", values: { free: false, team: true, company: true } },
        ],
      },
      {
        title: "Safety",
        rows: [
          { label: "Two-step sign-in", values: { free: true, team: true, company: true } },
          { label: "Single sign-on", values: { free: false, team: false, company: true } },
          { label: "Version history", values: { free: "7 days", team: "90 days", company: "No limit" } },
        ],
      },
    ],
  },
  json: {
    title: "order.json",
    value: {
      id: 10482,
      status: "paid",
      gift: false,
      note: null,
      customer: { name: "Ayu Pratama", city: "Bandung", tags: ["newsletter", "returning"] },
      items: [
        { sku: "LAMP-01", name: "Desk lamp", count: 2, price: 39 },
        { sku: "RUG-07", name: "Wool rug", count: 1, price: 70 },
      ],
      discounts: [],
    },
  },
  audio: {
    title: "A slow morning",
    artist: "Lite sessions, part 4",
    message: "Voice message from Budi",
    src: "/demo/morning.mp3",
    peaks: [
      0.82, 0.65, 0.68, 0.5, 0.61, 0.63, 0.51, 0.74, 0.87, 0.63, 0.52, 0.64, 0.54, 0.52, 0.69, 1, 0.73, 0.56, 0.68, 0.51, 0.54, 0.7, 0.49, 0.81, 0.63, 0.7, 0.47, 0.47, 0.69, 0.48, 0.61, 0.95, 0.72, 0.51, 0.62,
      0.61, 0.52, 0.65, 0.91, 0.84, 0.57, 0.66, 0.54, 0.52, 0.67, 0.54, 0.78, 0.67, 0.69, 0.5, 0.48, 0.67, 0.48, 0.52, 0.93, 0.78, 0.48, 0.55, 0.71, 0.48, 0.59, 0.59, 0.15, 0.02,
    ],
  },
  video: { title: "Slow colors", src: "/demo/waves.mp4", captions: "/demo/waves.vtt", language: "English" },
  calendar: {
    today: "2026-12-16",
    chosen: "Chosen: {name}",
    help: "Press an event.",
    events: [
      { id: "standup-1", title: "Team standup", start: "2026-12-14T09:00", end: "2026-12-14T09:30", tone: "blue" },
      { id: "review", title: "Design review", start: "2026-12-16T10:00", end: "2026-12-16T11:30", tone: "green", detail: "Room 2" },
      { id: "call", title: "Call with the client", start: "2026-12-16T11:00", end: "2026-12-16T12:00", tone: "amber", detail: "Online" },
      { id: "lunch", title: "Lunch with Citra", start: "2026-12-16T13:00", end: "2026-12-16T14:00", tone: "cyan" },
      { id: "plan", title: "Plan next year", start: "2026-12-16T15:00", end: "2026-12-16T16:30", tone: "blue" },
      { id: "workshop", title: "Workshop", start: "2026-12-17", end: "2026-12-18", tone: "green", detail: "Bandung" },
      { id: "dentist", title: "Dentist", start: "2026-12-18T16:00", tone: "red" },
      { id: "launch", title: "Launch day", start: "2026-12-22", tone: "red" },
      { id: "holiday", title: "Holiday", start: "2026-12-24", end: "2026-12-27", tone: "amber" },
      { id: "book", title: "Book club", start: "2026-12-09T19:00", end: "2026-12-09T20:30", tone: "cyan" },
      { id: "rent", title: "Pay the rent", start: "2026-12-01", tone: "neutral" },
    ],
  },
  gantt: {
    today: "2026-12-16",
    tasks: [
      { id: "research", name: "Talk to customers", start: "2026-12-07", end: "2026-12-11", progress: 100, tone: "green", group: "Prepare" },
      { id: "brief", name: "Write the brief", start: "2026-12-14", end: "2026-12-15", progress: 100, tone: "green", after: ["research"], group: "Prepare" },
      { id: "design", name: "Design the pages", start: "2026-12-16", end: "2026-12-24", progress: 40, tone: "blue", after: ["brief"], group: "Make" },
      { id: "build", name: "Build the site", start: "2026-12-21", end: "2027-01-08", progress: 10, tone: "blue", group: "Make" },
      { id: "test", name: "Test", start: "2027-01-11", end: "2027-01-15", tone: "amber", after: ["design", "build"], group: "Make" },
      { id: "launch", name: "Launch", start: "2027-01-18", end: "2027-01-18", tone: "red", milestone: true, after: ["test"], group: "Make" },
    ],
  },
  kanban: {
    label: "Website board",
    newCard: "New card",
    columns: [
      { id: "todo", title: "To do", tone: "neutral" },
      { id: "doing", title: "In progress", tone: "blue", limit: 2 },
      { id: "review", title: "In review", tone: "amber" },
      { id: "done", title: "Done", tone: "green" },
    ],
    cards: [
      { id: "c1", column: "todo", title: "Write the FAQ", label: "Content", due: "18 Dec", person: "fitri" },
      { id: "c2", column: "todo", title: "Choose photos for the home page", label: "Design", due: "21 Dec", person: "ayu" },
      { id: "c3", column: "todo", title: "Check the forms on a phone", label: "Testing", due: "22 Dec", person: "eko" },
      { id: "c4", column: "doing", title: "New header", label: "Design", due: "16 Dec", person: "ayu" },
      { id: "c5", column: "doing", title: "Faster search", label: "Code", due: "17 Dec", person: "dewi" },
      { id: "c6", column: "review", title: "Price page", label: "Code", due: "15 Dec", person: "budi" },
      { id: "c7", column: "done", title: "Sitemap", label: "Content", due: "10 Dec", person: "citra" },
    ],
  },
  org: { team },
  leaderboard: {
    unit: "pts",
    add: "Win 150 points",
    entries: [
      { ...ayu, score: 1280, change: 2 },
      { ...budi, score: 1195, change: -1 },
      { ...citra, score: 1110, change: 0 },
      { ...dewi, score: 1045, change: 1, you: true },
      { ...eko, score: 920, change: -2 },
    ],
    shops: [
      { id: "bandung", name: "Bandung", score: 84 },
      { id: "jakarta", name: "Jakarta", score: 71 },
      { id: "medan", name: "Medan", score: 46 },
    ],
  },
  files: { files, folder: "New folder" },
  grid: {
    label: "Products",
    headers: { product: "Product", kind: "Kind", stock: "In stock", price: "Price", online: "Online" },
    kinds: ["Lighting", "Storage", "Textile"],
    wrong: "Stock can't be below 0",
    rows: stock,
  },
  deck: {
    label: "Recipes to try this week",
    empty: "Your list for the week is ready.",
    cards: [
      { id: "soto", name: "Chicken soto", detail: "45 minutes, 4 people", emoji: "🍲" },
      { id: "gado", name: "Gado-gado", detail: "30 minutes, 2 people", emoji: "🥗" },
      { id: "satay", name: "Satay", detail: "1 hour, 6 people", emoji: "🍢" },
      { id: "pancake", name: "Pandan pancakes", detail: "25 minutes, 4 people", emoji: "🥞" },
    ],
  },
  comments: {
    quote: "We will launch on 18 January.",
    now: "Just now",
    list: [
      { id: "k1", author: ayu, text: "@Budi Santoso is this date safe? Testing ends on the 15th.", time: "2 hours ago", reactions: [{ emoji: "👀", count: 1, people: ["Citra Lestari"] }] },
      { id: "k2", author: budi, text: "Yes, there are three free days after the tests.", time: "1 hour ago", reactions: [{ emoji: "👍", count: 2, mine: true, people: ["Ayu Pratama"] }] },
      { id: "k3", author: dewi, text: "I can start the tests a day earlier if that helps.", time: "20 minutes ago", mine: true },
    ],
  },
  activity: {
    add: "Something happens",
    items: [
      { id: "a1", person: ayu, action: "commented on", target: "Launch plan", time: "9:41 AM", day: "Today", kind: "comment", tone: "blue", detail: "Is this date safe? Testing ends on the 15th.", unread: true },
      { id: "a2", person: budi, action: "finished", target: "Price page", time: "9:05 AM", day: "Today", kind: "done", tone: "green", unread: true },
      { id: "a3", action: "The backup was saved", target: "", time: "3:00 AM", day: "Today", kind: "backup", tone: "neutral" },
      { id: "a4", person: citra, action: "added 3 files to", target: "Brand", time: "5:12 PM", day: "Yesterday", kind: "file", tone: "amber" },
      { id: "a5", person: dewi, action: "joined the team", target: "", time: "11:30 AM", day: "Yesterday", kind: "join", tone: "cyan" },
    ],
    next: { person: eko, action: "answered a question in", target: "Support", time: "Just now", day: "Today", kind: "comment", tone: "blue", unread: true },
  },
  reactions: [
    { emoji: "👍", count: 4, mine: true, people: ["Ayu Pratama", "Budi Santoso", "Citra Lestari"] },
    { emoji: "🎉", count: 2, people: ["Dewi Anggraini", "Eko Wijaya"] },
  ],
  presence: [
    { ...dewi, detail: "Page 2", you: true, color: "blue" },
    { ...ayu, detail: "Page 1", color: "red" },
    { ...budi, detail: "Page 4", color: "green" },
    { ...citra, detail: "Page 4", state: "idle", color: "amber" },
    { ...eko, detail: "Page 1", color: "cyan" },
    { ...fitri, detail: "Page 3", state: "idle", color: "neutral" },
  ],
  cursors: {
    title: "Launch plan",
    text: "Move over this page: the others would see your cursor too.",
    message: "Can we make this bigger?",
    you: "You are at {x}, {y}",
    out: "You are not on the page",
  },
  versions: {
    preview: "You see the version of {name}.",
    restored: "Restored the version of {name}.",
    list: [
      { id: "v6", time: "9:41 AM", day: "Today", authors: [ayu, budi], summary: "Changed the launch date" },
      { id: "v5", time: "8:15 AM", day: "Today", authors: [ayu], summary: "Added a list of risks" },
      { id: "v4", time: "5:30 PM", day: "Yesterday", authors: [citra], name: "Sent to the client" },
      { id: "v3", time: "2:10 PM", day: "Yesterday", authors: [citra, dewi], summary: "New budget" },
      { id: "v2", time: "10:02 AM", day: "Monday", authors: [ayu], name: "First draft" },
    ],
  },
} as const;
