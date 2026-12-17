<script lang="ts">
  import type { GuideCard } from '../lib/guides';

  let { guides, base = '/', fixedYsws = '' }: { guides: GuideCard[]; base?: string; fixedYsws?: string } = $props();

  const uniq = (xs: (string | undefined)[]) => [...new Set(xs.filter(Boolean) as string[])].sort();
  const topics = uniq(guides.flatMap((g) => g.topics));
  const languages = uniq(guides.flatMap((g) => g.languages));
  const programs = uniq(guides.map((g) => g.ysws));
  const programName = (slug: string) => guides.find((g) => g.ysws === slug)?.yswsName ?? slug;
  const levels = ['beginner', 'intermediate', 'advanced'];
  // Each topic gets one Hack Club color, used for the strip of tape on its cards.
  const palette = ['var(--hc-green)', 'var(--hc-cyan)', 'var(--hc-blue)', 'var(--hc-purple)', 'var(--hc-orange)', 'var(--hc-yellow)', 'var(--hc-red)'];
  // Picked from a hash of the name, so a topic keeps its color and a card keeps its tilt on every page.
  const hash = (t: string) => { let h = 0; for (const c of t.toLowerCase()) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
  const tape = (t?: string) => (t ? palette[hash(t) % palette.length] : 'var(--hc-gray)');
  const tilts = [-0.9, -0.5, -0.2, 0.3, 0.6, 1];
  const tilt = (slug: string) => `${tilts[hash(slug) % tilts.length]}deg`;
  const levelName = (l?: string) => (l ? l[0].toUpperCase() + l.slice(1) : '');
  const levelDots = (l?: string) => { const n = l ? levels.indexOf(l) + 1 : 0; return '●'.repeat(n) + '○'.repeat(3 - n); };

  // Guides with no level go last when sorting easiest first.
  const rank = (g: GuideCard) => (g.difficulty ? levels.indexOf(g.difficulty) : levels.length);

  let q = $state('');
  let topic = $state('');
  let language = $state('');
  let level = $state('');
  let ysws = $state(fixedYsws);
  let sort = $state('az');
  let hideOutdated = $state(false);

  // Filters live in the URL, so a filtered list can be shared as a link.
  $effect(() => {
    const p = new URLSearchParams(location.search);
    q = p.get('q') ?? '';
    topic = p.get('topic') ?? '';
    language = p.get('lang') ?? '';
    // Only a known level counts, so a mistyped link never leaves the level control without a tab stop.
    const askedLevel = (p.get('level') ?? '').toLowerCase();
    level = levels.includes(askedLevel) ? askedLevel : '';
    if (!fixedYsws) ysws = p.get('ysws') ?? '';
    sort = p.get('sort') ?? 'az';
  });
  $effect(() => {
    const p = new URLSearchParams();
    if (q) p.set('q', q);
    if (topic) p.set('topic', topic);
    if (language) p.set('lang', language);
    if (level) p.set('level', level);
    if (ysws && !fixedYsws) p.set('ysws', ysws);
    if (sort !== 'az') p.set('sort', sort);
    const s = p.toString();
    history.replaceState(null, '', s ? `?${s}` : location.pathname);
    window.dispatchEvent(new Event('guides:urlchange'));
  });

  const shown = $derived.by(() => {
    const needle = q.trim().toLowerCase();
    const list = guides.filter(
      (g) =>
        (!needle || `${g.title} ${g.description} ${g.topics.join(' ')} ${g.languages.join(' ')}`.toLowerCase().includes(needle)) &&
        (!topic || g.topics.includes(topic)) &&
        (!language || g.languages.includes(language)) &&
        (!level || g.difficulty === level) &&
        (!ysws || g.ysws === ysws) &&
        (!hideOutdated || !g.outdated),
    );
    const order: Record<string, (a: GuideCard, b: GuideCard) => number> = {
      az: (a, b) => a.title.localeCompare(b.title),
      new: (a, b) => (b.lastChecked ?? '').localeCompare(a.lastChecked ?? ''),
      short: (a, b) => a.minutes - b.minutes,
      easy: (a, b) => rank(a) - rank(b),
    };
    return [...list].sort(order[sort] ?? order.az);
  });

  // Arrow keys move between levels, like any radio group; Tab enters and leaves the group once.
  const levelOptions = ['', ...levels];
  const levelKeys = (e: KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    const jump = e.key === 'Home' ? 0 : e.key === 'End' ? levelOptions.length - 1 : undefined;
    if (step === undefined && jump === undefined) return;
    e.preventDefault();
    const i = jump ?? (levelOptions.indexOf(level) + step! + levelOptions.length) % levelOptions.length;
    level = levelOptions[i];
    const group = e.currentTarget as HTMLElement;
    queueMicrotask(() => (group.querySelectorAll('button')[i] as HTMLButtonElement)?.focus());
  };

  const reset = () => { q = ''; topic = ''; language = ''; level = ''; if (!fixedYsws) ysws = ''; sort = 'az'; hideOutdated = false; };
</script>

<div class="library not-content">
  <div class="bar">
    <label class="search">
      <span class="sr-only">Search guides</span>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.5 4a6.5 6.5 0 1 0 4 11.6l4.4 4.4 1.4-1.4-4.4-4.4A6.5 6.5 0 0 0 10.5 4Zm0 2a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9Z" /></svg>
      <input type="search" placeholder="What do you want to build?" bind:value={q} />
    </label>
  </div>

  <div class="filters">
    <div class="levels" role="radiogroup" aria-label="Skill level" tabindex="-1" onkeydown={levelKeys}>
      {#each levelOptions as l}
        <button
          type="button"
          role="radio"
          aria-checked={level === l}
          tabindex={level === l ? 0 : -1}
          class:on={level === l}
          onclick={() => (level = l)}
        >
          {l ? levelName(l) : 'Any level'}
        </button>
      {/each}
    </div>
    <div class="selects">
      <select bind:value={topic} aria-label="Topic">
        <option value="">All topics</option>
        {#each topics as t}<option value={t}>{t}</option>{/each}
      </select>
      <select bind:value={language} aria-label="Language or tool">
        <option value="">Any language or tool</option>
        {#each languages as l}<option value={l}>{l}</option>{/each}
      </select>
      {#if !fixedYsws}
        <select bind:value={ysws} aria-label="YSWS program">
          <option value="">All YSWS programs</option>
          {#each programs as p}<option value={p}>{programName(p)}</option>{/each}
        </select>
      {/if}
      <select bind:value={sort} aria-label="Sort">
        <option value="az">A to Z</option>
        <option value="easy">Easiest first</option>
        <option value="short">Shortest first</option>
        <option value="new">Recently checked</option>
      </select>
    </div>
  </div>

  <div class="meta">
    <span>{shown.length === guides.length ? `All ${guides.length} guides` : `${shown.length} of ${guides.length} guides`}</span>
    <label class="toggle"><input type="checkbox" bind:checked={hideOutdated} /> Hide guides that need a check</label>
    {#if q || topic || language || level || (ysws && !fixedYsws) || hideOutdated}
      <button class="reset" onclick={reset}>Clear filters</button>
    {/if}
  </div>

  {#if shown.length}
    <ul class="grid">
      {#each shown as g (g.slug)}
        <li style:--tape={tape(g.topics[0])} style:--tilt={tilt(g.slug)}>
          <a class="card" href={g.href ?? `${base}${g.slug}/`} rel={g.href ? 'noopener' : undefined}>
            <span class="tape" aria-hidden="true"></span>
            {#if g.thumbnail}<img class="cover" src={g.thumbnail} alt="" loading="lazy" />{/if}
            <div class="body">
              <p class="kicker">
                {g.topics[0] ?? g.type}{#if g.yswsName && !fixedYsws}<span class="sep" aria-hidden="true">/</span>{g.yswsName}{/if}{#if g.href}<span class="ext"> ↗</span>{/if}
              </p>
              <h3>{g.title}</h3>
              <p class="desc">{g.description}</p>
              <p class="facts">
                {#if g.difficulty}<span class="level"><span class="dots" aria-hidden="true">{levelDots(g.difficulty)}</span>{levelName(g.difficulty)}</span>{/if}
                {#if g.time}<span>{g.time}</span>{/if}
                {#if g.languages.length}<span>{g.languages.slice(0, 2).join(', ')}</span>{/if}
              </p>
              {#if g.outdated}<p class="note">needs a fresh check!</p>{/if}
            </div>
          </a>
        </li>
      {/each}
    </ul>
  {:else}
    <div class="empty">
      <p class="hand">Nothing here yet.</p>
      <p>No guide matches these filters. <a href="{base}contribute/">Write the first one</a>.</p>
    </div>
  {/if}
</div>

<style>
  .library { margin-top: 2rem; }

  .search { display: flex; align-items: center; gap: 0.75rem; padding: 0 1.25rem; border-radius: 999px; background: var(--g-paper); box-shadow: var(--g-shadow); transition: box-shadow 0.15s ease; }
  .search:hover { box-shadow: var(--g-shadow-lift); }
  .search:focus-within { box-shadow: var(--g-shadow-lift), 0 0 0 2px var(--hc-red); }
  .search svg { width: 1.2rem; fill: var(--g-muted); flex: none; }
  .search input { flex: 1; min-width: 0; border: 0; background: none; padding: 0.9rem 0; font: inherit; font-size: 1.0625rem; color: var(--g-ink); outline: none; }
  .search input::placeholder { color: var(--g-muted); }

  .filters { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.75rem 1.25rem; margin-top: 1rem; }
  /* Levels read like words in a sentence; the chosen one gets a highlighter stroke */
  .levels { display: flex; flex-wrap: wrap; gap: 0.25rem; }
  .levels button { font: inherit; font-size: 0.95rem; font-weight: 600; border: 0; background: none; color: var(--g-muted); padding: 0.25rem 0.55rem; border-radius: 0.3rem; cursor: pointer; transition: color 0.12s ease, background 0.12s ease; }
  .levels button:hover { color: var(--g-ink); }
  .levels button.on { color: var(--g-ink); background: var(--g-marker); }

  .selects { display: flex; flex-wrap: wrap; gap: 0.5rem; }
  select { font: inherit; font-size: 0.875rem; font-weight: 600; padding: 0.45rem 2rem 0.45rem 0.9rem; border: 1.5px solid var(--g-rule); border-radius: 999px; background: transparent url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%238492a6'%3E%3Cpath d='M7 10l5 5 5-5z'/%3E%3C/svg%3E") no-repeat right 0.6rem center / 1rem; color: var(--g-ink); appearance: none; cursor: pointer; transition: border-color 0.12s ease; }
  select:hover { border-color: var(--g-ink); }
  select:focus-visible { outline: 2px solid var(--hc-red); outline-offset: 2px; }
  select option { background: var(--g-paper); color: var(--g-ink); }

  .meta { display: flex; flex-wrap: wrap; gap: 0.5rem 1.25rem; align-items: center; margin: 1.25rem 0 1.75rem; font-size: 0.875rem; color: var(--g-muted); }
  .toggle { display: flex; gap: 0.4rem; align-items: center; cursor: pointer; }
  .toggle input { accent-color: var(--hc-red); }
  .reset { margin-left: auto; font: inherit; font-size: 0.875rem; font-weight: 600; border: 0; padding: 0; background: none; color: var(--g-red-text); text-decoration: underline; text-underline-offset: 0.2em; cursor: pointer; }

  /* Guides as index cards, pinned up with a strip of tape in the topic's color */
  .grid { list-style: none; padding: 0; margin: 0; display: grid; gap: 2rem 1.5rem; grid-template-columns: repeat(auto-fill, minmax(17rem, 1fr)); }
  .grid li { display: flex; }
  .card { position: relative; display: flex; flex-direction: column; width: 100%; border-radius: var(--g-r-card); background: var(--g-paper); box-shadow: var(--g-shadow); text-decoration: none; color: inherit; transform: rotate(var(--tilt)); transition: transform 0.25s var(--hc-ease-playful, ease), box-shadow 0.25s ease; }
  .card:hover { transform: rotate(0deg) translateY(-4px); box-shadow: var(--g-shadow-lift); }
  .card:active { transform: rotate(0deg) scale(0.99); }
  .card:focus-visible { outline: 2px solid var(--hc-red); outline-offset: 4px; transform: rotate(0deg); }
  .tape { position: absolute; top: -0.6rem; left: 50%; width: 4.75rem; height: 1.25rem; transform: translateX(-50%) rotate(-3deg); background: color-mix(in srgb, var(--tape) 55%, transparent); border-radius: 2px; z-index: 1; }
  .cover { width: 100%; aspect-ratio: 16 / 9; object-fit: cover; border-radius: var(--g-r-card) var(--g-r-card) 0 0; }
  .body { padding: 1.4rem 1.25rem 1.15rem; display: flex; flex-direction: column; gap: 0.45rem; flex: 1; }
  .kicker { margin: 0; font-size: 0.72rem; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: var(--g-muted); }
  .sep { margin: 0 0.4em; opacity: 0.5; }
  .ext { color: var(--g-red-text); }
  h3 { margin: 0; font-family: var(--g-font-display); font-weight: 400; font-size: 1.45rem; line-height: 1.12; color: var(--g-ink); text-wrap: balance; }
  .desc { margin: 0; font-size: 0.925rem; color: var(--g-muted); line-height: 1.5; }
  /* Plain facts on one line, divided by a rule: no pills */
  .facts { display: flex; flex-wrap: wrap; gap: 0.25rem 0; margin: auto 0 0; padding-top: 0.8rem; border-top: 1px dashed var(--g-rule); font-size: 0.825rem; font-weight: 600; color: var(--sl-color-gray-2); }
  .facts > span + span::before { content: '·'; margin: 0 0.5em; color: var(--g-muted); }
  .level { white-space: nowrap; }
  .dots { margin-right: 0.35em; font-size: 0.6rem; letter-spacing: 0.1em; vertical-align: 0.15em; color: var(--g-red-text); }
  .note { position: absolute; right: 0.9rem; bottom: -0.95rem; margin: 0; padding: 0 0.4rem; transform: rotate(-4deg); font-family: var(--g-font-hand); font-size: 1.15rem; line-height: 1.2; color: var(--g-red-text); background: var(--g-canvas); border-radius: 0.3rem; }

  .empty { padding: 3rem 1rem; text-align: center; color: var(--g-muted); }
  .empty p { margin: 0.25rem 0; }
  .empty .hand { font-family: var(--g-font-hand); font-size: 1.75rem; color: var(--g-red-text); }
  .empty a { color: var(--g-red-text); }
  .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
  @media (max-width: 40rem) {
    .search input { font-size: 1rem; }
    .selects select { flex: 1 1 45%; }
  }
  @media (prefers-reduced-motion: reduce) {
    .card, .card:hover { transform: none; }
  }
</style>
