<script lang="ts">
  import { SparkleStrokeIcon } from "@liteds/icons-svelte";
  import { Button } from "@/components/ui/button";
  import { Card } from "@/components/ui/card";
  import { Checkbox } from "@/components/ui/checkbox";
  import { Field, FieldControl, FieldLabel, FieldMessage } from "@/components/ui/field";
  import { Input } from "@/components/ui/input";
  import { Label } from "@/components/ui/label";

  /** Example content: replace it with your own. */
  const content = {
    message: "Design and build light, clear products.",
    note: "Free for personal and commercial work.",
    title: "Create your account",
    lead: "It takes less than a minute.",
    name: "Full name",
    namePlaceholder: "Rahman Haryanto",
    email: "Email",
    emailPlaceholder: "you@example.com",
    password: "Password",
    passwordHint: "At least 8 characters",
    terms: "I agree to the Terms and Privacy policy",
    submit: "Create account",
  } as const;

  /** Split layout: a product message beside the form; the form alone on narrow screens. */
</script>

<div class="w-full max-w-180 @container">
  <Card class="gap-0 overflow-hidden p-0 @sm:grid @sm:grid-cols-2">
    <div class="hidden flex-col justify-end gap-3 bg-primary p-8 text-primary-fg @sm:flex">
      <SparkleStrokeIcon aria-hidden="true" class="size-6" />
      <p class="text-h4 font-semibold">{content.message}</p>
      <p class="text-small">{content.note}</p>
    </div>
    <form class="flex flex-col gap-4 p-6" onsubmit={(event) => event.preventDefault()}>
      <div class="flex flex-col gap-1">
        <h2 class="text-h4 font-semibold">{content.title}</h2>
        <p class="text-small text-fg-muted">{content.lead}</p>
      </div>
      <Field>
        <FieldLabel>
          {content.name}
        </FieldLabel>
        <FieldControl>
          {#snippet child({ props })}
            <Input {...props} autocomplete="name" placeholder={content.namePlaceholder} />
          {/snippet}
        </FieldControl>
      </Field>
      <Field>
        <FieldLabel>
          {content.email}
        </FieldLabel>
        <FieldControl>
          {#snippet child({ props })}
            <Input {...props} type="email" autocomplete="email" placeholder={content.emailPlaceholder} />
          {/snippet}
        </FieldControl>
      </Field>
      <Field>
        <FieldLabel>
          {content.password}
        </FieldLabel>
        <FieldControl>
          {#snippet child({ props })}
            <Input {...props} type="password" autocomplete="new-password" />
          {/snippet}
        </FieldControl>
        <FieldMessage>
          {content.passwordHint}
        </FieldMessage>
      </Field>
      <div class="flex items-center gap-2">
        <Checkbox id="sign-up-terms" />
        <Label for="sign-up-terms" class="font-regular">
          {content.terms}
        </Label>
      </div>
      <Button type="submit" class="w-full">
        {content.submit}
      </Button>
    </form>
  </Card>
</div>
