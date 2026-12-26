<script lang="ts">
  import { Conversation } from "@/components/ui/conversation";
  import { Message } from "@/components/ui/message";
</script>

{#key chat.id}
  <Conversation isEmpty={messages.length === 0} onReachStart={loadOlder}>
    {#snippet empty()}
      <Welcome />
    {/snippet}
    {#each messages as message (message.id)}
      <Message from={message.from} text={message.text} />
    {/each}
  </Conversation>
{/key}
