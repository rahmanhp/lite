<script lang="ts">
  import { Avatar, AvatarFallback } from "@/components/ui/avatar";
  import { Button } from "@/components/ui/button";
  import { Card } from "@/components/ui/card";
  import { Field, FieldControl, FieldLabel, FieldMessage } from "@/components/ui/field";
  import { Input } from "@/components/ui/input";
  import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
  import { Textarea } from "@/components/ui/textarea";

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

  let saved = $state.raw(START);
  let draft = $state.raw(START);
  let message = $state("");
  const changed = $derived((Object.keys(START) as (keyof typeof START)[]).some((key) => draft[key] !== saved[key]));
  const edit = (change: Partial<typeof START>) => {
    draft = { ...draft, ...change };
    message = "";
  };
</script>

<div class="w-full max-w-160 @container">
  <Card class="gap-0 overflow-hidden p-0">
    <form
      onsubmit={(event) => {
        event.preventDefault();
        saved = draft;
        message = content.saved;
      }}
    >
      <div class="flex flex-col gap-5 p-4 @sm:p-6">
        <div class="flex flex-col gap-1">
          <h2 class="text-h5 font-semibold">{content.title}</h2>
          <p class="text-small text-fg-muted">{content.lead}</p>
        </div>
        <div class="flex items-center gap-4">
          <Avatar size={56} role="img" aria-label={content.photo}>
            <AvatarFallback>
              {content.initials}
            </AvatarFallback>
          </Avatar>
          <div class="flex min-w-0 flex-col items-start gap-1.5">
            <Button size="sm" variant="secondary">
              {content.change}
            </Button>
            <p class="text-caption text-fg-muted">{content.photoHint}</p>
          </div>
        </div>
        <div class="grid gap-4 @min-[30rem]:grid-cols-2">
          <Field>
            <FieldLabel>
              {content.name}
            </FieldLabel>
            <FieldControl>
              {#snippet child({ props })}
                <Input {...props} autocomplete="name" value={draft.name} oninput={(event) => edit({ name: event.currentTarget.value })} />
              {/snippet}
            </FieldControl>
          </Field>
          <Field>
            <FieldLabel>
              {content.role}
            </FieldLabel>
            <FieldControl>
              {#snippet child({ props })}
                <Input
                  {...props}
                  autocomplete="organization-title"
                  value={draft.role}
                  oninput={(event) => edit({ role: event.currentTarget.value })}
                />
              {/snippet}
            </FieldControl>
          </Field>
        </div>
        <Field>
          <FieldLabel>
            {content.bio}
          </FieldLabel>
          <FieldControl>
            {#snippet child({ props })}
              <Textarea
                {...props}
                rows={3}
                maxlength={LIMIT}
                value={draft.bio}
                oninput={(event) => edit({ bio: event.currentTarget.value })}
              />
            {/snippet}
          </FieldControl>
          <FieldMessage>
            {content.bioHint(LIMIT - draft.bio.length)}
          </FieldMessage>
        </Field>
        <Field>
          <FieldLabel>
            {content.timezone}
          </FieldLabel>
          <Select value={draft.timezone} onValueChange={(timezone) => edit({ timezone })}>
            <FieldControl>
              {#snippet child({ props })}
                <SelectTrigger {...props} class="w-full">
                  <SelectValue />
                </SelectTrigger>
              {/snippet}
            </FieldControl>
            <SelectContent>
              {#each Object.entries(content.timezones) as [value, label] (value)}
                <SelectItem {value}>
                  {label}
                </SelectItem>
              {/each}
            </SelectContent>
          </Select>
        </Field>
      </div>
      <div
        role="status"
        class="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-surface px-4 py-3 text-small text-fg-muted empty:hidden @sm:px-6"
      >
        {#if changed}
          {content.unsaved}
          <div class="flex gap-2">
            <Button size="sm" variant="ghost" onclick={() => (draft = saved)}>
              {content.discard}
            </Button>
            <Button size="sm" type="submit">
              {content.save}
            </Button>
          </div>
        {:else}
          {message || null}
        {/if}
      </div>
    </form>
  </Card>
</div>
