<script lang="ts">
  import { MentionInput } from "@/components/ui/mention-input";
</script>

<MentionInput
  aria-label="Comment"
  people={[{ id: "ayu", name: "Ayu Pratama", detail: "Design" }]}
  bind:value={text}
  onValueChange={(next, mentioned) => update(next, mentioned)}
/>
