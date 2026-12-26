<script lang="ts">
  import { CommentThread } from "@/components/ui/comment-thread";
</script>

<CommentThread
  {comments}
  {me}
  people={team}
  onReply={(text, mentioned) => send(text, mentioned)}
  {resolved}
  onResolvedChange={(next) => (resolved = next)}
/>
