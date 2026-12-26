import { BuildingsStrokeIcon, FlagStrokeIcon, UsersStrokeIcon } from "@liteds/icons-vue";
import { h } from "vue";

export const COMPANY_ICONS = [h(FlagStrokeIcon, { key: "0" }), h(UsersStrokeIcon, { key: "1" }), h(BuildingsStrokeIcon, { key: "2" })];

export const NUMBERS = [
  { visitors: 1284, revenue: 48210, rate: 0.962 },
  { visitors: 1391, revenue: 51875, rate: 0.974 },
  { visitors: 982, revenue: 9640, rate: 0.891 },
];
