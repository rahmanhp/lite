import { Component, signal } from "@angular/core";
import { checkCircleStrokeIcon } from "@liteds/icons-angular";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Icon } from "@/lib/icon";

/** Example content: replace it with your own. */
const content = {
  title: "One letter a month",
  lead: "What we made, what we learned and one thing worth reading.",
  field: "Email address",
  placeholder: "you@example.com",
  submit: "Sign up",
  note: "No tracking. Leave with one click.",
  error: "Enter an email address, such as you@example.com.",
  done: (email: string) => `Almost there. We sent a link to ${email} to confirm it.`,
} as const;

/** Sign up for a newsletter with one field. Mistakes and the next step show right under it. */
@Component({
  selector: "app-newsletter",
  imports: [Button, Icon, Input],
  host: { class: "contents" },
  template: `
    <section class="w-full rounded-xl border border-line bg-bg p-6 @container sm:p-8">
      <div class="grid items-center gap-6 @sm:grid-cols-2">
        <div>
          <h2 class="text-h3 font-semibold">{{ content.title }}</h2>
          <p class="mt-1 text-small text-fg-muted">{{ content.lead }}</p>
        </div>
        @if (state() === "done") {
          <p role="status" class="flex items-start gap-2 text-small">
            <svg [liteIcon]="checkCircleStrokeIcon" class="size-5 shrink-0 text-success"></svg>&ngsp;{{ content.done(email().trim()) }}
          </p>
        } @else {
          <form novalidate (submit)="onFormSubmit($event)">
            <div class="flex flex-wrap gap-2">
              <input
                liteInput
                type="email"
                autocomplete="email"
                [aria-label]="content.field"
                [aria-invalid]="state() === 'error'"
                aria-describedby="newsletter-note"
                [attr.placeholder]="content.placeholder"
                [value]="email()"
                (input)="onInputInput($event)"
                class="min-w-45 flex-1"
              />
              <button liteButton type="submit">{{ content.submit }}</button>
            </div>
            <p
              id="newsletter-note"
              aria-live="polite"
              [class]="state() === 'error' ? 'mt-2 text-caption text-danger' : 'mt-2 text-caption text-fg-muted'"
            >
              {{ state() === "error" ? content.error : content.note }}
            </p>
          </form>
        }
      </div>
    </section>
  `,
})
export class Newsletter {
  protected readonly email = signal("");
  protected readonly state = signal<"idle" | "error" | "done">("idle");
  protected onFormSubmit(event: SubmitEvent) {
    event.preventDefault();
    this.state.set(/^\S+@\S+\.\S+$/.test(this.email().trim()) ? "done" : "error");
  }
  protected onInputInput(event: Event) {
    this.email.set((event.target as HTMLInputElement).value);
    this.state.set("idle");
  }
  protected readonly content = content;
  protected readonly checkCircleStrokeIcon = checkCircleStrokeIcon;
}
