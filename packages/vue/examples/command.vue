<script setup lang="ts">
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
</script>

<template>
  <Command label="Command menu">
    <CommandInput aria-label="Search commands" placeholder="Type a command or search…" />
    <CommandList label="Results">
      <CommandEmpty>No results found.</CommandEmpty>
      <CommandGroup heading="Suggestions">
        <CommandItem @select="newProject">New project</CommandItem>
      </CommandGroup>
    </CommandList>
  </Command>
</template>
