<script lang="ts">
  import { Message } from "@/components/ui/message";
  import { MessageActions } from "@/components/ui/message-actions";
</script>

<Message from="user" text="What should I do first?" />
<Message status={isWriting ? "writing" : "done"} text={reply}>
  {#snippet actions()}
    <MessageActions text={reply} />
  {/snippet}
</Message>
