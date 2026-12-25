import type { VNodeChild } from "vue";

export type SpeedDialAction = {
  label: string;
  icon: VNodeChild;
  onSelect?: () => void;
  disabled?: boolean;
};
