import { Component } from "@angular/core";
import { SearchInput } from "@/components/ui/search-input";

@Component({
  selector: "app-example",
  imports: [SearchInput],
  template: ` <div liteSearchInput aria-label="Search orders" placeholder="Search orders" shortcut="/" (search)="search($event)"></div> `,
})
export class Example {}
