<script lang="ts">
  import { CheckStrokeIcon, MagnifyingStrokeIcon } from "@liteds/icons-svelte";
  import { cn } from "@/lib/cn";
  import { COUNTRIES, type Country, countryNames, flagOf } from "../countries";
  import { fieldText, useActiveOption } from "../input-utils";
  import { menuItem } from "../overlay-styles";
  import { type CountryListProps, NONE, plain } from "./country-picker";

  /** The search field and the list inside the panel. Shared by Country Picker and Phone Input. */
  let { value, onPick, countries, suggested = NONE, dial = false, locale, labels: l }: CountryListProps = $props();

  const id = $props.id();
  let list = $state<HTMLUListElement | null>(null);
  let query = $state("");
  const all = $derived.by(() => {
    const nameOf = countryNames(locale);
    const rows = COUNTRIES.filter(({ code }) => !countries || countries.includes(code)).map((country) => ({
      ...country,
      name: nameOf(country.code),
    }));
    rows.sort((a, b) => a.name.localeCompare(b.name, locale));
    const first = suggested.flatMap((code) => rows.find((row) => row.code === code) ?? []);
    return { first, rest: rows.filter((row) => !first.includes(row)) };
  });
  const words = $derived(plain(query.trim()));
  const matches = (row: Country & { name: string }) => {
    if (words === "") return true;
    if (dial && /^\+?\d+$/.test(words)) return row.dial.startsWith(words.replace("+", ""));
    return plain(row.name).includes(words) || row.code.toLowerCase() === words;
  };
  const first = $derived(all.first.filter(matches));
  const rows = $derived([...first, ...all.rest.filter(matches)]);
  const options = useActiveOption(
    () => rows.length,
    (index) => onPick(rows[index].code),
    () => list,
  );
</script>

<div class="flex h-10 items-center gap-2 border-b border-line px-3 text-small">
  <MagnifyingStrokeIcon aria-hidden="true" class="size-4 shrink-0 text-fg-muted" />
  <input
    role="combobox"
    aria-expanded="true"
    aria-autocomplete="list"
    aria-controls={`${id}-list`}
    aria-activedescendant={options.active < 0 ? undefined : `${id}-${rows[options.active].code}`}
    aria-label={l.search}
    placeholder={l.search}
    autocomplete="off"
    value={query}
    oninput={(event) => {
      query = event.currentTarget.value;
      options.setActive(0);
    }}
    onkeydown={options.onKeyDown}
    class={fieldText}
  />
</div>
<ul bind:this={list} id={`${id}-list`} role="listbox" aria-label={l.search} class="max-h-60 overflow-y-auto overscroll-contain p-1">
  {#each rows as row, i (row.code)}
    <!-- svelte-ignore a11y_click_events_have_key_events -->
    <li
      id={`${id}-${row.code}`}
      role="option"
      aria-selected={row.code === value}
      data-highlighted={i === options.active ? "" : undefined}
      onpointermove={() => i !== options.active && options.setActive(i)}
      onclick={() => onPick(row.code)}
      class={cn(
        menuItem,
        i === first.length - 1 &&
          rows.length > first.length &&
          "mb-2.25 after:absolute after:inset-x-0 after:-bottom-1.25 after:h-px after:bg-line",
      )}
    >
      <span aria-hidden="true" class="w-5 shrink-0 text-center">{flagOf(row.code)}</span><span class="min-w-0 flex-1 truncate">
        {row.name}
      </span>{#if dial}
        <span class="text-fg-muted tabular-nums">+{row.dial}</span>
      {/if}{#if row.code === value}
        <CheckStrokeIcon aria-hidden="true" class="text-fg!" />
      {/if}
    </li>
  {/each}
</ul>
<p role="status" class="px-3 pb-6 text-center text-small text-fg-muted empty:hidden">{rows.length === 0 ? l.empty : ""}</p>
