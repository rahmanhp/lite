<script setup lang="ts">
import { CheckStrokeIcon, HeartStrokeIcon } from "@liteds/icons-vue";
import { computed, ref } from "vue";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Carousel } from "@/components/ui/carousel";
import { IconButton } from "@/components/ui/icon-button";
import { KeyValueList } from "@/components/ui/key-value-list";
import { NumberInput } from "@/components/ui/number-input";
import { Rating } from "@/components/ui/rating";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

/** Stand-ins for real photos, drawn as SVG so the example needs no files. */
const lamp = (wall: string, shade: string, foot: string, tilt: number) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 400 400"><path fill="${wall}" d="M0 0h400v400H0z"/><path fill="${foot}" opacity=".15" d="M0 320h400v80H0z"/><rect x="140" y="308" width="120" height="14" rx="7" fill="${foot}"/><path d="M200 310V190" stroke="${foot}" stroke-width="10"/><path transform="rotate(${tilt} 200 170)" d="M150 90h100l45 95H105Z" fill="${shade}"/></svg>`,
  )}`;

/** Example content: replace it with your own. */
const content = {
  photos: "Photos of the desk lamp",
  name: "Desk lamp",
  price: "$48.00",
  rating: "4.6 of 5",
  reviews: "128 reviews",
  text: "A warm light that turns to where you need it. The shade is made of recycled steel.",
  color: "Color",
  colors: {
    blue: {
      label: "Blue",
      images: [
        lamp("#dfeaff", "#1759ff", "#171717", 0),
        lamp("#ecf9ff", "#1759ff", "#171717", -14),
        lamp("#fafafa", "#0833af", "#404040", 12),
      ],
    },
    sand: {
      label: "Sand",
      images: [
        lamp("#fff5ec", "#e2840d", "#331900", 0),
        lamp("#fee4cf", "#a35a00", "#331900", -14),
        lamp("#fafafa", "#e2840d", "#404040", 12),
      ],
    },
    green: {
      label: "Green",
      images: [
        lamp("#effcf1", "#008437", "#171717", 0),
        lamp("#dbfbe1", "#006c2f", "#171717", -14),
        lamp("#fafafa", "#3bba63", "#404040", 12),
      ],
    },
  } as Record<string, { label: string; images: string[] }>,
  views: ["from the front", "turned to the left", "turned to the right"],
  count: "How many",
  stock: "In stock",
  add: "Add to cart",
  added: "In your cart",
  save: "Save for later",
  delivery: "Free delivery in 2 to 4 days. Send it back within 30 days.",
  facts: "Size and material",
  sizes: [
    { label: "Height", value: "42 cm" },
    { label: "Weight", value: "1.8 kg" },
    { label: "Material", value: "Recycled steel" },
    { label: "Bulb", value: "E27, 8 W, included" },
  ],
  care: "Care",
  careText: "Wipe it with a dry cloth. Unplug it first.",
};

/** One product to buy: photos that follow the color, the price, how many, and one button. */

const color = ref("blue");
const saved = ref(false);
const added = ref(false);
const labelImages = computed(() => content.colors[color.value]!);

function onToggleGroupUpdateModelValue(value: string) {
  if (!value) return;
  color.value = value;
  added.value = false;
}
</script>

<template>
  <div class="w-full max-w-240 @container">
    <div class="grid gap-6 @min-[34rem]:grid-cols-2 @md:gap-10">
      <Carousel :key="color" :aria-label="content.photos">
        <img
          v-for="(src, i) in labelImages.images"
          :key="src"
          :src="src"
          :alt="`${content.name}, ${labelImages.label.toLowerCase()}, ${content.views[i]}`"
          class="aspect-square w-full rounded-lg object-cover"
        />
      </Carousel>
      <div class="flex min-w-0 flex-col gap-4">
        <div>
          <h2 class="text-h4 font-semibold">{{ content.name }}</h2>
          <div class="mt-1 flex flex-wrap items-center gap-2 text-caption text-fg-muted">
            <Rating read-only :model-value="4.6" size="sm" :aria-label="content.rating" />
            {{ content.reviews }}
          </div>
        </div>
        <p class="flex items-center gap-3">
          <span class="text-h5 font-semibold">{{ content.price }}</span>
          <Badge variant="success">{{ content.stock }}</Badge>
        </p>
        <p class="text-small text-fg-muted">{{ content.text }}</p>
        <div class="flex flex-col gap-1.5">
          <p class="text-small font-medium">{{ content.color }}</p>
          <ToggleGroup
            type="single"
            :aria-label="content.color"
            :model-value="color"
            @update:model-value="onToggleGroupUpdateModelValue"
            class="self-start"
          >
            <ToggleGroupItem v-for="[id, one] in Object.entries(content.colors)" :key="id" :value="id">{{ one.label }}</ToggleGroupItem>
          </ToggleGroup>
        </div>
        <div class="flex flex-wrap gap-2">
          <div class="w-28">
            <NumberInput :aria-label="content.count" :default-value="1" :min="1" :max="10" />
          </div>
          <Button class="flex-1" @click="added = true">
            <CheckStrokeIcon v-if="added" aria-hidden="true" />
            <span role="status">{{ added ? content.added : content.add }}</span>
          </Button>
          <IconButton
            variant="secondary"
            :aria-label="content.save"
            :aria-pressed="saved"
            class="aria-pressed:text-danger"
            @click="saved = !saved"
          >
            <HeartStrokeIcon />
          </IconButton>
        </div>
        <p class="text-caption text-fg-muted">{{ content.delivery }}</p>
        <Accordion type="single" collapsible>
          <AccordionItem value="facts">
            <AccordionTrigger>{{ content.facts }}</AccordionTrigger>
            <AccordionContent>
              <KeyValueList :items="content.sizes" />
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="care">
            <AccordionTrigger>{{ content.care }}</AccordionTrigger>
            <AccordionContent>{{ content.careText }}</AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>
    </div>
  </div>
</template>
