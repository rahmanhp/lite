import { computed, effect, linkedSignal, signal } from "@angular/core";
import {
  buildingsStrokeIcon,
  calendarStrokeIcon,
  cameraStrokeIcon,
  chatCircleStrokeIcon,
  checkStrokeIcon,
  cloudCheckStrokeIcon,
  envelopeStrokeIcon,
  fileCodeStrokeIcon,
  fileStrokeIcon,
  fileTextStrokeIcon,
  flagStrokeIcon,
  folderOpenStrokeIcon,
  folderStrokeIcon,
  gearStrokeIcon,
  homeSolidIcon,
  homeStrokeIcon,
  imageStrokeIcon,
  magnifyingSolidIcon,
  magnifyingStrokeIcon,
  microphoneStrokeIcon,
  noteTextStrokeIcon,
  personSolidIcon,
  personStrokeIcon,
  plusStrokeIcon,
  shoppingBagSolidIcon,
  shoppingBagStrokeIcon,
  sparkleStrokeIcon,
  usersStrokeIcon,
  wrenchStrokeIcon,
} from "@liteds/icons-angular";
import { fill } from "@/components/ui/input-utils";
import type { KanbanCard } from "@/components/ui/kanban";
import type { TreeViewItem } from "@/components/ui/tree-view";
import { agentDemo } from "@/content/agent-demo";
import { dataDemo } from "@/content/data-demo";
import { navigationDemo } from "@/content/navigation-demo";
import { preview as copy } from "@/content/preview";

/** What several demos share, as the `live-*.tsx` files of the docs do for React. */
export const s = copy.sections;
export const SIZES = ["sm", "md", "lg"] as const;
export const COUNTRIES = Object.entries(s.combobox.options).map(([value, label]) => ({ value, label }));
// A fixed month keeps the preview and its screenshots stable.
export const MONTH = new Date(2026, 2, 1);

export const TAB_KEYS = ["overview", "activity", "settings"] as const;
export const STEP_KEYS = ["account", "shipping", "payment", "review"] as const;
export const SIDEBAR = [
  ["home", homeStrokeIcon],
  ["projects", folderStrokeIcon],
  ["team", usersStrokeIcon],
  ["settings", gearStrokeIcon],
] as const;

export type Card = KanbanCard & { label: string; due: string; person: string };
export const money = (value: unknown) => `$${Number(value).toFixed(2)}`;
export const TONES = ["bg-warning-subtle", "bg-success-subtle", "bg-danger-subtle", "bg-primary-subtle"];
export type Turn = { id: number; from: "user" | "assistant"; text: string; status?: "waiting" | "writing" };

/** Drawn pictures for the demos, so the docs need no photos. Their colors are part of the picture, not of the theme. */
export const DAY = { sky: ["#9ed0ff", "#e9f5ff"], sun: "#ffd166", far: "#8fb9a8", near: "#5b9a78", front: "#3c7a5a" };
export const NIGHT = { sky: ["#0b1437", "#33407a"], sun: "#f4f1de", far: "#2c3e63", near: "#1f2f50", front: "#141f38" };
export const PLACES = [
  ["#8ecae6", "#219ebc", "#126782"],
  ["#cdb4db", "#8e7dbe", "#4a4e8a"],
  ["#d8f3dc", "#74c69d", "#2d6a4f"],
  ["#ffe8d6", "#f4a261", "#2a9d8f"],
  ["#dbe7f5", "#8d99ae", "#475569"],
];

export const COMPANY_ICONS = [{ icon: flagStrokeIcon }, { icon: usersStrokeIcon }, { icon: buildingsStrokeIcon }];
export const NUMBERS = [
  { visitors: 1284, revenue: 48210, rate: 0.962 },
  { visitors: 1391, revenue: 51875, rate: 0.974 },
  { visitors: 982, revenue: 9640, rate: 0.891 },
];

export const ME = dataDemo.people[3];
export const KINDS = {
  comment: { icon: chatCircleStrokeIcon },
  done: { icon: checkStrokeIcon },
  backup: { icon: cloudCheckStrokeIcon },
  file: { icon: fileStrokeIcon },
  join: { icon: plusStrokeIcon },
};
/** Places the two cursors go to, one after the other. */
export const PATHS = [
  [
    [18, 30],
    [34, 62],
    [58, 40],
    [26, 74],
  ],
  [
    [70, 24],
    [82, 58],
    [62, 78],
    [46, 30],
  ],
];

/** A counter that goes to `to` after `start()`, one step every `ms`. */
export function useRun(from: () => number, to: number, ms: number) {
  const step = linkedSignal(from);
  const running = signal(false);
  effect((onCleanup) => {
    if (!running()) return;
    const next = step() + 1;
    const timer = setTimeout(() => {
      step.set(next);
      if (next >= to) running.set(false);
    }, ms);
    onCleanup(() => clearTimeout(timer));
  });
  const start = () => {
    step.set(0);
    running.set(true);
  };
  return computed(() => ({ step: step(), running: running(), start }));
}

/** A made-up voice: words of a different length and loudness with short pauses. */
const speech = (t: number) => Math.max(0, Math.sin(t * 1.9)) * (0.45 + 0.35 * Math.sin(t * 11) + 0.2 * Math.sin(t * 23));
export function useSpeech(on: () => boolean) {
  const level = signal(0);
  effect((onCleanup) => {
    if (!on()) return;
    const start = performance.now();
    const timer = setInterval(() => level.set(Math.max(0, Math.min(1, speech((performance.now() - start) / 1000)))), 80);
    onCleanup(() => clearInterval(timer));
  });
  return computed(() => (on() ? level() : 0));
}

export const STEP_ICONS = {
  form: { icon: fileTextStrokeIcon },
  model: { icon: sparkleStrokeIcon },
  tool: { icon: wrenchStrokeIcon },
  mail: { icon: envelopeStrokeIcon },
};
export const PHONE = "(max-width: 40rem)";
export const watchPhone = (onChange: () => void) => {
  const query = window.matchMedia(PHONE);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};

/** The files get their icons here, so the demo text stays plain data. */
export function withIcons(items: readonly TreeViewItem[]): TreeViewItem[] {
  return items.map((item) => ({
    ...item,
    icon: item.children
      ? (open: boolean) => ({ icon: open ? folderOpenStrokeIcon : folderStrokeIcon })
      : { icon: item.id === "readme" ? fileTextStrokeIcon : fileCodeStrokeIcon },
    children: item.children && withIcons(item.children),
  }));
}
export const files = withIcons(navigationDemo.tree.items);
export const DOCK_ICONS = [homeStrokeIcon, chatCircleStrokeIcon, calendarStrokeIcon, imageStrokeIcon, gearStrokeIcon];
export const TAB_ICONS = [
  [homeStrokeIcon, homeSolidIcon],
  [magnifyingStrokeIcon, magnifyingSolidIcon],
  [shoppingBagStrokeIcon, shoppingBagSolidIcon],
  [personStrokeIcon, personSolidIcon],
];
export const DIAL_ICONS = [noteTextStrokeIcon, cameraStrokeIcon, microphoneStrokeIcon];
export const TOUR = ["#tour-search", "#tour-create", "#tour-members"];
export const gigabytes = (n: number) => fill(navigationDemo.usage.unit, { n });
export const MINUTE = 60_000;
export const pictures = agentDemo.images.items.map((image, i) => ({
  src: image.src,
  alt: image.alt,
  caption: navigationDemo.lightbox.captions[i],
}));

export const BIG = "text-display-section-mobile text-balance sm:text-display-section-tablet";

const JAKARTA: [number, number] = [-6.2, 106.8];
const OTHERS: [number, number][] = [
  [1.35, 103.8],
  [35.7, 139.7],
  [52.5, 13.4],
  [30.3, -97.7],
];
export const MARKERS = [{ location: JAKARTA, size: 0.07 }, ...OTHERS.map((location) => ({ location, size: 0.04 }))];
export const ARCS = OTHERS.map((to) => ({ from: JAKARTA, to }));
