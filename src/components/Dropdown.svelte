<script lang="ts">
  import { tick } from 'svelte';
  import { lockScroll, PHONE } from '../lib/sheet';
  // Kubai line icon (https://icons.kubai.design, MIT).
  import { ChevronDown } from 'kubai-icons-svelte/line';

  export type Option = { value: string; label: string; group?: string };

  let {
    value = $bindable(''),
    options,
    label,
    searchable,
  }: { value?: string; options: Option[]; label: string; searchable?: boolean } = $props();

  // A styled dropdown in place of the browser's own <select>, which can't be styled. Keyboard: arrows,
  // Home and End move, Enter or Space picks, Escape or Tab closes. A long list (more than 8 choices)
  // gets a search box at the top, which filters the choices as you type.
  const uid = `dd${Math.random().toString(36).slice(2, 8)}`;
  const canSearch = $derived(searchable ?? options.length > 8);
  let open = $state(false);
  let active = $state(0);
  let query = $state('');
  let button = $state<HTMLButtonElement>();
  let find = $state<HTMLInputElement>();
  let list = $state<HTMLUListElement>();
  let root = $state<HTMLDivElement>();

  // On a phone the menu is a bottom sheet across the whole width, over a dimmed page.
  let phone = $state(false);
  $effect(() => {
    const mq = matchMedia(PHONE);
    const set = () => (phone = mq.matches);
    set();
    mq.addEventListener('change', set);
    return () => mq.removeEventListener('change', set);
  });
  $effect(() => {
    if (open && phone) return lockScroll();
  });

  const index = $derived(Math.max(0, options.findIndex((o) => o.value === value)));
  const current = $derived(options[index]);

  // The choices the menu shows: all of them, or with a search, the ones whose label contains the text.
  const visible = $derived.by(() => {
    const q = query.trim().toLowerCase();
    return options.map((opt, i) => ({ opt, i })).filter((r) => !q || r.opt.label.toLowerCase().includes(q));
  });

  // Without a search, a heading goes before each new group (the program list has three).
  const rows = $derived.by(() => {
    const out: ({ head: string } | { opt: Option; i: number })[] = [];
    let last: string | undefined;
    for (const { opt, i } of visible) {
      if (!query.trim() && opt.group && opt.group !== last) {
        out.push({ head: opt.group });
        last = opt.group;
      }
      out.push({ opt, i });
    }
    return out;
  });

  const show = async (on: boolean) => {
    open = on;
    query = '';
    if (!on) return;
    active = index;
    await tick();
    // On a phone the search box waits for a tap, so the keyboard doesn't cover the sheet as it opens.
    if (canSearch && !phone) find?.focus();
    else list?.focus({ preventScroll: true });
  };
  // Show the full name on hover only when the shown text is cut off, so short names get no tooltip.
  const tip = (e: PointerEvent) => {
    const el = (e.currentTarget as HTMLElement).querySelector<HTMLElement>('.name, .cur') ?? (e.currentTarget as HTMLElement);
    el.title = el.scrollWidth > el.clientWidth ? (el.textContent?.trim() ?? '') : '';
  };
  const pick = (i: number) => {
    value = options[i].value;
    open = false;
    query = '';
    button?.focus();
  };
  // Move the highlight through the choices on show, wrapping at the ends.
  const step = (dir: number) => {
    if (!visible.length) return;
    const pos = visible.findIndex((r) => r.i === active);
    const next = pos < 0 ? (dir > 0 ? 0 : visible.length - 1) : (pos + dir + visible.length) % visible.length;
    active = visible[next].i;
  };
  const onKey = (e: KeyboardEvent) => {
    if (!open) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) {
        e.preventDefault();
        show(true);
      }
      return;
    }
    if (e.key === 'Tab') {
      open = false;
      return;
    }
    // While typing in the search box, letters, spaces and Home/End belong to the box, not the menu.
    const typing = e.target === find;
    if (typing && !['ArrowDown', 'ArrowUp', 'Enter', 'Escape'].includes(e.key)) return;
    e.preventDefault();
    if (e.key === 'ArrowDown') step(1);
    else if (e.key === 'ArrowUp') step(-1);
    else if (e.key === 'Home' && visible.length) active = visible[0].i;
    else if (e.key === 'End' && visible.length) active = visible[visible.length - 1].i;
    else if (e.key === 'Enter' || e.key === ' ') {
      const target = visible.some((r) => r.i === active) ? active : visible[0]?.i;
      if (target !== undefined) pick(target);
    } else if (e.key === 'Escape') {
      // Only this menu closes, not the filter sheet it may sit in.
      e.stopPropagation();
      open = false;
      button?.focus();
    }
  };

  // Keep the highlight on a choice that is still shown after the search text changes.
  $effect(() => {
    if (open && visible.length && !visible.some((r) => r.i === active)) active = visible[0].i;
  });

  // Close when a tap or click lands anywhere else.
  $effect(() => {
    if (!open) return;
    const close = (e: PointerEvent) => {
      if (!root?.contains(e.target as Node)) open = false;
    };
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  });

  // Keep the highlighted option in view when moving with the arrow keys.
  $effect(() => {
    if (open) document.getElementById(`${uid}-${active}`)?.scrollIntoView({ block: 'nearest' });
  });
</script>

<div class="dd" bind:this={root} onkeydown={onKey}>
  <button
    bind:this={button}
    type="button"
    class="btn"
    aria-haspopup="listbox"
    aria-expanded={open}
    aria-label="{label}: {current?.label ?? ''}"
    onpointerenter={tip}
    onclick={() => show(!open)}
  >
    <span class="cur">{current?.label ?? ''}</span>
    <ChevronDown size={16} strokeWidth={2.2} trigger="parent" />
  </button>
  {#if open}
    {#if phone}
      <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions (Escape closes it from the keyboard) -->
      <div class="scrim" onclick={() => { open = false; button?.focus(); }}></div>
    {/if}
    <div class="list" class:sheet={phone}>
      {#if phone}
        <div class="sheet-head">
          <span class="handle" aria-hidden="true"></span>
          <span class="sheet-title">{label}</span>
          <button type="button" class="sheet-close" aria-label="Close {label.toLowerCase()}" onclick={() => { open = false; button?.focus(); }}>✕</button>
        </div>
      {/if}
      {#if canSearch}
        <input
          bind:this={find}
          bind:value={query}
          class="find"
          type="search"
          autocomplete="off"
          placeholder="Search {label.toLowerCase()}"
          aria-label="Search {label.toLowerCase()}"
          aria-controls="{uid}-list"
        />
      {/if}
      <ul class="opts" bind:this={list} id="{uid}-list" role="listbox" aria-label={label} tabindex="-1" aria-activedescendant="{uid}-{active}">
        {#each rows as r}
          {#if 'head' in r}
            <li role="presentation" class="grp">{r.head}</li>
          {:else}
            <li
              role="option"
              id="{uid}-{r.i}"
              aria-selected={r.opt.value === value}
              class:on={r.opt.value === value}
              class:act={r.i === active}
              onpointerenter={tip}
              onpointermove={() => (active = r.i)}
              onclick={() => pick(r.i)}
            ><span class="name">{r.opt.label}</span>{#if r.opt.value === value}<span class="tick" aria-hidden="true">✓</span>{/if}</li>
          {/if}
        {:else}
          <li role="presentation" class="grp nomatch">No match</li>
        {/each}
      </ul>
    </div>
  {/if}
</div>

<style>
  .dd { position: relative; min-width: 0; max-width: 100%; }
  .btn {
    box-sizing: border-box; display: flex; align-items: center; gap: 0.5rem; width: 100%; height: 2.5rem; max-width: 100%;
    padding: 0 0.85rem 0 1rem; border: 1.5px solid var(--g-rule-strong); border-radius: 999px;
    background: var(--g-paper); color: var(--g-ink); font: inherit; font-size: 0.875rem; font-weight: 600; text-align: left; cursor: pointer;
    transition: border-color 0.12s ease, background-color 0.12s ease, scale var(--m-base, 200ms) var(--m-spring, ease);
  }
  .btn:active { scale: 0.97; }
  .btn:hover { border-color: var(--g-muted); background: var(--g-fill); }
  .btn[aria-expanded='true'] { border-color: var(--g-ink); }
  .btn:focus-visible { outline: 2px solid var(--hc-red); outline-offset: 2px; }
  .cur { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .btn :global(svg) { flex: none; color: var(--g-muted); transition: transform var(--m-slow, 260ms) var(--m-spring, ease); }
  .btn[aria-expanded='true'] :global(svg) { transform: rotate(180deg); color: var(--g-ink); }
  :global(.field.set) .btn { border-color: var(--g-ink); }

  .list {
    position: absolute; z-index: 20; top: calc(100% + 0.35rem); left: 0; right: 0;
    box-sizing: border-box; padding: 0.35rem; overflow: hidden;
    background: var(--g-paper); border: 1px solid var(--g-rule); border-radius: 1rem;
    box-shadow: 0 10px 28px rgb(0 0 0 / 0.14);
  }
  .opts { box-sizing: border-box; max-height: 16rem; overflow-y: auto; margin: 0; padding: 0; list-style: none; }
  .opts:focus { outline: none; }
  .find {
    box-sizing: border-box; width: 100%; margin: 0 0 0.3rem; padding: 0.45rem 0.65rem; border: 1px solid var(--g-rule); border-radius: 0.6rem;
    background: var(--g-fill); color: var(--g-ink); font: inherit; font-size: 0.85rem; font-weight: 500;
  }
  .find:focus { outline: 2px solid var(--hc-red); outline-offset: -1px; }
  /* The menu unfolds out of its button: it starts as a sliver at the button's edge and grows to full size
     with a soft spring, its rows fading up after it. */
  @media (prefers-reduced-motion: no-preference) {
    .list { transform-origin: top left; animation: dd-open var(--m-morph, 300ms) var(--m-spring-soft, ease) both; }
    .list li { animation: dd-row var(--m-slow, 260ms) var(--m-fluid, ease) both; animation-delay: calc(min(sibling-index(), 10) * 14ms); }
  }
  @keyframes dd-open {
    from { opacity: 0; clip-path: inset(0 0 92% 0 round 1rem); scale: 0.96; translate: 0 -6px; }
    60% { opacity: 1; }
    to { clip-path: inset(0 0 0 0 round 1rem); }
  }
  @keyframes dd-row { from { opacity: 0; translate: 0 4px; } }
  .list li {
    display: flex; align-items: center; justify-content: space-between; gap: 0.75rem; padding: 0.5rem 0.7rem; border-radius: 0.6rem;
    font-size: 0.9rem; font-weight: 600; line-height: 1.25; color: var(--g-ink); white-space: nowrap; cursor: pointer;
  }
  .list .name { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
  .list .tick { flex: none; font-weight: 700; color: var(--hc-red); }
  .list li.act { background: var(--g-fill); }
  .list li.on { color: var(--g-red-text); }
  .list li.grp {
    padding: 0.7rem 0.7rem 0.25rem; font-size: 0.72rem; font-weight: 700; letter-spacing: 0.04em; text-transform: uppercase;
    color: var(--g-muted); cursor: default; background: none;
  }
  .list li.nomatch { text-transform: none; letter-spacing: 0; font-size: 0.85rem; font-weight: 500; padding: 0.5rem 0.7rem; }

  /* Phones: the menu is a bottom sheet over a dimmed page, as wide as the screen so long names fit, with
     a grab handle on top, the search box pinned above the list and room for the home bar below. */
  @media (max-width: 40rem) {
    .btn { height: 2.75rem; font-size: 0.9375rem; -webkit-tap-highlight-color: transparent; }
    .btn:active { background: var(--g-fill); }
    .cur { flex: 1; }
    .scrim { position: fixed; inset: 0; z-index: 1000; background: rgb(0 0 0 / 0.45); -webkit-tap-highlight-color: transparent; }
    .list.sheet {
      position: fixed; z-index: 1001; inset: auto 0 0 0; top: auto;
      display: flex; flex-direction: column; max-height: 70dvh;
      padding: 0 max(0.75rem, env(safe-area-inset-right)) calc(0.75rem + env(safe-area-inset-bottom)) max(0.75rem, env(safe-area-inset-left));
      border: 0; border-top: 1px solid var(--g-rule); border-radius: 1.25rem 1.25rem 0 0;
      box-shadow: 0 -12px 40px rgb(0 0 0 / 0.3); overscroll-behavior: contain;
    }
    .sheet-head { position: relative; display: flex; align-items: center; justify-content: space-between; flex: none; min-height: 3.25rem; padding: 0.6rem 0 0.15rem 0.7rem; }
    .handle { position: absolute; top: 0.45rem; left: 50%; translate: -50% 0; width: 2.5rem; height: 0.3rem; border-radius: 999px; background: var(--g-rule-strong); }
    .sheet-title { font-size: 1.0625rem; font-weight: 700; color: var(--g-ink); }
    .sheet-close {
      display: grid; place-items: center; width: 2.75rem; height: 2.75rem; padding: 0; border: 0; border-radius: 999px;
      background: var(--g-fill); color: var(--g-ink); font: inherit; font-size: 1rem; cursor: pointer; -webkit-tap-highlight-color: transparent;
    }
    .sheet-close:active { scale: 0.94; }
    .sheet-close:focus-visible { outline: 2px solid var(--hc-red); outline-offset: 2px; }
    /* 16px text, so iOS doesn't zoom the page when the box is tapped */
    .sheet .find { flex: none; height: 2.75rem; margin: 0.25rem 0 0.4rem; padding: 0 0.85rem; font-size: 16px; }
    .sheet .opts { flex: 1 1 auto; min-height: 0; max-height: none; overscroll-behavior: contain; }
    .sheet li { min-height: 3rem; box-sizing: border-box; padding: 0.6rem 0.8rem; font-size: 1rem; white-space: normal; -webkit-tap-highlight-color: transparent; }
    .sheet li:not(.grp):active { background: var(--g-fill); }
    .sheet li.grp { min-height: 0; padding: 0.9rem 0.8rem 0.3rem; font-size: 0.75rem; }
    .sheet .name { white-space: normal; }
  }
  @media (max-width: 40rem) and (prefers-reduced-motion: no-preference) {
    .scrim { animation: dd-fade var(--m-base, 200ms) ease-out both; }
    .list.sheet { animation: dd-sheet var(--m-morph, 300ms) cubic-bezier(0.32, 0.72, 0, 1); }
    .list.sheet li { animation: none; }
  }
  @keyframes dd-fade { from { opacity: 0; } }
  @keyframes dd-sheet { from { translate: 0 100%; } }
</style>
