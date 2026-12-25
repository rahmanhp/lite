<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { Avatar, AvatarFallback, AvatarImage } from "../avatar";
import { initialsOf, type PickablePerson } from "./people-picker";

/** A person's picture or initials next to their name. */

const { person, class: className } = defineProps<{
  person: PickablePerson;
  class?: HTMLAttributes["class"];
}>();
</script>

<template>
  <Avatar :size="24" aria-hidden="true" :class="className">
    <AvatarImage v-if="person.src" :src="person.src" alt="" />
    <AvatarFallback>{{ initialsOf(person.name) }}</AvatarFallback>
  </Avatar>
</template>
