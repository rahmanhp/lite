import { ActionBar } from "@/components/ui/action-bar";
import { Button } from "@/components/ui/button";

<ActionBar count={selected.length} onClear={() => setSelected([])}>
  <Button variant="ghost" size="sm" onPress={archive}>
    Archive
  </Button>
</ActionBar>
