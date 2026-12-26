<script lang="ts">
  import { ColorPicker } from "@/components/ui/color-picker";
</script>

<ColorPicker bind:value={color} aria-label="Brand color" presets={["#1955ff", "#00843b"]} />
