<script lang="ts">
  /** A number whose digits roll in when they change. */
  let { text }: { text: string } = $props();
</script>

{#each [...text] as digit, i (`${text.length - i}-${digit}`)}
  <span class="inline-block animate-digit-in">{digit}</span>
{/each}
