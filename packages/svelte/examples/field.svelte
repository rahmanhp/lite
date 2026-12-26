<script lang="ts">
  import { Field, FieldControl, FieldLabel, FieldMessage } from "@/components/ui/field";
  import { Input } from "@/components/ui/input";
</script>

<Field invalid={!!error}>
  <FieldLabel>Email</FieldLabel>
  <FieldControl>
    {#snippet child({ props })}
      <Input {...props} type="email" />
    {/snippet}
  </FieldControl>
  <FieldMessage>{error ?? "We only use it to sign you in."}</FieldMessage>
</Field>
