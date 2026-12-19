import { $, esc, fmt, note, onMessage, segmented, send } from "../../shared/ui";
import { generate, type Kind } from "./content";

const SAMPLE = 4;
let count = 0;
let seed = Date.now();
let values: string[] = [];
const kind = segmented($("kind"), render);

function render() {
  const has = count > 0;
  $("result").hidden = !has;
  $("empty").hidden = has;
  values = generate(kind() as Kind, Math.max(count, SAMPLE), seed);
  $("list").innerHTML = values
    .slice(0, has ? Math.min(count, SAMPLE) : SAMPLE)
    .map((v) => `<li><div class="row"><span class="text"><span class="title">${esc(v)}</span></span></div></li>`)
    .join("");
  const button = $<HTMLButtonElement>("fill");
  button.disabled = !has;
  button.textContent = has ? `Fill ${fmt(count)} layer${count === 1 ? "" : "s"}` : "Fill layers";
  $("notes").innerHTML =
    has && values.length < count ? note(`Only ${fmt(values.length)} different values; the rest stay as they are.`) : "";
}

onMessage<{ type: string; count?: number; names?: string[]; message?: string }>((msg) => {
  if (msg.type === "selection") {
    count = msg.count ?? 0;
    $<HTMLInputElement>("selected").value = count ? `${fmt(count)} text layer${count === 1 ? "" : "s"}` : "";
    render();
  }
  if (msg.type === "error") $("notes").innerHTML = note(msg.message ?? "Something went wrong.", "danger");
});
$("shuffle").addEventListener("click", () => {
  seed = (seed * 7 + 13) >>> 0 || 1;
  render();
});
$("fill").addEventListener("click", () => {
  send("fill", { values });
  seed = (seed * 7 + 13) >>> 0 || 1;
  render();
});
