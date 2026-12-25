import { onBeforeUnmount, onMounted, type ShallowRef, shallowRef } from "vue";

/**
 * A value that lives outside Vue, such as a media query or an attribute of the page. The server and the first render use
 * `server`, so the page hydrates cleanly; from then on it follows `subscribe`.
 */
export function useExternal<T>(subscribe: (notify: () => void) => (() => void) | void, read: () => T, server: T): Readonly<ShallowRef<T>> {
  const value = shallowRef(server) as ShallowRef<T>;
  const update = () => {
    value.value = read();
  };
  let stop: (() => void) | void;
  onMounted(() => {
    stop = subscribe(update);
    update();
  });
  onBeforeUnmount(() => stop?.());
  return value;
}
