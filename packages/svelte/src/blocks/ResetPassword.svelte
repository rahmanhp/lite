<script lang="ts">
  import { Button } from "@/components/ui/button";
  import { Card } from "@/components/ui/card";
  import { Field, FieldControl, FieldLabel, FieldMessage } from "@/components/ui/field";
  import { Input } from "@/components/ui/input";
  import { Link } from "@/components/ui/link";

  /** Example content: replace it with your own. */
  const content = {
    title: "Reset your password",
    lead: "We will email you a link to choose a new password.",
    email: "Email",
    value: "rahman@lite",
    error: "Enter an email like name@example.com",
    submit: "Send reset link",
    back: "Back to sign in",
  } as const;

  /** One field in its error state, with the fix in the message and a way back. */
</script>

<Card class="w-full max-w-100 gap-5 p-6">
  <div class="flex flex-col gap-1">
    <h2 class="text-h4 font-semibold">{content.title}</h2>
    <p class="text-small text-fg-muted">{content.lead}</p>
  </div>
  <form class="flex flex-col gap-4" onsubmit={(event) => event.preventDefault()}>
    <Field invalid>
      <FieldLabel>
        {content.email}
      </FieldLabel>
      <FieldControl>
        {#snippet child({ props })}
          <Input {...props} type="email" autocomplete="email" defaultValue={content.value} />
        {/snippet}
      </FieldControl>
      <FieldMessage>
        {content.error}
      </FieldMessage>
    </Field>
    <Button type="submit" class="w-full">
      {content.submit}
    </Button>
  </form>
  <Link href="#" class="self-start text-small">
    {content.back}
  </Link>
</Card>
