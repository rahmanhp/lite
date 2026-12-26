<script lang="ts">
  import Screen from "./Screen.svelte";
  import { DeviceMock, type DeviceMockProps } from "@/components/ui/device-mock";
  import { effectsDemo as c } from "@/content/effects-demo";

  let { device = "phone" }: { device?: DeviceMockProps["device"] } = $props();
</script>

<DeviceMock {device} url={device === "browser" ? c.device.url : undefined} class={device === "tablet" ? "max-w-80" : undefined}>
  <Screen small={device === "phone"} wide={device === "laptop" || device === "browser"} />
</DeviceMock>
