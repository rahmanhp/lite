<script lang="ts">
  import { Label } from "@/components/ui/label";
  import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
</script>

<RadioGroup defaultValue="monthly" aria-label="Billing">
  <RadioGroupItem id="monthly" value="monthly" />
  <Label for="monthly">Monthly</Label>
</RadioGroup>
