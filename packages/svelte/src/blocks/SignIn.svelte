<script lang="ts">
  import { Button } from "@/components/ui/button";
  import { Card } from "@/components/ui/card";
  import { Checkbox } from "@/components/ui/checkbox";
  import { Field, FieldControl, FieldLabel } from "@/components/ui/field";
  import { Input } from "@/components/ui/input";
  import { Label } from "@/components/ui/label";
  import { Link } from "@/components/ui/link";
  import { SeparatorLabel } from "@/components/ui/separator";

  /** Example content: replace it with your own. */
  const content = {
    title: "Sign in to Lite",
    lead: "Welcome back. Enter your details to continue.",
    email: "Email",
    emailPlaceholder: "you@example.com",
    password: "Password",
    remember: "Remember me",
    forgot: "Forgot password?",
    submit: "Sign in",
    google: "Continue with Google",
    or: "or",
    newHere: "New to Lite?",
    create: "Create an account",
  } as const;

  /** Email and password with SSO: the main action last and full width, errors next to their field. */
</script>

<Card class="w-full max-w-100 gap-5 p-6">
  <div class="flex flex-col gap-1">
    <h2 class="text-h4 font-semibold">{content.title}</h2>
    <p class="text-small text-fg-muted">{content.lead}</p>
  </div>
  <form class="flex flex-col gap-4" onsubmit={(event) => event.preventDefault()}>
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
          <Input {...props} type="password" autocomplete="current-password" />
        {/snippet}
      </FieldControl>
    </Field>
    <div class="flex items-center justify-between gap-3">
      <div class="flex items-center gap-2">
        <Checkbox id="sign-in-remember" defaultChecked />
        <Label for="sign-in-remember" class="font-regular">
          {content.remember}
        </Label>
      </div>
      <Link href="#" class="text-small">
        {content.forgot}
      </Link>
    </div>
    <Button type="submit" class="w-full">
      {content.submit}
    </Button>
  </form>
  <SeparatorLabel>
    {content.or}
  </SeparatorLabel>
  <Button variant="secondary" class="w-full">
    {content.google}
  </Button>
  <p class="text-center text-small text-fg-muted">
    {content.newHere}
    <Link href="#">
      {content.create}
    </Link>
  </p>
</Card>
