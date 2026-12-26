import { Directive, inject } from "@angular/core";
import { Roving, rovingIndex } from "./roving";

/** A row of controls with one stop for Tab. */
@Directive({
  selector: "[liteToolbar]",
  host: { role: "toolbar", "data-lite-roving-group": "", "[attr.aria-orientation]": "orientation()" },
})
export class Toolbar extends Roving {}

@Directive({ selector: "[liteToolbarButton]", host: { type: "button", "data-lite-roving": "", "[attr.tabindex]": "tabindex()" } })
export class ToolbarButton {
  protected readonly tabindex = rovingIndex(inject(Toolbar));
}

@Directive({ selector: "[liteToolbarSeparator]", host: { role: "separator", "aria-orientation": "vertical" } })
export class ToolbarSeparator {}
