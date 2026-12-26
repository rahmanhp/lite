<script lang="ts">
  import { untrack } from "svelte";
  import { takeFocus } from "@/lib/focus";
  import { Button } from "../button";
  import { MentionInput } from "../mention-input";
  import type { PickablePerson } from "../people-picker";
  import { LABELS } from "./comment-thread";

  let {
    text,
    people,
    l,
    onSave,
    onCancel,
  }: { text: string; people: PickablePerson[]; l: typeof LABELS; onSave: (text: string) => void; onCancel: () => void } = $props();

  let draft = $state(untrack(() => text));
</script>

<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
<form
  onsubmit={(event) => {
    event.preventDefault();
    if (draft.trim()) onSave(draft.trim());
  }}
  onkeydown={(event) => {
    if (event.key === "Escape" && !event.defaultPrevented) onCancel();
  }}
  class="flex flex-col gap-2"
>
  <MentionInput bind:value={draft} aria-label={l.editField} {@attach takeFocus} rows={2} {people} />
  <div class="flex justify-end gap-2">
    <Button size="sm" variant="ghost" onclick={onCancel}>
      {l.cancel}
    </Button>
    <Button type="submit" size="sm" disabled={!draft.trim()}>
      {l.save}
    </Button>
  </div>
</form>
