<script lang="ts">
  import {
    CalendarStrokeIcon,
    ChatCircleStrokeIcon,
    CloudStrokeIcon,
    CreditCardStrokeIcon,
    EnvelopeStrokeIcon,
    GitBranchStrokeIcon,
  } from "@liteds/icons-svelte";
  import { Link } from "@/components/ui/link";
  import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

  /** Example content: replace it with your own. */
  const content = {
    title: "Works with the tools you have",
    lead: "Connect them in a minute. No code needed.",
    filter: "Kind of tool",
    kinds: { all: "All", talk: "Talk", build: "Build", run: "Run" },
    shown: (count: number) => `${count} integrations`,
    tools: [
      { name: "Team chat", kind: "talk", text: "Post updates to a channel." },
      { name: "Email", kind: "talk", text: "Turn a message into a task." },
      { name: "Calendar", kind: "talk", text: "See due dates next to events." },
      { name: "Code host", kind: "build", text: "Link branches to tasks." },
      { name: "Cloud storage", kind: "build", text: "Attach files where they are." },
      { name: "Payments", kind: "run", text: "Send an invoice from a project." },
    ],
    more: "See all integrations",
  } as const;

  const ICONS = [ChatCircleStrokeIcon, EnvelopeStrokeIcon, CalendarStrokeIcon, GitBranchStrokeIcon, CloudStrokeIcon, CreditCardStrokeIcon];

  /** The tools a product connects to, with a filter by kind. */

  let kind = $state("all");
  const tools = $derived(
    content.tools.map((tool, i) => ({ ...tool, Icon: ICONS[i] })).filter((tool) => kind === "all" || tool.kind === kind),
  );
</script>

<section class="flex w-full flex-col items-center gap-6 @container">
  <div class="text-center">
    <h2 class="text-h2 font-semibold text-balance">{content.title}</h2>
    <p class="mt-2 text-body text-fg-muted">{content.lead}</p>
  </div>
  <ToggleGroup type="single" size="sm" aria-label={content.filter} value={kind} onValueChange={(value) => value && (kind = value)}>
    {#each Object.entries(content.kinds) as [value, label] (value)}
      <ToggleGroupItem {value}>
        {label}
      </ToggleGroupItem>
    {/each}
  </ToggleGroup>
  <p role="status" class="sr-only">{content.shown(tools.length)}</p>
  <ul class="grid w-full gap-3 @min-[30rem]:grid-cols-2 @sm:grid-cols-3">
    {#each tools as { name, text, Icon } (name)}
      <li>
        <a href="#" class="flex h-full items-start gap-3 rounded-lg border border-line bg-bg p-4 transition-colors hover:bg-muted">
          <span class="flex size-10 shrink-0 items-center justify-center rounded-md border border-line bg-bg">
            <Icon aria-hidden="true" class="size-5" />
          </span>
          <span>
            <span class="block text-small font-semibold">{name}</span><span class="block text-caption text-fg-muted">{text}</span>
          </span>
        </a>
      </li>
    {/each}
  </ul>
  <Link href="#" class="text-small">
    {content.more}
  </Link>
</section>
