<script lang="ts">
  import {
    ArchiveStrokeIcon,
    ArrowLeftStrokeIcon,
    ForwardStrokeIcon,
    ReplyStrokeIcon,
    StarStrokeIcon,
    TrashStrokeIcon,
  } from "@liteds/icons-svelte";
  import { Avatar, AvatarFallback } from "@/components/ui/avatar";
  import { Button } from "@/components/ui/button";
  import { IconButton } from "@/components/ui/icon-button";
  import { SearchInput } from "@/components/ui/search-input";
  import { SwipeRow } from "@/components/ui/swipe-row";
  import { cn } from "@/lib/cn";

  /** Example content: replace it with your own. */
  const content = {
    title: "Mail",
    search: "Search mail",
    back: "Back to the list",
    archive: "Archive",
    remove: "Delete",
    star: "Star",
    reply: "Reply",
    forward: "Forward",
    unread: "Unread",
    to: "To you",
    gone: { archive: "Mail archived", remove: "Mail deleted" },
    undo: "Undo",
    nothing: "No mail here.",
    mails: [
      {
        id: "press",
        from: "Dina Kusuma",
        initials: "DK",
        subject: "Print proofs for Friday",
        time: "9:41",
        unread: true,
        text: [
          "The proofs are in. The blue on page four looks darker than on screen, the rest is fine.",
          "Can you say yes or no before Friday noon? The printer keeps our slot until then.",
        ],
      },
      {
        id: "venue",
        from: "Harbor Hall",
        initials: "HH",
        subject: "Your room on 16 January",
        time: "8:15",
        unread: true,
        text: [
          "We keep the large room for you from 9:00 to 17:00, with 60 chairs and a screen.",
          "Tell us by 10 January if you also need lunch.",
        ],
      },
      {
        id: "numbers",
        from: "Bima Surya",
        initials: "BS",
        subject: "Numbers for the report",
        time: "Yesterday",
        unread: false,
        text: ["All numbers are in the sheet. The totals are on the second page.", "I left a note next to the two that look odd."],
      },
      {
        id: "thanks",
        from: "Nadia Lestari",
        initials: "NL",
        subject: "Thank you!",
        time: "Monday",
        unread: false,
        text: ["The workshop was great, everybody talks about it.", "Shall we do another one in spring?"],
      },
    ],
  };

  type Gone = { id: string; how: keyof typeof content.gone };

  /** A mailbox: search, read and answer. Swipe a mail to archive or delete it, and bring it back when it was a slip. */

  let open = $state(content.mails[0].id);
  // On narrow screens only one side shows: the list, or the open mail.
  let reading = $state(false);
  let query = $state("");
  let read = $state.raw<string[]>([content.mails[0].id]);
  let starred = $state.raw<string[]>(["venue"]);
  let gone = $state.raw<Gone[]>([]);
  const mails = $derived(
    content.mails.filter(
      (mail) =>
        !gone.some((one) => one.id === mail.id) && `${mail.from} ${mail.subject}`.toLowerCase().includes(query.trim().toLowerCase()),
    ),
  );
  const mail = $derived(mails.find((one) => one.id === open) ?? mails[0]);
  const last = $derived(gone.at(-1));
  const drop = (id: string, how: Gone["how"]) => {
    gone = [...gone, { id, how }];
    reading = false;
  };
</script>

<div class="w-full @container">
  <div class="flex h-120 overflow-hidden rounded-lg border border-line bg-bg">
    <div
      class={cn(
        "w-full flex-col border-line @min-[34rem]:flex @min-[34rem]:w-65 @min-[34rem]:shrink-0 @min-[34rem]:border-r",
        reading ? "hidden" : "flex",
      )}
    >
      <div class="flex flex-col gap-3 border-b border-line p-3">
        <h2 class="px-1 text-body font-semibold">{content.title}</h2>
        <SearchInput bind:value={query} aria-label={content.search} placeholder={content.search} />
      </div>
      <ul class="flex-1 divide-y divide-line overflow-x-hidden overflow-y-auto">
        {#each mails as one (one.id)}
          {#snippet archiveIcon()}
            <ArchiveStrokeIcon />
          {/snippet}
          {#snippet removeIcon()}
            <TrashStrokeIcon />
          {/snippet}
          <li>
            <SwipeRow
              leading={[{ label: content.archive, icon: archiveIcon, tone: "success", onSelect: () => drop(one.id, "archive") }]}
              trailing={[{ label: content.remove, icon: removeIcon, tone: "danger", onSelect: () => drop(one.id, "remove") }]}
            >
              <button
                type="button"
                aria-current={one.id === mail?.id ? "true" : undefined}
                onclick={() => {
                  open = one.id;
                  read = [...read, one.id];
                  reading = true;
                }}
                class="flex w-full cursor-pointer flex-col gap-0.5 px-4 py-3 text-left transition-colors hover:bg-surface focus-visible:-outline-offset-2 aria-[current=true]:@min-[34rem]:bg-muted"
              >
                <span class="flex items-center gap-2">
                  {#if one.unread && !read.includes(one.id)}
                    <span class="size-2 shrink-0 rounded-full bg-primary"><span class="sr-only">{content.unread}</span></span>
                  {/if}
                  <span class="min-w-0 flex-1 truncate text-small font-semibold">
                    {one.from}
                  </span>
                  <span class="shrink-0 text-caption text-fg-muted">{one.time}</span>
                </span>
                <span class="truncate text-small">{one.subject}</span>
                <span class="truncate text-caption text-fg-muted">{one.text[0]}</span>
              </button>
            </SwipeRow>
          </li>
        {/each}
        {#if mails.length === 0}
          <li class="px-4 py-10 text-center text-small text-fg-muted">{content.nothing}</li>
        {/if}
      </ul>
      <p role="status" class={cn("flex items-center justify-between gap-2 px-4 text-small", last && "border-t border-line py-2")}>
        {#if last}
          {content.gone[last.how]}
        {/if}
        {#if last}
          <Button size="sm" variant="ghost" onclick={() => (gone = gone.slice(0, -1))}>
            {content.undo}
          </Button>
        {/if}
      </p>
    </div>
    {#if mail}
      <article aria-label={mail.subject} class={cn("min-w-0 flex-1 flex-col @min-[34rem]:flex", reading ? "flex" : "hidden")}>
        <div class="flex h-14 shrink-0 items-center gap-1 border-b border-line px-3">
          <IconButton size="sm" aria-label={content.back} class="@min-[34rem]:hidden" onclick={() => (reading = false)}>
            <ArrowLeftStrokeIcon />
          </IconButton>
          <IconButton size="sm" aria-label={content.archive} onclick={() => drop(mail.id, "archive")}>
            <ArchiveStrokeIcon />
          </IconButton>
          <IconButton size="sm" aria-label={content.remove} onclick={() => drop(mail.id, "remove")}>
            <TrashStrokeIcon />
          </IconButton>
          <IconButton
            size="sm"
            aria-label={content.star}
            aria-pressed={starred.includes(mail.id)}
            class="ml-auto aria-pressed:text-warning"
            onclick={() => (starred = starred.includes(mail.id) ? starred.filter((id) => id !== mail.id) : [...starred, mail.id])}
          >
            <StarStrokeIcon />
          </IconButton>
        </div>
        <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
        <div
          tabindex={0}
          role="region"
          aria-label={mail.subject}
          class="flex flex-1 flex-col gap-4 overflow-y-auto p-5 focus-visible:-outline-offset-2"
        >
          <h3 class="text-h6 font-semibold">{mail.subject}</h3>
          <div class="flex items-center gap-3">
            <Avatar aria-hidden="true" size={40}>
              <AvatarFallback>
                {mail.initials}
              </AvatarFallback>
            </Avatar>
            <div class="min-w-0 flex-1">
              <p class="text-small font-semibold">{mail.from}</p>
              <p class="text-caption text-fg-muted">{content.to} · {mail.time}</p>
            </div>
          </div>
          {#each mail.text as text (text)}
            <p class="text-small">{text}</p>
          {/each}
          <div class="mt-auto flex flex-wrap gap-2 pt-2">
            <Button size="sm" variant="secondary">
              <ReplyStrokeIcon aria-hidden="true" />
              {content.reply}
            </Button>
            <Button size="sm" variant="secondary">
              <ForwardStrokeIcon aria-hidden="true" />
              {content.forward}
            </Button>
          </div>
        </div>
      </article>
    {/if}
  </div>
</div>
