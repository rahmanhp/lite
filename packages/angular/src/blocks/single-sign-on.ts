import { Component, computed, signal } from "@angular/core";
import { fingerprintStrokeIcon } from "@liteds/icons-angular";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, FieldControl, FieldLabel, FieldMessage } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Link } from "@/components/ui/link";
import { SeparatorLabel } from "@/components/ui/separator";
import { Icon } from "@/lib/icon";

/** Example content: replace it with your own. */
const content = {
  title: "Sign in with your company",
  lead: "Use your work email. We will open your company’s sign-in page.",
  email: "Work email",
  value: "ana@lite.design",
  hint: "We look up your company by the part after @.",
  found: (company: string) => `You will continue at ${company}.`,
  companies: { "lite.design": "Lite Design" } as Record<string, string>,
  submit: "Continue",
  or: "or",
  passkey: "Use a passkey",
  password: "Sign in with a password",
} as const;

/** Single sign-on by work email, which says where people go next, with a passkey and a password as other ways in. */
@Component({
  selector: "app-single-sign-on",
  imports: [Button, Card, Field, FieldControl, FieldLabel, FieldMessage, Icon, Input, Link, SeparatorLabel],
  host: { class: "contents" },
  template: `
    <div liteCard class="w-full max-w-100 gap-5 p-6">
      <div class="flex flex-col gap-1">
        <h2 class="text-h4 font-semibold">{{ content.title }}</h2>
        <p class="text-small text-fg-muted">{{ content.lead }}</p>
      </div>
      <form class="flex flex-col gap-4" (submit)="$event.preventDefault()">
        <div liteField>
          <label liteFieldLabel>{{ content.email }}</label>
          <input liteFieldControl liteInput [(value)]="email" type="email" autocomplete="email" />
          <p liteFieldMessage aria-live="polite">{{ company() ? content.found(company()) : content.hint }}</p>
        </div>
        <button liteButton type="submit" class="w-full">{{ content.submit }}</button>
      </form>
      <div liteSeparatorLabel>{{ content.or }}</div>
      <button liteButton variant="secondary" class="w-full"><svg [liteIcon]="fingerprintStrokeIcon"></svg>{{ content.passkey }}</button>
      <a liteLink href="#" class="self-center text-small">{{ content.password }}</a>
    </div>
  `,
})
export class SingleSignOn {
  protected readonly email = signal<string>(content.value);
  protected readonly company = computed(() => content.companies[this.email().split("@")[1]?.toLowerCase() ?? ""]);
  protected readonly content = content;
  protected readonly fingerprintStrokeIcon = fingerprintStrokeIcon;
}
