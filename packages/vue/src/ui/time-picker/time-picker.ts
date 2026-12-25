export const LABELS = { hour: "Hour", minute: "Minute", period: "AM or PM", am: "AM", pm: "PM", open: "Choose a time" };

export type Parts = { hour: number | null; minute: number | null };

export const parse = (value: string): Parts => {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value);
  return match ? { hour: Number(match[1]) % 24, minute: Number(match[2]) % 60 } : { hour: null, minute: null };
};

export const two = (n: number) => String(n).padStart(2, "0");

export const textOf = ({ hour, minute }: Parts) => (hour === null || minute === null ? "" : `${two(hour)}:${two(minute)}`);
