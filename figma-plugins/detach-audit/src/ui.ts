import { $, fmt, note, onMessage, rows, segmented, send } from "../../shared/ui";

type Finding = { id: string; kind: "instance" | "color"; name: string; detail: string };
let findings: Finding[] = [];
let variables = 0;
const filter = segmented($("filter"), render);
const shown = () => findings.filter((f) => filter() === "all" || f.kind === filter());

function render() {
  const has = findings.length > 0;
  $("result").hidden = !has;
  $("empty").hidden = has;
  $<HTMLButtonElement>("select").disabled = !shown().length;
  if (!has) return;
  const instances = findings.filter((f) => f.kind === "instance").length;
  const colors = findings.length - instances;
  const plural = (n: number, w: string) => `${fmt(n)} ${w}${n === 1 ? "" : "s"}`;
  $("summary").textContent = `${plural(instances, "detached instance")}, ${plural(colors, "loose color")}`;
  $("list").innerHTML = rows(
    shown().map((f) => ({ id: f.id, title: f.name, sub: f.detail, chip: f.kind === "instance" ? { text: "Instance", tone: "warning" } : { text: "Color", tone: "info" } })),
    { clickable: true },
  );
  $("notes").innerHTML =
    colors && !variables ? note("No color variables in this file, so there are no suggestions. Add the Lite library and check again.") : "";
}

onMessage<{ type: string; findings?: Finding[]; variables?: number; message?: string }>((msg) => {
  if (msg.type === "results") {
    findings = msg.findings ?? [];
    variables = msg.variables ?? 0;
    render();
  }
  if (msg.type === "error") $("notes").innerHTML = note(msg.message ?? "Something went wrong.", "danger");
});
$("list").addEventListener("click", (e) => {
  const row = (e.target as HTMLElement).closest<HTMLButtonElement>("button.row");
  if (row) send("select", { ids: [row.dataset.id] });
});
$("select").addEventListener("click", () => send("select", { ids: shown().map((f) => f.id) }));
$("check").addEventListener("click", () => send("check"));
