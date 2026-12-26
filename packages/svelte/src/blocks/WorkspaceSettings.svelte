<script lang="ts">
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

  /** Name, logo, address and language of a workspace, with deletion kept apart at the end. */
</script>

<div class="flex w-full max-w-160 flex-col gap-4">
  <Card class="gap-5 p-4 sm:p-6">
    <div class="flex flex-col gap-1">
      <h2 class="text-h5 font-semibold">{content.title}</h2>
      <p class="text-small text-fg-muted">{content.lead}</p>
    </div>
    <div class="flex flex-wrap items-center gap-4">
      <span aria-hidden="true" class="flex size-14 items-center justify-center rounded-lg bg-inverse text-h4 font-semibold text-bg">
        {content.mark}
      </span>
      <div class="flex flex-col items-start gap-1.5">
        <Button size="sm" variant="secondary">
          {content.logo}
        </Button>
        <p class="text-caption text-fg-muted">{content.logoHint}</p>
      </div>
    </div>
    <form class="flex flex-col gap-4" onsubmit={(event) => event.preventDefault()}>
      <Field>
        <FieldLabel>
          {content.name}
        </FieldLabel>
        <FieldControl>
          {#snippet child({ props })}
            <Input {...props} autocomplete="organization" defaultValue={content.nameValue} />
          {/snippet}
        </FieldControl>
      </Field>
      <Field>
        <FieldLabel>
          {content.address}
        </FieldLabel>
        <div class="flex items-center gap-2">
          <span class="text-small text-fg-muted">{content.prefix}</span>
          <FieldControl>
            {#snippet child({ props })}
              <Input {...props} defaultValue={content.addressValue} autocapitalize="none" spellcheck={false} class="min-w-0 flex-1" />
            {/snippet}
          </FieldControl>
        </div>
        <FieldMessage>
          {content.addressHint}
        </FieldMessage>
      </Field>
      <Field>
        <FieldLabel>
          {content.language}
        </FieldLabel>
        <Select defaultValue="en">
          <FieldControl>
            {#snippet child({ props })}
              <SelectTrigger {...props} class="w-full">
                <SelectValue />
              </SelectTrigger>
            {/snippet}
          </FieldControl>
          <SelectContent>
            {#each Object.entries(content.languages) as [value, label] (value)}
              <SelectItem {value}>
                {label}
              </SelectItem>
            {/each}
          </SelectContent>
        </Select>
      </Field>
      <Button type="submit" class="self-end">
        {content.save}
      </Button>
    </form>
  </Card>
  <Card class="flex-row flex-wrap items-center justify-between gap-4 border-danger p-4 sm:px-6">
    <div>
      <h3 class="text-small font-semibold">{content.danger}</h3>
      <p class="text-caption text-fg-muted">{content.dangerText}</p>
    </div>
    <AlertDialog>
      <AlertDialogTrigger>
        {#snippet child({ props })}
          <Button {...props} variant="danger" size="sm">
            {content.danger}
          </Button>
        {/snippet}
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogTitle>
          {content.confirm}
        </AlertDialogTitle>
        <AlertDialogDescription>
          {content.confirmText}
        </AlertDialogDescription>
        <AlertDialogFooter>
          <AlertDialogCancel>
            {content.cancel}
          </AlertDialogCancel>
          <AlertDialogAction tone="destructive">
            {content.danger}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  </Card>
</div>
