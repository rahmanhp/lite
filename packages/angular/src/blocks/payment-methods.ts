import { Component, signal } from "@angular/core";
import { bankStrokeIcon, creditCardStrokeIcon, dotsThreeHorizontalStrokeIcon, plusStrokeIcon } from "@liteds/icons-angular";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { IconButton } from "@/components/ui/icon-button";
import { Icon } from "@/lib/icon";
import { Portal } from "@/lib/overlay";

/** Example content: replace it with your own. */
const content = {
  title: "Payment methods",
  lead: "We charge the default one on the first of each month.",
  add: "Add method",
  default: "Default",
  expiring: "Expires soon",
  more: (name: string) => `Actions for ${name}`,
  makeDefault: "Make default",
  update: "Update",
  remove: "Remove",
  changed: (name: string) => `${name} is now the default.`,
  removed: (name: string) => `${name} was removed.`,
  methods: [
    { id: "card-1", kind: "card", name: "Card ending in 4242", text: "Expires 08/2028", expiring: false },
    { id: "card-2", kind: "card", name: "Card ending in 1881", text: "Expires 01/2027", expiring: true },
    { id: "bank", kind: "bank", name: "Bank account ending in 6789", text: "Takes 2 to 3 days to arrive", expiring: false },
  ],
} as const;

/** Saved ways to pay: which one is charged, which one needs an update, and a menu for the rest. The default stays. */
@Component({
  selector: "app-payment-methods",
  imports: [Badge, Button, Card, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, Icon, IconButton, Portal],
  host: { class: "contents" },
  template: `
    <div liteCard class="w-full max-w-160 gap-4 p-4 sm:p-6">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 class="text-h5 font-semibold">{{ content.title }}</h2>
          <p class="text-small text-fg-muted">{{ content.lead }}</p>
        </div>
        <button liteButton size="sm" variant="secondary"><svg [liteIcon]="plusStrokeIcon"></svg>{{ content.add }}</button>
      </div>
      <ul class="divide-y divide-line rounded-lg border border-line">
        @for (method of methods(); track method.id) {
          <li class="flex items-center gap-3 p-4">
            <span class="flex size-10 shrink-0 items-center justify-center rounded-md bg-muted text-fg-muted">
              <svg [liteIcon]="method.kind === 'bank' ? bankStrokeIcon : creditCardStrokeIcon" class="size-5"></svg>
            </span>
            <div class="min-w-0 flex-1">
              <p class="flex flex-wrap items-center gap-2 text-small font-medium">
                {{ method.name }}
                @if (method.id === main()) {
                  <span liteBadge variant="secondary">{{ content.default }}</span>
                }
                @if (method.expiring) {
                  <span liteBadge variant="warning">{{ content.expiring }}</span>
                }
              </p>
              <p class="text-caption text-fg-muted">{{ method.text }}</p>
            </div>
            <ng-container liteDropdownMenu>
              <button liteDropdownMenuTrigger liteIconButton size="sm" [aria-label]="content.more(method.name)">
                <svg [liteIcon]="dotsThreeHorizontalStrokeIcon"></svg>
              </button>
              <div *litePortal liteDropdownMenuContent align="end">
                <div liteDropdownMenuItem>{{ content.update }}</div>
                @if (method.id !== main()) {
                  <div liteDropdownMenuItem (select)="main.set(method.id); message.set(content.changed(method.name))">
                    {{ content.makeDefault }}
                  </div>
                  <div
                    liteDropdownMenuItem
                    tone="danger"
                    (select)="methods.set(methods().filter((other) => other.id !== method.id)); message.set(content.removed(method.name))"
                  >
                    {{ content.remove }}
                  </div>
                }
              </div>
            </ng-container>
          </li>
        }
      </ul>
      <p role="status" class="text-small text-fg-muted empty:hidden">{{ message() || null }}</p>
    </div>
  `,
})
export class PaymentMethods {
  protected readonly methods = signal<readonly (typeof content.methods)[number][]>(content.methods);
  protected readonly main = signal<string>(content.methods[0].id);
  protected readonly message = signal("");
  protected readonly content = content;
  protected readonly plusStrokeIcon = plusStrokeIcon;
  protected readonly bankStrokeIcon = bankStrokeIcon;
  protected readonly creditCardStrokeIcon = creditCardStrokeIcon;
  protected readonly dotsThreeHorizontalStrokeIcon = dotsThreeHorizontalStrokeIcon;
}
