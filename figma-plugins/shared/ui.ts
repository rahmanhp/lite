/** Helpers for a Lite plugin window (the iframe). The main thread is `main.ts`. */
import { floatingScrollBars } from "@/lib/scroll-bars";

export const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;

export const esc = (s: string) => s.replace(/[<>&"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;" })[c]!);

export const fmt = (n: number) => n.toLocaleString("en-US");

/** Sends a message to the main thread. */
export function send(type: string, data: Record<string, unknown> = {}) {
  parent.postMessage({ pluginMessage: { type, ...data } }, "*");
}

/** Calls `handler` with every message from the main thread. */
export function onMessage<T extends { type: string }>(handler: (msg: T) => void) {
  window.addEventListener("message", (e) => {
    const msg = (e.data as { pluginMessage?: T } | null)?.pluginMessage;
    if (msg) handler(msg);
  });
}

export type Tone = "success" | "warning" | "danger" | "info" | "neutral";
export type Row = { title: string; sub?: string; chip?: { text: string; tone: Tone }; id?: string; checked?: boolean };

/** Rows as list items. With `checkable`, each row has a checkbox (value = id); with `clickable`, it is a button. */
export function rows(items: Row[], options: { checkable?: boolean; clickable?: boolean } = {}) {
  return items
    .map((r) => {
      const text = `<span class="text"><span class="title">${esc(r.title)}</span>${r.sub ? `<span class="sub">${esc(r.sub)}</span>` : ""}</span>`;
      const chip = r.chip ? `<span class="chip ${r.chip.tone}">${esc(r.chip.text)}</span>` : "";
      if (options.checkable)
        return `<li><label class="row"><input type="checkbox" value="${esc(r.id ?? "")}"${r.checked === false ? "" : " checked"} />${text}${chip}</label></li>`;
      if (options.clickable) return `<li><button type="button" class="row" data-id="${esc(r.id ?? "")}">${text}${chip}</button></li>`;
      return `<li><div class="row">${text}${chip}</div></li>`;
    })
    .join("");
}

/** The empty state: what to do first. */
export const empty = (title: string, text: string) => `<div class="empty"><strong>${esc(title)}</strong><span>${esc(text)}</span></div>`;

export const note = (text: string, tone: "info" | "danger" = "info") => `<p class="note${tone === "danger" ? " danger" : ""}">${esc(text)}</p>`;

/** Copies text; the plugin iframe has no Clipboard API permission, so through a hidden field. */
export function copyText(text: string) {
  const field = document.createElement("textarea");
  field.value = text;
  field.setAttribute("readonly", "");
  field.style.position = "fixed";
  field.style.opacity = "0";
  document.body.appendChild(field);
  field.select();
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  }
  field.remove();
  return ok;
}

/** Saves text as a file. */
export function download(name: string, text: string, type = "text/plain") {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = Object.assign(document.createElement("a"), { href: url, download: name });
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Wires a segmented switch (`.seg` with `data-value` buttons); returns a getter for the pressed value. */
export function segmented(el: HTMLElement, onChange: (value: string) => void) {
  const buttons = [...el.querySelectorAll<HTMLButtonElement>("button")];
  for (const b of buttons)
    b.addEventListener("click", () => {
      for (const x of buttons) x.setAttribute("aria-pressed", String(x === b));
      onChange(b.dataset.value!);
    });
  return () => buttons.find((b) => b.getAttribute("aria-pressed") === "true")!.dataset.value!;
}

const bar = (axis: "x" | "y") => {
  const el = document.createElement("div");
  el.setAttribute("aria-hidden", "true");
  el.dataset.scrollBar = axis;
  return document.body.appendChild(el);
};
// Every window imports this file, so every window has the floating bars.
floatingScrollBars({ x: bar("x"), y: bar("y") });
