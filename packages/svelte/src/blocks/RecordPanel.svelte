<script lang="ts">
  import { ChevronDownStrokeIcon, ChevronUpStrokeIcon } from "@liteds/icons-svelte";
  import { Avatar, AvatarFallback } from "@/components/ui/avatar";
  import { Badge } from "@/components/ui/badge";
  import { Button } from "@/components/ui/button";
  import { IconButton } from "@/components/ui/icon-button";
  import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";

  /** Example content: replace it with your own. */
  const content = {
    title: "Customers",
    lead: "Open one to see the details. The list stays where it is.",
    statuses: { active: "Active", trial: "Trial", paused: "Paused" },
    fields: { status: "Status", plan: "Plan", owner: "Owner", since: "Customer since" },
    activity: "Latest activity",
    position: (at: number, total: number) => `${at} of ${total}`,
    previous: "Previous customer",
    next: "Next customer",
    close: "Close",
    message: "Send message",
    edit: "Edit",
    customers: [
      {
        initials: "SB",
        name: "Studio Biru",
        email: "hello@studiobiru.com",
        status: "active",
        plan: "Team, 12 seats",
        owner: "Ana Putri",
        since: "March 2025",
        activity: ["Paid the December invoice, yesterday", "Added 2 seats, 12 December"],
      },
      {
        initials: "KN",
        name: "Kopi Nusantara",
        email: "team@kopinusantara.com",
        status: "trial",
        plan: "Team, 5 seats",
        owner: "Dina Kusuma",
        since: "December 2026",
        activity: ["Invited 3 people, today", "Started a trial, 20 December"],
      },
      {
        initials: "RT",
        name: "Rute Timur",
        email: "ops@rutetimur.com",
        status: "paused",
        plan: "Free",
        owner: "Bima Surya",
        since: "June 2024",
        activity: ["Paused the plan, 1 December", "Asked for an invoice, 28 November"],
      },
    ],
  } as const;

  const TONES = { active: "success", trial: "secondary", paused: "warning" } as const;

  /** A list that opens each record in a side panel, with buttons to go to the previous and next one. */

  let open = $state(false);
  // Kept while the panel closes, so its content does not disappear before the panel does.
  let at = $state(0);
  const { customers, fields } = content;
  const customer = $derived(customers[at]);
  const details = $derived([
    [fields.plan, customer.plan],
    [fields.owner, customer.owner],
    [fields.since, customer.since],
  ] as const);
</script>

<div class="flex w-full max-w-160 flex-col gap-4">
  <div>
    <h2 class="text-h5 font-semibold">{content.title}</h2>
    <p class="text-small text-fg-muted">{content.lead}</p>
  </div>
  <ul class="divide-y divide-line overflow-hidden rounded-lg border border-line bg-bg">
    {#each customers as item, i (item.name)}
      <li>
        <button
          type="button"
          aria-haspopup="dialog"
          onclick={() => {
            at = i;
            open = true;
          }}
          class="flex w-full cursor-pointer items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-muted focus-visible:-outline-offset-2"
        >
          <Avatar aria-hidden="true">
            <AvatarFallback>
              {item.initials}
            </AvatarFallback>
          </Avatar>
          <span class="min-w-0 flex-1">
            <span class="block truncate text-small font-medium">{item.name}</span>
            <span class="block truncate text-caption text-fg-muted">{item.email}</span>
          </span>
          <Badge variant={TONES[item.status]}>
            {content.statuses[item.status]}
          </Badge>
        </button>
      </li>
    {/each}
  </ul>
  <Sheet bind:open>
    <SheetContent closeLabel={content.close} class="gap-6">
      <SheetHeader>
        <SheetTitle>
          {customer.name}
        </SheetTitle>
        <SheetDescription>
          {customer.email}
        </SheetDescription>
      </SheetHeader>
      <div class="flex items-center gap-1">
        <IconButton size="sm" aria-label={content.previous} disabled={at === 0} onclick={() => (at = at - 1)}>
          <ChevronUpStrokeIcon />
        </IconButton>
        <IconButton size="sm" aria-label={content.next} disabled={at === customers.length - 1} onclick={() => (at = at + 1)}>
          <ChevronDownStrokeIcon />
        </IconButton>
        <p role="status" class="ml-1 text-caption text-fg-muted">{content.position(at + 1, customers.length)}</p>
      </div>
      <dl class="grid grid-cols-[auto_1fr] items-center gap-x-6 gap-y-3 text-small">
        <div class="contents">
          <dt class="text-fg-muted">{fields.status}</dt>
          <dd>
            <Badge variant={TONES[customer.status]}>
              {content.statuses[customer.status]}
            </Badge>
          </dd>
        </div>
        {#each details as [label, value] (label)}
          <div class="contents">
            <dt class="text-fg-muted">{label}</dt>
            <dd>{value}</dd>
          </div>
        {/each}
      </dl>
      <section aria-labelledby="record-activity" class="border-t border-line pt-4">
        <h3 id="record-activity" class="text-small font-semibold">{content.activity}</h3>
        <ul class="mt-2 flex flex-col gap-2 text-small text-fg-muted">
          {#each customer.activity as item (item)}
            <li>{item}</li>
          {/each}
        </ul>
      </section>
      <SheetFooter>
        <Button variant="secondary">
          {content.edit}
        </Button>
        <Button>
          {content.message}
        </Button>
      </SheetFooter>
    </SheetContent>
  </Sheet>
</div>
