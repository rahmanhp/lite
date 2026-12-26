import { createSubscriber } from "svelte/reactivity";

let now = 0;
let update: (() => void) | undefined;

const tick = () => {
  now = Date.now();
  update?.();
};

// One clock for every countdown on the page; it runs while one of them is there.
const subscribe = createSubscriber((next) => {
  update = next;
  now = Date.now();
  const timer = setInterval(tick, 1000);
  return () => {
    clearInterval(timer);
    update = undefined;
  };
});

/** The time of the last tick. */
export function readClock() {
  subscribe();
  // Nobody runs the clock yet: the first countdown on the page starts from the real time.
  if (!update) now = Date.now();
  return now;
}

/** A tick right now. */
export { tick as tickClock };
