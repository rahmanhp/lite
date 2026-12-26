<script lang="ts">
  import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card";
  import { Link } from "@/components/ui/link";
</script>

<HoverCard>
  <HoverCardTrigger>
    {#snippet child({ props })}
      <Link {...props} href="/people/ayu">@ayu</Link>
    {/snippet}
  </HoverCardTrigger>
  <HoverCardContent>…</HoverCardContent>
</HoverCard>
