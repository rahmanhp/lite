"use client";

import { BellIcon, CalendarIcon, FileIcon, PersonIcon } from "lite-icons-react";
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
import { blocks } from "@/content/blocks";

const t = blocks.commandPalette;

/** Search everything from one field, grouped results and shortcuts on the right. */
export function CommandPalette() {
  return (
    <Command label={t.label} className="w-full max-w-120 border border-line shadow-md">
      <CommandInput aria-label={t.label} placeholder={t.placeholder} />
      <CommandList label={t.results}>
        <CommandEmpty>{t.empty}</CommandEmpty>
        <CommandGroup heading={t.suggestions}>
          <CommandItem>
            <CalendarIcon />
            {t.items.calendar}
          </CommandItem>
          <CommandItem>
            <FileIcon />
            {t.items.search}
          </CommandItem>
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading={t.settings}>
          <CommandItem>
            <PersonIcon />
            {t.items.profile}
            <CommandShortcut>{t.shortcuts.profile}</CommandShortcut>
          </CommandItem>
          <CommandItem>
            <BellIcon />
            {t.items.notifications}
            <CommandShortcut>{t.shortcuts.notifications}</CommandShortcut>
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </Command>
  );
}
