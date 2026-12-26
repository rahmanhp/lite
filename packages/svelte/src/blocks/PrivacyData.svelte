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
  import { Checkbox } from "@/components/ui/checkbox";
  import { Label } from "@/components/ui/label";
  import { Switch } from "@/components/ui/switch";

  /** Example content: replace it with your own. */
  const content = {
    title: "Privacy and data",
    lead: "What we keep about you, and how to take it with you.",
    toggles: [
      { label: "Usage statistics", text: "Helps us find what is slow or broken.", on: true },
      { label: "Personal tips", text: "Suggestions based on how you use the app.", on: false },
    ],
    exportTitle: "Download your data",
    exportText: "We email you a link when the file is ready, usually within an hour.",
    include: "Include",
    parts: ["Profile", "Projects", "Comments"],
    request: "Request download",
    requested: "We are preparing your file. The link goes to ana@example.com.",
    deleteTitle: "Delete account",
    deleteText: "Your account closes now and your data is erased after 30 days.",
    confirm: "Delete your account?",
    confirmText: "You have 30 days to sign in and undo it. After that, your data is gone for good.",
    cancel: "Cancel",
  } as const;

  /** Switches for optional data, a download of your own data, and closing the account. */

  let parts = $state.raw<string[]>([...content.parts]);
  let requested = $state(false);
</script>

<Card class="w-full max-w-160 gap-0 divide-y divide-line p-4 sm:p-6">
  <div class="flex flex-col gap-1 pb-5">
    <h2 class="text-h5 font-semibold">{content.title}</h2>
    <p class="text-small text-fg-muted">{content.lead}</p>
  </div>
  {#each content.toggles as toggle, i (toggle.label)}
    <div class="flex items-center justify-between gap-4 py-4">
      <div>
        <Label for={`privacy-toggle-${i}`}>
          {toggle.label}
        </Label>
        <p id={`privacy-toggle-${i}-text`} class="text-caption text-fg-muted">{toggle.text}</p>
      </div>
      <Switch id={`privacy-toggle-${i}`} defaultChecked={toggle.on} aria-describedby={`privacy-toggle-${i}-text`} />
    </div>
  {/each}
  <section aria-labelledby="privacy-export" class="flex flex-col gap-3 py-5">
    <div>
      <h3 id="privacy-export" class="text-small font-semibold">{content.exportTitle}</h3>
      <p class="text-caption text-fg-muted">{content.exportText}</p>
    </div>
    <div role="group" aria-label={content.include} class="flex flex-wrap gap-x-5 gap-y-2">
      {#each content.parts as part (part)}
        <div class="flex items-center gap-2">
          <Checkbox
            id={`privacy-${part}`}
            checked={parts.includes(part)}
            onCheckedChange={(checked) => {
              parts = checked ? [...parts, part] : parts.filter((other) => other !== part);
              requested = false;
            }}
          />
          <Label for={`privacy-${part}`} class="font-regular">
            {part}
          </Label>
        </div>
      {/each}
    </div>
    <Button size="sm" variant="secondary" class="self-start" disabled={parts.length === 0} onclick={() => (requested = true)}>
      {content.request}
    </Button>
    <p role="status" class="text-caption text-success empty:hidden">{requested ? content.requested : null}</p>
  </section>
  <section aria-labelledby="privacy-delete" class="flex flex-wrap items-center justify-between gap-4 pt-5">
    <div>
      <h3 id="privacy-delete" class="text-small font-semibold">{content.deleteTitle}</h3>
      <p class="text-caption text-fg-muted">{content.deleteText}</p>
    </div>
    <AlertDialog>
      <AlertDialogTrigger>
        {#snippet child({ props })}
          <Button {...props} variant="danger" size="sm">
            {content.deleteTitle}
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
            {content.deleteTitle}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  </section>
</Card>
