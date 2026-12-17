"use client";

import { BellStrokeIcon, CalendarStrokeIcon, FileStrokeIcon, PersonStrokeIcon } from "@liteds/icons-react";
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

/** Search everything from one field, grouped results and shortcuts on the right. */
export function CommandPalette() {
  return (
    <Command label={content.label} className="w-full max-w-120 border border-line shadow-md">
      <CommandInput aria-label={content.label} placeholder={content.placeholder} />
      <CommandList label={content.results}>
        <CommandEmpty>{content.empty}</CommandEmpty>
        <CommandGroup heading={content.suggestions}>
          <CommandItem>
            <CalendarStrokeIcon />
            {content.items.calendar}
          </CommandItem>
          <CommandItem>
            <FileStrokeIcon />
            {content.items.search}
          </CommandItem>
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading={content.settings}>
          <CommandItem>
            <PersonStrokeIcon />
            {content.items.profile}
            <CommandShortcut>{content.shortcuts.profile}</CommandShortcut>
          </CommandItem>
          <CommandItem>
            <BellStrokeIcon />
            {content.items.notifications}
            <CommandShortcut>{content.shortcuts.notifications}</CommandShortcut>
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </Command>
  );
}
