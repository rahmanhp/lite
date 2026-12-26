import { Field, FieldControl, FieldLabel, FieldMessage } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

<Field invalid={!!error}>
  <FieldLabel>Email</FieldLabel>
  <FieldControl>
    <Input keyboardType="email-address" autoCapitalize="none" />
  </FieldControl>
  <FieldMessage>{error ?? "We only use it to sign you in."}</FieldMessage>
</Field>
