<script lang="ts">
  import { CheckCircleStrokeIcon, LockStrokeIcon } from "@liteds/icons-svelte";
  import { Avatar, AvatarFallback } from "@/components/ui/avatar";
  import { Button } from "@/components/ui/button";
  import { Card } from "@/components/ui/card";
  import { Field, FieldControl, FieldLabel } from "@/components/ui/field";
  import { Link } from "@/components/ui/link";
  import { Textarea } from "@/components/ui/textarea";

  /** Example content: replace it with your own. */
  const content = {
    title: "You need access",
    text: "“Brand refresh” is only open to the people on the project.",
    initials: "RH",
    owner: "Rahman Haryanto",
    ownerText: "Owner, can give you access",
    note: "Note",
    placeholder: "Say why you need it (optional)",
    request: "Request access",
    sent: "Request sent",
    sentText: "Rahman gets an email now. We will tell you when there is an answer.",
    account: "Signed in as ana@example.com.",
    change: "Use another account",
  } as const;

  /** A page people cannot open yet: why, who can change it, and a request with a note. */

  let sent = $state(false);
</script>

<Card class="w-full max-w-105 gap-5 p-6">
  <span class="flex size-10 items-center justify-center rounded-lg bg-muted text-fg-muted">
    <LockStrokeIcon aria-hidden="true" class="size-5" />
  </span>
  <div class="flex flex-col gap-1">
    <h2 class="text-h4 font-semibold">{content.title}</h2>
    <p class="text-small text-fg-muted">{content.text}</p>
  </div>
  <div class="flex items-center gap-3">
    <Avatar aria-hidden="true">
      <AvatarFallback>
        {content.initials}
      </AvatarFallback>
    </Avatar>
    <div>
      <p class="text-small font-medium">{content.owner}</p>
      <p class="text-caption text-fg-muted">{content.ownerText}</p>
    </div>
  </div>
  {#if !sent}
    <form
      class="flex flex-col gap-4"
      onsubmit={(event) => {
        event.preventDefault();
        sent = true;
      }}
    >
      <Field>
        <FieldLabel>
          {content.note}
        </FieldLabel>
        <FieldControl>
          {#snippet child({ props })}
            <Textarea {...props} rows={3} placeholder={content.placeholder} />
          {/snippet}
        </FieldControl>
      </Field>
      <Button type="submit">
        {content.request}
      </Button>
    </form>
  {/if}
  <div role="status" class="empty:hidden">
    {#if sent}
      <div class="flex gap-3 rounded-lg bg-success-subtle p-4">
        <CheckCircleStrokeIcon aria-hidden="true" class="mt-0.5 size-4.5 shrink-0 text-success" />
        <div>
          <p class="text-small font-semibold">{content.sent}</p>
          <p class="text-small text-fg-muted">{content.sentText}</p>
        </div>
      </div>
    {/if}
  </div>
  <p class="text-caption text-fg-muted">
    {content.account}
    <Link href="#" class="text-caption">
      {content.change}
    </Link>
  </p>
</Card>
