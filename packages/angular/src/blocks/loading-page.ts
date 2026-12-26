import { Component } from "@angular/core";
import { Skeleton } from "@/components/ui/skeleton";

/** Example content: replace it with your own. */
const content = { status: "Loading your projects" } as const;

@Component({
  selector: "app-loading-page",
  imports: [Skeleton],
  host: { class: "contents" },
  template: `
    <div class="w-full @container">
      <div aria-busy="true" class="flex min-h-100 overflow-hidden rounded-lg border border-line bg-bg">
        <p role="status" class="sr-only">{{ content.status }}</p>
        <div class="hidden w-50 shrink-0 flex-col gap-4 border-r border-line bg-surface p-4 @sm:flex">
          <div liteSkeleton class="h-6 w-24"></div>
          @for (width of ["w-28", "w-20", "w-32", "w-24"]; track width) {
            <div class="flex items-center gap-2.5">
              <div liteSkeleton class="size-4.5"></div>
              <div liteSkeleton [class]="'h-3 ' + width"></div>
            </div>
          }
        </div>
        <div class="flex min-w-0 flex-1 flex-col gap-6 p-4 @sm:p-6">
          <div class="flex items-center justify-between gap-4">
            <div class="flex flex-1 flex-col gap-2">
              <div liteSkeleton class="h-6 w-2/5"></div>
              <div liteSkeleton class="h-3 w-3/5"></div>
            </div>
            <div liteSkeleton class="h-9 w-24 rounded-md"></div>
          </div>
          <div class="grid grid-cols-2 gap-3 @sm:grid-cols-3">
            <div liteSkeleton class="h-24 rounded-lg"></div>
            <div liteSkeleton class="h-24 rounded-lg"></div>
            <div liteSkeleton class="hidden h-24 rounded-lg @sm:block"></div>
          </div>
          <div class="flex flex-col gap-4">
            @for (width of ["w-1/2", "w-2/3", "w-2/5"]; track width) {
              <div class="flex items-center gap-3">
                <div liteSkeleton class="size-8 rounded-full"></div>
                <div class="flex flex-1 flex-col gap-2">
                  <div liteSkeleton [class]="'h-3 ' + width"></div>
                  <div liteSkeleton class="h-3 w-1/4"></div>
                </div>
              </div>
            }
          </div>
        </div>
      </div>
    </div>
  `,
})
export class LoadingPage {
  protected readonly content = content;
}
