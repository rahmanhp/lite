<script lang="ts">
  import { SparkleStrokeIcon } from "@liteds/icons-svelte";
  import { Button } from "@/components/ui/button";
  import { RichTextEditor, richTextStyles } from "@/components/ui/rich-text-editor";
  import { Suggestion, Suggestions } from "@/components/ui/suggestions";
  import { TypingIndicator } from "@/components/ui/typing-indicator";
  import { cn } from "@/lib/cn";

  /** Example content: replace it with your own. */
  const content = {
    title: "Invitation to the open day",
    text: "Text",
    start:
      "<p>Hello everyone,</p><p>We would like to take this opportunity to inform you that our studio is going to be opening its doors to visitors on 16 January, from 10:00 until 16:00.</p><p>It would be really very nice if you could come.</p>",
    ask: "Help me with this text",
    /** The example answers with fixed texts. Ask your model here instead. */
    helps: {
      Shorter:
        "<p>Hello everyone,</p><p>Our studio is open to visitors on <strong>16 January, 10:00 to 16:00</strong>.</p><p>Come and see us!</p>",
      Friendlier:
        "<p>Hi all!</p><p>On <strong>16 January</strong> we open the doors of our studio, and we would love to show you around. Drop by any time between 10:00 and 16:00.</p><p>See you there?</p>",
      "Add a list":
        "<p>Hello everyone,</p><p>Our studio is open on <strong>16 January</strong>.</p><ul><li><p>10:00 to 16:00, come when you like</p></li><li><p>Meet the team and try the tools</p></li><li><p>Take a print home</p></li></ul>",
    } as Record<string, string>,
    writing: "Writing",
    suggestion: (help: string) => `Suggestion: ${help.toLowerCase()}`,
    use: "Use this",
    drop: "Keep mine",
    used: "Your text was replaced.",
    undo: "Undo",
  };

  /** A text with help beside it: the assistant writes a suggestion under it, and nothing changes until people say so. */

  let text = $state(content.start);
  let before = $state<string | null>(null);
  let help = $state<string | null>(null);
  let ready = $state(false);
  $effect(() => {
    if (!help || ready) return;
    const timer = setTimeout(() => (ready = true), 1200);
    return () => clearTimeout(timer);
  });
  const close = () => {
    help = null;
    ready = false;
  };
</script>

<div class="flex w-full max-w-160 flex-col gap-4">
  <h2 class="text-h5 font-semibold">{content.title}</h2>
  <RichTextEditor bind:value={text} aria-label={content.text} />
  <div class="flex flex-wrap items-center gap-x-3 gap-y-2">
    <p class="flex items-center gap-1.5 text-small text-fg-muted">
      <SparkleStrokeIcon aria-hidden="true" class="size-4 text-link" />
      {content.ask}
    </p>
    <Suggestions aria-label={content.ask}>
      {#each Object.keys(content.helps) as name (name)}
        <Suggestion
          class="bg-bg"
          onSelect={() => {
            help = name;
            ready = false;
            before = null;
          }}
        >
          {name}
        </Suggestion>
      {/each}
    </Suggestions>
  </div>
  {#if help}
    <section aria-label={content.suggestion(help)} class="rounded-lg border border-line bg-bg">
      {#if ready}
        <p role="status" class="px-4 pt-4 text-caption font-medium text-fg-muted">{content.suggestion(help)}</p>
        <!-- Only show HTML from a model after cleaning it. -->
        <div class={cn("animate-fade-in p-4", richTextStyles)}>{@html content.helps[help]}</div>
        <div class="flex justify-end gap-2 border-t border-line p-3">
          <Button size="sm" variant="ghost" onclick={close}>
            {content.drop}
          </Button>
          <Button
            size="sm"
            onclick={() => {
              if (help === null) return;
              before = text;
              text = content.helps[help];
              close();
            }}
          >
            {content.use}
          </Button>
        </div>
      {:else}
        <div class="p-4"><TypingIndicator label={content.writing} /></div>
      {/if}
    </section>
  {/if}
  {#if before !== null}
    <p role="status" class="flex items-center gap-2 text-small text-fg-muted">
      {content.used}
      <Button
        size="sm"
        variant="ghost"
        onclick={() => {
          text = before ?? text;
          before = null;
        }}
      >
        {content.undo}
      </Button>
    </p>
  {/if}
</div>
