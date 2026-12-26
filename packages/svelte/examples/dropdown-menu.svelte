<script lang="ts">
  import { DotsThreeHorizontalStrokeIcon } from "@liteds/icons-svelte";
  import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
  import { IconButton } from "@/components/ui/icon-button";
</script>

<DropdownMenu>
  <DropdownMenuTrigger>
    {#snippet child({ props })}
      <IconButton {...props} aria-label="More actions">
        <DotsThreeHorizontalStrokeIcon />
      </IconButton>
    {/snippet}
  </DropdownMenuTrigger>
  <DropdownMenuContent>
    <DropdownMenuItem onSelect={edit}>Edit</DropdownMenuItem>
    <DropdownMenuItem tone="danger" onSelect={remove}>Delete</DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>
