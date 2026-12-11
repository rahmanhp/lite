/** "today", "yesterday", "2 weeks ago"… from a YYYY-MM-DD release date, in whole days (same rule as Lite Icons). */
export function relativeDays(isoDate: string, now: Date = new Date()) {
  const released = Date.parse(`${isoDate}T00:00:00Z`);
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const days = Math.max(0, Math.round((today - released) / 86_400_000));
  const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  if (days < 7) return rtf.format(-days, "day");
  if (days < 30) return rtf.format(-Math.floor(days / 7), "week");
  if (days < 365) return rtf.format(-Math.floor(days / 30), "month");
  return rtf.format(-Math.floor(days / 365), "year");
}
