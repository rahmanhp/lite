import {
  BasketballStrokeIcon,
  CakeStrokeIcon,
  CarSimpleStrokeIcon,
  HandWavingStrokeIcon,
  HeartStrokeIcon,
  LeafStrokeIcon,
  LightbulbStrokeIcon,
  SmileyStrokeIcon,
} from "@liteds/icons-vue";
import type { Component } from "vue";

export const LABELS = { search: "Search emoji", groups: "Groups", empty: "No emoji found", hint: "Pick an emoji", results: "Results" };

export const ICONS: Record<string, Component> = {
  smileys: SmileyStrokeIcon,
  people: HandWavingStrokeIcon,
  nature: LeafStrokeIcon,
  food: CakeStrokeIcon,
  activities: BasketballStrokeIcon,
  travel: CarSimpleStrokeIcon,
  objects: LightbulbStrokeIcon,
  symbols: HeartStrokeIcon,
};

export const COLUMNS = 8;
