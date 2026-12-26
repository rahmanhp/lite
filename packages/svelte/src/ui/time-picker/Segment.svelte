<script lang="ts">
  import { type SegmentProps, two } from "./time-picker";

  /** Two digits that act like one key press: focus selects them and typing replaces them. */
  let {
    ref = $bindable(null),
    id,
    label,
    min,
    max,
    value,
    disabled,
    invalid,
    describedBy,
    onChange,
    onStep,
    onBefore,
    onAfter,
  }: SegmentProps = $props();

  // The first digit while a second one can still follow ("1" could become 12).
  let first = $state<string | null>(null);
  const onType = (raw: string) => {
    const digits = raw.replace(/\D/g, "").slice(-2);
    if (digits === "") {
      first = null;
      onChange(null);
      return;
    }
    const number = Number(digits);
    const fits = number >= min && number <= max;
    if (digits.length === 1 && number * 10 <= max) {
      first = digits;
      if (fits) onChange(number);
      return;
    }
    first = null;
    onChange(fits ? number : Math.max(min, Number(digits.slice(-1))));
    onAfter();
  };
  const onKeyDown = (event: KeyboardEvent & { currentTarget: HTMLInputElement }) => {
    if (event.key === "ArrowUp") onStep(1);
    else if (event.key === "ArrowDown") onStep(-1);
    else if (event.key === "ArrowLeft") onBefore();
    else if (event.key === "ArrowRight" || event.key === ":") onAfter();
    else if (event.key === "Backspace" && value === null && first === null) onBefore();
    else return;
    first = null;
    event.preventDefault();
  };
</script>

<input
  bind:value={() => first ?? (value === null ? "" : two(value)), onType}
  bind:this={ref}
  {id}
  role="spinbutton"
  type="text"
  inputmode="numeric"
  autocomplete="off"
  aria-label={label}
  aria-valuenow={value ?? undefined}
  aria-valuemin={min}
  aria-valuemax={max}
  aria-invalid={invalid}
  aria-describedby={describedBy}
  placeholder="--"
  {disabled}
  onkeydown={onKeyDown}
  onfocus={(event) => event.currentTarget.select()}
  onblur={() => (first = null)}
  class="w-[2.5ch] rounded-sm bg-transparent py-0.5 text-center tabular-nums outline-none selection:bg-primary-subtle selection:text-link placeholder:text-fg-subtle focus-visible:bg-primary-subtle focus-visible:text-link disabled:cursor-not-allowed disabled:text-fg-subtle"
/>
