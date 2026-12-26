import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { chromium, type Page } from "playwright";
import { markup } from "../markup";

/**
 * Uses the same block or demo in React and in a framework package, step by step, and reports where they part:
 *
 *   PARITY=react npx vite --config tests/parity/browser/vite.config.mts --port 4001
 *   PARITY=vue npx vite --config tests/parity/browser/vite.config.mts --port 4002   (or PARITY=angular)
 *   npx tsx tests/parity/browser/compare.ts [blocks/cart demos/actions#button] [--ssr] [--workers=3]
 *
 * Each control is pressed from a fresh start, then Arrow Down, Enter and Escape; each field is typed in. `--ssr` checks
 * only that the server's HTML is taken over without a warning. What the libraries do differently on purpose is left out
 * by `markup()`; the rest is read by a person, so this is a tool and not a test in CI.
 */
const args = process.argv.slice(2);
const ssr = args.includes("--ssr");
const workers = Number(args.find((a) => a.startsWith("--workers="))?.split("=")[1] ?? 3);
const PORTS = [4001, 4002];
const root = join(__dirname, "../../..");

function list(dir: string) {
  if (!existsSync(join(root, dir))) return [];
  return readdirSync(join(root, dir))
    .filter((file) => file.endsWith(".tsx"))
    .map((file) => file.slice(0, -4));
}

const wanted = args.filter((a) => !a.startsWith("--"));
const demos = list("src/app/preview").filter((name) => name !== "page" && name !== "preview-ui");
const items = wanted.length
  ? wanted
  : [...list("src/components/blocks").map((name) => `blocks/${name}`), ...demos.map((name) => `demos/${name}`)];

// A group with one stop for Tab can be that stop itself in one library, until the page is ready.
const CONTROLS = "button, a[href], input, textarea, select, summary, [tabindex='0']:not([role=group], [role=radiogroup], [role=tablist], [role=toolbar]), [role=button], [contenteditable=true]";

/** What a person can see and reach: the part of the page and everything that opened over it. */
async function read(page: Page, scope: string) {
  const html = await page.evaluate((scope) => {
    /** Leaves out what Radix and its counterparts each add for their own scripts once something is open. */
    const tidy = (copy: Element) => {
      const dropped = "style, [data-radix-focus-guard], [data-reka-focus-guard], [role=tooltip] > [role=tooltip], [data-slot=tooltip-content] > :is(svg, span)";
      for (const e of copy.querySelectorAll(dropped)) e.remove();
      const names = ["bodylock", "data-dismissable-layer", "disableoutsidepointerevents", "position", "rounded", "data-aria-hidden", "aria-grabbed", "data-dnd-overlay"];
      for (const e of [copy, ...copy.querySelectorAll<HTMLElement>("*")] as HTMLElement[]) {
        for (const name of names) e.removeAttribute(name);
        for (const name of e.getAttributeNames()) if (name.startsWith("cmdk-")) e.removeAttribute(name);
        const slot = e.dataset.slot ?? "";
        if (/^menuitem/.test(e.getAttribute("role") ?? "")) e.removeAttribute("tabindex");
        if (e.getAttribute("aria-disabled") === "false") e.removeAttribute("aria-disabled");
        // Named after its button in one library only.
        if (e.getAttribute("role") === "menu") e.removeAttribute("aria-labelledby");
        if (slot === "tooltip-content") for (const name of ["role", "tabindex"]) e.removeAttribute(name);
        // An open list has the focus on the item in one library, and on the button that names the item in the other.
        if (slot === "select-item") for (const name of ["aria-selected", "aria-labelledby", "tabindex", "focused", "data-label", "data-selected", "data-highlighted"]) e.removeAttribute(name);
        if (slot === "select-trigger") for (const name of ["aria-activedescendant", "focused"]) e.removeAttribute(name);
        if (/content$/.test(slot) || e.getAttribute("role") === "listbox") for (const name of ["data-align", "data-side"]) e.removeAttribute(name);
        if (slot === "select-content") for (const name of ["aria-labelledby", "aria-orientation", "style"]) e.removeAttribute(name);
        if (e.parentElement?.dataset.slot === "select-content") e.removeAttribute("style");
        if (e.hasAttribute("data-bits-floating-content-wrapper")) for (const name of e.getAttributeNames()) e.removeAttribute(name);
        // The box around controls with arrow keys, which only Radix puts in the order of Tab.
        if (/^(group|toolbar|radiogroup|tablist)$/.test(e.getAttribute("role") ?? "")) e.removeAttribute("tabindex");
        if (/^(outline: ?none);?$/.test(e.getAttribute("style") ?? "")) e.removeAttribute("style");
        if (slot === "switch") e.removeAttribute("value");
        if (e.localName === "textarea") e.textContent = "";
        for (const name of ["animation-name", "animation-duration", "--nested-dialogs", "pointer-events", "transition-duration"]) e.style?.removeProperty(name);
        // The frame around an open menu or popover: where it ends up is a matter of the positioning library.
        if (e.style?.position === "fixed") e.removeAttribute("style");
      }
      for (const e of copy.querySelectorAll("div:empty")) if (e.getAttributeNames().every((name) => name === "style" || name === "aria-hidden")) e.remove();
    };
    const over = [...document.body.children].filter((e) => e.id !== "root" && e.localName !== "script" && e.innerHTML);
    return [document.querySelector(scope), ...over]
      .map((part) => {
        if (!part) return "";
        const copy = part.cloneNode(true) as Element;
        const live = [part, ...part.querySelectorAll("*")];
        [copy, ...copy.querySelectorAll("*")].forEach((e, i) => {
          // What is in a field now, which React mirrors to the attribute and others do not.
          const field = live[i] as HTMLInputElement;
          if (["input", "textarea", "select"].includes(e.localName)) {
            e.setAttribute("value", field.value);
            e.removeAttribute("checked");
            if (field.checked) e.setAttribute("checked", "");
          }
          if (field === document.activeElement) e.setAttribute("focused", "");
          // Reka repeats the text of a `<label>` on the control it belongs to.
          const label = field.id && document.querySelector<HTMLElement>(`label[for="${CSS.escape(field.id)}"]`);
          if (label && e.getAttribute("aria-label")?.replace(/\s/g, "") === label.innerText.replace(/\s/g, "")) e.removeAttribute("aria-label");
        });
        (window as { tidy?: (copy: Element) => void }).tidy?.(copy);
        tidy(copy);
        return copy.outerHTML;
      })
      .join("");
  }, scope);
  // A plain `<div>` is a wrapper of a library.
  return markup(html)
    .split("\n")
    .filter((line) => !/^\s*<div( aria-hidden="true")?>$/.test(line))
    .join("\n");
}

/** `<button a="1" b="2">` → `<button`, `a="1"`, `b="2"` */
const parts = (line: string) => line.match(/^<[\w-]+|[\w:@.-]+="[^"]*"/g) ?? [line];

/** The lines that only one side has. Two versions of the same element are put together: only what differs is shown. */
function difference(a: string, b: string) {
  const only = (from: string, other: string) => {
    const count = new Map<string, number>();
    for (const line of other.split("\n")) count.set(line.trim(), (count.get(line.trim()) ?? 0) + 1);
    return from.split("\n").flatMap((line) => {
      const left = count.get(line.trim()) ?? 0;
      if (left) count.set(line.trim(), left - 1);
      return left ? [] : [line.trim()];
    });
  };
  const theirs = only(a, b);
  const ours = only(b, a);
  const lines: string[] = [];
  for (const line of theirs) {
    const want = parts(line);
    const scores = ours.map((other) => (parts(other)[0] === want[0] && want[0].startsWith("<") ? parts(other).filter((p) => want.includes(p)).length : 0));
    const best = scores.indexOf(Math.max(0, ...scores));
    if (best < 0 || scores[best] < Math.max(1, want.length / 2)) {
      lines.push(`- ${line.slice(0, 300)}`);
      continue;
    }
    const [match] = ours.splice(best, 1);
    const got = parts(match);
    const slot = want.find((p) => p.startsWith("data-slot=") || p.startsWith("aria-label=")) ?? "";
    const show = (list: string[], other: string[], sign: string) => list.filter((p) => !other.includes(p)).map((p) => `${sign}${p.slice(0, 160)}`);
    lines.push(`~ ${want[0]} ${slot}: ${[...show(want, got, "-"), ...show(got, want, "+")].join(" ")}`);
  }
  return [...lines, ...ours.map((line) => `+ ${line.slice(0, 300)}`)];
}

async function open(page: Page, port: number, item: string) {
  await page.goto(`http://localhost:${port}/?item=${item}${ssr ? "&ssr" : ""}`);
  await page.waitForFunction(() => "again" in window, null, { timeout: 60_000 });
  await page.waitForTimeout(500);
}

/** The controls of a part that can be used now. */
const controls = (page: Page, scope: string) =>
  page.evaluateHandle(
    ({ scope, CONTROLS }) =>
      [...document.querySelectorAll<HTMLElement>(`${scope} :is(${CONTROLS})`)].filter(
        (e) => e.ariaHidden !== "true" && !(e as HTMLInputElement).disabled && e.getClientRects().length > 0,
      ),
    { scope, CONTROLS },
  );

async function press(page: Page, scope: string, index: number) {
  await page.evaluate(() => (window as unknown as { again: () => void }).again());
  await page.waitForTimeout(120);
  const all = await controls(page, scope);
  const target = (await all.evaluateHandle((list, i) => list[i], index)).asElement();
  if (!target) return;
  const isField = await target.evaluate((e) => {
    // Links would leave the page.
    e.addEventListener("click", (event) => (event.target as Element).closest("a") && event.preventDefault());
    e.scrollIntoView({ block: "center" });
    if (e.localName === "input") return !["checkbox", "radio", "range", "file", "color"].includes((e as HTMLInputElement).type);
    return e.localName === "textarea" || e.isContentEditable;
  });
  await target.click({ timeout: 1500, force: true }).catch(() => {});
  if (isField) await page.keyboard.type("a1 ", { delay: 5 });
  await page.waitForTimeout(400);
}

async function compare(pages: Page[], entry: string, errors: string[][]) {
  const [item, id] = entry.split("#");
  const out: string[] = [];
  // A difference is told once, at the first step that shows it.
  const told = new Set<string>();
  const say = (step: string, all: string[]) => {
    const lines = all.filter((line) => !told.has(line));
    for (const line of lines) told.add(line);
    if (!lines.length) return;
    const more = lines.length > 14 ? `\n  ${lines.length - 14} more` : "";
    out.push(`## ${entry} ${step}\n${lines.slice(0, 14).join("\n")}${more}`);
  };
  const news = (step: string) => {
    const [a, b] = errors.map((list) => list.splice(0));
    const only = b.filter((line) => !a.includes(line));
    say(`${step}: errors`, only.map((line) => `! ${line.slice(0, 500)}`));
  };
  const both = <T>(run: (page: Page) => Promise<T>) => Promise.all(pages.map(run));

  await Promise.all(pages.map((page, i) => open(page, PORTS[i], item)));
  news("start");
  if (ssr) return out;

  const all = item.startsWith("demos/") ? await pages[0].$$eval("#root section[id]", (list) => list.map((e) => e.id)) : [""];
  for (const section of id ? [id] : all) {
    const scope = section ? `[id="${section}"]` : "#root";
    const check = async (step: string) => {
      const before = out.length;
      const [a, b] = await both((page) => read(page, scope));
      say(`${section} ${step}`, difference(a, b));
      news(`${section} ${step}`);
      return difference(a, b).every((line) => told.has(line)) && out.length === before;
    };
    await check("start");
    const names = await both(async (page) =>
      (await controls(page, scope)).evaluate((list) =>
        list.map((e) => `${e.localName} "${e.getAttribute("aria-label") ?? e.textContent?.trim().slice(0, 40)}"`),
      ),
    );
    const steps = Math.min(names[0].length, names[1].length, 24);
    for (let i = 0; i < steps; i++) {
      await both((page) => press(page, scope, i));
      const name = `press ${i} ${names[0][i]}`;
      if (!(await check(name))) continue;
      for (const key of ["ArrowDown", "Enter", "Escape"]) {
        await both(async (page) => {
          await page.keyboard.press(key, { delay: 60 });
          await page.waitForTimeout(key === "Escape" ? 350 : 200);
        });
        if (!(await check(`${name}, then ${key}`))) break;
      }
    }
  }
  return out;
}

async function work(browser: Awaited<ReturnType<typeof chromium.launch>>, queue: string[]) {
  const errors: string[][] = [[], []];
  const pages: Page[] = [];
  for (const list of errors) {
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: "reduce" });
    // tsx compiles named functions with this helper, which the page doesn't have.
    await context.addInitScript("globalThis.__name = (value) => value");
    const page = await context.newPage();
    page.on("pageerror", (error) => list.push(error.message));
    page.on("console", (message) => ["error", "warning"].includes(message.type()) && list.push(message.text()));
    pages.push(page);
  }
  for (let item = queue.shift(); item; item = queue.shift()) {
    const out = await compare(pages, item, errors).catch((error: Error) => [`## ${item} FAILED ${error.message.slice(0, 300)}`]);
    console.log(out.length ? out.join("\n") : `ok ${item}`);
  }
}

async function main() {
  const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH });
  const queue = [...items];
  await Promise.all(Array.from({ length: Math.min(workers, queue.length) }, () => work(browser, queue)));
  await browser.close();
}

void main();
