<script lang="ts">
  import { untrack } from "svelte";
  import { BranchSwitcher } from "@/components/ui/branch-switcher";
  import { Message } from "@/components/ui/message";
  import { chatDemo as c } from "@/content/chat-demo";

  /** The versions of one reply; `bare` shows the switcher alone. */
  let { index: initial = 1, bare = false }: { index?: number; bare?: boolean } = $props();

  let index = $state(untrack(() => initial));
</script>

{#snippet switcher()}
  <BranchSwitcher bind:index count={c.versions.length} class="-ml-2" />
{/snippet}

{#if bare}
  {@render switcher()}
{:else}
  <Message actions={switcher} class="max-w-120" text={c.versions[index]} />
{/if}
