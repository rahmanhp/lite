<script lang="ts">
  import { Marquee } from "@/components/ui/marquee";
</script>

<Marquee aria-label="Companies that use it" role="group" duration={30} gap="3rem">
  {#each logos as logo (logo.name)}
    <Logo {...logo} />
  {/each}
</Marquee>
