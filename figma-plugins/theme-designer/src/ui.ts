import { $, esc, note, onMessage, rows, segmented, send, type Tone } from "../../shared/ui";
import { designTheme, type DesignedTheme } from "./theme";

const SWATCHES = ["primary", "primary-subtle", "success", "warning", "danger", "info"];
const TONE: Record<string, Tone> = { AAA: "success", AA: "success", "AA Large": "warning", Fail: "danger" };

let theme: DesignedTheme | null = null;
const mode = segmented($("mode"), render);

function render() {
  const brand = $<HTMLInputElement>("brand").value;
  theme = designTheme(brand);
  $("result").hidden = !theme;
  $("empty").hidden = !!theme;
  $<HTMLButtonElement>("create").disabled = !theme;
  if (!theme) return;
  $<HTMLInputElement>("picker").value = theme.brand.toLowerCase();
  const m = theme[mode() as "light" | "dark"];
  $("swatches").innerHTML = SWATCHES.map((role) => `<span title="${role}" style="background:${esc(m.colors[role])}"></span>`).join("");
  $("checks").innerHTML = rows(
    m.checks.map((c) => ({ title: c.role, sub: c.detail, chip: { text: c.level === "Fail" ? "Fails" : c.level, tone: TONE[c.level] } })),
  );
  $("notes").innerHTML = theme.notes.map((n) => note(n, "danger")).join("");
}

$("brand").addEventListener("input", render);
$("picker").addEventListener("input", (e) => {
  $<HTMLInputElement>("brand").value = (e.target as HTMLInputElement).value.toUpperCase();
  render();
});
$("reset").addEventListener("click", () => {
  $<HTMLInputElement>("brand").value = "";
  render();
  $("brand").focus();
});
$("create").addEventListener("click", () => {
  if (!theme) return;
  $<HTMLButtonElement>("create").disabled = true;
  send("create", { theme: { light: theme.light.colors, dark: theme.dark.colors } });
});
onMessage<{ type: string; message?: string }>((msg) => {
  if (msg.type === "done") $<HTMLButtonElement>("create").disabled = false;
  if (msg.type === "error") {
    $<HTMLButtonElement>("create").disabled = false;
    $("notes").innerHTML = note(msg.message ?? "Something went wrong. Please try again.", "danger");
  }
});
render();
