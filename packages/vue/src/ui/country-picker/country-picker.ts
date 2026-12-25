export const LABELS = { placeholder: "Choose a country", search: "Search countries", empty: "No country found" };

export const NONE: string[] = [];

export const plain = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
