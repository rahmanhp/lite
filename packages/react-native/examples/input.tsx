import { Field, FieldControl, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

<Field>
  <FieldLabel>Email</FieldLabel>
  <FieldControl>
    <Input keyboardType="email-address" autoCapitalize="none" autoComplete="email" />
  </FieldControl>
</Field>
