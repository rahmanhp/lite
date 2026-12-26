<script lang="ts">
  import { CheckCircleStrokeIcon } from "@liteds/icons-svelte";
  import { untrack } from "svelte";
  import { Button } from "@/components/ui/button";
  import { Card } from "@/components/ui/card";
  import { FilterChip, FilterChips } from "@/components/ui/filter-chips";
  import { Progress } from "@/components/ui/progress";
  import { Rating } from "@/components/ui/rating";
  import { Textarea } from "@/components/ui/textarea";

  /** Example content: replace it with your own. */
  const content = {
    progress: (step: number, total: number) => `Question ${step} of ${total}`,
    score: "How was your first month with us?",
    scoreHint: "1 is bad, 5 is great.",
    low: "What went wrong?",
    high: "What did you like most?",
    reasonsHint: "Choose as many as you want.",
    lowReasons: ["Too slow", "Hard to find things", "Something was missing", "The price", "Something else"],
    highReasons: ["Easy to start", "Fast", "Looks good", "Helpful people", "Something else"],
    text: "Is there anything we should know?",
    textHint: "You can leave this empty.",
    back: "Back",
    next: "Next",
    send: "Send",
    thanks: "Thank you",
    thanksText: "We read every answer. Yours helps us decide what to make next.",
    again: "Change my answers",
  };

  const STEPS = 3;

  /** Three short questions, one at a time. The second one depends on the score, and the last one is free to skip. */

  let step = $state(1);
  let score = $state(0);
  let reasons = $state.raw<string[]>([]);
  let text = $state("");
  let heading = $state<HTMLHeadingElement | null>(null);
  let moved = false;
  // The next question takes the focus, so keyboard and screen reader users start at the top of it.
  $effect(() => {
    void [step];
    return untrack(() => {
      if (moved) heading?.focus();
    });
  });
  const go = (to: number) => {
    moved = true;
    step = to;
  };
  const happy = $derived(score >= 4);
  const title = $derived(
    step === 1 ? content.score : step === 2 ? (happy ? content.high : content.low) : step === 3 ? content.text : content.thanks,
  );
  const hint = $derived(
    step === 1 ? content.scoreHint : step === 2 ? content.reasonsHint : step === 3 ? content.textHint : content.thanksText,
  );
</script>

<Card class="w-full max-w-120 gap-6 p-6">
  {#if step <= STEPS}
    <div class="flex flex-col gap-2">
      <p class="text-caption text-fg-muted">{content.progress(step, STEPS)}</p>
      <Progress value={((step - 1) / STEPS) * 100} aria-label={content.progress(step, STEPS)} />
    </div>
  {/if}
  <form
    class={step > STEPS ? "flex flex-col items-center gap-6 py-6 text-center" : "flex flex-col gap-6"}
    onsubmit={(event) => {
      event.preventDefault();
      go(step + 1);
    }}
  >
    <div class={step > STEPS ? "flex flex-col items-center gap-1" : "flex flex-col gap-1"}>
      {#if step > STEPS}
        <CheckCircleStrokeIcon aria-hidden="true" class="mb-2 size-10 text-success" />
      {/if}
      <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
      <h2 bind:this={heading} id="feedback-survey-title" tabindex={-1} class="text-h5 font-semibold outline-none">{title}</h2>
      <p id="feedback-survey-hint" class="text-small text-fg-muted">{hint}</p>
    </div>
    {#if step === 1}
      <Rating
        size="lg"
        aria-labelledby="feedback-survey-title"
        aria-describedby="feedback-survey-hint"
        value={score}
        onValueChange={(value) => {
          score = value;
          reasons = [];
        }}
      />
    {/if}
    {#if step === 2}
      <FilterChips aria-label={title}>
        {#each happy ? content.highReasons : content.lowReasons as reason (reason)}
          <FilterChip
            pressed={reasons.includes(reason)}
            onPressedChange={(on) => (reasons = on ? [...reasons, reason] : reasons.filter((other) => other !== reason))}
          >
            {reason}
          </FilterChip>
        {/each}
      </FilterChips>
    {/if}
    {#if step === 3}
      <Textarea
        rows={4}
        aria-labelledby="feedback-survey-title"
        aria-describedby="feedback-survey-hint"
        value={text}
        oninput={(event) => (text = event.currentTarget.value)}
      />
    {/if}
    {#if step > STEPS}
      <Button type="button" size="sm" variant="ghost" onclick={() => go(1)}>
        {content.again}
      </Button>
    {:else}
      <div class="flex justify-between gap-2">
        {#if step > 1}
          <Button type="button" variant="ghost" onclick={() => go(step - 1)}>
            {content.back}
          </Button>
        {:else}
          <span></span>
        {/if}
        <Button type="submit" disabled={step === 1 && score === 0}>
          {step === STEPS ? content.send : content.next}
        </Button>
      </div>
    {/if}
  </form>
</Card>
