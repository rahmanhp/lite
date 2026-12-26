import { Button } from "@/components/ui/button";
import { TextMorph } from "@/components/ui/text-morph";

<Button minW={96} onPress={save}>
  <TextMorph>{saving ? "Saving" : saved ? "Saved" : "Save"}</TextMorph>
</Button>
