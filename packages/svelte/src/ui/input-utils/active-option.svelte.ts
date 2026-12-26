/**
 * The highlighted option of a list that is driven from a text field: arrow keys move it (and wrap), Enter picks it.
 * `onKeyDown` returns whether it used the key.
 */
export function useActiveOption(count: () => number, onPick: (index: number) => void, list: () => HTMLElement | null) {
  let wanted = $state(0);
  const active = $derived(count() === 0 ? -1 : Math.min(wanted, count() - 1));
  $effect(() => {
    void active;
    list()?.querySelector("[data-highlighted]")?.scrollIntoView?.({ block: "nearest" });
  });
  const setActive = (index: number) => {
    wanted = index;
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (count() === 0 || event.isComposing) return false;
    if (event.key === "ArrowDown") setActive((active + 1) % count());
    else if (event.key === "ArrowUp") setActive((active - 1 + count()) % count());
    else if (event.key === "Enter") onPick(active);
    else return false;
    event.preventDefault();
    return true;
  };
  return {
    get active() {
      return active;
    },
    setActive,
    onKeyDown,
  };
}
