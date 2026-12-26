/** A code field: one real text field, drawn as separate boxes. Paste, autofill and screen readers see a normal field. */

/** The field lies over the boxes and shows nothing itself. */
export const OTP_STYLE =
  "position:absolute;inset:0;width:100%;height:100%;text-align:left;opacity:1;color:transparent;pointer-events:all;background:transparent;caret-color:transparent;border:0 solid transparent;outline:0 solid transparent;box-shadow:none;line-height:1;letter-spacing:-.5em;font-size:16px;font-family:monospace;font-variant-numeric:tabular-nums";

const CARET = "pointer-events-none absolute inset-0 flex items-center justify-center";

/** Keeps the boxes (`data-liteds-otp-slot="0"`…) the same as the field. */
export function otp(root: HTMLElement, onChange: (value: string) => void) {
  const input = root.querySelector<HTMLInputElement>("input")!;
  let last = input.value;
  const draw = () => {
    const { value, maxLength } = input;
    const focused = document.activeElement === input;
    const start = input.selectionStart ?? value.length;
    const end = input.selectionEnd ?? start;
    for (const slot of root.querySelectorAll<HTMLElement>("[data-liteds-otp-slot]")) {
      const index = Number(slot.dataset.litedsOtpSlot);
      const active = focused && (start === end ? index === Math.min(start, maxLength > 0 ? maxLength - 1 : start) : index >= start && index < end);
      const char = value[index] ?? "";
      slot.toggleAttribute("data-active", active);
      const caret = active && !char;
      if ((slot.firstChild?.nodeType === 3 ? slot.firstChild.nodeValue : "") === char && Boolean(slot.querySelector("[data-otp-caret]")) === caret) continue;
      slot.textContent = char;
      if (!caret) continue;
      const mark = document.createElement("span");
      mark.setAttribute("aria-hidden", "true");
      mark.dataset.otpCaret = "";
      mark.className = CARET;
      mark.append(document.createElement("span"));
      (mark.firstChild as HTMLElement).className = "h-5 w-px animate-pulse bg-fg";
      slot.append(mark);
    }
  };
  /** A box that is filled is selected as a whole, so typing there replaces it. */
  const select = () => {
    if (document.activeElement !== input) return;
    const { value, selectionStart: start, selectionEnd: end } = input;
    if (start !== null && start === end && value.length) {
      if (start < value.length) input.setSelectionRange(start, start + 1);
      else if (value.length === input.maxLength) input.setSelectionRange(start - 1, start);
    }
    draw();
  };
  const onInput = (event: Event) => {
    const pattern = input.getAttribute("pattern");
    if (pattern && input.value && !new RegExp(pattern).test(input.value)) {
      event.stopImmediatePropagation();
      input.value = last;
    } else if (input.value !== last) {
      last = input.value;
      onChange(last);
    }
    draw();
  };
  const onPaste = (event: ClipboardEvent) => {
    // "123 456" and "123-456" are the code 123456.
    const text = event.clipboardData?.getData("text/plain") ?? "";
    const clean = text.replace(/[\s-]/g, "");
    if (clean === text || !clean) return;
    event.preventDefault();
    const { value, selectionStart: from, selectionEnd: to } = input;
    input.value = (value.slice(0, from ?? value.length) + clean + value.slice(to ?? value.length)).slice(0, input.maxLength > 0 ? input.maxLength : undefined);
    input.dispatchEvent(new Event("input", { bubbles: true }));
  };
  input.addEventListener("input", onInput, true);
  input.addEventListener("paste", onPaste);
  input.addEventListener("focus", select);
  input.addEventListener("blur", draw);
  document.addEventListener("selectionchange", select);
  draw();
  return {
    draw() {
      last = input.value;
      draw();
    },
    stop() {
      input.removeEventListener("input", onInput, true);
      input.removeEventListener("paste", onPaste);
      input.removeEventListener("focus", select);
      input.removeEventListener("blur", draw);
      document.removeEventListener("selectionchange", select);
    },
  };
}
