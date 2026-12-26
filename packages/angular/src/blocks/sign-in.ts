import { Component } from "@angular/core";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldControl, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Link } from "@/components/ui/link";
import { SeparatorLabel } from "@/components/ui/separator";

/** Example content: replace it with your own. */
const content = {
  title: "Sign in to Lite",
  lead: "Welcome back. Enter your details to continue.",
  email: "Email",
  emailPlaceholder: "you@example.com",
  password: "Password",
  remember: "Remember me",
  forgot: "Forgot password?",
  submit: "Sign in",
  google: "Continue with Google",
  or: "or",
  newHere: "New to Lite?",
  create: "Create an account",
} as const;

@Component({
  selector: "app-sign-in",
  imports: [Button, Card, Checkbox, Field, FieldControl, FieldLabel, Input, Label, Link, SeparatorLabel],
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
          <input liteFieldControl liteInput type="email" autocomplete="email" [attr.placeholder]="content.emailPlaceholder" />
        </div>
        <div liteField>
          <label liteFieldLabel>{{ content.password }}</label>
          <input liteFieldControl liteInput type="password" autocomplete="current-password" />
        </div>
        <div class="flex items-center justify-between gap-3">
          <div class="flex items-center gap-2">
            <button liteCheckbox id="sign-in-remember" [checked]="true"></button>
            <label liteLabel for="sign-in-remember" class="font-regular">{{ content.remember }}</label>
          </div>
          <a liteLink href="#" class="text-small">{{ content.forgot }}</a>
        </div>
        <button liteButton type="submit" class="w-full">{{ content.submit }}</button>
      </form>
      <div liteSeparatorLabel>{{ content.or }}</div>
      <button liteButton variant="secondary" class="w-full">{{ content.google }}</button>
      <p class="text-center text-small text-fg-muted">
        {{ content.newHere }}&ngsp;<a liteLink href="#">{{ content.create }}</a>
      </p>
    </div>
  `,
})
export class SignIn {
  protected readonly content = content;
}
