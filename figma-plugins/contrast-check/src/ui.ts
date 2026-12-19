import { $, fmt, note, onMessage, rows, send } from "../../shared/ui";

type Result = { id: string; name: string; detail: string; pass: boolean; label: string };
let failing: string[] = [];

onMessage<{ type: string; results?: Result[]; images?: number; selected?: number; message?: string }>((msg) => {
  if (msg.type === "error") {
    $("notes").innerHTML = note(msg.message ?? "Something went wrong.", "danger");
    return;
  }
  if (msg.type !== "results") return;
  const results = msg.results ?? [];
  const images = msg.images ?? 0;
  const has = results.length > 0 || images > 0;
  $("result").hidden = !has;
  $("empty").hidden = has;
  failing = results.filter((r) => !r.pass).map((r) => r.id);
  $<HTMLButtonElement>("select").disabled = !failing.length;
  if (!has) return;
  const total = results.length;
  const texts = `text${total === 1 ? "" : "s"}`;
  $("summary").innerHTML = failing.length
    ? `<strong>${fmt(failing.length)} of ${fmt(total)}</strong> ${texts} fail${failing.length === 1 ? "s" : ""} AA`
    : `<strong>All ${fmt(total)}</strong> ${texts} pass AA`;
  $("list").innerHTML = rows(
    results.map((r) => ({ id: r.id, title: r.name, sub: r.detail, chip: { text: r.label, tone: r.pass ? "success" : "danger" } })),
    { clickable: true },
  );
  $("notes").innerHTML = images
    ? note(`${fmt(images)} text${images === 1 ? " sits" : "s sit"} on an image or gradient. Check ${images === 1 ? "it" : "them"} by eye.`)
    : "";
});

$("list").addEventListener("click", (e) => {
  const row = (e.target as HTMLElement).closest<HTMLButtonElement>("button.row");
  if (row) send("select", { ids: [row.dataset.id] });
});
$("select").addEventListener("click", () => send("select", { ids: failing }));
$("check").addEventListener("click", () => send("check"));
