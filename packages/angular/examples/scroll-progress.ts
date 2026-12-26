import { Component } from "@angular/core";
import { ScrollProgress, ScrollToTop } from "@/components/ui/scroll-progress";

@Component({
  selector: "app-example",
  imports: [ScrollProgress, ScrollToTop],
  template: `
    <div liteScrollProgress></div>
    <article>…</article>
    <button liteScrollToTop class="fixed right-4 bottom-4"></button>
  `,
})
export class Example {}
