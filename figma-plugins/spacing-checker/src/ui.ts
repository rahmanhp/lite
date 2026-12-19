import { $, fmt, note, onMessage, rows, send } from "../../shared/ui";

type Finding = { id: string; name: string; issues: { prop: string; value: number; fix: number }[] };
const LABEL: Record<string, string> = {
  itemSpacing: "Gap",
  counterAxisSpacing: "Row gap",
  paddingTop: "Top",
  paddingRight: "Right",
  paddingBottom: "Bottom",
  paddingLeft: "Left",
};
let findings: Finding[] = [];

onMessage<{ type: string; findings?: Finding[]; selected?: number; scale?: number[]; message?: string }>((msg) => {
  if (msg.type === "error") {
    $("notes").innerHTML = note(msg.message ?? "Something went wrong.", "danger");
    return;
  }
  if (msg.type !== "results") return;
  findings = msg.findings ?? [];
  const selected = (msg.selected ?? 0) > 0;
  $("result").hidden = !selected;
  $("empty").hidden = selected;
  $<HTMLButtonElement>("select").disabled = !findings.length;
  $<HTMLButtonElement>("fix").disabled = !findings.length;
  $("scale").textContent = `Lite spacing: ${(msg.scale ?? []).join(", ")}.`;
  if (!selected) return;
  const values = findings.reduce((n, f) => n + f.issues.length, 0);
  $("summary").textContent = values
    ? `${fmt(values)} value${values === 1 ? "" : "s"} off the scale in ${fmt(findings.length)} layer${findings.length === 1 ? "" : "s"}`
    : "Every gap and padding is on the scale";
  $("list").innerHTML = rows(
    findings.map((f) => ({
      id: f.id,
      title: f.name,
      sub: f.issues.map((i) => `${LABEL[i.prop]} ${i.value} → ${i.fix}`).join(" · "),
      chip: { text: `${f.issues.length} off`, tone: "warning" },
    })),
    { clickable: true },
  );
  $("notes").innerHTML = "";
});
$("list").addEventListener("click", (e) => {
  const row = (e.target as HTMLElement).closest<HTMLButtonElement>("button.row");
  if (row) send("select", { ids: [row.dataset.id] });
});
$("select").addEventListener("click", () => send("select", { ids: findings.map((f) => f.id) }));
$("fix").addEventListener("click", () => {
  $<HTMLButtonElement>("fix").disabled = true;
  send("fix", { ids: findings.map((f) => f.id) });
});
