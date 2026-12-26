<script lang="ts">
  import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
</script>

<Command label="Command menu">
  <CommandInput aria-label="Search commands" placeholder="Type a command or search…" />
  <CommandList label="Results">
    <CommandEmpty>No results found.</CommandEmpty>
    <CommandGroup heading="Suggestions">
      <CommandItem onSelect={newProject}>New project</CommandItem>
    </CommandGroup>
  </CommandList>
</Command>
