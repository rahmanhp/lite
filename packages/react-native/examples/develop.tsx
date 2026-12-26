import { Button } from "@/components/ui/button";

export function Save() {
  return (
    <Button variant="primary" onPress={save}>
      Save changes
    </Button>
  );
}
