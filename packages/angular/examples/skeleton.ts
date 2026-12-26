import { Component } from "@angular/core";
import { Skeleton } from "@/components/ui/skeleton";

@Component({
  selector: "app-example",
  imports: [Skeleton],
  template: `
    <div liteSkeleton class="size-10 rounded-full"></div>
    <div liteSkeleton class="h-3 w-40"></div>
  `,
})
export class Example {}
