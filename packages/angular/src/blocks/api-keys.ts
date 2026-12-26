import { Component, ElementRef, signal, viewChild } from "@angular/core";
import { checkCircleStrokeIcon, keyStrokeIcon, plusStrokeIcon } from "@liteds/icons-angular";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CopyField } from "@/components/ui/copy-field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Icon } from "@/lib/icon";
import { Portal } from "@/lib/overlay";
import { elementOf } from "@/lib/reactive";
import { Focus } from "@/lib/focus";

type Access = "read" | "write";

type Key = { id: string; name: string; end: string; access: Access; used: string };

/** Example content: replace it with your own. */
const content = {
  title: "API keys",
  lead: "A key lets other software work with your account. Use a separate one for each place.",
  create: "Create key",
  name: "Name",
  namePlaceholder: "Where you will use it, such as Website",
  access: "Access",
  levels: { read: "Read only", write: "Read and write" } as Record<Access, string>,
  save: "Create",
  cancel: "Cancel",
  ready: (name: string) => `${name} is ready`,
  once: "Copy the key now. For your safety it is shown only this time.",
  key: "New key",
  /** Make the key on your server. This one is an example. */
  secret: "lite_example_7Qm2vX9cTb4LpR8s",
  end: "8s",
  done: "I have copied it",
  list: "Your keys",
  never: "Not used yet",
  remove: "Remove",
  removeName: (name: string) => `Remove ${name}`,
  ask: (name: string) => `Remove ${name}?`,
  askText: "Software that uses this key stops working at once. This cannot be undone.",
  keep: "Keep it",
  empty: "You have no keys yet.",
  keys: [
    { id: "website", name: "Website", end: "4kQd", access: "read", used: "Used 5 minutes ago" },
    { id: "backup", name: "Nightly backup", end: "p0Wz", access: "write", used: "Used last night" },
    { id: "old", name: "Old mobile app", end: "9hTs", access: "write", used: "Last used 14 August" },
  ] as Key[],
};

/** Keys for other software: create one, copy it the one time it is shown, and remove the ones nobody uses. */
@Component({
  selector: "app-api-keys",
  imports: [
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogTitle,
    AlertDialogTrigger,
    Badge,
    Button,
    CopyField,
    Focus,
    Icon,
    Input,
    Label,
    Portal,
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
  ],
  host: { class: "contents" },
  template: `
    <div class="w-full max-w-180 @container">
      <div class="flex flex-wrap items-start justify-between gap-3">
        <div class="min-w-0 flex-1 basis-64">
          <h2 class="text-h5 font-semibold">{{ content.title }}</h2>
          <p class="mt-1 text-small text-fg-muted">{{ content.lead }}</p>
        </div>
        <button liteButton #createRef size="sm" [attr.disabled]="creating() ? '' : null" (click)="onButtonClick()">
          <svg [liteIcon]="plusStrokeIcon"></svg>{{ content.create }}
        </button>
      </div>
      @if (creating()) {
        <form
          class="mt-5 grid gap-4 rounded-lg border border-line bg-bg p-4 @min-[34rem]:grid-cols-[1fr_11rem]"
          (submit)="onFormSubmit($event)"
        >
          <div class="flex flex-col gap-1.5">
            <label liteLabel for="api-keys-name">{{ content.name }}</label>
            <input
              liteInput
              id="api-keys-name"
              name="name"
              required
              liteFocus
              autocomplete="off"
              [attr.placeholder]="content.namePlaceholder"
            />
          </div>
          <div class="flex flex-col gap-1.5">
            <label liteLabel for="api-keys-access">{{ content.access }}</label>
            <ng-container liteSelect name="access" value="read">
              <button liteSelectTrigger id="api-keys-access" class="w-full">
                <span liteSelectValue></span>
              </button>
              <div *litePortal liteSelectContent>
                @for (item of Object.entries(content.levels); track item[0]) {
                  @let value = item[0]; @let label = item[1];
                  <div liteSelectItem [value]="value">{{ label }}</div>
                }
              </div>
            </ng-container>
          </div>
          <div class="flex justify-end gap-2 @min-[34rem]:col-span-2">
            <button liteButton type="button" size="sm" variant="ghost" (click)="creating.set(false)">{{ content.cancel }}</button>
            <button liteButton type="submit" size="sm">{{ content.save }}</button>
          </div>
        </form>
      }
      @if (fresh()) {
        <section aria-labelledby="api-keys-ready" class="mt-5 flex flex-col gap-3 rounded-lg border border-line bg-bg p-4">
          <div role="status" class="flex gap-3">
            <svg [liteIcon]="checkCircleStrokeIcon" class="size-5 shrink-0 text-success"></svg>
            <div>
              <h3 id="api-keys-ready" class="text-small font-semibold">{{ content.ready(fresh()) }}</h3>
              <p class="text-small text-fg-muted">{{ content.once }}</p>
            </div>
          </div>
          <div liteCopyField [aria-label]="content.key" [value]="content.secret"></div>
          <button liteButton size="sm" variant="secondary" class="self-end" (click)="onButtonClick2()">{{ content.done }}</button>
        </section>
      }
      @if (keys().length > 0) {
        <ul [attr.aria-label]="content.list" class="mt-5 divide-y divide-line rounded-lg border border-line bg-bg">
          @for (key of keys(); track key.id) {
            <li class="flex items-center gap-3 p-4">
              <span class="hidden size-9 shrink-0 items-center justify-center rounded-md bg-muted @min-[30rem]:flex">
                <svg [liteIcon]="keyStrokeIcon" class="size-4"></svg>
              </span>
              <div class="min-w-0 flex-1">
                <p class="flex flex-wrap items-center gap-x-2 gap-y-1 text-small font-medium">
                  {{ key.name }}<span liteBadge variant="secondary">{{ content.levels[key.access] }}</span>
                </p>
                <p class="mt-0.5 text-caption text-fg-muted">
                  <code class="font-mono">…{{ key.end }}</code> · {{ key.used }}
                </p>
              </div>
              <ng-container liteAlertDialog>
                <button liteAlertDialogTrigger liteButton size="sm" variant="ghost" [aria-label]="content.removeName(key.name)">
                  {{ content.remove }}
                </button>
                <div *litePortal liteAlertDialogContent>
                  <h2 liteAlertDialogTitle>{{ content.ask(key.name) }}</h2>
                  <p liteAlertDialogDescription>{{ content.askText }}</p>
                  <div liteAlertDialogFooter>
                    <button liteAlertDialogCancel>{{ content.keep }}</button>
                    <button liteAlertDialogAction tone="destructive" (click)="keys.set(keys().filter((other) => other.id !== key.id))">
                      {{ content.remove }}
                    </button>
                  </div>
                </div>
              </ng-container>
            </li>
          }
        </ul>
      } @else {
        <p class="mt-5 rounded-lg border border-line bg-bg p-8 text-center text-small text-fg-muted">{{ content.empty }}</p>
      }
    </div>
  `,
})
export class ApiKeys {
  protected readonly keys = signal(content.keys);
  protected readonly creating = signal(false);
  protected readonly fresh = signal("");
  private count = 0;
  private readonly createRef = viewChild<unknown, ElementRef<HTMLButtonElement>>("createRef", { read: ElementRef });
  protected readonly create = elementOf(this.createRef);
  protected onButtonClick() {
    this.creating.set(true);
    this.fresh.set("");
  }
  protected onFormSubmit(event: SubmitEvent) {
    event.preventDefault();
    const data = new FormData(event.currentTarget as HTMLFormElement);
    const name = String(data.get("name"));
    this.count += 1;
    this.keys.set([
      { id: `key-${this.count}`, name, end: content.end, access: data.get("access") as Access, used: content.never },
      ...this.keys(),
    ]);
    this.fresh.set(name);
    this.creating.set(false);
  }
  protected onButtonClick2() {
    this.fresh.set("");
    this.create()?.focus();
  }
  protected readonly content = content;
  protected readonly plusStrokeIcon = plusStrokeIcon;
  protected readonly Object = Object;
  protected readonly checkCircleStrokeIcon = checkCircleStrokeIcon;
  protected readonly keyStrokeIcon = keyStrokeIcon;
}
