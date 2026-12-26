import { Component } from "@angular/core";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, FieldControl, FieldLabel, FieldMessage } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Link } from "@/components/ui/link";

/** Example content: replace it with your own. */
const content = {
  title: "Reset your password",
  lead: "We will email you a link to choose a new password.",
  email: "Email",
  value: "rahman@lite",
  error: "Enter an email like name@example.com",
  submit: "Send reset link",
  back: "Back to sign in",
} as const;

@Component({
  selector: "app-reset-password",
  imports: [Button, Card, Field, FieldControl, FieldLabel, FieldMessage, Input, Link],
  host: { class: "contents" },
  template: `
    <div liteCard class="w-full max-w-100 gap-5 p-6">
      <div class="flex flex-col gap-1">
        <h2 class="text-h4 font-semibold">{{ content.title }}</h2>
        <p class="text-small text-fg-muted">{{ content.lead }}</p>
      </div>
      <form class="flex flex-col gap-4" (submit)="$event.preventDefault()">
        <div liteField invalid>
          <label liteFieldLabel>{{ content.email }}</label>
          <input liteFieldControl liteInput type="email" autocomplete="email" [value]="content.value" />
          <p liteFieldMessage>{{ content.error }}</p>
        </div>
        <button liteButton type="submit" class="w-full">{{ content.submit }}</button>
      </form>
      <a liteLink href="#" class="self-start text-small">{{ content.back }}</a>
    </div>
  `,
})
export class ResetPassword {
  protected readonly content = content;
}
