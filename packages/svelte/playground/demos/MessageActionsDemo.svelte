<script lang="ts">
  import { untrack } from "svelte";
  import { MessageActions, type MessageRating } from "@/components/ui/message-actions";
  import { chatDemo as c } from "@/content/chat-demo";

  /**
   * Working demos of the AI chat components, for the docs pages and the component preview. They play both sides: a sent
   * message gets a written answer from `chatDemo`, with no network.
   */
  let { rating: initial = null, retry = true }: { rating?: MessageRating; retry?: boolean } = $props();

  let rating = $state<MessageRating>(untrack(() => initial));
</script>

<MessageActions text={c.reply} {rating} onRatingChange={(next) => (rating = next)} onRetry={retry ? () => (rating = null) : undefined} />
