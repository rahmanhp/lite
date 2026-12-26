<script lang="ts">
  import { GlobeSimpleStrokeIcon } from "@liteds/icons-svelte";
  import { ArtifactPanel } from "@/components/ui/artifact-panel";
  import { Button } from "@/components/ui/button";
  import { agentDemo as c } from "@/content/agent-demo";

  let version = $state(c.artifact.versions.length - 1);
  const heading = $derived(c.artifact.versions[version]);
  const { text, action } = c.artifact;
</script>

<div class="h-90 w-full max-w-160">
  <ArtifactPanel
    bind:version
    title={c.artifact.title}
    type={c.artifact.type}
    versions={c.artifact.versions.length}
    onDownload={() => undefined}
    code={`<main>\n  <h1>${heading}</h1>\n  <p>${text}</p>\n  <a href="/last">${action}</a>\n</main>`}
  >
    {#snippet icon()}
      <GlobeSimpleStrokeIcon />
    {/snippet}
    {#snippet preview()}
      <div class="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
        <p class="text-h3 text-fg">{heading}</p>
        <p class="max-w-80 text-small text-fg-muted">{text}</p>
        <Button class="mt-2">
          {action}
        </Button>
      </div>
    {/snippet}
  </ArtifactPanel>
</div>
