/** Example text of the input components: their docs demos, tiles and the component preview. */
export const inputsDemo = {
  people: [
    { id: "ayu", name: "Ayu Pratama", detail: "Design" },
    { id: "budi", name: "Budi Santoso", detail: "Engineering" },
    { id: "citra", name: "Citra Lestari", detail: "Product" },
    { id: "dewi", name: "Dewi Anggraini", detail: "Engineering" },
    { id: "eko", name: "Eko Wijaya", detail: "Support" },
  ],
  rules: [
    { label: "At least 8 characters", pattern: ".{8,}" },
    { label: "A small and a capital letter", pattern: "(?=.*\\p{Ll})(?=.*\\p{Lu})" },
    { label: "A number", pattern: "\\d" },
    { label: "A symbol, such as ! or ?", pattern: "[^\\p{L}\\p{N}\\s]" },
  ],
  keypad: {
    label: "PIN",
    help: "Try 1234, then another code.",
    wrong: "That PIN is not right. Try again.",
    right: "Unlocked",
    pin: "1234",
    amount: "${amount}",
    amountLabel: "Amount",
  },
  filters: {
    label: "Filter tasks",
    mine: "My tasks",
    late: "Late",
    status: "Status",
    statuses: [
      { value: "open", label: "Open" },
      { value: "review", label: "In review" },
      { value: "done", label: "Done" },
    ],
    results: "{count} tasks",
    tasks: [
      { title: "Update the pricing page", mine: true, late: true, status: "open" },
      { title: "Fix the sign in link", mine: true, late: false, status: "review" },
      { title: "Write the release notes", mine: false, late: true, status: "open" },
      { title: "Check the new icons", mine: false, late: false, status: "done" },
    ],
  },
  inlineEdit: { label: "Project name", value: "Website redesign", failing: "Team name", failingValue: "Night owls", placeholder: "Add a name" },
  emoji: { label: "Reaction", add: "Add an emoji", empty: "No reactions yet" },
  editor: {
    label: "Description",
    placeholder: "Write something",
    html: "<h2>Launch plan</h2><p>We go live on <strong>Monday</strong>. Before that:</p><ul><li>Check every page on a phone</li><li>Read the <a href=\"https://litedesignsystem.vercel.app\">guide</a> once more</li></ul>",
  },
  tree: [
    {
      id: "projects",
      label: "Projects",
      children: [
        { id: "files", label: "See files", detail: "3 people" },
        { id: "edit", label: "Edit files", detail: "2 people" },
        { id: "delete", label: "Delete files", detail: "1 person" },
      ],
    },
    {
      id: "billing",
      label: "Billing",
      children: [
        { id: "invoices", label: "See invoices" },
        { id: "plan", label: "Change the plan" },
      ],
    },
    { id: "support", label: "Contact support" },
  ],
  columns: [
    { id: "name", label: "Name", detail: "Text" },
    { id: "email", label: "Email", detail: "Text" },
    { id: "plan", label: "Plan", detail: "Choice" },
    { id: "joined", label: "Joined", detail: "Date" },
    { id: "country", label: "Country", detail: "Choice" },
    { id: "spent", label: "Amount spent", detail: "Money" },
    { id: "id", label: "Customer ID", detail: "Always on", disabled: true },
  ],
  poll: {
    question: "Where should we have the team lunch?",
    options: [
      { id: "noodles", label: "Noodle bar", votes: 12 },
      { id: "pizza", label: "Pizza place", votes: 8 },
      { id: "garden", label: "Picnic in the garden", votes: 4 },
    ],
    note: "2 days left",
  },
  presets: ["#1955ff", "#00843b", "#e2840d", "#ce0015", "#7a3fe0", "#141414"],
};
