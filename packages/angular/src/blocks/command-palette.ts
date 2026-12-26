import { Component } from "@angular/core";
import { bellStrokeIcon, calendarStrokeIcon, fileStrokeIcon, personStrokeIcon } from "@liteds/icons-angular";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command";
import { Icon } from "@/lib/icon";

/** Example content: replace it with your own. */
const content = {
  label: "Command palette",
  placeholder: "Type a command or search…",
  results: "Results",
  empty: "No results found.",
  suggestions: "Suggestions",
  settings: "Settings",
  items: { calendar: "Calendar", search: "Search files", profile: "Profile", notifications: "Notifications" },
  shortcuts: { profile: "⌘P", notifications: "⌘N" },
} as const;

@Component({
  selector: "app-command-palette",
  imports: [Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandSeparator, CommandShortcut, Icon],
  host: { class: "contents" },
  template: `
    <div liteCommand [label]="content.label" class="w-full max-w-120 border border-line shadow-md">
      <div liteCommandInput [aria-label]="content.label" [placeholder]="content.placeholder"></div>
      <div liteCommandList [label]="content.results">
        <div liteCommandEmpty>{{ content.empty }}</div>
        <div liteCommandGroup [heading]="content.suggestions">
          <div liteCommandItem><svg [liteIcon]="calendarStrokeIcon"></svg>{{ content.items.calendar }}</div>
          <div liteCommandItem><svg [liteIcon]="fileStrokeIcon"></svg>{{ content.items.search }}</div>
        </div>
        <div liteCommandSeparator></div>
        <div liteCommandGroup [heading]="content.settings">
          <div liteCommandItem>
            <svg [liteIcon]="personStrokeIcon"></svg>{{ content.items.profile
            }}<span liteCommandShortcut>{{ content.shortcuts.profile }}</span>
          </div>
          <div liteCommandItem>
            <svg [liteIcon]="bellStrokeIcon"></svg>{{ content.items.notifications
            }}<span liteCommandShortcut>{{ content.shortcuts.notifications }}</span>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class CommandPalette {
  protected readonly content = content;
  protected readonly calendarStrokeIcon = calendarStrokeIcon;
  protected readonly fileStrokeIcon = fileStrokeIcon;
  protected readonly personStrokeIcon = personStrokeIcon;
  protected readonly bellStrokeIcon = bellStrokeIcon;
}
