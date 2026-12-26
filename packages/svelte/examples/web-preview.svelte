<script lang="ts">
  import { WebPreview } from "@/components/ui/web-preview";
</script>

<WebPreview title="The welcome page" src="https://preview.example.com" {device} onDeviceChange={(next) => (device = next)} />
