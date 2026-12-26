import { comment, done, backup, file, join } from "./icons.svelte";
import { dataDemo as c } from "@/content/data-demo";

export const ME = c.people[3];

export const KINDS = { comment: comment, done: done, backup: backup, file: file, join: join };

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
