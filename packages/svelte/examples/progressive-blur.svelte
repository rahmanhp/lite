<script lang="ts">
  import { ProgressiveBlur } from "@/components/ui/progressive-blur";
</script>

<div class="relative overflow-hidden rounded-xl">
  <img {src} alt="Hills at night" />
  <ProgressiveBlur size="50%" strength={20} />
</div>
