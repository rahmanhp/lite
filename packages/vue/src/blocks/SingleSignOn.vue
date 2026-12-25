<script setup lang="ts">
import { FingerprintStrokeIcon } from "@liteds/icons-vue";
import { computed, ref } from "vue";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, FieldControl, FieldLabel, FieldMessage } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Link } from "@/components/ui/link";
import { SeparatorLabel } from "@/components/ui/separator";

/** Example content: replace it with your own. */
const content = {
  title: "Sign in with your company",
  lead: "Use your work email. We will open your company’s sign-in page.",
  email: "Work email",
  value: "ana@lite.design",
  hint: "We look up your company by the part after @.",
  found: (company: string) => `You will continue at ${company}.`,
  companies: { "lite.design": "Lite Design" } as Record<string, string>,
  submit: "Continue",
  or: "or",
  passkey: "Use a passkey",
  password: "Sign in with a password",
} as const;

/** Single sign-on by work email, which says where people go next, with a passkey and a password as other ways in. */

const email = ref<string>(content.value);
const company = computed(() => content.companies[email.value.split("@")[1]?.toLowerCase() ?? ""]);
</script>

<template>
  <Card class="w-full max-w-100 gap-5 p-6">
    <div class="flex flex-col gap-1">
      <h2 class="text-h4 font-semibold">{{ content.title }}</h2>
      <p class="text-small text-fg-muted">{{ content.lead }}</p>
    </div>
    <form class="flex flex-col gap-4" @submit="$event.preventDefault()">
      <Field>
        <FieldLabel>{{ content.email }}</FieldLabel>
        <FieldControl>
          <Input v-model="email" type="email" autocomplete="email" />
        </FieldControl>
        <FieldMessage aria-live="polite">{{ company ? content.found(company) : content.hint }}</FieldMessage>
      </Field>
      <Button type="submit" class="w-full">{{ content.submit }}</Button>
    </form>
    <SeparatorLabel>{{ content.or }}</SeparatorLabel>
    <Button variant="secondary" class="w-full"> <FingerprintStrokeIcon aria-hidden="true" />{{ content.passkey }}</Button>
    <Link href="#" class="self-center text-small">{{ content.password }}</Link>
  </Card>
</template>
