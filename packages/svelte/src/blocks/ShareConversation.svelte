<script lang="ts">
  import { CheckStrokeIcon, LinkStrokeIcon } from "@liteds/icons-svelte";
  import { Button } from "@/components/ui/button";
  import { Card } from "@/components/ui/card";
  import { Input } from "@/components/ui/input";
  import { Label } from "@/components/ui/label";
  import { Message } from "@/components/ui/message";
  import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
  import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

  /** Example content: replace it with your own. */
  const content = {
    title: "Share this chat",
    lead: "People see a copy as it is now. New messages stay private.",
    part: "What to share",
    parts: { all: "The whole chat", last: "Only the last answer" },
    access: "Who can open it",
    accesses: { team: "People in Lite Design", link: "Anyone with the link" },
    preview: "Preview",
    turns: [
      { from: "user", text: "Give me three names for our team plan." },
      { from: "assistant", text: "Team, Studio and Together. Team is the clearest: people know what it is before they read more." },
    ],
    linkLabel: "Link",
    link: "https://lite.design/share/8f2a41c7",
    copy: "Copy link",
    copied: "Copied",
  } as const;

  /** A link to a copy of a chat: how much of it, who can open it, and exactly what they will see. */

  let part = $state("all");
  let copied = $state(false);
  $effect(() => {
    if (!copied) return;
    const timer = setTimeout(() => (copied = false), 2000);
    return () => clearTimeout(timer);
  });
</script>

<Card class="w-full max-w-120 gap-5 p-6">
  <div class="flex flex-col gap-1">
    <h2 class="text-h5 font-semibold">{content.title}</h2>
    <p class="text-small text-fg-muted">{content.lead}</p>
  </div>
  <div class="flex flex-col gap-2">
    <p id="share-part" class="text-small font-medium">{content.part}</p>
    <RadioGroup bind:value={part} aria-labelledby="share-part">
      {#each Object.entries(content.parts) as [value, label] (value)}
        <div class="flex items-center gap-2">
          <RadioGroupItem id={`share-${value}`} {value} />
          <Label for={`share-${value}`} class="font-regular">
            {label}
          </Label>
        </div>
      {/each}
    </RadioGroup>
  </div>
  <section aria-label={content.preview} class="flex flex-col gap-4 rounded-lg border border-line p-4">
    {#each content.turns.filter((turn) => part === "all" || turn.from === "assistant") as turn (turn.from)}
      <Message from={turn.from} text={turn.text} />
    {/each}
  </section>
  <div class="flex flex-col gap-1.5">
    <Label for="share-access">
      {content.access}
    </Label>
    <Select defaultValue="team">
      <SelectTrigger id="share-access" class="w-full">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {#each Object.entries(content.accesses) as [value, label] (value)}
          <SelectItem {value}>
            {label}
          </SelectItem>
        {/each}
      </SelectContent>
    </Select>
  </div>
  <div class="flex flex-wrap gap-2">
    <Input
      readonly
      aria-label={content.linkLabel}
      value={content.link}
      onfocus={(event) => event.currentTarget.select()}
      class="min-w-40 flex-1"
    />
    <Button
      onclick={async () => {
        await navigator.clipboard?.writeText(content.link);
        copied = true;
      }}
    >
      {#if copied}
        <CheckStrokeIcon aria-hidden="true" />
      {:else}
        <LinkStrokeIcon aria-hidden="true" />
      {/if}
      <span aria-live="polite">{copied ? content.copied : content.copy}</span>
    </Button>
  </div>
</Card>
