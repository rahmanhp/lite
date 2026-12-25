import type { InjectionKey, Ref } from "vue";

export const Morph: InjectionKey<Readonly<Ref<{ id: string; open: boolean }>>> = Symbol("Morph");

export const RADIUS = { borderRadius: 12 };
