<script lang="ts">
  import { PresenceBar } from "@/components/ui/presence-bar";
  import { dataDemo as c } from "@/content/data-demo";

  let following = $state<string | null>(null);
</script>

<PresenceBar people={[...c.presence]} max={4} {following} onFollow={(next) => (following = next)} />
