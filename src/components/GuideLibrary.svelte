<script lang="ts">
  import type { GuideCard } from '../lib/guides';
  import { blurbFor, sortTopics } from '../lib/topics';

  type Program = { slug: string; title: string; status: string };
  let {
    guides,
    base = '/',
    fixedYsws = '',
    programs = [],
  }: { guides: GuideCard[]; base?: string; fixedYsws?: string; programs?: Program[] } = $props();

  // A topic like "Game Dev" has a space, which would break an id and aria-labelledby.
  const topicId = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-');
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

  // The home page, before anything is filtered: a few beginner guides to start with,
  // then one section per topic. A guide sits under its first topic only.
  const starters = [...guides]
    .filter((g) => g.difficulty === 'beginner' && !g.href)
    .sort((a, b) => Number(!!b.thumbnail) - Number(!!a.thumbnail) || a.minutes - b.minutes)
    .slice(0, 3);
  const sections = topics
    .map((t) => ({
      topic: t,
      blurb: blurbFor(t),
      items: guides
        .filter((g) => g.topics[0] === t)
        .sort((a, b) => rank(a) - rank(b) || a.title.localeCompare(b.title)),
    }))
    .filter((s) => s.items.length);
  const noTopic = guides.filter((g) => !g.topics.length);

  // Each row of choices is a radio group: arrow keys move inside it, Tab enters and leaves it once.
  const rowKeys = (options: string[], get: () => string, set: (v: string) => void) => (e: KeyboardEvent) => {
    const steps: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
    const step = steps[e.key];
    const jump = e.key === 'Home' ? 0 : e.key === 'End' ? options.length - 1 : undefined;
    if (step === undefined && jump === undefined) return;
    e.preventDefault();
    const i = jump ?? (options.indexOf(get()) + step + options.length) % options.length;
    set(options[i]);
    const group = e.currentTarget as HTMLElement;
    queueMicrotask(() => (group.querySelectorAll('button')[i] as HTMLButtonElement | undefined)?.focus());
  };
  const topicOptions = ['', ...topics];
  const levelOptions = ['', ...levels];
  const lengthOptions = ['', ...Object.keys(lengths)];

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

{#snippet choices(label: string, options: string[], names: (v: string) => string, get: () => string, set: (v: string) => void)}
  <div class="row">
    <span class="row-label" aria-hidden="true">{label}</span>
    <div class="choices" role="radiogroup" aria-label={label} tabindex="-1" onkeydown={rowKeys(options, get, set)}>
      {#each options as o}
        <button
          type="button"
          role="radio"
          aria-checked={get() === o}
          tabindex={get() === o ? 0 : -1}
          class:on={get() === o}
          onclick={() => set(o)}>{names(o)}</button
        >
      {/each}
    </div>
  </div>
{/snippet}

<div class="library not-content" class:program={!!fixedYsws}>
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

  <button type="button" class="filters-toggle" aria-expanded={filtersOpen} aria-controls="guide-filters" onclick={() => (filtersOpen = !filtersOpen)}>
    Filters{#if filtering} (on){/if}
  </button>
  <div class="filters" class:open={filtersOpen} id="guide-filters">
    {#if !fixedYsws}
      {@render choices('Topic', topicOptions, (o) => o || 'All', () => topic, (v) => (topic = v))}
    {/if}
    {@render choices('Level', levelOptions, (o) => (o ? levelName(o) : 'Any'), () => level, (v) => (level = v))}
    {@render choices('Time', lengthOptions, (o) => (o ? lengths[o].label : 'Any'), () => length, (v) => (length = v))}
    <div class="row more">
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
  </div>

  {#if filtering || fixedYsws}
    <div class="found">
      <p>{shown.length === 1 ? '1 guide found' : `${shown.length} guides found`}</p>
      {#if filtering}<button class="reset" onclick={reset}>Clear filters</button>{/if}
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
  {:else}
    {#if starters.length}
      <section class="start" aria-labelledby="start-here">
        <h2 id="start-here">New here? Start with one of these</h2>
        <p class="blurb">Short beginner guides. Each one ends with something you can show your friends.</p>
        <ul class="grid three">
          {#each starters as g (g.slug)}<li>{@render card(g, true)}</li>{/each}
        </ul>
      </section>
    {/if}

    {#each sections as s (s.topic)}
      <section aria-labelledby="topic-{topicId(s.topic)}">
        <div class="topic-head">
          <h2 id="topic-{topicId(s.topic)}">{s.topic}</h2>
          {#if s.items.length > 1}<button class="see-all" onclick={() => (topic = s.topic)}>All {s.topic} guides →</button>{/if}
        </div>
        {#if s.blurb}<p class="blurb">{s.blurb}</p>{/if}
        <ul class="grid">
          {#each s.items as g (g.slug)}<li>{@render card(g)}</li>{/each}
        </ul>
      </section>
    {/each}

    {#if noTopic.length}
      <section aria-labelledby="topic-more">
        <h2 id="topic-more">More guides</h2>
        <ul class="grid">
          {#each noTopic as g (g.slug)}<li>{@render card(g)}</li>{/each}
        </ul>
      </section>
    {/if}

    {#if programs.length}
      <section aria-labelledby="from-ysws">
        <h2 id="from-ysws">Guides from YSWS programs</h2>
        <p class="blurb">Every program's guides stay here after the program ends.</p>
        <ul class="programs">
          {#each programs as p (p.slug)}
            <li>
              <a href="{base}ysws/{p.slug}/">
                <span class="dot" data-status={p.status} aria-hidden="true"></span>
                <span class="name">{p.title}</span>
                <span class="state">{p.status === 'running' ? 'Running now' : p.status === 'upcoming' ? 'Coming soon' : 'Ended'}</span>
              </a>
            </li>
          {/each}
        </ul>
      </section>
    {/if}
  {/if}
</div>

<style>
  .library { margin-top: 2rem; }
  .program { margin-top: 1rem; }

  /* Search: one big pill */
  .search {
    display: flex; align-items: center; gap: 0.75rem; max-width: 40rem; margin: 0 auto; padding: 0 1.25rem;
    border-radius: 999px; background: var(--g-paper); border: 1.5px solid var(--g-rule-strong);
    transition: border-color 0.15s ease, box-shadow 0.15s ease;
  }
  .program .search { margin: 0; max-width: none; }
  .search:hover { border-color: var(--g-muted); }
  .search:focus-within { border-color: var(--hc-red); box-shadow: 0 0 0 3px color-mix(in srgb, var(--hc-red) 18%, transparent); }
  .search svg { width: 1.2rem; fill: var(--g-muted); flex: none; }
  .search input { flex: 1; min-width: 0; border: 0; background: none; padding: 0.95rem 0; font: inherit; font-size: 1.0625rem; color: var(--g-ink); outline: none; }
  .search input::placeholder { color: var(--g-muted); }

  /* Filters: plain words in rows, the chosen one in red */
  .filters { display: grid; gap: 0.4rem; margin: 1.25rem 0 0; padding: 0.9rem 1.1rem; border-radius: var(--hc-radius-lg); background: var(--g-sunken); }
  .row { display: flex; flex-wrap: wrap; align-items: center; gap: 0.25rem 0.75rem; }
  .row-label { width: 3.25rem; flex: none; font-size: 0.8rem; font-weight: 700; color: var(--g-muted); }
  .choices { display: flex; flex-wrap: wrap; gap: 0.15rem; }
  .choices button {
    font: inherit; font-size: 0.95rem; font-weight: 600; border: 0; background: none; color: var(--g-muted);
    padding: 0.3rem 0.65rem; border-radius: 999px; cursor: pointer; transition: color 0.12s ease, background 0.12s ease;
  }
  .choices button:hover { color: var(--g-ink); background: var(--g-fill); }
  .choices button.on { color: #fff; background: var(--hc-red); }
  .more { gap: 0.5rem; padding-top: 0.6rem; margin-top: 0.2rem; border-top: 1px solid var(--g-rule); }
  select {
    font: inherit; font-size: 0.875rem; font-weight: 600; padding: 0.4rem 2rem 0.4rem 0.85rem;
    border: 1.5px solid var(--g-rule-strong); border-radius: 999px;
    background: var(--g-paper) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%238492a6'%3E%3Cpath d='M7 10l5 5 5-5z'/%3E%3C/svg%3E") no-repeat right 0.6rem center / 1rem;
    color: var(--g-ink); appearance: none; cursor: pointer;
  }
  select:hover { border-color: var(--g-muted); }
  select option { background: var(--g-paper); color: var(--g-ink); }
  .toggle { display: flex; gap: 0.4rem; align-items: center; margin-left: auto; font-size: 0.875rem; color: var(--g-muted); cursor: pointer; }
  .toggle input { accent-color: var(--hc-red); }
  .choices button:focus-visible, select:focus-visible, .reset:focus-visible, .see-all:focus-visible { outline: 2px solid var(--hc-red); outline-offset: 2px; }

  .found { display: flex; align-items: baseline; gap: 1rem; margin: 2rem 0 1rem; }
  .found p { margin: 0; font-weight: 700; color: var(--g-ink); }
  .reset { font: inherit; font-size: 0.9rem; font-weight: 600; border: 0; padding: 0; background: none; color: var(--g-red-text); text-decoration: underline; text-underline-offset: 0.2em; cursor: pointer; }

  /* One section per topic */
  section { margin-top: 3.5rem; }
  h2 { margin: 0; font-size: 1.75rem; font-weight: 700; line-height: 1.15; letter-spacing: -0.01em; color: var(--g-ink); }
  .blurb { margin: 0.35rem 0 1.25rem; color: var(--g-muted); font-size: 1.05rem; }
  .topic-head { display: flex; align-items: baseline; justify-content: space-between; gap: 1rem; }
  .see-all { font: inherit; font-size: 0.95rem; font-weight: 600; border: 0; padding: 0; background: none; color: var(--g-red-text); cursor: pointer; white-space: nowrap; }
  .see-all:hover { text-decoration: underline; text-underline-offset: 0.2em; }

  /* The starter box */
  .start { margin-top: 2.5rem; padding: 1.75rem; border-radius: var(--hc-radius-card); background: var(--g-start-bg); }
  .start h2 { font-size: 1.6rem; }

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
  .body { display: flex; flex-direction: column; gap: 0.35rem; flex: 1; padding: 1rem 1.1rem 1.05rem; }
  .title { font-size: 1.125rem; font-weight: 700; line-height: 1.25; color: var(--g-ink); text-wrap: balance; }
  .big .title { font-size: 1.3rem; }
  .ext { color: var(--g-red-text); }
  .desc { font-size: 0.925rem; line-height: 1.45; color: var(--g-muted); }
  .facts { display: flex; flex-wrap: wrap; gap: 0.15rem 0; margin-top: auto; padding-top: 0.5rem; font-size: 0.825rem; font-weight: 600; color: var(--g-soft); }
  .facts > span + span::before { content: '·'; margin: 0 0.45em; color: var(--g-muted); }
  .stale { color: var(--g-warn); }

  /* YSWS programs as a short list with a status dot */
  .programs { list-style: none; padding: 0; margin: 0; display: grid; gap: 0.75rem; grid-template-columns: repeat(auto-fill, minmax(14rem, 1fr)); }
  .programs li { margin: 0; }
  .programs a {
    display: flex; align-items: center; gap: 0.6rem; padding: 0.85rem 1rem; border-radius: var(--hc-radius-lg);
    background: var(--g-paper); box-shadow: var(--g-card-shadow); text-decoration: none; color: var(--g-ink);
    transition: transform 0.18s ease, box-shadow 0.18s ease;
  }
  .programs a:hover { transform: translateY(-2px); box-shadow: var(--g-card-shadow-hover); }
  .name { font-weight: 700; }
  .state { margin-left: auto; font-size: 0.8rem; color: var(--g-muted); }
  .dot { width: 0.55rem; height: 0.55rem; border-radius: 50%; background: var(--hc-gray); flex: none; }
  .dot[data-status='running'] { background: var(--hc-green); box-shadow: 0 0 0 3px color-mix(in srgb, var(--hc-green) 25%, transparent); }
  .dot[data-status='upcoming'] { background: var(--hc-orange); }

  .empty { padding: 3rem 1rem; text-align: center; color: var(--g-muted); }
  .empty p { margin: 0.25rem 0; }
  .empty a { color: var(--g-red-text); font-weight: 600; }
  .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }

  .filters-toggle { display: none; }
  @media (max-width: 40rem) {
    .filters-toggle {
      display: block; margin: 0.75rem auto 0; padding: 0.45rem 1.1rem; border-radius: 999px;
      border: 1.5px solid var(--g-rule-strong); background: none; font: inherit; font-size: 0.9rem; font-weight: 600; color: var(--g-ink); cursor: pointer;
    }
    .filters-toggle[aria-expanded='true'] { border-color: var(--hc-red); color: var(--g-red-text); }
    .filters:not(.open) { display: none; }
    .search input { font-size: 1rem; }
    .filters { padding: 0.85rem; }
    .row-label { width: 100%; }
    .more select { flex: 1 1 45%; }
    .toggle { margin-left: 0; }
    .start { padding: 1.25rem; }
    section { margin-top: 2.75rem; }
  }
  @media (prefers-reduced-motion: reduce) {
    .card, .card:hover, .programs a, .programs a:hover { transform: none; }
  }
</style>
