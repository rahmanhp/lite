export const LABELS = { placeholder: "Choose a country", search: "Search countries", empty: "No country found" };
export const NONE: string[] = [];
export const plain = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
export type CountryListProps = {
  value?: string;
  onPick: (code: string) => void;
  /** Codes to offer, such as the countries you ship to. All of them by default. */
  countries?: string[];
  /** Codes to put first, such as the countries most of your customers live in. */
  suggested?: string[];
  /** Shows the calling codes, and finds a country by them. */
  dial?: boolean;
  locale: string;
  labels: typeof LABELS;
};
