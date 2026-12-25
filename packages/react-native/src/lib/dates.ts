/** Days as local dates, without a date library. */
export const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());
export const startOfMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth(), 1);
export const addDays = (date: Date, days: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days, date.getHours(), date.getMinutes());
export const addMonths = (date: Date, months: number) => new Date(date.getFullYear(), date.getMonth() + months, 1);
export const sameDay = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
export const dayKey = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
export const startOfWeek = (date: Date, weekStartsOn = 0) => addDays(startOfDay(date), -((date.getDay() - weekStartsOn + 7) % 7));

/** The weeks of a month, whole weeks only. */
export function monthGrid(month: Date, weekStartsOn = 0): Date[][] {
  const first = startOfWeek(startOfMonth(month), weekStartsOn);
  const weeks: Date[][] = [];
  for (let day = first; weeks.length === 0 || day.getMonth() === month.getMonth(); day = addDays(day, 7)) weeks.push(Array.from({ length: 7 }, (_, i) => addDays(day, i)));
  return weeks;
}
