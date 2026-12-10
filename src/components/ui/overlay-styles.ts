/**
 * Shared classes for floating surfaces (Figma Material/Overlay) and menu rows (`Web / Menu Item`), used by Popover,
 * Hover Card, Dropdown Menu, Context Menu and Command.
 */

/** Translucent `material-overlay` panel with background blur, `line` border, Elevation/md; pops in and out. */
export const floatingPanel =
  "z-50 rounded-lg border border-line bg-material-overlay text-fg shadow-md backdrop-blur-overlay outline-none data-[state=open]:animate-pop-in data-[state=closed]:animate-pop-out";

/** Menu container: 4px padding, 2px gap, radius md. */
export const menuPanel = `${floatingPanel} flex min-w-56 flex-col gap-0.5 rounded-md p-1`;

/** One row: 32px, icon 16 (`fg-muted`), Body/Small label, shortcut in Caption; `muted` when highlighted. */
export const menuItem =
  "relative flex h-8 cursor-pointer items-center gap-2 rounded-sm px-2 text-small text-fg outline-none select-none data-[highlighted]:bg-muted data-[selected=true]:bg-muted [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-fg-muted";

/** Disabled Radix rows (`data-disabled` with no value; cmdk writes `data-disabled="false"`, see Command). */
export const menuItemDisabled = "data-[disabled]:pointer-events-none data-[disabled]:opacity-50";

/** Danger rows: label and icon in `danger`. */
export const menuItemDanger = "text-danger [&_svg]:text-danger";

export const menuSeparator = "-mx-1 my-0.5 h-px bg-line";

export const menuLabel = "flex h-7 items-center px-2 text-caption font-medium text-fg-muted";

export const menuShortcut = "ml-auto pl-4 text-caption text-fg-muted";
