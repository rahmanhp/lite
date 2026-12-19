import { $, fmt, note, onMessage, rows, send } from "../../shared/ui";

type Group = "hidden" | "empty" | "styles" | "variables";
type Scan = Record<Group, { ids: string[]; pages: number }>;
const TITLE: Record<Group, string> = { hidden: "Hidden layers", empty: "Empty frames", styles: "Unused styles", variables: "Unused variables" };
const plural = (n: number, w: string) => `${fmt(n)} ${w}${n === 1 ? "" : "s"}`;

const checked = () => [...$("list").querySelectorAll<HTMLInputElement>("input:checked")].map((i) => i.value as Group);
function update() {
  const none = checked().length === 0;
  $<HTMLButtonElement>("clean").disabled = none;
  $<HTMLButtonElement>("preview").disabled = !checked().some((g) => g === "hidden" || g === "empty");
}

onMessage<{ type: string; scan?: Scan; message?: string }>((msg) => {
  if (msg.type === "error") {
    $("loading").hidden = true;
    $("result").hidden = false;
    $("notes").innerHTML = note(msg.message ?? "Something went wrong.", "danger");
    return;
  }
  if (msg.type !== "results" || !msg.scan) return;
  const scan = msg.scan;
  const groups = (Object.keys(TITLE) as Group[]).filter((g) => scan[g].ids.length);
  $("loading").hidden = true;
  $("result").hidden = !groups.length;
  $("empty").hidden = groups.length > 0;
  $("list").innerHTML = rows(
    groups.map((g) => ({
      id: g,
      title: TITLE[g],
      sub: g === "hidden" || g === "empty" ? `On ${plural(scan[g].pages, "page")}` : g === "styles" ? "Local styles no layer uses" : "Local variables nothing refers to",
      chip: { text: fmt(scan[g].ids.length), tone: "neutral" },
    })),
    { checkable: true },
  );
  $("notes").innerHTML = "";
  update();
});
$("list").addEventListener("change", update);
$("preview").addEventListener("click", () => send("preview", { groups: checked() }));
$("clean").addEventListener("click", () => {
  $<HTMLButtonElement>("clean").disabled = true;
  $("result").hidden = true;
  $("loading").hidden = false;
  send("clean", { groups: checked() });
});
