import { Component, signal } from "@angular/core";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Link } from "@/components/ui/link";
import { Switch } from "@/components/ui/switch";
import { Focus } from "@/lib/focus";

/** Example content: replace it with your own. */
const content = {
  title: "Cookies on this site",
  lead: "We need a few to keep you signed in. The rest are up to you.",
  policy: "Read the cookie policy",
  choose: "Choose",
  reject: "Only needed",
  accept: "Accept all",
  save: "Save choice",
  kinds: [
    { id: "needed", name: "Needed", text: "Sign-in, security and your language. Always on." },
    { id: "numbers", name: "Statistics", text: "Which pages people use, without names." },
    { id: "ads", name: "Marketing", text: "Remember which ad brought you here." },
  ],
  saved: "Your choice is saved.",
  change: "Change cookies",
} as const;

/** A cookie notice where saying no is as easy as saying yes, and each kind can be chosen on its own. */
@Component({
  selector: "app-cookie-consent",
  imports: [Button, Focus, Label, Link, Switch],
  host: { class: "contents" },
  template: `
    @if (!open()) {
      <div class="flex flex-wrap items-center gap-3 text-small">
        <p role="status">{{ content.saved }}</p>
        <button liteButton size="sm" variant="secondary" liteFocus (click)="open.set(true)">{{ content.change }}</button>
      </div>
    } @else {
      <section aria-labelledby="cookie-title" class="w-full max-w-130 rounded-lg border border-line bg-bg p-5 shadow-lg">
        <h2 id="cookie-title" class="text-body font-semibold">{{ content.title }}</h2>
        <p class="mt-1 text-small text-fg-muted">
          {{ content.lead }}&ngsp;<a liteLink href="#">{{ content.policy }}</a>
        </p>
        @if (choosing()) {
          <ul class="mt-4 divide-y divide-line border-y border-line">
            @for (kind of content.kinds; track kind.id) {
              <li class="flex items-center justify-between gap-4 py-3">
                <div>
                  <label liteLabel [attr.for]="'cookie-' + kind.id">{{ kind.name }}</label>
                  <p [attr.id]="'cookie-' + kind.id + '-text'" class="text-caption text-fg-muted">{{ kind.text }}</p>
                </div>
                <button
                  liteSwitch
                  [attr.id]="'cookie-' + kind.id"
                  [aria-describedby]="'cookie-' + kind.id + '-text'"
                  [disabled]="kind.id === 'needed'"
                  [checked]="on().includes(kind.id)"
                  (checkedChange)="on.set($event ? [...on(), kind.id] : on().filter((id) => id !== kind.id))"
                ></button>
              </li>
            }
          </ul>
        }
        <div class="mt-4 flex flex-wrap gap-2">
          <button liteButton size="sm" variant="secondary" (click)="save(content.kinds.map((kind) => kind.id))">
            {{ content.accept }}
          </button>
          <button liteButton size="sm" variant="secondary" (click)="save(['needed'])">{{ content.reject }}</button>
          <!-- One button, so it keeps the focus. -->
          <button
            liteButton
            size="sm"
            [variant]="choosing() ? undefined : 'ghost'"
            [aria-expanded]="choosing() ? undefined : false"
            (click)="choosing() ? save(on()) : choosing.set(true)"
          >
            {{ choosing() ? content.save : content.choose }}
          </button>
        </div>
      </section>
    }
  `,
})
export class CookieConsent {
  protected readonly open = signal(true);
  protected readonly choosing = signal(false);
  protected readonly on = signal<readonly string[]>(["needed"]);
  // Keep `on` in a cookie of your own, and load the other scripts only after this.
  protected save(kinds: readonly string[]) {
    this.on.set(kinds);
    this.open.set(false);
    this.choosing.set(false);
  }
  protected readonly content = content;
}
