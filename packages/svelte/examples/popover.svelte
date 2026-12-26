<script lang="ts">
  import { Button } from "@/components/ui/button";
  import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
</script>

<Popover>
  <PopoverTrigger>
    {#snippet child({ props })}
      <Button {...props} variant="secondary">Dimensions</Button>
    {/snippet}
  </PopoverTrigger>
  <PopoverContent>…</PopoverContent>
</Popover>
