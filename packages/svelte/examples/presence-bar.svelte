<script lang="ts">
  import { PresenceBar } from "@/components/ui/presence-bar";
</script>

<PresenceBar {people} {following} onFollow={(next) => (following = next)} />
