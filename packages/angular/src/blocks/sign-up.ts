import { Component } from "@angular/core";
import { sparkleStrokeIcon } from "@liteds/icons-angular";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldControl, FieldLabel, FieldMessage } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Icon } from "@/lib/icon";

/** Example content: replace it with your own. */
const content = {
  message: "Design and build light, clear products.",
  note: "Free for personal and commercial work.",
  title: "Create your account",
  lead: "It takes less than a minute.",
  name: "Full name",
  namePlaceholder: "Rahman Haryanto",
  email: "Email",
  emailPlaceholder: "you@example.com",
  password: "Password",
  passwordHint: "At least 8 characters",
  terms: "I agree to the Terms and Privacy policy",
  submit: "Create account",
} as const;

@Component({
  selector: "app-sign-up",
  imports: [Button, Card, Checkbox, Field, FieldControl, FieldLabel, FieldMessage, Icon, Input, Label],
  host: { class: "contents" },
  template: `
    <div class="w-full max-w-180 @container">
      <div liteCard class="gap-0 overflow-hidden p-0 @sm:grid @sm:grid-cols-2">
        <div class="hidden flex-col justify-end gap-3 bg-primary p-8 text-primary-fg @sm:flex">
          <svg [liteIcon]="sparkleStrokeIcon" class="size-6"></svg>
          <p class="text-h4 font-semibold">{{ content.message }}</p>
          <p class="text-small">{{ content.note }}</p>
        </div>
        <form class="flex flex-col gap-4 p-6" (submit)="$event.preventDefault()">
          <div class="flex flex-col gap-1">
            <h2 class="text-h4 font-semibold">{{ content.title }}</h2>
            <p class="text-small text-fg-muted">{{ content.lead }}</p>
          </div>
          <div liteField>
            <label liteFieldLabel>{{ content.name }}</label>
            <input liteFieldControl liteInput autocomplete="name" [attr.placeholder]="content.namePlaceholder" />
          </div>
          <div liteField>
            <label liteFieldLabel>{{ content.email }}</label>
            <input liteFieldControl liteInput type="email" autocomplete="email" [attr.placeholder]="content.emailPlaceholder" />
          </div>
          <div liteField>
            <label liteFieldLabel>{{ content.password }}</label>
            <input liteFieldControl liteInput type="password" autocomplete="new-password" />
            <p liteFieldMessage>{{ content.passwordHint }}</p>
          </div>
          <div class="flex items-center gap-2">
            <button liteCheckbox id="sign-up-terms"></button>
            <label liteLabel for="sign-up-terms" class="font-regular">{{ content.terms }}</label>
          </div>
          <button liteButton type="submit" class="w-full">{{ content.submit }}</button>
        </form>
      </div>
    </div>
  `,
})
export class SignUp {
  protected readonly sparkleStrokeIcon = sparkleStrokeIcon;
  protected readonly content = content;
}
