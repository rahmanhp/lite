export const JAKARTA: [number, number] = [-6.2, 106.8];

export const OTHERS: [number, number][] = [
  [1.35, 103.8],
  [35.7, 139.7],
  [52.5, 13.4],
  [30.3, -97.7],
];

export const MARKERS = [{ location: JAKARTA, size: 0.07 }, ...OTHERS.map((location) => ({ location, size: 0.04 }))];

export const ARCS = OTHERS.map((to) => ({ from: JAKARTA, to }));
