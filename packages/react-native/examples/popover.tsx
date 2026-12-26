import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Text } from "@/components/ui/text";

<Popover>
  <PopoverTrigger asChild>
    <Button variant="secondary">Dimensions</Button>
  </PopoverTrigger>
  <PopoverContent>
    <Text>…</Text>
  </PopoverContent>
</Popover>
