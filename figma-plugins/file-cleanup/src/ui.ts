import { $, fmt, note, onMessage, rows, segmented, send } from "../../shared/ui";

type Group = "hidden" | "empty" | "styles" | "variables";
type Scope = "page" | "all";
type Scan = Record<Group, { ids: string[]; pages: number }> & { unsure: boolean };
const TITLE: Record<Group, string> = { hidden: "Hidden layers", empty: "Empty frames", styles: "Unused styles", variables: "Unused variables" };
const plural = (n: number, w: string) => `${fmt(n)} ${w}${n === 1 ? "" : "s"}`;

let scanned: Scope | null = null;
const scope = segmented($("scope"), () => {
  $("scan").textContent = scope() === "all" ? "Scan all pages" : "Scan this page";
  show("start");
});

/** Shows one body state: start, loading, result or empty. */
function show(state: "start" | "loading" | "result" | "empty") {
  for (const id of ["start", "loading", "result", "empty"]) $(id).hidden = id !== state;
  if (state !== "result") $("list").innerHTML = "";
  if (state === "start" || state === "loading") $("notes").innerHTML = "";
  $<HTMLButtonElement>("scan").disabled = state === "loading";
  update();
}

const checked = () => [...$("list").querySelectorAll<HTMLInputElement>("input:checked")].map((i) => i.value as Group);
function update() {
  $<HTMLButtonElement>("clean").disabled = checked().length === 0;
  $<HTMLButtonElement>("preview").disabled = !checked().some((g) => g === "hidden" || g === "empty");
}

function scan() {
  scanned = scope() as Scope;
  $("loading-text").textContent = scanned === "all" ? "Every page, style and variable is checked." : "Every layer on this page is checked.";
  show("loading");
  send("scan", { scope: scanned });
}

onMessage<{ type: string; scan?: Scan; message?: string }>((msg) => {
  if (msg.type === "error") {
    show("start");
    $("notes").innerHTML = note(msg.message ?? "Something went wrong.", "danger");
    return;
  }
  if (msg.type !== "results" || !msg.scan) return;
  const result = msg.scan;
  const all = scanned === "all";
  if (result.unsure) $("notes").innerHTML = note("Some layers couldn’t be read, so unused variables are left out.");
  const groups = (Object.keys(TITLE) as Group[]).filter((g) => result[g].ids.length);
  if (!groups.length) {
    $("empty-title").textContent = all ? "This file is clean" : "This page is clean";
    $("empty-text").textContent = all
      ? "No hidden layers, empty frames, unused local styles or variables to remove."
      : "No hidden layers or empty frames. Scan all pages to check styles and variables too.";
    show("empty");
    return;
  }
  $("found").textContent = all ? "Found in this file" : "Found on this page";
  $("list").innerHTML = rows(
    groups.map((g) => ({
      id: g,
      title: TITLE[g],
      sub:
        g === "styles"
          ? "Local styles no layer uses"
          : g === "variables"
            ? "Not used here, not in a library"
            : all
              ? `On ${plural(result[g].pages, "page")}`
              : "On this page",
      chip: { text: fmt(result[g].ids.length), tone: "neutral" },
    })),
    { checkable: true },
  );
  show("result");
  if (!all) $("notes").innerHTML = note("Unused styles and variables are checked only with All pages.");
});
$("scan").addEventListener("click", scan);
$("rescan").addEventListener("click", scan);
$("list").addEventListener("change", update);
$("preview").addEventListener("click", () => send("preview", { scope: scanned, groups: checked() }));
$("clean").addEventListener("click", () => {
  const groups = checked();
  $("loading-text").textContent = "Removing what you picked…";
  show("loading");
  send("clean", { scope: scanned, groups });
});
