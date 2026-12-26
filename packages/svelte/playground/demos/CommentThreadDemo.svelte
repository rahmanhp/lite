<script lang="ts">
  import { untrack } from "svelte";
  import { CommentThread, type ThreadComment } from "@/components/ui/comment-thread";
  import { dataDemo as c } from "@/content/data-demo";
  import { ME } from "./people";

  let { settled = false }: { settled?: boolean } = $props();

  let comments = $state.raw<ThreadComment[]>(
    c.comments.list.map((item) => ({
      ...item,
      reactions: "reactions" in item ? item.reactions.map((one) => ({ ...one, people: [...one.people] })) : undefined,
    })),
  );
  let resolved = $state(untrack(() => settled));
  const change = (id: string, next: Partial<ThreadComment>) =>
    (comments = comments.map((item) => (item.id === id ? { ...item, ...next } : item)));
</script>

<CommentThread
  class="max-w-120"
  quote={c.comments.quote}
  comments={settled ? comments.slice(0, 2) : comments}
  me={ME}
  people={[...c.people]}
  {resolved}
  onResolvedChange={(next) => (resolved = next)}
  onReply={(text) => (comments = [...comments, { id: `mine-${comments.length}`, author: ME, text, time: c.comments.now, mine: true }])}
  onEdit={(id, text) => change(id, { text, edited: true })}
  onDelete={(id) => (comments = comments.filter((item) => item.id !== id))}
  onReact={(id, reactions) => change(id, { reactions })}
/>
