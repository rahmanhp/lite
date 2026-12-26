<script lang="ts">
  import { CheckStrokeIcon, PlusStrokeIcon, SignOutStrokeIcon } from "@liteds/icons-svelte";
  import { Avatar, AvatarFallback } from "@/components/ui/avatar";
  import { Badge } from "@/components/ui/badge";
  import { Card } from "@/components/ui/card";
  import { Separator } from "@/components/ui/separator";

  /** Example content: replace it with your own. */
  const content = {
    title: "Accounts",
    accounts: [
      { initials: "AP", name: "Ana Putri", email: "ana@example.com", signedOut: false },
      { initials: "LD", name: "Lite Design", email: "ana@lite.design", signedOut: false },
      { initials: "SB", name: "Studio Biru", email: "hello@studiobiru.com", signedOut: true },
    ],
    signedOut: "Signed out",
    add: "Add another account",
    signOut: "Sign out of all accounts",
  } as const;

  const row = "flex w-full cursor-pointer items-center gap-3 rounded-md px-3 py-2 text-left text-small transition-colors hover:bg-muted";

  /** Every account on this device, the one in use marked, and ways to add one or leave them all. */

  let current = $state<string>(content.accounts[0].email);
</script>

<Card class="w-full max-w-90 gap-1 p-2">
  <h2 class="px-3 py-2 text-caption font-medium text-fg-muted">{content.title}</h2>
  <ul class="flex flex-col gap-0.5">
    {#each content.accounts as account (account.email)}
      {@const active = account.email === current}
      <li>
        <button type="button" aria-current={active || undefined} onclick={() => (current = account.email)} class={row}>
          <Avatar aria-hidden="true">
            <AvatarFallback>
              {account.initials}
            </AvatarFallback>
          </Avatar><span class="min-w-0 flex-1">
            <span class="block truncate font-medium">{account.name}</span>
            <span class="block truncate text-caption text-fg-muted">{account.email}</span>
          </span>{#if active}
            <CheckStrokeIcon aria-hidden="true" class="size-4 shrink-0 text-link" />
          {:else if account.signedOut}
            <Badge variant="secondary">
              {content.signedOut}
            </Badge>
          {/if}
        </button>
      </li>
    {/each}
  </ul>
  <Separator class="my-1" />
  <button type="button" class={row}><PlusStrokeIcon aria-hidden="true" class="mx-2 size-4 shrink-0 text-fg-muted" />{content.add}</button>
  <button type="button" class={row}>
    <SignOutStrokeIcon aria-hidden="true" class="mx-2 size-4 shrink-0 text-fg-muted" />{content.signOut}
  </button>
</Card>
