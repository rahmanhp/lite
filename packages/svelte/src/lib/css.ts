/** Styles as a `style` attribute: `css({ left: "4px", "--room": "10%" })`. Values that are not set are left out. */
export function css(styles: Record<string, string | number | null | undefined | false>) {
  return Object.entries(styles)
    .filter(([, value]) => value !== undefined && value !== null && value !== false && value !== "")
    .map(([name, value]) => `${name.startsWith("--") ? name : name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}: ${value}`)
    .join("; ");
}
