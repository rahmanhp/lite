export const LABELS = { decrease: "Decrease", increase: "Increase" };

export const HOLD_DELAY = 400;

export const HOLD_EVERY = 60;

export const decimals = (n: number) => String(n).split(".")[1]?.length ?? 0;
