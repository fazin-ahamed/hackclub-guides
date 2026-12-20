<script lang="ts">
  // One group of filters in the library's filter panel (src/components/GuideLibrary.svelte), laid out like a
  // sidebar group: a heading, then one row per choice with how many guides it would show.
  //
  // It stays short however many choices there are: the first few show, then "Show N more". With more than
  // FIND_AT choices it also gets a box to find one by name. The choice you picked always stays in view, and
  // a choice that would show no guides is left out unless it's the one you picked.
  // A choice can have children (a topic's sections), which open under it once it's picked.
  import { ChevronDown, Search } from 'kubai-icons-svelte/line';

  export type FacetOption = {
    value: string;
    label: string;
    count: number;
    group?: string;
    color?: string;
    children?: { value: string; label: string; count: number }[];
  };

  let {
    title,
    options,
    value = $bindable(''),
    child = $bindable(''),
    allLabel,
    allCount,
    limit = 6,
    open = true,
  }: {
    title: string;
    options: FacetOption[];
    value?: string;
    child?: string;
    allLabel: string;
    allCount: number;
    limit?: number;
    open?: boolean;
  } = $props();

  const FIND_AT = 10;
  const CHILD_LIMIT = 8;
  let expanded = $state(false);
  let childExpanded = $state(false);
  let find = $state('');

  const fold = (t: string) => t.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase();
  const live = $derived(options.filter((o) => o.count > 0 || o.value === value));
  const found = $derived(find.trim() ? live.filter((o) => fold(o.label).includes(fold(find.trim()))) : live);
  // Searching shows every match; otherwise the first few, plus the picked one if it's further down.
  const shown = $derived(
    find.trim() || expanded ? found : found.filter((o, i) => i < limit || o.value === value),
  );
  const hidden = $derived(found.length - shown.length);

  // A heading before each new group (programs: running now, coming soon, ended).
  const rows = $derived.by(() => {
    const out: ({ head: string } | { opt: FacetOption })[] = [];
    let last: string | undefined;
    for (const opt of shown) {
      if (opt.group && opt.group !== last) out.push({ head: opt.group });
      last = opt.group;
      out.push({ opt });
    }
    return out;
  });

  const pick = (v: string) => {
    child = '';
    childExpanded = false;
    value = value === v ? '' : v;
  };
  const uid = `f${Math.random().toString(36).slice(2, 8)}`;
</script>

<details class="facet" {open}>
  <summary><span>{title}</span><ChevronDown size={16} strokeWidth={2.2} /></summary>

  {#if live.length > FIND_AT}
    <label class="find">
      <span class="sr-only">Find a {title.toLowerCase()}</span>
      <Search size={15} strokeWidth={2.2} />
      <input type="search" placeholder="Find a {title.toLowerCase()}" bind:value={find} />
    </label>
  {/if}

  <ul id={uid}>
    {#if !find.trim()}
      <li><button type="button" class="opt" class:on={!value} aria-pressed={!value} onclick={() => pick('')}><span class="l">{allLabel}</span><span class="n">{allCount}</span></button></li>
    {/if}
    {#each rows as row ('head' in row ? `h:${row.head}` : `o:${row.opt.value}`)}
      {#if 'head' in row}
        <li class="head">{row.head}</li>
      {:else}
        {@const o = row.opt}
        <li>
          <button type="button" class="opt" class:on={value === o.value} aria-pressed={value === o.value} style={o.color ? `--c: ${o.color}` : undefined} onclick={() => pick(o.value)}>
            {#if o.color}<span class="dot" aria-hidden="true"></span>{/if}<span class="l">{o.label}</span><span class="n">{o.count}</span>
          </button>
          {#if value === o.value && o.children?.length}
            {@const kids = o.children.filter((c) => c.count > 0 || c.value === child)}
            {@const kidsShown = childExpanded ? kids : kids.filter((c, i) => i < CHILD_LIMIT || c.value === child)}
            <ul class="kids" style={o.color ? `--c: ${o.color}` : undefined}>
              {#each kidsShown as c (c.value)}
                <li><button type="button" class="opt" class:on={child === c.value} aria-pressed={child === c.value} onclick={() => (child = child === c.value ? '' : c.value)}><span class="l">{c.label}</span><span class="n">{c.count}</span></button></li>
              {/each}
              {#if kids.length > kidsShown.length || (childExpanded && kids.length > CHILD_LIMIT)}
                <li><button type="button" class="toggle" onclick={() => (childExpanded = !childExpanded)}>{childExpanded ? 'Show fewer' : `Show ${kids.length - kidsShown.length} more`}</button></li>
              {/if}
            </ul>
          {/if}
        </li>
      {/if}
    {/each}
    {#if find.trim() && !found.length}
      <li class="none">No {title.toLowerCase()} called that</li>
    {/if}
  </ul>
  {#if !find.trim() && (hidden > 0 || (expanded && found.length > limit))}
    <button type="button" class="toggle" aria-controls={uid} aria-expanded={expanded} onclick={() => (expanded = !expanded)}>
      {expanded ? 'Show fewer' : `Show ${hidden} more`}
    </button>
  {/if}
</details>

<style>
  .facet { border-top: 1px solid var(--g-rule); padding: 0.75rem 0 0.6rem; }
  .facet:first-of-type { border-top: 0; padding-top: 0; }
  summary {
    display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; cursor: pointer; list-style: none;
    font-size: 0.75rem; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; color: var(--g-muted); padding: 0.2rem 0 0.45rem;
  }
  summary::-webkit-details-marker { display: none; }
  summary :global(svg) { transition: rotate var(--m-base, 200ms) var(--m-ease, ease); }
  .facet:not([open]) summary :global(svg) { rotate: -90deg; }
  summary:focus-visible { outline: 2px solid var(--hc-red); outline-offset: 2px; border-radius: 4px; }
  ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 1px; }
  li { margin: 0; }
  .opt {
    display: flex; align-items: center; gap: 0.5rem; width: 100%; padding: 0.38rem 0.6rem; border: 0; border-radius: 0.45rem;
    background: none; font: inherit; font-size: 0.9rem; font-weight: 600; color: var(--g-soft, var(--g-ink)); text-align: left; cursor: pointer;
  }
  .opt:hover { background: var(--g-fill); color: var(--g-ink); }
  .opt.on { background: color-mix(in srgb, var(--c, var(--hc-red)) 14%, transparent); color: var(--g-ink); }
  .opt:focus-visible { outline: 2px solid var(--hc-red); outline-offset: -2px; }
  .l { flex: 1; min-width: 0; overflow-wrap: anywhere; }
  .n { font-size: 0.78rem; font-weight: 600; color: var(--g-muted); font-variant-numeric: tabular-nums; }
  .dot { width: 0.55rem; height: 0.55rem; border-radius: 999px; background: var(--c); flex: none; }
  .kids { margin: 0.15rem 0 0.3rem 0.95rem; padding-left: 0.5rem; border-left: 2px solid color-mix(in srgb, var(--c, var(--g-rule)) 55%, transparent); }
  .kids .opt { font-size: 0.85rem; padding-block: 0.3rem; }
  .head { padding: 0.55rem 0.6rem 0.2rem; font-size: 0.72rem; font-weight: 700; color: var(--g-muted); }
  .none { padding: 0.4rem 0.6rem; font-size: 0.85rem; color: var(--g-muted); }
  .toggle {
    margin: 0.25rem 0 0; padding: 0.3rem 0.6rem; border: 0; background: none; font: inherit; font-size: 0.82rem; font-weight: 700;
    color: var(--g-red-text); cursor: pointer; border-radius: 0.4rem;
  }
  .toggle:hover { background: var(--g-fill); }
  .toggle:focus-visible { outline: 2px solid var(--hc-red); outline-offset: -2px; }
  .find {
    display: flex; align-items: center; gap: 0.4rem; margin: 0 0 0.4rem; padding: 0 0.6rem; height: 2.1rem; border-radius: 0.5rem;
    border: 1px solid var(--g-rule); color: var(--g-muted);
  }
  .find:focus-within { border-color: var(--g-ink); }
  .find input { flex: 1; min-width: 0; border: 0; background: none; font: inherit; font-size: 0.875rem; color: var(--g-ink); outline: none; }
  .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
  @media (prefers-reduced-motion: reduce) {
    summary :global(svg) { transition: none; }
  }
</style>
