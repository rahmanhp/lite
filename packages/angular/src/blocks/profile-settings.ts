import { Component, computed, signal } from "@angular/core";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, FieldControl, FieldLabel, FieldMessage } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Portal } from "@/lib/overlay";

/** Example content: replace it with your own. */
const content = {
  title: "Profile",
  lead: "This is what other people in your workspace see.",
  initials: "AP",
  photo: "Photo",
  photoHint: "JPG or PNG, at least 200 by 200 pixels.",
  change: "Change photo",
  name: "Name",
  role: "Role",
  bio: "About",
  bioHint: (left: number) => `${left} characters left`,
  timezone: "Time zone",
  timezones: { jakarta: "Jakarta (GMT+7)", singapore: "Singapore (GMT+8)", london: "London (GMT+0)" },
  unsaved: "You have unsaved changes.",
  saved: "Your profile is saved.",
  discard: "Discard",
  save: "Save changes",
} as const;

const START = {
  name: "Ana Putri",
  role: "Product designer",
  bio: "I design the parts of Lite that you never notice.",
  timezone: "jakarta",
};

const LIMIT = 160;

/** Photo, name, role and time zone, with a save bar that appears only when something changed. */
@Component({
  selector: "app-profile-settings",
  imports: [
    Avatar,
    AvatarFallback,
    Button,
    Card,
    Field,
    FieldControl,
    FieldLabel,
    FieldMessage,
    Input,
    Portal,
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
    Textarea,
  ],
  host: { class: "contents" },
  template: `
    <div class="w-full max-w-160 @container">
      <div liteCard class="gap-0 overflow-hidden p-0">
        <form (submit)="onFormSubmit($event)">
          <div class="flex flex-col gap-5 p-4 @sm:p-6">
            <div class="flex flex-col gap-1">
              <h2 class="text-h5 font-semibold">{{ content.title }}</h2>
              <p class="text-small text-fg-muted">{{ content.lead }}</p>
            </div>
            <div class="flex items-center gap-4">
              <span liteAvatar [size]="56" role="img" [aria-label]="content.photo">
                <span liteAvatarFallback>{{ content.initials }}</span>
              </span>
              <div class="flex min-w-0 flex-col items-start gap-1.5">
                <button liteButton size="sm" variant="secondary">{{ content.change }}</button>
                <p class="text-caption text-fg-muted">{{ content.photoHint }}</p>
              </div>
            </div>
            <div class="grid gap-4 @min-[30rem]:grid-cols-2">
              <div liteField>
                <label liteFieldLabel>{{ content.name }}</label>
                <input
                  liteFieldControl
                  liteInput
                  autocomplete="name"
                  [value]="draft().name"
                  (input)="edit({ name: $any($event.target).value })"
                />
              </div>
              <div liteField>
                <label liteFieldLabel>{{ content.role }}</label>
                <input
                  liteFieldControl
                  liteInput
                  autocomplete="organization-title"
                  [value]="draft().role"
                  (input)="edit({ role: $any($event.target).value })"
                />
              </div>
            </div>
            <div liteField>
              <label liteFieldLabel>{{ content.bio }}</label>
              <textarea
                liteFieldControl
                liteTextarea
                [rows]="3"
                [attr.maxlength]="LIMIT"
                [value]="draft().bio"
                (input)="edit({ bio: $any($event.target).value })"
              ></textarea>
              <p liteFieldMessage>{{ content.bioHint(LIMIT - draft().bio.length) }}</p>
            </div>
            <div liteField>
              <label liteFieldLabel>{{ content.timezone }}</label>
              <ng-container liteSelect [value]="draft().timezone" (valueChange)="edit({ timezone: $event })">
                <button liteFieldControl liteSelectTrigger class="w-full">
                  <span liteSelectValue></span>
                </button>
                <div *litePortal liteSelectContent>
                  @for (item of Object.entries(content.timezones); track item[0]) {
                    @let value = item[0]; @let label = item[1];
                    <div liteSelectItem [value]="value">{{ label }}</div>
                  }
                </div>
              </ng-container>
            </div>
          </div>
          <div
            role="status"
            class="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-surface px-4 py-3 text-small text-fg-muted empty:hidden @sm:px-6"
          >
            @if (changed()) {
              {{ content.unsaved }}&ngsp;
              <div class="flex gap-2">
                <button liteButton size="sm" variant="ghost" (click)="draft.set(saved())">{{ content.discard }}</button>
                <button liteButton size="sm" type="submit">{{ content.save }}</button>
              </div>
            } @else {
              {{ message() || null }}
            }
          </div>
        </form>
      </div>
    </div>
  `,
})
export class ProfileSettings {
  protected readonly saved = signal(START);
  protected readonly draft = signal(START);
  protected readonly message = signal("");
  protected readonly changed = computed(() =>
    (Object.keys(START) as (keyof typeof START)[]).some((key) => this.draft()[key] !== this.saved()[key]),
  );
  protected edit(change: Partial<typeof START>) {
    this.draft.set({ ...this.draft(), ...change });
    this.message.set("");
  }
  protected onFormSubmit(event: SubmitEvent) {
    event.preventDefault();
    this.saved.set(this.draft());
    this.message.set(content.saved);
  }
  protected readonly content = content;
  protected readonly LIMIT = LIMIT;
  protected readonly Object = Object;
}
