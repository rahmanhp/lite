<script lang="ts">
  import { ReactionBar } from "@/components/ui/reaction-bar";
  import { dataDemo as c } from "@/content/data-demo";

  let { empty = false }: { empty?: boolean } = $props();
</script>

<ReactionBar defaultValue={empty ? [] : c.reactions.map((item) => ({ ...item, mine: "mine" in item, people: [...item.people] }))} />
