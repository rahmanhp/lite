<script lang="ts">
  import { MessageActions } from "@/components/ui/message-actions";
</script>

<MessageActions text={reply.text} {rating} onRatingChange={(next) => (rating = next)} onRetry={retry} />
