<script lang="ts">
  import { Avatar } from "@/components/ui/avatar";
  import { TestimonialCard } from "@/components/ui/testimonial-card";
</script>

<TestimonialCard name="Ayu Pratama" role="Designer, Studio Kita" rating={5}>
  {#snippet avatar()}
    <Avatar>…</Avatar>
  {/snippet}
  We changed one color and every page followed.
</TestimonialCard>
