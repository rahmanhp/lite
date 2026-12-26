import { NgTemplateOutlet } from "@angular/common";
import { Component, computed, input } from "@angular/core";
import { cn } from "@/lib/cn";
import { type Content, Render } from "@/lib/render";

const BODY = "bg-(--liteds-neutral-900) shadow-lg ring-1 ring-(--liteds-neutral-700)";

const SCREEN = "relative size-full overflow-hidden bg-bg text-fg";

/** A drawn phone, tablet, laptop or browser around a picture or a small demo. It takes the width you give it. */
@Component({
  selector: "lite-device-mock",
  imports: [NgTemplateOutlet, Render],
  host: { style: "display: contents" },
  template: `
    <ng-template #children><ng-content /></ng-template>
    @if (device() === "browser") {
      <div
        data-slot="device-mock"
        [attr.data-device]="device()"
        [class]="cn('flex w-full max-w-160 flex-col overflow-hidden rounded-lg border border-line bg-bg shadow-lg', userClass())"
      >
        <div class="flex h-9 shrink-0 items-center gap-3 border-b border-line bg-surface px-3">
          <span aria-hidden="true" class="flex gap-1.5">
            @for (i of [0, 1, 2]; track i) {
              <span class="size-2.5 rounded-full bg-line-strong"></span>
            }
          </span>
          @if (url()) {
            <span class="mx-auto max-w-3/5 min-w-0 truncate rounded-sm bg-muted px-3 text-caption leading-5 text-fg-muted">
              <ng-container *liteRender="url(); let text">{{ text }}</ng-container>
            </span>
          }
          @if (url()) {
            <span class="w-10.5"></span>
          }
        </div>
        <div class="relative aspect-[16/10] overflow-hidden">
          <ng-container [ngTemplateOutlet]="children" />
        </div>
      </div>
    } @else if (device() === "laptop") {
      <div data-slot="device-mock" [attr.data-device]="device()" [class]="cn('w-full max-w-160', userClass())">
        <div [class]="cn('mx-[8%] aspect-[16/10] rounded-t-[3%_5%] p-[1.6%]', BODY)">
          <div [class]="cn(SCREEN, 'rounded-[1%]')">
            <ng-container [ngTemplateOutlet]="children" />
          </div>
        </div>
        <div
          aria-hidden="true"
          class="relative aspect-[60/1.4] rounded-t-sm rounded-b-[2%_100%] bg-linear-to-b from-(--liteds-neutral-300) to-(--liteds-neutral-500) shadow-md"
        >
          <span class="absolute inset-x-[43%] top-0 h-2/5 rounded-b-sm bg-(--liteds-neutral-500)"></span>
        </div>
      </div>
    } @else {
      <div data-slot="device-mock" [attr.data-device]="device()" [class]="cn('w-full', phone() ? 'max-w-64' : 'max-w-96', userClass())">
        <!-- In a box of its own, because a padding in % counts from the box around it. -->
        <div [class]="cn(phone() ? 'aspect-[9/19] rounded-[16%/7.6%] p-[3.5%]' : 'aspect-[3/4] rounded-[7%/5.25%] p-[4%]', BODY)">
          <div [class]="cn(SCREEN, phone() ? 'rounded-[13.5%/6.1%]' : 'rounded-[3.6%/2.7%]')">
            <ng-container [ngTemplateOutlet]="children" />
            @if (phone()) {
              <span
                aria-hidden="true"
                class="absolute top-[1.6%] left-1/2 aspect-[3.4/1] w-[30%] -translate-x-1/2 rounded-full bg-(--liteds-neutral-950)"
              ></span>
            }
          </div>
        </div>
      </div>
    }
  `,
})
export class DeviceMock {
  readonly device = input<"phone" | "tablet" | "laptop" | "browser">("phone");
  /** The address in the bar of the browser. */
  readonly url = input<Content>();
  protected readonly phone = computed(() => this.device() === "phone");
  readonly userClass = input("", { alias: "class" });
  protected readonly cn = cn;
  protected readonly BODY = BODY;
  protected readonly SCREEN = SCREEN;
}
