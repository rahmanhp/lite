import { $, fmt, note, onMessage, rows, send } from "../../shared/ui";
import { applyRule, type LayerInfo } from "./rename";

type Layer = LayerInfo & { id: string };
let layers: Layer[] = [];
let names: { id: string; name: string }[] = [];
const rule = $<HTMLInputElement>("rule");

function render() {
  const has = layers.length > 0;
  $("result").hidden = !has;
  $("empty").hidden = has;
  const results = layers.map((l) => ({ layer: l, ...applyRule(rule.value, l) }));
  names = results.map((r) => ({ id: r.layer.id, name: r.name }));
  const changing = results.filter((r) => r.name && r.name !== r.layer.name).length;
  const button = $<HTMLButtonElement>("rename");
  button.disabled = !changing;
  button.textContent = changing ? `Rename ${fmt(changing)} layer${changing === 1 ? "" : "s"}` : "Rename layers";
  if (!has) return;
  $("preview-label").textContent = `Preview · ${fmt(layers.length)} layer${layers.length === 1 ? "" : "s"}`;
  $("list").innerHTML = rows(results.map((r) => ({ title: r.name || r.layer.name, sub: r.layer.name })));
  const missing = new Map<string, number>();
  for (const r of results) for (const t of r.missing) missing.set(t, (missing.get(t) ?? 0) + 1);
  $("notes").innerHTML = [...missing]
    .map(([token, n]) => note(`${fmt(n)} layer${n === 1 ? " has" : "s have"} no {${token}}, so that part is left out.`))
    .join("");
}

rule.addEventListener("input", render);
onMessage<{ type: string; layers?: Layer[]; message?: string }>((msg) => {
  if (msg.type === "layers") {
    layers = msg.layers ?? [];
    render();
  }
  if (msg.type === "error") $("notes").innerHTML = note(msg.message ?? "Something went wrong.", "danger");
});
$("cancel").addEventListener("click", () => send("cancel"));
$("rename").addEventListener("click", () => {
  $<HTMLButtonElement>("rename").disabled = true;
  send("rename", { names });
});
