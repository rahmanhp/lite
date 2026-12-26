import { preview as copy } from "@/content/preview";

export const s = copy.sections;

export const SIZES = ["sm", "md", "lg"] as const;

export const COUNTRIES = Object.entries(s.combobox.options).map(([value, label]) => ({ value, label }));

// A fixed month keeps the preview and its screenshots stable.
export const MONTH = new Date(2026, 2, 1);
