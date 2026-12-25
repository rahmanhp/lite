import type { InjectionKey, Ref } from "vue";

export type Layout = "row" | "list";

export const LayoutContext: InjectionKey<Readonly<Ref<Layout>>> = Symbol("LayoutContext");
