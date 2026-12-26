/** A section counts as current once its top passes this line (sticky header plus a little room). */
const ACTIVE_LINE = 120;

function currentId(ids: readonly string[]) {
  const root = document.documentElement;
  // At the very bottom the last sections may never reach the line, so the last one is current.
  if (window.scrollY > 0 && window.scrollY + window.innerHeight >= root.scrollHeight - 2) return ids[ids.length - 1];
  let id = ids[0];
  for (const each of ids) {
    const el = document.getElementById(each);
    if (el && el.getBoundingClientRect().top <= ACTIVE_LINE) id = each;
  }
  return id;
}

/** Scroll-spy: the id of the section the reader is in (the last one whose top passed the active line), in `.current`. */
export function useActiveSection(ids: () => readonly string[]) {
  let seen = $state<string | null>(null);
  $effect(() => {
    const all = ids();
    const look = () => {
      seen = currentId(all);
    };
    look();
    window.addEventListener("scroll", look, { passive: true });
    window.addEventListener("resize", look);
    window.addEventListener("hashchange", look);
    return () => {
      window.removeEventListener("scroll", look);
      window.removeEventListener("resize", look);
      window.removeEventListener("hashchange", look);
    };
  });
  return {
    get current() {
      return seen ?? ids()[0];
    },
  };
}
