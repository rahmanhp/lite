<script setup lang="ts">
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
</script>

<template>
  <Accordion type="single" collapsible>
    <AccordionItem value="free">
      <AccordionTrigger>Can I use Lite for free?</AccordionTrigger>
      <AccordionContent>Yes.</AccordionContent>
    </AccordionItem>
  </Accordion>
</template>
