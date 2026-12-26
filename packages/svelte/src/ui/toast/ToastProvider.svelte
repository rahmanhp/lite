<script lang="ts">
  import { type ToastProviderProps, ToastsContext } from "./toast";

  let { label = "Notification", duration = 5000, children }: ToastProviderProps = $props();

  let viewport = $state<HTMLElement | null>(null);
  let paused = $state(false);
  let count = $state(0);
  const toasts = {
    get label() {
      return label;
    },
    get duration() {
      return duration;
    },
    get paused() {
      return paused;
    },
    set paused(next) {
      paused = next;
    },
    get viewport() {
      return viewport;
    },
    set viewport(next) {
      viewport = next;
    },
    get count() {
      return count;
    },
    set count(next) {
      count = next;
    },
  };
  ToastsContext.set(() => toasts);
</script>

{@render children?.()}
