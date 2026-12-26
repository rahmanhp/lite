<script lang="ts">
  import { Button } from "@/components/ui/button";
  import { Sheet, SheetClose, SheetContent, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
</script>

<Sheet>
  <SheetTrigger>
    {#snippet child({ props })}
      <Button {...props} variant="secondary">Filters</Button>
    {/snippet}
  </SheetTrigger>
  <SheetContent side="right" closeLabel="Close">
    <SheetHeader>
      <SheetTitle>Filters</SheetTitle>
    </SheetHeader>
    <SheetFooter>
      <SheetClose>
        {#snippet child({ props })}
          <Button {...props}>Apply</Button>
        {/snippet}
      </SheetClose>
    </SheetFooter>
  </SheetContent>
</Sheet>
