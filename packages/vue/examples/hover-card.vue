<script setup lang="ts">
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card";
import { Link } from "@/components/ui/link";
</script>

<template>
  <HoverCard>
    <HoverCardTrigger as-child>
      <Link href="/people/ayu">@ayu</Link>
    </HoverCardTrigger>
    <HoverCardContent>…</HoverCardContent>
  </HoverCard>
</template>
