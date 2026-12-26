import { Component, computed, signal } from "@angular/core";
import { globeSimpleStrokeIcon, lockStrokeIcon, shareStrokeIcon } from "@liteds/icons-angular";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CopyField } from "@/components/ui/copy-field";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { PeoplePicker } from "@/components/ui/people-picker";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Icon } from "@/lib/icon";
import { Portal } from "@/lib/overlay";

/** Example content: replace it with your own. */
const content = {
  file: "Launch plan",
  fileText: "Edited by Ana 10 minutes ago",
  open: "Share",
  title: "Share “Launch plan”",
  text: "People you add get an email with the link.",
  add: "Add people",
  placeholder: "Name or email",
  invite: "Invite",
  role: "They can",
  roles: { view: "Can view", comment: "Can comment", edit: "Can edit" },
  remove: "Remove",
  roleOf: (name: string) => `Access of ${name}`,
  who: "People with access",
  owner: "Owner",
  invited: (count: number) => (count === 1 ? "1 person invited" : `${count} people invited`),
  removed: (name: string) => `${name} no longer has access`,
  general: "Anyone else",
  access: { off: "Only people above", link: "Anyone with the link" },
  accessText: { off: "The link opens only for people on the list.", link: "No sign-in needed. They can view." },
  link: "Link",
  address: "https://example.com/files/launch-plan",
  me: "ana",
  people: [
    { id: "ana", name: "Ana Putri", detail: "ana@example.com" },
    { id: "bima", name: "Bima Surya", detail: "bima@example.com" },
    { id: "citra", name: "Citra Lestari", detail: "citra@example.com" },
    { id: "dina", name: "Dina Kusuma", detail: "dina@example.com" },
    { id: "eko", name: "Eko Wijaya", detail: "eko@example.com" },
  ],
};

type Role = keyof typeof content.roles;

type Access = keyof typeof content.access;

const initials = (name: string) =>
  name
    .split(" ")
    .map((word) => word[0])
    .join("");

const person = (id: string) => content.people.find((other) => other.id === id)!;

/** Who can open a file: invite people with a role, change or remove access, and decide what the link does. */
@Component({
  selector: "app-share-dialog",
  imports: [
    Avatar,
    AvatarFallback,
    Button,
    Card,
    CopyField,
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
    Icon,
    PeoplePicker,
    Portal,
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
  ],
  host: { class: "contents" },
  template: `
    <div liteCard class="w-full max-w-120 flex-row items-center justify-between gap-4 p-4">
      <div class="min-w-0">
        <h2 class="truncate text-small font-semibold">{{ content.file }}</h2>
        <p class="truncate text-caption text-fg-muted">{{ content.fileText }}</p>
      </div>
      <ng-container liteDialog (openChange)="message.set('')">
        <button liteDialogTrigger liteButton size="sm"><svg [liteIcon]="shareStrokeIcon"></svg>{{ content.open }}</button>
        <div *litePortal liteDialogContent class="@container">
          <div liteDialogHeader>
            <h2 liteDialogTitle>{{ content.title }}</h2>
            <p liteDialogDescription>{{ content.text }}</p>
          </div>
          <form class="flex flex-col gap-2" (submit)="onFormSubmit($event)">
            <div litePeoplePicker [(value)]="chosen" [aria-label]="content.add" [placeholder]="content.placeholder" [people]="free()"></div>
            <div class="flex justify-end gap-2">
              <ng-container liteSelect [value]="role()" (valueChange)="role.set($any($event))">
                <button liteSelectTrigger size="sm" [aria-label]="content.role" class="w-36">
                  <span liteSelectValue></span>
                </button>
                <div *litePortal liteSelectContent>
                  @for (item of Object.entries(content.roles); track item[0]) {
                    @let value = item[0]; @let label = item[1];
                    <div liteSelectItem [value]="value">{{ label }}</div>
                  }
                </div>
              </ng-container>
              <button liteButton type="submit" size="sm" [attr.disabled]="chosen().length === 0 ? '' : null">{{ content.invite }}</button>
            </div>
          </form>
          <section aria-labelledby="share-dialog-who" class="flex flex-col gap-3">
            <h3 id="share-dialog-who" class="text-small font-semibold">{{ content.who }}</h3>
            <ul class="flex flex-col gap-3">
              @for (member of [{ id: content.me, role: null }, ...members()]; track member.id) {
                <li class="flex items-center gap-3">
                  <span liteAvatar [size]="32">
                    <span liteAvatarFallback>{{ initials(person(member.id).name) }}</span>
                  </span>
                  <div class="min-w-0 flex-1">
                    <p class="truncate text-small font-medium">{{ person(member.id).name }}</p>
                    <p class="truncate text-caption text-fg-muted">{{ person(member.id).detail }}</p>
                  </div>
                  @if (member.role) {
                    <ng-container liteSelect [value]="member.role" (valueChange)="onSelectModelValue($event, member)">
                      <button liteSelectTrigger size="sm" [aria-label]="content.roleOf(person(member.id).name)" class="w-36 shrink-0">
                        <span liteSelectValue></span>
                      </button>
                      <div *litePortal liteSelectContent>
                        @for (item of Object.entries(content.roles); track item[0]) {
                          @let value = item[0]; @let label = item[1];
                          <div liteSelectItem [value]="value">{{ label }}</div>
                        }
                        <div liteSelectItem value="remove">{{ content.remove }}</div>
                      </div>
                    </ng-container>
                  } @else {
                    <span class="text-small text-fg-muted">{{ content.owner }}</span>
                  }
                </li>
              }
            </ul>
          </section>
          <section aria-labelledby="share-dialog-general" class="flex flex-col gap-3 border-t border-line pt-4">
            <h3 id="share-dialog-general" class="text-small font-semibold">{{ content.general }}</h3>
            <div class="flex items-center gap-3">
              <span class="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted">
                <svg [liteIcon]="AccessIcon()" class="size-4"></svg>
              </span>
              <div class="min-w-0 flex-1">
                <ng-container liteSelect [value]="access()" (valueChange)="access.set($any($event))">
                  <button
                    liteSelectTrigger
                    size="sm"
                    aria-labelledby="share-dialog-general"
                    aria-describedby="share-dialog-access"
                    class="w-full"
                  >
                    <span liteSelectValue></span>
                  </button>
                  <div *litePortal liteSelectContent>
                    @for (item of Object.entries(content.access); track item[0]) {
                      @let value = item[0]; @let label = item[1];
                      <div liteSelectItem [value]="value">{{ label }}</div>
                    }
                  </div>
                </ng-container>
                <p id="share-dialog-access" class="mt-1 text-caption text-fg-muted">{{ content.accessText[access()] }}</p>
              </div>
            </div>
            <div liteCopyField [aria-label]="content.link" [value]="content.address"></div>
          </section>
          <p role="status" class="text-caption text-fg-muted empty:hidden">{{ message() || null }}</p>
        </div>
      </ng-container>
    </div>
  `,
})
export class ShareDialog {
  protected readonly members = signal<{ id: string; role: Role }[]>([{ id: "bima", role: "edit" }]);
  protected readonly chosen = signal<string[]>([]);
  protected readonly role = signal<Role>("view");
  protected readonly access = signal<Access>("off");
  protected readonly message = signal("");
  protected readonly free = computed(() =>
    content.people.filter((other) => other.id !== content.me && !this.members().some((member) => member.id === other.id)),
  );
  protected readonly AccessIcon = computed(() => (this.access() === "link" ? globeSimpleStrokeIcon : lockStrokeIcon));
  protected onFormSubmit(event: SubmitEvent) {
    event.preventDefault();
    if (this.chosen().length === 0) return;
    this.members.set([...this.members(), ...this.chosen().map((id) => ({ id, role: this.role() }))]);
    this.message.set(content.invited(this.chosen().length));
    this.chosen.set([]);
  }
  protected onSelectModelValue(value: unknown, member: any) {
    if (value === "remove") {
      this.members.set(this.members().filter((other) => other.id !== member.id));
      this.message.set(content.removed(person(member.id).name));
    } else this.members.set(this.members().map((other) => (other.id === member.id ? { ...other, role: value as Role } : other)));
  }
  protected readonly content = content;
  protected readonly shareStrokeIcon = shareStrokeIcon;
  protected readonly Object = Object;
  protected readonly initials = initials;
  protected readonly person = person;
}
