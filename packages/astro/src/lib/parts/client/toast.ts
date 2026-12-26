import { afterMotion, behavior, control, emit, settings } from "@/lib/browser/behavior";

const paused = new Set<(paused: boolean) => void>();

behavior("toastviewport", (region) => {
  const list = region.querySelector<HTMLElement>("ol")!;
  const { hotkey = ["F8"] } = settings<{ hotkey: string[] }>(region);
  const pause = (on: boolean) => paused.forEach((run) => run(on));
  list.addEventListener("pointerenter", () => pause(true));
  list.addEventListener("pointerleave", () => pause(false));
  list.addEventListener("focusin", () => pause(true));
  list.addEventListener("focusout", () => pause(false));
  const onKey = (event: KeyboardEvent) => {
    if (hotkey.length && hotkey.every((key) => event.code === key || (event as unknown as Record<string, unknown>)[key])) list.focus();
  };
  document.addEventListener("keydown", onKey);
  return () => document.removeEventListener("keydown", onKey);
});

/** A toast waits in the page and is shown in the viewport with `liteds.open = true` on its root. */
behavior("toast", (root) => {
  const { duration = 5000, open = false } = settings<{ duration: number | null; open: boolean }>(root);
  const source = root.querySelector<HTMLElement>("li")!;
  let toast: HTMLElement | undefined;
  let stop: (() => void) | undefined;
  const viewport = () => document.querySelector<HTMLElement>('[data-liteds~="toastviewport"] > ol');

  const close = (silent = false) => {
    const now = toast;
    if (!now || (!silent && !emit(root, "open-change", false))) return;
    toast = undefined;
    stop?.();
    if (now.contains(document.activeElement)) viewport()?.focus();
    now.dataset.state = "closed";
    afterMotion(now, () => now.remove());
  };
  const show = (silent = false) => {
    const list = viewport();
    if (!list || toast || (!silent && !emit(root, "open-change", true))) return;
    const now = source.cloneNode(true) as HTMLElement;
    toast = now;
    now.dataset.state = "open";
    list.append(now);

    // The time stands still while people read or use a toast.
    let left = duration ?? Infinity;
    let from = Date.now();
    let timer: ReturnType<typeof setTimeout> | undefined;
    const run = (still: boolean) => {
      clearTimeout(timer);
      if (still) return void (left -= Date.now() - from);
      from = Date.now();
      if (Number.isFinite(left)) timer = setTimeout(close, left);
    };
    run(false);
    paused.add(run);
    stop = () => {
      clearTimeout(timer);
      paused.delete(run);
    };

    now.addEventListener("keydown", (event) => event.key === "Escape" && close());
    onPartOf(now, close);
    // A swipe to the right sends it away.
    let start: number | undefined;
    now.addEventListener("pointerdown", (event) => {
      if (event.button === 0 && !(event.target as Element).closest("button, a")) start = event.clientX;
    });
    now.addEventListener("pointermove", (event) => {
      if (start !== undefined && event.clientX - start > 2) now.style.transform = `translateX(${event.clientX - start}px)`;
    });
    const end = (event: PointerEvent) => {
      if (start === undefined) return;
      const far = event.clientX - start > 50;
      start = undefined;
      now.style.transform = "";
      if (far) close();
    };
    now.addEventListener("pointerup", end);
    now.addEventListener("pointercancel", end);
  };
  // The copy in the viewport is not inside the root: its buttons tell the root.
  const onPartOf = (element: HTMLElement, done: () => void) =>
    element.addEventListener("click", (event) => {
      const button = (event.target as Element).closest<HTMLElement>('[data-liteds-part~="toast-close"], [data-liteds-part~="toast-action"]');
      if (!button) return;
      if (button.matches('[data-liteds-part~="toast-action"]') && !emit(root, "action")) return;
      done();
    });
  control(root, { open: { get: () => Boolean(toast), set: (next: boolean) => (next ? show(true) : close(true)) } });
  if (open) show(true);
  return () => {
    stop?.();
    toast?.remove();
  };
});
