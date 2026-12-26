import { Component } from "@angular/core";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";

@Component({
  selector: "app-example",
  imports: [Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList],
  template: `
    <div liteCommand label="Command menu">
      <div liteCommandInput aria-label="Search commands" placeholder="Type a command or search…"></div>
      <div liteCommandList label="Results">
        <div liteCommandEmpty>No results found.</div>
        <div liteCommandGroup heading="Suggestions">
          <div liteCommandItem (selected)="newProject($event)">New project</div>
        </div>
      </div>
    </div>
  `,
})
export class Example {}
