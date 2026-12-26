<script lang="ts">
  import { GridPattern } from "@/components/ui/grid-pattern";
</script>

<section class="relative overflow-hidden">
  <GridPattern
    squares={[
      [2, 1],
      [6, 3],
    ]}
    pulse
  />
  <div class="relative">…</div>
</section>
