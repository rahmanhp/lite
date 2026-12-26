import { Component } from "@angular/core";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

@Component({
  selector: "app-example",
  imports: [ToggleGroup, ToggleGroupItem],
  template: `
    <div liteToggleGroup type="single" value="list" aria-label="View">
      <button liteToggleGroupItem value="list">List</button>
      <button liteToggleGroupItem value="board">Board</button>
    </div>
  `,
})
export class Example {}
