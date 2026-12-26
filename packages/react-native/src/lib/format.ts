/** 1200000 as "1.2 MB", 840000 as "840 KB". */
export function formatSize(bytes: number) {
  const units = ["B", "KB", "MB", "GB"];
  let value = bytes;
  let unit = 0;
  while (value >= 1000 && unit < units.length - 1) {
    value /= 1000;
    unit += 1;
  }
  return `${value >= 10 || unit < 2 ? Math.round(value) : Number(value.toFixed(1))} ${units[unit]}`;
}

/** 72 as "1:12", 3700 as "1:01:40". */
export function formatTime(seconds: number) {
  const s = Math.floor(seconds);
  const [h, m, rest] = [Math.floor(s / 3600), Math.floor(s / 60) % 60, String(s % 60).padStart(2, "0")];
  return h ? `${h}:${String(m).padStart(2, "0")}:${rest}` : `${m}:${rest}`;
}

/** 640 as "640ms", 2400 as "2.4s", 72000 as "1m 12s". */
export function formatDuration(ms: number) {
  if (ms < 1000) return `${Math.round(ms)}ms`;
  const seconds = ms / 1000;
  if (seconds < 60) return `${Number(seconds.toFixed(1))}s`;
  const rest = Math.round(seconds % 60);
  return `${Math.floor(seconds / 60)}m${rest ? ` ${rest}s` : ""}`;
}

/** 64000 as "64k", 1500000 as "1.5M". */
export function formatTokens(value: number) {
  if (value >= 1_000_000) return `${Number((value / 1_000_000).toFixed(1))}M`;
  return value >= 1000 ? `${Math.round(value / 1000)}k` : String(value);
}
