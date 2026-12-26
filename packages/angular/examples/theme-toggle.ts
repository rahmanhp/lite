import { Component } from "@angular/core";
import { ThemeToggle, useTheme } from "@/components/ui/theme-toggle";

@Component({
  selector: "app-example",
  imports: [ThemeToggle],
  template: ` <lite-theme-toggle [value]="theme()" (valueChange)="theme.set($event)"></lite-theme-toggle> `,
})
export class Example {
  protected readonly theme = useTheme();
}
