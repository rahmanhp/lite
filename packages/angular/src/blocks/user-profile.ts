import { Component, computed, signal } from "@angular/core";
import { calendarStrokeIcon, checkStrokeIcon, linkStrokeIcon, locationStrokeIcon } from "@liteds/icons-angular";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Link } from "@/components/ui/link";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Icon } from "@/lib/icon";

/** Example content: replace it with your own. */
const content = {
  initials: "AP",
  name: "Ana Putri",
  role: "Product designer at Lite Design",
  about: "I design the parts of an app you never notice, and write about how they came to be.",
  place: "Jakarta",
  site: "anaputri.example",
  joined: "Joined March 2025",
  follow: "Follow",
  following: "Following",
  message: "Message",
  numbers: { projects: "Projects", followers: "Followers", following: "Following" },
  projects: 24,
  followers: 1280,
  follows: 96,
  sections: "Profile sections",
  tabs: { work: "Work", about: "About" },
  work: [
    { title: "Website redesign", text: "A calmer home page with one clear action." },
    { title: "Icon set", text: "Forty icons drawn on one grid." },
  ],
  skillsTitle: "Good at",
  skills: ["Interface design", "Writing", "Accessibility", "Prototyping"],
} as const;

const number = new Intl.NumberFormat("en-US");

/** A public profile: who someone is, how to follow or reach them, and their work. */
@Component({
  selector: "app-user-profile",
  imports: [Avatar, AvatarFallback, Badge, Button, Card, Icon, Link, Tabs, TabsContent, TabsList, TabsTrigger],
  host: { class: "contents" },
  template: `
    <div liteCard class="w-full max-w-160 gap-5 p-4 sm:p-6">
      <div class="flex flex-wrap items-start justify-between gap-4">
        <div class="flex min-w-0 items-center gap-4">
          <span liteAvatar [size]="56" aria-hidden="true">
            <span liteAvatarFallback>{{ content.initials }}</span>
          </span>
          <div class="min-w-0">
            <h2 class="text-h4 font-semibold">{{ content.name }}</h2>
            <p class="text-small text-fg-muted">{{ content.role }}</p>
          </div>
        </div>
        <div class="flex gap-2">
          <button liteButton size="sm" variant="secondary">{{ content.message }}</button>
          <button
            liteButton
            size="sm"
            [variant]="following() ? 'secondary' : 'primary'"
            [aria-pressed]="following()"
            (click)="following.set(!following())"
          >
            @if (following()) {
              <svg [liteIcon]="checkStrokeIcon"></svg>
            }
            {{ following() ? content.following : content.follow }}
          </button>
        </div>
      </div>
      <p class="text-small">{{ content.about }}</p>
      <ul class="flex flex-wrap gap-x-4 gap-y-2 text-caption text-fg-muted">
        <li class="flex items-center gap-1.5"><svg [liteIcon]="locationStrokeIcon" class="size-4"></svg>{{ content.place }}</li>
        <li class="flex items-center gap-1.5">
          <svg [liteIcon]="linkStrokeIcon" class="size-4"></svg>
          <a liteLink href="#" class="text-caption">{{ content.site }}</a>
        </li>
        <li class="flex items-center gap-1.5"><svg [liteIcon]="calendarStrokeIcon" class="size-4"></svg>{{ content.joined }}</li>
      </ul>
      <dl class="grid grid-cols-3 divide-x divide-line rounded-lg border border-line py-3 text-center">
        @for (item of facts(); track item[0]) {
          @let label = item[0]; @let value = item[1];
          <div class="flex flex-col-reverse px-2">
            <dt class="text-caption text-fg-muted">{{ label }}</dt>
            <dd class="text-h5 font-semibold tabular-nums">{{ number.format(value) }}</dd>
          </div>
        }
      </dl>
      <div liteTabs value="work">
        <div liteTabsList [aria-label]="content.sections">
          <button liteTabsTrigger value="work">{{ content.tabs.work }}</button>
          <button liteTabsTrigger value="about">{{ content.tabs.about }}</button>
        </div>
        <div liteTabsContent value="work">
          <ul class="divide-y divide-line">
            @for (item of content.work; track item.title) {
              <li>
                <a href="#" class="block rounded-md py-3 hover:text-link">
                  <span class="block text-small font-medium">{{ item.title }}</span>
                  <span class="block text-caption text-fg-muted">{{ item.text }}</span>
                </a>
              </li>
            }
          </ul>
        </div>
        <div liteTabsContent value="about">
          <h3 class="text-small font-semibold">{{ content.skillsTitle }}</h3>
          <ul class="mt-2 flex flex-wrap gap-2">
            @for (skill of content.skills; track skill) {
              <li>
                <span liteBadge variant="outline">{{ skill }}</span>
              </li>
            }
          </ul>
        </div>
      </div>
    </div>
  `,
})
export class UserProfile {
  protected readonly following = signal(false);
  protected readonly facts = computed(
    () =>
      [
        [content.numbers.projects, content.projects],
        [content.numbers.followers, content.followers + (this.following() ? 1 : 0)],
        [content.numbers.following, content.follows],
      ] as const,
  );
  protected readonly content = content;
  protected readonly checkStrokeIcon = checkStrokeIcon;
  protected readonly locationStrokeIcon = locationStrokeIcon;
  protected readonly linkStrokeIcon = linkStrokeIcon;
  protected readonly calendarStrokeIcon = calendarStrokeIcon;
  protected readonly number = number;
}
