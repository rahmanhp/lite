/**
 * Strings of the internal component preview (`/preview`, never on production). English, like the site; kept out of
 * `en.ts` because they are sample labels, not site copy.
 */
export const preview = {
  title: "Component preview",
  lead: "Every Lite web component in its variants and sizes, in the current theme. Only on dev and staging previews.",
  nav: "Components",
  sizes: { sm: "Small", md: "Medium", lg: "Large" },
  states: { default: "Default", disabled: "Disabled" },
  sections: {
    button: {
      title: "Button",
      variants: { primary: "Primary", secondary: "Secondary", ghost: "Ghost", danger: "Danger" },
      label: "Button",
      withIcon: "Add item",
      asLink: "Read the docs",
    },
    iconButton: {
      title: "Icon Button",
      variants: { primary: "Primary", secondary: "Secondary", ghost: "Ghost" },
      label: "Add to favorites",
    },
    link: { title: "Link", tones: { default: "Default", muted: "Muted" }, label: "Read the docs" },
    toggle: { title: "Toggle", label: "Favorite", pressed: "Pressed" },
    toggleGroup: { title: "Toggle Group", label: "View", options: { list: "List", board: "Board", calendar: "Calendar" } },
    buttonGroup: { title: "Button Group", label: "Range", options: { day: "Day", week: "Week", month: "Month" } },
  },
} as const;
