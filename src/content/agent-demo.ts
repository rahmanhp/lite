/** Example text of the AI agent and media components: their docs demos, tiles and the component preview. */

/** Four small landscapes, drawn as SVG so the demos need no image files. */
const landscape = (sky: [string, string], sun: [number, number, string], hills: [string, string, string]) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient></defs><rect width="400" height="400" fill="url(#s)"/><circle cx="${sun[0]}" cy="${sun[1]}" r="38" fill="${sun[2]}"/><path d="M0 250Q90 180 180 240T400 210V400H0Z" fill="${hills[0]}"/><path d="M0 300Q120 230 230 290T400 270V400H0Z" fill="${hills[1]}"/><path d="M0 350Q100 300 210 340T400 325V400H0Z" fill="${hills[2]}"/></svg>`,
  )}`;

export const agentDemo = {
  run: "Run",
  runAgain: "Run again",
  reset: "Start over",
  play: "Play",
  pause: "Pause",
  plan: {
    title: "Add a dark theme",
    summary: "The colors already come from tokens, so only the values change and no page needs a new layout.",
    note: "About 10 minutes",
    steps: [
      { id: "tokens", title: "Add dark values to the color tokens", details: "tokens/color.json" },
      { id: "switch", title: "Add a theme switch to the header", details: "2 files" },
      { id: "contrast", title: "Check the contrast of every page" },
    ],
  },
  tasks: [
    { id: "read", title: "Read the color tokens", details: "24 colors found" },
    { id: "dark", title: "Add the dark values", details: "tokens/color.json" },
    { id: "switch", title: "Add a switch to the header", details: "src/header.tsx" },
    { id: "test", title: "Run the tests", details: "148 tests" },
  ],
  taskError: "2 tests failed in header.test.tsx",
  checkpoint: { title: "Before the dark theme", details: "9:41", warning: "3 later messages and 4 changed files go away." },
  queue: [
    { id: "mobile", text: "Check it on a small phone too" },
    { id: "copy", text: "Use shorter labels in the menu" },
    { id: "logo", text: "Swap the logo for the new one", details: "logo.svg" },
  ],
  agents: {
    research: {
      name: "Researcher",
      role: "Finds and compares sources",
      activity: "Reading 6 of 14 pages",
      result: "14 pages read, 5 worth quoting",
      tools: ["Search", "Browser", "Notes"],
      facts: [
        { label: "Model", value: "Lite Pro" },
        { label: "Time", value: "1m 12s" },
        { label: "Cost", value: "$0.08" },
      ],
    },
    writer: { name: "Writer", role: "Turns notes into a draft", activity: "Waiting for a tone: formal or friendly?" },
    open: "Open",
    stop: "Stop",
    answer: "Answer",
  },
  tree: [
    {
      id: "lead",
      name: "Lead",
      status: "running",
      task: "Write a market report",
      time: "2m 40s",
      children: [
        {
          id: "research",
          name: "Researcher",
          status: "running",
          task: "Compare five products",
          time: "1m 12s",
          children: [
            { id: "prices", name: "Prices", status: "done", task: "Collected 5 price lists", time: "24s" },
            { id: "reviews", name: "Reviews", status: "running", task: "Reading 120 reviews", time: "48s" },
          ],
        },
        { id: "charts", name: "Charts", status: "waiting", task: "Needs access to the sales folder", time: "31s" },
        { id: "writer", name: "Writer", status: "pending", task: "Starts when the research is done" },
      ],
    },
  ],
  timeline: [
    { id: "plan", name: "Plan the work", kind: "model", start: 0, end: 2400, details: "Lite Pro, 1,820 tokens in, 240 out" },
    { id: "research", name: "Researcher", kind: "agent", start: 2400, end: 9800 },
    { id: "search", name: "Search the web", kind: "tool", start: 2700, end: 4300, depth: 1, details: "5 results for “design token formats”" },
    { id: "read", name: "Read 3 pages", kind: "tool", start: 4300, end: 7600, depth: 1 },
    { id: "allow", name: "Send the email?", kind: "wait", start: 9800, end: 12600 },
    { id: "write", name: "Write the answer", kind: "model", start: 12600, end: 15800 },
  ],
  artifact: {
    title: "Welcome page",
    type: "Web page",
    versions: ["Good morning", "Good to see you", "Welcome back"],
    text: "Pick up where you left off, or start something new.",
    action: "Continue",
  },
  diff: {
    name: "src/theme.ts",
    before: `import { tokens } from "./tokens";

export type Theme = "light";

/** Names of the colors a page can use. */
export const names = Object.keys(tokens.light);

export function getColor(name: string) {
  return tokens.light[name];
}

export function applyTheme(root: HTMLElement) {
  for (const name of names) {
    root.style.setProperty(name, getColor(name));
  }
}
`,
    after: `import { tokens } from "./tokens";

export type Theme = "light" | "dark";

/** Names of the colors a page can use. */
export const names = Object.keys(tokens.light);

export function getColor(name: string, theme: Theme) {
  return tokens[theme][name];
}

export function applyTheme(root: HTMLElement, theme: Theme) {
  root.dataset.theme = theme;
  for (const name of names) {
    root.style.setProperty(name, getColor(name, theme));
  }
}
`,
  },
  terminal: {
    title: "lite-app",
    install: { command: "npm install", output: "\u001b[32madded 214 packages\u001b[0m in 6s" },
    test: {
      command: "npm test",
      lines: [
        "\u001b[2m RUN \u001b[0m src",
        "\u001b[32m ✓\u001b[0m theme.test.ts \u001b[2m(12 tests)\u001b[0m",
        "\u001b[32m ✓\u001b[0m header.test.tsx \u001b[2m(8 tests)\u001b[0m",
        "\u001b[33m !\u001b[0m menu.test.tsx \u001b[2m(1 skipped)\u001b[0m",
        "",
        "\u001b[1mTests\u001b[0m  \u001b[32m20 passed\u001b[0m, 1 skipped",
      ],
    },
    failed: { command: "npm run build", output: "\u001b[31mError:\u001b[0m src/header.tsx:14 cannot find name 'theme'" },
  },
  stack: {
    text: `TypeError: Cannot read properties of undefined (reading 'color')
    at getColor (src/theme.ts:9:24)
    at Header (src/header.tsx:14:17)
    at renderWithHooks (node_modules/react-dom/client.js:5529:18)
    at updateFunctionComponent (node_modules/react-dom/client.js:8897:19)
    at beginWork (node_modules/react-dom/client.js:10522:18)
    at App (src/app.tsx:22:5)`,
    excerpt: {
      start: 7,
      line: 9,
      code: "/** The value of a color. */\nexport function getColor(name: string, theme: Theme) {\n  return tokens[theme][name].color;\n}",
    },
  },
  tests: [
    {
      name: "src/theme.test.ts",
      tests: [
        { id: "light", name: "uses the light colors first", status: "passed", time: 12 },
        { id: "device", name: "follows the device", status: "passed", time: 18 },
      ],
    },
    {
      name: "src/header.test.tsx",
      tests: [
        {
          id: "switch",
          name: "changes the theme with the switch",
          status: "failed",
          time: 240,
          error: 'Expected: "dark"\nReceived: "light"\n\nsrc/header.test.tsx:21',
        },
        { id: "keyboard", name: "can be used with a keyboard", status: "passed", time: 96 },
        { id: "print", name: "hides the switch in print", status: "skipped" },
      ],
    },
  ],
  web: {
    title: "The welcome page the assistant built",
    address: "localhost:3000",
    html: `<!doctype html><html lang="en"><head><title>Welcome</title><meta name="viewport" content="width=device-width"><style>body{margin:0;font:16px/1.5 system-ui,sans-serif;color:#141414;background:#fff}main{max-width:44rem;margin:auto;padding:2.5rem 1.5rem}h1{font-size:2rem;line-height:1.2;margin:0 0 .5rem}p{margin:0 0 1.5rem;color:#525252}ul{display:grid;grid-template-columns:repeat(auto-fit,minmax(11rem,1fr));gap:.75rem;margin:0;padding:0;list-style:none}li{border:1px solid #e8e8e8;border-radius:.75rem;padding:1rem}b{display:block}</style></head><body><main><h1>Good morning</h1><p>Three things for today.</p><ul><li><b>Guest list</b>Eight people</li><li><b>Menu</b>Two starters, one main</li><li><b>Music</b>Ask Dina</li></ul></main></body></html>`,
  },
  voice: {
    result: "Plan a dinner for eight people",
    said: "You said:",
    pick: "State of the orb",
    states: { idle: "Ready", listening: "Listening", thinking: "Thinking", speaking: "Speaking" },
  },
  transcript: [
    { id: "1", speaker: "Maya", start: 0, end: 4, text: "Thanks for joining. Let's pick a date for the launch." },
    { id: "2", speaker: "Arif", start: 4, end: 8, text: "The site is ready. The email still needs a last check." },
    { id: "3", speaker: "Arif", start: 8, end: 11, text: "I can finish it on Tuesday." },
    { id: "4", speaker: "Maya", start: 11, end: 15, text: "Then Thursday works. That leaves a day for surprises." },
    { id: "5", speaker: "Dina", start: 15, end: 19, text: "Thursday is good. I will tell the support team today." },
  ],
  images: {
    prompt: "Quiet hills at different times of the day",
    items: [
      { id: "dawn", alt: "Hills at dawn", src: landscape(["#9bbcff", "#fee4cf"], [280, 190, "#fff5ec"], ["#6c9aff", "#3f78ff", "#0833af"]) },
      { id: "noon", alt: "Hills at noon", src: landscape(["#65cbf1", "#ecf9ff"], [120, 90, "#ffffff"], ["#7bd38f", "#3bba63", "#006c2f"]) },
      { id: "dusk", alt: "Hills at dusk", src: landscape(["#ff9e93", "#fbcba3"], [200, 200, "#fff4f2"], ["#aa0010", "#660005", "#331900"]) },
      { id: "night", alt: "Hills at night", src: landscape(["#02165a", "#0d41da"], [300, 90, "#dfeaff"], ["#052482", "#02165a", "#0a0a0a"]) },
    ],
  },
  workflow: {
    steps: [
      { id: "form", title: "New request", details: "From the form", icon: "form" },
      { id: "sort", title: "Sort it", details: "Lite Fast", icon: "model" },
      { id: "answer", title: "Write an answer", details: "Lite Pro", icon: "model" },
      { id: "ticket", title: "Make a ticket", details: "Support desk", icon: "tool" },
      { id: "send", title: "Send the email", details: "To the customer", icon: "mail" },
    ],
    links: [
      { from: "form", to: "sort" },
      { from: "sort", to: "answer", label: "Question" },
      { from: "sort", to: "ticket", label: "Bug" },
      { from: "answer", to: "send" },
      { from: "ticket", to: "send" },
    ],
  },
} as const;
