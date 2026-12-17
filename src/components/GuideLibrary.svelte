<script lang="ts">
  import type { GuideCard } from '../lib/guides';
  import { blurbFor, colorFor, sortTopics } from '../lib/topics';

  type Program = { slug: string; title: string; status: string };
  let {
    guides,
    base = '/',
    fixedYsws = '',
    programs = [],
  }: { guides: GuideCard[]; base?: string; fixedYsws?: string; programs?: Program[] } = $props();

  const uniq = (xs: (string | undefined)[]) => [...new Set(xs.filter(Boolean) as string[])].sort();
  const topics = sortTopics(uniq(guides.flatMap((g) => g.topics)));
  const languages = uniq(guides.flatMap((g) => g.languages));
  const yswsSlugs = uniq(guides.map((g) => g.ysws));
  const programName = (slug: string) => guides.find((g) => g.ysws === slug)?.yswsName ?? slug;
  const levels = ['beginner', 'intermediate', 'advanced'];
  const levelName = (l?: string) => (l ? l[0].toUpperCase() + l.slice(1) : '');
  // Time filters, by the guide's lower estimate in minutes.
  const lengths: Record<string, { label: string; fits: (m: number) => boolean }> = {
    short: { label: 'Under an hour', fits: (m) => m < 60 },
    medium: { label: '1 to 3 hours', fits: (m) => m >= 60 && m <= 180 },
    long: { label: 'Longer', fits: (m) => m > 180 && m < 9999 },
  };

  // Guides with no level go last when sorting easiest first.
  const rank = (g: GuideCard) => (g.difficulty ? levels.indexOf(g.difficulty) : levels.length);

  let q = $state('');
  let topic = $state('');
  let language = $state('');
  let level = $state('');
  let length = $state('');
  let ysws = $state(fixedYsws);
  let sort = $state('az');
  let hideOutdated = $state(false);
  // On phones the filters fold away behind one button, so the guides show sooner.
  let filtersOpen = $state(false);

  // Filters live in the URL, so a filtered list can be shared as a link.
  $effect(() => {
    const p = new URLSearchParams(location.search);
    q = p.get('q') ?? '';
    const askedTopic = p.get('topic') ?? '';
    topic = topics.find((t) => t.toLowerCase() === askedTopic.toLowerCase()) ?? '';
    language = p.get('lang') ?? '';
    // Only a known value counts, so a mistyped link never leaves a row with nothing chosen.
    const askedLevel = (p.get('level') ?? '').toLowerCase();
    level = levels.includes(askedLevel) ? askedLevel : '';
    const askedLength = p.get('time') ?? '';
    length = askedLength in lengths ? askedLength : '';
    if (!fixedYsws) ysws = p.get('ysws') ?? '';
    const askedSort = p.get('sort') ?? '';
    sort = ['az', 'easy', 'short', 'new'].includes(askedSort) ? askedSort : 'az';
  });
  $effect(() => {
    const p = new URLSearchParams();
    if (q) p.set('q', q);
    if (topic) p.set('topic', topic);
    if (language) p.set('lang', language);
    if (level) p.set('level', level);
    if (length) p.set('time', length);
    if (ysws && !fixedYsws) p.set('ysws', ysws);
    if (sort !== 'az') p.set('sort', sort);
    const s = p.toString();
    history.replaceState(null, '', s ? `?${s}` : location.pathname);
    window.dispatchEvent(new Event('guides:urlchange'));
  });

  const filtering = $derived(
    !!(q.trim() || topic || language || level || length || (ysws && !fixedYsws) || hideOutdated || sort !== 'az'),
  );

  const shown = $derived.by(() => {
    const needle = q.trim().toLowerCase();
    const list = guides.filter(
      (g) =>
        (!needle ||
          `${g.title} ${g.description} ${g.topics.join(' ')} ${g.languages.join(' ')} ${g.yswsName ?? ''}`
            .toLowerCase()
            .includes(needle)) &&
        (!topic || g.topics.includes(topic)) &&
        (!language || g.languages.includes(language)) &&
        (!level || g.difficulty === level) &&
        (!length || lengths[length].fits(g.minutes)) &&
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

  // The home page, before anything is filtered: topic tiles, a few beginner guides to start with,
  // the YSWS programs, then every guide in one grid.
  const starters = [...guides]
    .filter((g) => g.difficulty === 'beginner' && !g.href)
    .sort((a, b) => Number(!!b.thumbnail) - Number(!!a.thumbnail) || a.minutes - b.minutes)
    .slice(0, 3);
  const tiles = topics.map((t) => ({
    topic: t,
    color: colorFor(t),
    blurb: blurbFor(t),
    count: guides.filter((g) => g.topics.includes(t)).length,
  }));

  const guideCount = (slug: string) => {
    const n = guides.filter((g) => g.ysws === slug).length;
    return n === 1 ? '1 guide' : `${n} guides`;
  };

  // Picking a topic jumps down to the guides it shows; picking it again shows every topic.
  let results: HTMLElement | undefined = $state();
  const pickTopic = (t: string) => {
    topic = topic === t ? '' : t;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    queueMicrotask(() => results?.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' }));
  };

  const reset = () => {
    q = '';
    topic = '';
    language = '';
    level = '';
    length = '';
    if (!fixedYsws) ysws = '';
    sort = 'az';
    hideOutdated = false;
  };
  const facts = (g: GuideCard) =>
    [levelName(g.difficulty), g.time, !fixedYsws && g.yswsName ? `for ${g.yswsName}` : ''].filter(Boolean);
</script>

{#snippet card(g: GuideCard, big = false)}
  <a class="card" class:big href={g.href ?? `${base}${g.slug}/`} rel={g.href ? 'noopener' : undefined}>
    {#if g.thumbnail}
      <img class="pic" src={g.thumbnail} alt="" loading="lazy" />
    {:else}
      <!-- No picture yet: the topic's color and name, so every card in a row lines up. -->
      <span class="pic ph" style="--c: {colorFor(g.topics[0] ?? '')}" aria-hidden="true">{g.topics[0] ?? 'Guide'}</span>
    {/if}
    <span class="body">
      <span class="title">{g.title}{#if g.href}<span class="ext" aria-hidden="true"> ↗</span><span class="sr-only"> (opens another site)</span>{/if}</span>
      <span class="desc">{g.description}</span>
      <span class="facts">
        {#each facts(g) as f}<span>{f}</span>{/each}
        {#if g.outdated}<span class="stale">needs a fresh check</span>{/if}
      </span>
    </span>
  </a>
{/snippet}

<div class="library not-content" class:program={!!fixedYsws} id="guides">
  <label class="search">
    <span class="sr-only">Search guides</span>
    <svg viewBox="0 0 24 24" aria-hidden="true"
      ><path
        d="M10.5 4a6.5 6.5 0 1 0 4 11.6l4.4 4.4 1.4-1.4-4.4-4.4A6.5 6.5 0 0 0 10.5 4Zm0 2a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9Z"
      /></svg
    >
    <input
      type="search"
      placeholder={fixedYsws ? 'Search these guides' : 'Search for a macropad, a Discord bot, a game…'}
      bind:value={q}
    />
  </label>

  {#if !fixedYsws && tiles.length}
    <section class="topics" aria-labelledby="by-topic">
      <h2 id="by-topic">Pick a topic</h2>
      <ul class="tiles">
        {#each tiles as t (t.topic)}
          <li>
            <button
              type="button"
              class="tile"
              class:on={topic === t.topic}
              style="--c: {t.color}"
              aria-pressed={topic === t.topic}
              onclick={() => pickTopic(t.topic)}
            >
              <span class="tile-top">
                <span class="tile-name">{t.topic}</span>
                <span class="tile-count">{t.count}</span>
              </span>
              {#if t.blurb}<span class="tile-blurb">{t.blurb}</span>{/if}
            </button>
          </li>
        {/each}
      </ul>
    </section>
  {/if}

  {#if !filtering && !fixedYsws}
    {#if starters.length}
      <section class="start" aria-labelledby="start-here">
        <h2 id="start-here">New here? Start with one of these</h2>
        <p class="blurb">Short beginner guides. Each one ends with something you can show your friends.</p>
        <ul class="grid three">
          {#each starters as g (g.slug)}<li>{@render card(g, true)}</li>{/each}
        </ul>
      </section>
    {/if}

    {#if programs.length}
      <section aria-labelledby="from-ysws">
        <h2 id="from-ysws">Guides from YSWS programs</h2>
        <p class="blurb">You Ship, We Ship programs send you something real for what you build. Their guides stay here after a program ends.</p>
        <ul class="programs">
          {#each programs as p (p.slug)}
            <li>
              <a href="{base}ysws/{p.slug}/" data-status={p.status}>
                <span class="state"><span class="dot" aria-hidden="true"></span>{p.status === 'running' ? 'Running now' : p.status === 'upcoming' ? 'Coming soon' : 'Ended'}</span>
                <span class="name">{p.title}</span>
                <span class="count">{guideCount(p.slug)}</span>
              </a>
            </li>
          {/each}
        </ul>
      </section>
    {/if}
  {/if}

  <section class="all" aria-labelledby="all-guides" bind:this={results}>
    <div class="all-head">
      <h2 id="all-guides">
        {#if filtering}{shown.length === 1 ? '1 guide found' : `${shown.length} guides found`}{:else if fixedYsws}{shown.length === 1 ? '1 guide' : `${shown.length} guides`}{:else}All guides{/if}
      </h2>
      {#if topic}<button type="button" class="chip" onclick={() => (topic = '')}>{topic} <span aria-hidden="true">✕</span><span class="sr-only">, show every topic</span></button>{/if}
      {#if filtering}<button type="button" class="reset" onclick={reset}>Clear filters</button>{/if}
      <button type="button" class="filters-toggle" aria-expanded={filtersOpen} aria-controls="guide-filters" onclick={() => (filtersOpen = !filtersOpen)}>
        Filters
      </button>
    </div>

    <div class="toolbar" class:open={filtersOpen} id="guide-filters">
      <select bind:value={level} aria-label="Level">
        <option value="">Any level</option>
        {#each levels as l}<option value={l}>{levelName(l)}</option>{/each}
      </select>
      <select bind:value={length} aria-label="Time">
        <option value="">Any length</option>
        {#each Object.entries(lengths) as [k, v]}<option value={k}>{v.label}</option>{/each}
      </select>
      <select bind:value={language} aria-label="Language or tool">
        <option value="">Any language or tool</option>
        {#each languages as l}<option value={l}>{l}</option>{/each}
      </select>
      {#if !fixedYsws}
        <select bind:value={ysws} aria-label="YSWS program">
          <option value="">Any YSWS program</option>
          {#each yswsSlugs as p}<option value={p}>{programName(p)}</option>{/each}
        </select>
      {/if}
      <select bind:value={sort} aria-label="Sort">
        <option value="az">A to Z</option>
        <option value="easy">Easiest first</option>
        <option value="short">Shortest first</option>
        <option value="new">Recently checked</option>
      </select>
      <label class="toggle"><input type="checkbox" bind:checked={hideOutdated} /> Hide guides that need a check</label>
    </div>

    {#if shown.length}
      <ul class="grid">
        {#each shown as g (g.slug)}<li>{@render card(g)}</li>{/each}
      </ul>
    {:else}
      <div class="empty">
        <p>No guide matches these filters yet.</p>
        <p><a href="{base}contribute/">Write the first one</a> or <button class="reset" onclick={reset}>clear the filters</button>.</p>
      </div>
    {/if}
  </section>
</div>
<style>
  .library { margin-top: 2.5rem; scroll-margin-top: 5rem; }
  .program { margin-top: 1rem; }

  /* Search: one wide pill */
  .search {
    display: flex; align-items: center; gap: 0.75rem; padding: 0 1.25rem;
    border-radius: 999px; background: var(--g-paper); border: 1.5px solid var(--g-rule-strong);
    transition: border-color 0.15s ease, box-shadow 0.15s ease;
  }
  .search:hover { border-color: var(--g-muted); }
  .search:focus-within { border-color: var(--hc-red); box-shadow: 0 0 0 3px color-mix(in srgb, var(--hc-red) 18%, transparent); }
  .search svg { width: 1.2rem; fill: var(--g-muted); flex: none; }
  .search input { flex: 1; min-width: 0; border: 0; background: none; padding: 0.95rem 0; font: inherit; font-size: 1.0625rem; color: var(--g-ink); outline: none; }
  .search input::placeholder { color: var(--g-muted); }

  section { margin-top: 3.5rem; scroll-margin-top: 5rem; }
  h2 { margin: 0; font-size: 1.75rem; font-weight: 700; line-height: 1.15; letter-spacing: -0.01em; color: var(--g-ink); }
  .blurb { margin: 0.35rem 0 1.25rem; max-width: 44rem; color: var(--g-muted); font-size: 1.05rem; }

  /* Topic tiles: one Hack Club color each, the count in the corner */
  .topics { margin-top: 2.5rem; }
  .topics h2 { margin-bottom: 1rem; }
  .tiles { list-style: none; padding: 0; margin: 0; display: grid; gap: 0.75rem; grid-template-columns: repeat(auto-fill, minmax(10.5rem, 1fr)); }
  .tiles li { display: flex; margin: 0; }
  .tile {
    display: flex; flex-direction: column; gap: 0.4rem; width: 100%; padding: 0.95rem 1rem 1rem; text-align: left;
    font: inherit; color: var(--g-ink); cursor: pointer; border-radius: var(--hc-radius-lg);
    background: color-mix(in srgb, var(--c) 9%, var(--g-paper));
    border: 1.5px solid color-mix(in srgb, var(--c) 22%, transparent);
    border-top: 5px solid var(--c);
    transition: transform 0.18s ease, border-color 0.15s ease, background 0.15s ease;
  }
  .tile:hover { transform: translateY(-2px); border-color: var(--c); }
  .tile:focus-visible { outline: 2px solid var(--hc-red); outline-offset: 3px; }
  .tile.on { background: var(--c); border-color: var(--c); color: #fff; }
  .tile-top { display: flex; align-items: baseline; justify-content: space-between; gap: 0.5rem; }
  .tile-name { font-size: 1.15rem; font-weight: 700; }
  .tile-count { font-size: 0.85rem; font-weight: 700; color: var(--g-muted); }
  .tile-blurb { font-size: 0.85rem; line-height: 1.4; color: var(--g-muted); }
  .tile.on .tile-count, .tile.on .tile-blurb { color: rgb(255 255 255 / 0.85); }

  /* The starter box */
  .start { padding: 1.75rem; border-radius: var(--hc-radius-card); background: var(--g-start-bg); }
  .start h2 { font-size: 1.6rem; }

  /* YSWS programs: small cards with their status on top */
  .programs { list-style: none; padding: 0; margin: 0; display: grid; gap: 0.75rem; grid-template-columns: repeat(auto-fill, minmax(13rem, 1fr)); }
  .programs li { display: flex; margin: 0; }
  .programs a {
    display: flex; flex-direction: column; gap: 0.2rem; width: 100%; padding: 0.95rem 1.1rem; border-radius: var(--hc-radius-lg);
    background: var(--g-paper); box-shadow: var(--g-card-shadow); text-decoration: none; color: var(--g-ink);
    transition: transform 0.18s ease, box-shadow 0.18s ease;
  }
  .programs a:hover { transform: translateY(-2px); box-shadow: var(--g-card-shadow-hover); }
  .programs a:focus-visible { outline: 2px solid var(--hc-red); outline-offset: 3px; }
  .state { display: flex; align-items: center; gap: 0.45rem; font-size: 0.78rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; color: var(--g-muted); }
  .name { font-size: 1.2rem; font-weight: 700; }
  .count { font-size: 0.875rem; color: var(--g-muted); }
  .dot { width: 0.55rem; height: 0.55rem; border-radius: 50%; background: var(--hc-gray); flex: none; }
  [data-status='running'] .dot { background: var(--hc-green); box-shadow: 0 0 0 3px color-mix(in srgb, var(--hc-green) 25%, transparent); }
  [data-status='running'] .state { color: var(--hc-green); }
  [data-status='upcoming'] .dot { background: var(--hc-orange); }

  /* Every guide: a heading, one compact row of filters, then the grid */
  .program .all { margin-top: 1.5rem; }
  /* A program page already has its own Guides heading, so the count stays small there */
  .program .all-head h2 { font-size: 1rem; font-weight: 700; color: var(--g-muted); }
  .all-head { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem 1rem; }
  .chip {
    display: inline-flex; align-items: center; gap: 0.4rem; padding: 0.3rem 0.8rem; border-radius: 999px; border: 0;
    background: var(--hc-red); color: #fff; font: inherit; font-size: 0.9rem; font-weight: 700; cursor: pointer;
  }
  .reset { font: inherit; font-size: 0.9rem; font-weight: 600; border: 0; padding: 0; background: none; color: var(--g-red-text); text-decoration: underline; text-underline-offset: 0.2em; cursor: pointer; }
  .toolbar { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem; margin: 1rem 0 1.5rem; }
  select {
    font: inherit; font-size: 0.875rem; font-weight: 600; padding: 0.45rem 2rem 0.45rem 0.9rem;
    border: 1.5px solid var(--g-rule-strong); border-radius: 999px;
    background: var(--g-paper) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%238492a6'%3E%3Cpath d='M7 10l5 5 5-5z'/%3E%3C/svg%3E") no-repeat right 0.6rem center / 1rem;
    color: var(--g-ink); appearance: none; cursor: pointer;
  }
  select:hover { border-color: var(--g-muted); }
  select option { background: var(--g-paper); color: var(--g-ink); }
  .toggle { display: flex; gap: 0.4rem; align-items: center; margin-left: auto; font-size: 0.875rem; color: var(--g-muted); cursor: pointer; }
  .toggle input { accent-color: var(--hc-red); }
  select:focus-visible, .reset:focus-visible, .chip:focus-visible { outline: 2px solid var(--hc-red); outline-offset: 2px; }

  .grid { list-style: none; padding: 0; margin: 0; display: grid; gap: 1.25rem; grid-template-columns: repeat(auto-fill, minmax(15.5rem, 1fr)); }
  .grid.three { grid-template-columns: repeat(auto-fill, minmax(17rem, 1fr)); }
  .grid li { display: flex; margin: 0; }

  /* Cards lead with a picture of what you'll build */
  .card {
    display: flex; flex-direction: column; width: 100%; overflow: hidden; border-radius: var(--hc-radius-lg);
    background: var(--g-paper); box-shadow: var(--g-card-shadow); text-decoration: none; color: inherit;
    transition: transform 0.18s ease, box-shadow 0.18s ease;
  }
  .card:hover { transform: translateY(-3px); box-shadow: var(--g-card-shadow-hover); }
  .card:focus-visible { outline: 2px solid var(--hc-red); outline-offset: 3px; }
  .pic { display: block; width: 100%; aspect-ratio: 16 / 10; object-fit: cover; background: var(--g-fill); }
  .pic.ph {
    display: grid; place-items: center; font-size: 1.6rem; font-weight: 700; letter-spacing: -0.01em;
    color: color-mix(in srgb, var(--c) 75%, var(--g-ink)); background: color-mix(in srgb, var(--c) 14%, var(--g-paper));
  }
  .body { display: flex; flex-direction: column; gap: 0.35rem; flex: 1; padding: 1rem 1.1rem 1.05rem; }
  .title { font-size: 1.125rem; font-weight: 700; line-height: 1.25; color: var(--g-ink); text-wrap: balance; }
  .big .title { font-size: 1.3rem; }
  .ext { color: var(--g-red-text); }
  .desc { font-size: 0.925rem; line-height: 1.45; color: var(--g-muted); }
  .facts { display: flex; flex-wrap: wrap; gap: 0.15rem 0; margin-top: auto; padding-top: 0.5rem; font-size: 0.825rem; font-weight: 600; color: var(--g-soft); }
  .facts > span + span::before { content: '·'; margin: 0 0.45em; color: var(--g-muted); }
  .facts > .stale { flex-basis: 100%; color: var(--g-warn); }
  .facts > .stale::before { content: none; }

  .empty { padding: 3rem 1rem; text-align: center; color: var(--g-muted); }
  .empty p { margin: 0.25rem 0; }
  .empty a { color: var(--g-red-text); font-weight: 600; }
  .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }

  .filters-toggle { display: none; }
  @media (max-width: 40rem) {
    .filters-toggle {
      display: block; margin-left: auto; padding: 0.35rem 1rem; border-radius: 999px;
      border: 1.5px solid var(--g-rule-strong); background: none; font: inherit; font-size: 0.875rem; font-weight: 600; color: var(--g-ink); cursor: pointer;
    }
    .filters-toggle[aria-expanded='true'] { border-color: var(--hc-red); color: var(--g-red-text); }
    .toolbar:not(.open) { display: none; }
    .toolbar:not(.open) + .grid, .toolbar:not(.open) + .empty { margin-top: 1rem; }
    .toolbar select { flex: 1 1 45%; }
    .toggle { margin-left: 0; }
    .search input { font-size: 1rem; }
    .tiles { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.6rem; }
    .tile-blurb { display: none; }
    .start { padding: 1.25rem; }
    /* The three starters slide sideways on a phone, so the page stays short */
    .grid.three { display: flex; overflow-x: auto; scroll-snap-type: x mandatory; gap: 0.75rem; margin: 0 -1.25rem; padding: 0.25rem 1.25rem 0.75rem; }
    .grid.three li { flex: 0 0 80%; scroll-snap-align: start; }
    .programs { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    section { margin-top: 2.75rem; }
    h2 { font-size: 1.5rem; }
  }
  @media (prefers-reduced-motion: reduce) {
    .card, .card:hover, .programs a, .programs a:hover, .tile, .tile:hover { transform: none; }
  }
</style>
