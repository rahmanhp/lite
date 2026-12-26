import { afterRenderEffect, Component, signal } from "@angular/core";
import { envelopeStrokeIcon } from "@liteds/icons-angular";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Link } from "@/components/ui/link";
import { Icon } from "@/lib/icon";

/** Example content: replace it with your own. */
const content = {
  title: "Check your inbox",
  before: "We sent a link to",
  email: "ana@example.com",
  after: "Open it to finish creating your account. It works for 24 hours.",
  open: "Open email app",
  resend: "Send it again",
  wait: (seconds: number) => `Send it again in ${seconds}s`,
  sent: "Sent. It can take a minute to arrive.",
  hint: "Nothing there? Look in spam, or",
  change: "use another email",
} as const;

const WAIT = 30;

/** After sign-up: where the link went, how long it works, and what to do when it does not arrive. */
@Component({
  selector: "app-verify-email",
  imports: [Button, Card, Icon, Link],
  host: { class: "contents" },
  template: `
    <div liteCard class="w-full max-w-105 items-center gap-5 p-8 text-center">
      <span class="flex size-12 items-center justify-center rounded-lg bg-primary-subtle text-link">
        <svg [liteIcon]="envelopeStrokeIcon" class="size-6"></svg>
      </span>
      <div class="flex flex-col gap-2">
        <h2 class="text-h4 font-semibold">{{ content.title }}</h2>
        <p class="text-small text-fg-muted">
          {{ content.before }}&ngsp;<span class="font-medium text-fg">{{ content.email }}</span
          >. {{ content.after }}
        </p>
      </div>
      <div class="flex w-full flex-col gap-2">
        <a liteButton class="w-full" href="mailto:">{{ content.open }}</a>
        <!-- Stays focusable while it waits, so the focus is not lost after a press. -->
        <button
          liteButton
          variant="secondary"
          class="w-full tabular-nums aria-disabled:cursor-not-allowed aria-disabled:opacity-50"
          [aria-disabled]="seconds() > 0 || undefined"
          (click)="onButtonClick()"
        >
          {{ seconds() > 0 ? content.wait(seconds()) : content.resend }}
        </button>
      </div>
      <p role="status" class="text-caption text-success empty:hidden">{{ sent() ? content.sent : null }}</p>
      <p class="text-caption text-fg-muted">
        {{ content.hint }}&ngsp;<a liteLink href="#" class="text-caption">{{ content.change }}</a
        >.
      </p>
    </div>
  `,
})
export class VerifyEmail {
  protected readonly seconds = signal(0);
  protected readonly sent = signal(false);
  protected onButtonClick() {
    if (this.seconds() > 0) return;
    this.sent.set(true);
    this.seconds.set(WAIT);
  }
  protected readonly envelopeStrokeIcon = envelopeStrokeIcon;
  protected readonly content = content;
  constructor() {
    afterRenderEffect((onCleanup) => {
      if (this.seconds() === 0) return;
      const timer = setTimeout(() => this.seconds.set(this.seconds() - 1), 1000);
      onCleanup(() => clearTimeout(timer));
    });
  }
}
