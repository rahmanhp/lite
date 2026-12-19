import { $, copyText, download, esc, fmt, note, onMessage, segmented, send } from "../../shared/ui";
import { duplicateName, EXTENSION, exportCollection, type ExportCollection, type Format } from "./format";

let collections: ExportCollection[] = [];
let output = "";
const format = segmented($("format"), render);
const select = $<HTMLSelectElement>("collection");

function render() {
  const has = collections.length > 0;
  $("result").hidden = !has;
  $("empty").hidden = has;
  if (!has) {
    output = "";
  } else {
    const c = collections[Number(select.value) || 0];
    const dup = duplicateName(c);
    output = exportCollection(c, format() as Format);
    $("code").textContent = output;
    const plural = (n: number, w: string) => `${fmt(n)} ${w}${n === 1 ? "" : "s"}`;
    $("notes").innerHTML =
      note(`${plural(c.variables.length, "variable")} in ${plural(c.modes.length, "mode")}.`) +
      (dup ? note(`Two variables share the name ${dup}. Rename one, then export again.`, "danger") : "");
    $<HTMLButtonElement>("download").disabled = !!dup;
  }
  $<HTMLButtonElement>("copy").disabled = !has;
  if (!has) $<HTMLButtonElement>("download").disabled = true;
}

select.addEventListener("change", render);
$("copy").addEventListener("click", () => {
  const ok = copyText(output);
  send("notify", { text: ok ? "Copied" : "Couldn’t copy. Select the code and copy it instead.", error: !ok });
});
$("download").addEventListener("click", () => {
  const c = collections[Number(select.value) || 0];
  const name = c.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "tokens";
  const f = format() as Format;
  download(`${name}${f === "tailwind" ? ".theme" : ""}.${EXTENSION[f]}`, output, f === "json" ? "application/json" : "text/css");
});

onMessage<{ type: string; collections?: ExportCollection[]; message?: string }>((msg) => {
  if (msg.type === "collections") {
    collections = msg.collections ?? [];
    select.innerHTML = collections
      .map((c, i) => `<option value="${i}">${esc(c.name)} · ${c.modes.map((m) => esc(m.name)).join(" and ")}</option>`)
      .join("");
    render();
  }
  if (msg.type === "error") $("notes").innerHTML = note(msg.message ?? "Something went wrong.", "danger");
});
send("load");
render();
