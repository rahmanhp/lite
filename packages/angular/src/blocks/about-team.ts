import { Component } from "@angular/core";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";

/** Example content: replace it with your own. */
const content = {
  title: "Six people, one calm product",
  lead: "We started in 2021 with a shared table in Jakarta. Today we work from four cities and still answer every email ourselves.",
  valuesTitle: "What we hold on to",
  values: [
    { title: "Say less", text: "A screen with one job is easier to use, and to fix." },
    { title: "Show the work", text: "Plans, prices and mistakes are public." },
    { title: "Leave on time", text: "Good work needs people who sleep." },
  ],
  teamTitle: "The team",
  team: [
    { initials: "AP", name: "Ana Putri", role: "Design" },
    { initials: "BS", name: "Bima Surya", role: "Engineering" },
    { initials: "DK", name: "Dina Kusuma", role: "Engineering" },
    { initials: "NL", name: "Nadia Lestari", role: "Support" },
    { initials: "RW", name: "Raka Wijaya", role: "Finance" },
    { initials: "SM", name: "Sari Melati", role: "Writing" },
  ],
  hiring: "We are looking for a seventh.",
  jobs: "See open roles",
} as const;

@Component({
  selector: "app-about-team",
  imports: [Avatar, AvatarFallback, Button],
  host: { class: "contents" },
  template: `
    <section class="flex w-full max-w-240 flex-col gap-12 @container">
      <div class="max-w-160">
        <h2 class="text-h1 font-semibold text-balance">{{ content.title }}</h2>
        <p class="mt-3 text-body-lg text-fg-muted">{{ content.lead }}</p>
      </div>
      <div>
        <h3 class="text-h4 font-semibold">{{ content.valuesTitle }}</h3>
        <ul class="mt-5 grid gap-6 @sm:grid-cols-3">
          @for (value of content.values; track value.title) {
            <li class="border-t border-line-strong pt-4">
              <h4 class="text-body font-semibold">{{ value.title }}</h4>
              <p class="mt-1 text-small text-fg-muted">{{ value.text }}</p>
            </li>
          }
        </ul>
      </div>
      <div>
        <h3 class="text-h4 font-semibold">{{ content.teamTitle }}</h3>
        <ul class="mt-5 grid grid-cols-2 gap-x-4 gap-y-6 @sm:grid-cols-3">
          @for (person of content.team; track person.name) {
            <li class="flex flex-col gap-3 @min-[30rem]:flex-row @min-[30rem]:items-center">
              <span liteAvatar [size]="56" aria-hidden="true">
                <span liteAvatarFallback>{{ person.initials }}</span>
              </span>
              <div>
                <p class="text-small font-semibold">{{ person.name }}</p>
                <p class="text-small text-fg-muted">{{ person.role }}</p>
              </div>
            </li>
          }
        </ul>
        <div class="mt-8 flex flex-wrap items-center gap-4">
          <p class="text-small text-fg-muted">{{ content.hiring }}</p>
          <button liteButton size="sm" variant="secondary">{{ content.jobs }}</button>
        </div>
      </div>
    </section>
  `,
})
export class AboutTeam {
  protected readonly content = content;
}
