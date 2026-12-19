<script lang="ts">
  import { tick } from 'svelte';
  // Kubai line icon (https://icons.kubai.design, MIT).
  import { ChevronDown } from 'kubai-icons-svelte/line';

  export type Option = { value: string; label: string; group?: string };

  let {
    value = $bindable(''),
    options,
    label,
  }: { value?: string; options: Option[]; label: string } = $props();

  // A styled dropdown in place of the browser's own <select>, which can't be styled. Keyboard: arrows,
  // Home and End move, Enter or Space picks, Escape or Tab closes.
  const uid = `dd${Math.random().toString(36).slice(2, 8)}`;
  let open = $state(false);
  let active = $state(0);
  let button = $state<HTMLButtonElement>();
  let list = $state<HTMLUListElement>();
  let root = $state<HTMLDivElement>();

  const index = $derived(Math.max(0, options.findIndex((o) => o.value === value)));
  const current = $derived(options[index]);

  // The options in order, with a heading before each new group (the program list has three).
  const rows = $derived.by(() => {
    const out: ({ head: string } | { opt: Option; i: number })[] = [];
    let last: string | undefined;
    options.forEach((opt, i) => {
      if (opt.group && opt.group !== last) {
        out.push({ head: opt.group });
        last = opt.group;
      }
      out.push({ opt, i });
    });
    return out;
  });

  const show = async (on: boolean) => {
    open = on;
    if (!on) return;
    active = index;
    await tick();
    list?.focus();
  };
  const pick = (i: number) => {
    value = options[i].value;
    open = false;
    button?.focus();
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
    e.preventDefault();
    if (e.key === 'ArrowDown') active = (active + 1) % options.length;
    else if (e.key === 'ArrowUp') active = (active - 1 + options.length) % options.length;
    else if (e.key === 'Home') active = 0;
    else if (e.key === 'End') active = options.length - 1;
    else if (e.key === 'Enter' || e.key === ' ') pick(active);
    else if (e.key === 'Escape') {
      open = false;
      button?.focus();
    }
  };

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
    onclick={() => show(!open)}
  >
    <span class="cur">{current?.label ?? ''}</span>
    <ChevronDown size={16} strokeWidth={2.2} trigger="parent" />
  </button>
  {#if open}
    <ul class="list" bind:this={list} id="{uid}-list" role="listbox" aria-label={label} tabindex="-1" aria-activedescendant="{uid}-{active}">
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
            onpointermove={() => (active = r.i)}
            onclick={() => pick(r.i)}
          ><span class="name">{r.opt.label}</span>{#if r.opt.value === value}<span class="tick" aria-hidden="true">✓</span>{/if}</li>
        {/if}
      {/each}
    </ul>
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
    position: absolute; z-index: 20; top: calc(100% + 0.35rem); left: 0; min-width: 100%; max-width: min(22rem, 90vw);
    max-height: 18rem; overflow-y: auto; box-sizing: border-box; margin: 0; padding: 0.35rem; list-style: none;
    background: var(--g-paper); border: 1px solid var(--g-rule); border-radius: 1rem;
    box-shadow: 0 10px 28px rgb(0 0 0 / 0.14);
  }
  .list:focus { outline: none; }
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
</style>
