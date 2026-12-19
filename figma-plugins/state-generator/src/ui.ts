import { $, note, onMessage, rows, send } from "../../shared/ui";

const checked = () => [...$("list").querySelectorAll<HTMLInputElement>("input:checked")].map((i) => i.value);
function update() {
  const n = checked().length;
  const button = $<HTMLButtonElement>("create");
  button.disabled = !n;
  button.textContent = n ? `Create ${n} variant${n === 1 ? "" : "s"}` : "Create variants";
}

onMessage<{ type: string; name?: string; states?: string[]; existing?: string[]; error?: string; message?: string }>((msg) => {
  if (msg.type === "error") {
    $("notes").innerHTML = note(msg.message ?? "Something went wrong.", "danger");
    update();
    return;
  }
  if (msg.type !== "base") return;
  const has = !!msg.name;
  $("result").hidden = !has;
  $("empty").hidden = has;
  $("empty").querySelector("span")!.textContent = msg.error || "Pick one component or component set. Its states are added as variants.";
  if (has) {
    $<HTMLInputElement>("base").value = msg.name!;
    $("list").innerHTML = rows((msg.states ?? []).map((s) => ({ id: s, title: s, sub: s === "Disabled" ? "A copy at 50% opacity" : "A copy to restyle" })), {
      checkable: true,
    });
    const existing = msg.existing ?? [];
    $("notes").innerHTML = existing.length
      ? note(`Already has ${existing.join(", ")}.`)
      : "";
    if (!(msg.states ?? []).length) $("notes").innerHTML = note("Every state is already there.");
  }
  update();
});
$("list").addEventListener("change", update);
$("cancel").addEventListener("click", () => send("cancel"));
$("create").addEventListener("click", () => {
  $<HTMLButtonElement>("create").disabled = true;
  send("create", { states: checked() });
});
