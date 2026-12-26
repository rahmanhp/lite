import { Component } from "@angular/core";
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
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, FieldControl, FieldLabel, FieldMessage } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Portal } from "@/lib/overlay";

/** Example content: replace it with your own. */
const content = {
  title: "Workspace",
  lead: "These settings apply to everyone in Lite Design.",
  mark: "L",
  logo: "Change logo",
  logoHint: "A square PNG or SVG works best.",
  name: "Name",
  nameValue: "Lite Design",
  address: "Address",
  prefix: "lite.design/",
  addressValue: "design",
  addressHint: "Old links stop working when you change it.",
  language: "Default language",
  languages: { en: "English", id: "Bahasa Indonesia" },
  save: "Save changes",
  danger: "Delete workspace",
  dangerText: "Removes every project, file and member. You cannot undo this.",
  confirm: "Delete “Lite Design”?",
  confirmText: "This removes 14 projects and access for 12 people. You cannot undo this.",
  cancel: "Cancel",
} as const;

@Component({
  selector: "app-workspace-settings",
  imports: [
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogTitle,
    AlertDialogTrigger,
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
  ],
  host: { class: "contents" },
  template: `
    <div class="flex w-full max-w-160 flex-col gap-4">
      <div liteCard class="gap-5 p-4 sm:p-6">
        <div class="flex flex-col gap-1">
          <h2 class="text-h5 font-semibold">{{ content.title }}</h2>
          <p class="text-small text-fg-muted">{{ content.lead }}</p>
        </div>
        <div class="flex flex-wrap items-center gap-4">
          <span aria-hidden="true" class="flex size-14 items-center justify-center rounded-lg bg-inverse text-h4 font-semibold text-bg">{{
            content.mark
          }}</span>
          <div class="flex flex-col items-start gap-1.5">
            <button liteButton size="sm" variant="secondary">{{ content.logo }}</button>
            <p class="text-caption text-fg-muted">{{ content.logoHint }}</p>
          </div>
        </div>
        <form class="flex flex-col gap-4" (submit)="$event.preventDefault()">
          <div liteField>
            <label liteFieldLabel>{{ content.name }}</label>
            <input liteFieldControl liteInput autocomplete="organization" [value]="content.nameValue" />
          </div>
          <div liteField>
            <label liteFieldLabel>{{ content.address }}</label>
            <div class="flex items-center gap-2">
              <span class="text-small text-fg-muted">{{ content.prefix }}</span>
              <input
                liteFieldControl
                liteInput
                [value]="content.addressValue"
                autocapitalize="none"
                [attr.spellcheck]="false"
                class="min-w-0 flex-1"
              />
            </div>
            <p liteFieldMessage>{{ content.addressHint }}</p>
          </div>
          <div liteField>
            <label liteFieldLabel>{{ content.language }}</label>
            <ng-container liteSelect value="en">
              <button liteFieldControl liteSelectTrigger class="w-full">
                <span liteSelectValue></span>
              </button>
              <div *litePortal liteSelectContent>
                @for (item of Object.entries(content.languages); track item[0]) {
                  @let value = item[0]; @let label = item[1];
                  <div liteSelectItem [value]="value">{{ label }}</div>
                }
              </div>
            </ng-container>
          </div>
          <button liteButton type="submit" class="self-end">{{ content.save }}</button>
        </form>
      </div>
      <div liteCard class="flex-row flex-wrap items-center justify-between gap-4 border-danger p-4 sm:px-6">
        <div>
          <h3 class="text-small font-semibold">{{ content.danger }}</h3>
          <p class="text-caption text-fg-muted">{{ content.dangerText }}</p>
        </div>
        <ng-container liteAlertDialog>
          <button liteAlertDialogTrigger liteButton variant="danger" size="sm">{{ content.danger }}</button>
          <div *litePortal liteAlertDialogContent>
            <h2 liteAlertDialogTitle>{{ content.confirm }}</h2>
            <p liteAlertDialogDescription>{{ content.confirmText }}</p>
            <div liteAlertDialogFooter>
              <button liteAlertDialogCancel>{{ content.cancel }}</button>
              <button liteAlertDialogAction tone="destructive">{{ content.danger }}</button>
            </div>
          </div>
        </ng-container>
      </div>
    </div>
  `,
})
export class WorkspaceSettings {
  protected readonly content = content;
  protected readonly Object = Object;
}
