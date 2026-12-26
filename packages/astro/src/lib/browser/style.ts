/**
 * The element around a dialog, menu or other panel. It stays where it is in the page and is shown in the browser's top
 * layer (`popover="manual"`), so nothing cuts it off and its events still reach the parents it was written in.
 */
export const LAYER_STYLE =
  "position:fixed;inset:0;width:auto;height:auto;max-width:none;max-height:none;margin:0;padding:0;border:0;background:none;color:inherit;overflow:visible;pointer-events:none";
