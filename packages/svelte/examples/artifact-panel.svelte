<script lang="ts">
  import { ArtifactPanel } from "@/components/ui/artifact-panel";
</script>

<ArtifactPanel bind:version title="Welcome page" type="Web page" code={source} versions={3} onClose={close}>
  {#snippet preview()}
    <Page />
  {/snippet}
</ArtifactPanel>
