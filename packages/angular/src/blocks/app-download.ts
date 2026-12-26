import { Component } from "@angular/core";
import { checkCircleSolidIcon } from "@liteds/icons-angular";
import { Button } from "@/components/ui/button";
import { DeviceMock } from "@/components/ui/device-mock";
import { Progress } from "@/components/ui/progress";
import { Rating } from "@/components/ui/rating";
import { Icon } from "@/lib/icon";

/** Example content: replace it with your own. Both stores have a badge of their own that you may use with your link. */
const content = {
  title: "Your day, in your pocket",
  lead: "Tick things off on the train. It works without a connection and catches up later.",
  stores: [
    { small: "Download on the", name: "App Store", href: "#" },
    { small: "Get it on", name: "Google Play", href: "#" },
  ],
  rating: 4.8,
  reviews: "4.8 from 2,300 reviews",
  needs: "Free. For iOS 17 and Android 10 or later.",
  phone: {
    day: "Wednesday",
    title: "Today",
    progress: "2 of 4 done",
    tasks: [
      { text: "Water the plants", done: true },
      { text: "Send the invoice", done: true },
      { text: "Call Harbor Labs", done: false },
      { text: "Book the train", done: false },
    ],
  },
};

const { phone } = content;

/** Two stores to choose from, the score, and the app itself in a phone. */
@Component({
  selector: "app-app-download",
  imports: [Button, DeviceMock, Icon, Progress, Rating],
  host: { class: "contents" },
  template: `
    <section class="w-full overflow-hidden rounded-xl bg-primary-subtle @container">
      <div class="mx-auto grid max-w-240 items-center gap-10 px-6 pt-12 @min-[32rem]:grid-cols-[1fr_auto] @min-[32rem]:px-10">
        <div class="flex flex-col items-start gap-5 @min-[32rem]:pb-12">
          <h2 class="text-h2 font-semibold text-balance">{{ content.title }}</h2>
          <p class="text-body text-fg-muted">{{ content.lead }}</p>
          <div class="flex flex-wrap gap-3">
            @for (item of content.stores; track item.name) {
              @let small = item.small;
              @let name = item.name;
              @let href = item.href;
              <a liteButton variant="secondary" class="h-14 px-4" [attr.href]="href">
                <span class="flex flex-col text-left">
                  <span class="text-caption font-regular text-fg-muted">{{ small }}</span>
                  <span class="text-body font-semibold">{{ name }}</span>
                </span>
              </a>
            }
          </div>
          <div class="flex flex-wrap items-center gap-2 text-small">
            <div liteRating readOnly [value]="content.rating" [aria-label]="content.reviews"></div>
            <span aria-hidden="true">{{ content.reviews }}</span>
          </div>
          <p class="text-caption text-fg-muted">{{ content.needs }}</p>
        </div>
        <!-- The phone runs out of the panel at the bottom. -->
        <div class="-mb-24 w-56 justify-self-center">
          <lite-device-mock>
            <div class="flex h-full flex-col gap-4 px-4 pt-12">
              <div>
                <p class="text-caption text-fg-muted">{{ phone.day }}</p>
                <p class="text-h5 font-semibold">{{ phone.title }}</p>
              </div>
              <div class="flex flex-col gap-2">
                <div liteProgress [value]="50" [aria-label]="phone.progress"></div>
                <p class="text-caption text-fg-muted">{{ phone.progress }}</p>
              </div>
              <ul class="flex flex-col gap-2">
                @for (task of phone.tasks; track task.text) {
                  <li class="flex items-center gap-2 rounded-md border border-line p-2.5 text-caption">
                    @if (task.done) {
                      <svg [liteIcon]="checkCircleSolidIcon" class="size-4 shrink-0 text-link"></svg>
                    } @else {
                      <span aria-hidden="true" class="size-4 shrink-0 rounded-full border border-line-strong"></span>
                    }
                    <span [class]="task.done ? 'text-fg-muted line-through' : undefined">{{ task.text }}</span>
                  </li>
                }
              </ul>
            </div>
          </lite-device-mock>
        </div>
      </div>
    </section>
  `,
})
export class AppDownload {
  protected readonly content = content;
  protected readonly phone = phone;
  protected readonly checkCircleSolidIcon = checkCircleSolidIcon;
}
