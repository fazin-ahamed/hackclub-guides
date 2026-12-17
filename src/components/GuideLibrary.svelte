<script lang="ts">
  import type { GuideCard, Program } from '../lib/guides';
  import { colorFor, sortTopics } from '../lib/topics';
  // Kubai line icons (https://icons.kubai.design, MIT). They move when their row or card is hovered.
  import {
    ArrowRight, ArrowUpRight, BookOpen, Bot, ChevronDown, CircleCheck, Cpu, Cube, FlagTriangleRight, Gamepad, Globe,
    Hourglass, Live, Play, Search, Sparkles, SquareTerminal, Users,
  } from 'kubai-icons-svelte/line';
  import { readAll, type GuideProgress } from '../lib/progress';

  // One icon per topic, for the tabs and for guides that have no picture yet. A topic not listed here gets the book.
  const topicIcons: Record<string, typeof Globe> = {
    web: Globe, games: Gamepad, hardware: Cpu, cad: Cube, bots: Bot, terminal: SquareTerminal, ai: Sparkles, clubs: Users,
  };
  const iconFor = (t: string) => topicIcons[t.toLowerCase()] ?? BookOpen;
  // Program status: on air while it runs, a finish flag once it ends, an hourglass before it starts.
  const statusOf = {
    running: { icon: Live, text: 'Running now' },
    upcoming: { icon: Hourglass, text: 'Coming soon' },
    ended: { icon: FlagTriangleRight, text: 'Ended' },
  } as const;

  let {
    guides,
    base = '/',
    fixedYsws = '',
    programs = [],
  }: { guides: GuideCard[]; base?: string; fixedYsws?: string; programs?: Program[] } = $props();

  // A phone shows a shorter search hint, so it isn't cut off.
  let narrow = $state(false);
  $effect(() => {
    const mq = matchMedia('(max-width: 30rem)');
    const set = () => (narrow = mq.matches);
    set();
    mq.addEventListener('change', set);
    return () => mq.removeEventListener('change', set);
  });

  const uniq = (xs: (string | undefined)[]) => [...new Set(xs.filter(Boolean) as string[])].sort();
  const topics = sortTopics(uniq(guides.flatMap((g) => g.topics)));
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
    !!(q.trim() || topic || language || level || length || (ysws && !fixedYsws) || sort !== 'az'),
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
        (!ysws || g.ysws === ysws),
    );
    const order: Record<string, (a: GuideCard, b: GuideCard) => number> = {
      az: (a, b) => a.title.localeCompare(b.title),
      new: (a, b) => (b.lastChecked ?? '').localeCompare(a.lastChecked ?? ''),
      short: (a, b) => a.minutes - b.minutes,
      easy: (a, b) => rank(a) - rank(b),
    };
    return [...list].sort(order[sort] ?? order.az);
  });

  // The home page, before anything is filtered: three beginner guides to start with,
  // the YSWS programs, then every guide as one list with topic tabs on top.
  const starters = [...guides]
    .filter((g) => g.difficulty === 'beginner' && !g.href)
    .sort((a, b) => Number(!!b.thumbnail) - Number(!!a.thumbnail) || a.minutes - b.minutes)
    .slice(0, 3);
  const tabs = topics.map((t) => ({ topic: t, color: colorFor(t), count: guides.filter((g) => g.topics.includes(t)).length }));

  const reset = () => {
    q = '';
    topic = '';
    language = '';
    level = '';
    length = '';
    if (!fixedYsws) ysws = '';
    sort = 'az';
  };
  // Progress saved in this browser by the guide pages: guides you started come back first, and every
  // row shows how far you got. It's read after the page loads, so the built page stays the same for everyone.
  let progress = $state<Record<string, GuideProgress>>({});
  $effect(() => {
    const load = () => (progress = readAll());
    load();
    addEventListener('guides:progress', load);
    addEventListener('storage', load);
    return () => {
      removeEventListener('guides:progress', load);
      removeEventListener('storage', load);
    };
  });
  const bySlug = new Map(guides.map((g) => [g.slug, g]));
  const doneOf = (p: GuideProgress) => Math.min(p.done.length, p.total);
  const resume = $derived(
    Object.entries(progress)
      .filter(([id, p]) => bySlug.has(id) && p.total > 0 && doneOf(p) < p.total)
      .sort((a, b) => b[1].at - a[1].at)
      .slice(0, 3)
      .map(([id, p]) => ({ g: bySlug.get(id)!, p })),
  );

  // A long list shows a page at a time; any change to the filters starts again from the top.
  const PAGE = 24;
  let limit = $state(PAGE);
  $effect(() => {
    void [q, topic, language, level, length, ysws, sort];
    limit = PAGE;
  });
  const visible = $derived(shown.slice(0, limit));

  const facts = (g: GuideCard) =>
    [levelName(g.difficulty), g.time].filter(Boolean);
</script>

{#snippet thumb(g: GuideCard)}
  {#if g.thumbnail}
    <img class="pic" src={g.thumbnail} alt="" loading="lazy" />
  {:else}
    {@const Topic = iconFor(g.topics[0] ?? '')}
    <!-- No picture yet: the topic's icon, color and name, so the rows still line up. -->
    <span class="pic ph" style="--c: {colorFor(g.topics[0] ?? '')}" aria-hidden="true"><Topic size={28} strokeWidth={1.8} trigger="parent" /><span>{g.topics[0] ?? 'Guide'}</span></span>
  {/if}
{/snippet}

{#snippet mark(p: NonNullable<GuideCard['program']>)}
  <span class="mark" title="A {p.name} guide">{#if p.icon}<span class="ic" style="--plate: {p.color}"><img src={p.icon} alt="" /></span>{/if}{p.name}</span>
{/snippet}

<!-- One quiet line under a guide: level, time and the program it was made for. -->
{#snippet sub(g: GuideCard, withProgram = true)}
  <span class="sub">
    {#each facts(g) as f}<span>{f}</span>{/each}
    {#if withProgram && g.program}{@render mark(g.program)}{/if}
  </span>
{/snippet}

{#snippet ext(g: GuideCard)}
  {#if g.href}<span class="ext" aria-hidden="true"><ArrowUpRight size={15} strokeWidth={2.2} trigger="auto" /></span><span class="sr-only"> (opens another site)</span>{/if}
{/snippet}

<div class="library not-content" class:program={!!fixedYsws} id="guides">
  <label class="search">
    <span class="sr-only">Search guides</span>
    <Search size={19} trigger="parent" />
    <input
      type="search"
      placeholder={fixedYsws ? 'Search these guides' : narrow ? 'Search guides' : 'Search for a macropad, a Discord bot, a game…'}
      bind:value={q}
    />
  </label>

  {#if !filtering && !fixedYsws}
    {#if resume.length}
      <section aria-labelledby="keep-going">
        <h2 id="keep-going">Pick up where you left off</h2>
        <ul class="resume">
          {#each resume as { g, p } (g.slug)}
            <li>
              <a class="rcard" href="{base}{g.slug}/{p.last ? '#' + p.last : ''}">
                {@render thumb(g)}
                <span class="rbody">
                  <span class="title">{g.title}</span>
                  <span class="meter" role="progressbar" aria-label="Steps done" aria-valuemin="0" aria-valuemax={p.total} aria-valuenow={doneOf(p)}>
                    <i style="width: {(doneOf(p) / p.total) * 100}%"></i>
                  </span>
                  <span class="rsub">
                    <span>{doneOf(p) === 0 ? `${p.total} steps` : `${doneOf(p)} of ${p.total} steps done`}</span>
                    <span class="go"><Play size={14} strokeWidth={2.4} trigger="parent" />{doneOf(p) === 0 ? 'Start' : 'Continue'}</span>
                  </span>
                </span>
              </a>
            </li>
          {/each}
        </ul>
      </section>
    {/if}

    {#if starters.length}
      <section aria-labelledby="start-here">
        <h2 id="start-here">Never built anything? Start here</h2>
        <ul class="starters">
          {#each starters as g (g.slug)}
            <li>
              <a class="starter" href="{base}{g.slug}/">
                {@render thumb(g)}
                <span class="title">{g.title}</span>
                <span class="desc">{g.description}</span>
                {@render sub(g)}
              </a>
            </li>
          {/each}
        </ul>
      </section>
    {/if}

    {#if programs.length}
      <section aria-labelledby="from-ysws" id="programs">
        <h2 id="from-ysws">YSWS programs</h2>
        <p class="blurb">You Ship, We Ship programs send you something real for what you build. Their guides stay here after a program ends.</p>
        <ul class="programs">
          {#each programs as p (p.slug)}
            {@const s = statusOf[p.status] ?? statusOf.ended}
            <li>
              <a class="pcard" href="{base}ysws/{p.slug}/" data-status={p.status}>
                <span class="stage" style="--plate: {p.color}">
                  {#if p.logo}<img src={p.logo} alt="" />{:else}<span class="word">{#if p.icon}<img src={p.icon} alt="" />{/if}{p.name}</span>{/if}
                </span>
                <span class="pbody">
                  <span class="ptop">
                    <span class="name">{p.name}</span>
                    <span class="state"><s.icon size={16} strokeWidth={2.2} trigger="auto" />{s.text}</span>
                  </span>
                  {#if p.description}<span class="pdesc">{p.description}</span>{/if}
                  <span class="count">{p.guides === 1 ? '1 guide' : `${p.guides} guides`} <ArrowRight size={15} strokeWidth={2.2} trigger="auto" /></span>
                </span>
              </a>
            </li>
          {/each}
        </ul>
      </section>
    {/if}
  {/if}

  <section class="all" aria-labelledby="all-guides">
    <div class="all-head">
      <h2 id="all-guides">
        {#if filtering}{shown.length === 1 ? '1 guide found' : `${shown.length} guides found`}{:else if fixedYsws}{shown.length === 1 ? '1 guide' : `${shown.length} guides`}{:else}All guides{/if}
      </h2>
      {#if filtering}<button type="button" class="reset" onclick={reset}>Clear filters</button>{/if}
      <button type="button" class="filters-toggle" aria-expanded={filtersOpen} aria-controls="guide-filters" onclick={() => (filtersOpen = !filtersOpen)}>
        Filters
      </button>
    </div>

    {#if !fixedYsws && tabs.length > 1}
      <div class="tabs" role="group" aria-label="Topic">
        <button type="button" class:on={!topic} aria-pressed={!topic} onclick={() => (topic = '')}>All <span class="n">{guides.length}</span></button>
        {#each tabs as t (t.topic)}
          {@const Topic = iconFor(t.topic)}
          <button type="button" class:on={topic === t.topic} aria-pressed={topic === t.topic} style="--c: {t.color}" onclick={() => (topic = topic === t.topic ? '' : t.topic)}>
            <span class="ti" aria-hidden="true"><Topic size={17} strokeWidth={2} trigger="parent" /></span>{t.topic} <span class="n">{t.count}</span>
          </button>
        {/each}
      </div>
    {/if}

    <div class="toolbar" class:open={filtersOpen} id="guide-filters">
      <select bind:value={level} aria-label="Level">
        <option value="">Any level</option>
        {#each levels as l}<option value={l}>{levelName(l)}</option>{/each}
      </select>
      <select bind:value={length} aria-label="Time">
        <option value="">Any length</option>
        {#each Object.entries(lengths) as [k, v]}<option value={k}>{v.label}</option>{/each}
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
    </div>

    {#if shown.length}
      <ul class="rows">
        {#each visible as g (g.slug)}
          {@const p = progress[g.slug]}
          <li>
            <a class="row" href={g.href ?? `${base}${g.slug}/`} rel={g.href ? 'noopener' : undefined}>
              {@render thumb(g)}
              <span class="main">
                <span class="title">{g.title}{@render ext(g)}</span>
                <span class="desc">{g.description}</span>
                {@render sub(g, !fixedYsws)}
              </span>
              {#if p && p.total && doneOf(p) === p.total}
                <span class="mine done"><CircleCheck size={16} strokeWidth={2.4} trigger="parent" />Done</span>
              {:else if p && doneOf(p) > 0}
                <span class="mine" title="{doneOf(p)} of {p.total} steps done">{doneOf(p)}/{p.total}</span>
              {/if}
            </a>
          </li>
        {/each}
      </ul>
      {#if shown.length > limit}
        <button type="button" class="more" onclick={() => (limit += PAGE)}>
          Show {Math.min(PAGE, shown.length - limit)} more <span class="n">{shown.length - limit} left</span>
          <ChevronDown size={17} strokeWidth={2.2} trigger="parent" />
        </button>
      {/if}
    {:else}
      <div class="empty">
        <p>No guide matches these filters yet.</p>
        <p><a href="{base}contribute/">Write the first one</a> or <button class="reset" onclick={reset}>clear the filters</button>.</p>
      </div>
    {/if}
  </section>
</div>

<style>
  .library { margin-top: 1.75rem; scroll-margin-top: 5rem; }
  .program { margin-top: 1rem; }

  /* Search: one wide pill */
  .search {
    display: flex; align-items: center; gap: 0.75rem; padding: 0 1.25rem;
    border-radius: 999px; background: var(--g-paper); border: 1.5px solid var(--g-rule-strong);
    transition: border-color 0.15s ease, box-shadow 0.15s ease;
  }
  .search:hover { border-color: var(--g-muted); }
  .search:focus-within { border-color: var(--hc-red); box-shadow: 0 0 0 3px color-mix(in srgb, var(--hc-red) 18%, transparent); }
  .search :global(svg) { color: var(--g-muted); flex: none; }
  .search input { flex: 1; min-width: 0; border: 0; background: none; padding: 0.9rem 0; font: inherit; font-size: 1.0625rem; color: var(--g-ink); outline: none; }
  .search input::placeholder { color: var(--g-muted); }

  section { margin-top: 3.25rem; scroll-margin-top: 5rem; }
  h2 { margin: 0; font-size: 1.5rem; font-weight: 700; line-height: 1.2; letter-spacing: -0.01em; color: var(--g-ink); }
  .blurb { margin: 0.3rem 0 0; max-width: 42rem; color: var(--g-muted); font-size: 1rem; }

  /* Start here: just the picture and the words, no box around them */
  .starters { list-style: none; padding: 0; margin: 1.1rem 0 0; display: grid; gap: 1.5rem; grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .starters li { margin: 0; display: flex; }
  .starter { display: flex; flex-direction: column; gap: 0.3rem; width: 100%; text-decoration: none; color: inherit; }
  .starter .pic { border-radius: var(--hc-radius-lg); margin-bottom: 0.55rem; outline: 1px solid var(--g-rule); outline-offset: -1px; transition: outline-color 0.15s ease; }
  .starter:hover .pic { outline: 2px solid var(--hc-red); outline-offset: 2px; }
  .starter:hover .title { color: var(--g-red-text); }
  .starter:focus-visible { outline: 2px solid var(--hc-red); outline-offset: 4px; border-radius: var(--hc-radius-lg); }
  .starter .title { font-size: 1.15rem; }

  /* YSWS programs: a card each, the program's logo on its own colour, then what it is */
  .programs { list-style: none; padding: 0; margin: 1.1rem 0 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(14.5rem, 1fr)); gap: 1rem; }
  .programs li { margin: 0; display: flex; }
  .pcard {
    display: flex; flex-direction: column; width: 100%; border-radius: var(--hc-radius-card); overflow: hidden;
    border: 1px solid var(--g-rule); background: var(--g-paper); text-decoration: none; color: var(--g-ink);
    transition: transform 0.15s ease, box-shadow 0.15s ease, border-color 0.15s ease;
  }
  .pcard:hover { transform: translateY(-2px); border-color: var(--g-rule-strong); box-shadow: 0 6px 18px -8px color-mix(in srgb, var(--g-ink) 35%, transparent); }
  .pcard:focus-visible { outline: 2px solid var(--hc-red); outline-offset: 3px; }
  .stage { display: grid; place-items: center; height: 7.5rem; padding: 1rem 1.25rem; background: var(--plate); }
  .stage img { max-height: 5.5rem; max-width: 100%; object-fit: contain; }
  .word { display: inline-flex; align-items: center; gap: 0.5rem; color: #fff; font-size: 1.6rem; font-weight: 700; letter-spacing: -0.015em; }
  .word img { width: 1.6rem; height: 1.6rem; }
  .pbody { display: flex; flex-direction: column; gap: 0.35rem; flex: 1; padding: 0.85rem 1rem 1rem; }
  .ptop { display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; }
  .name { font-size: 1.05rem; font-weight: 700; }
  /* Status: an icon and a word, no coloured pill. Running gets Hack Club red's on-air mark; ended is a
     quiet finish flag; coming soon an hourglass. */
  .state { flex: none; display: inline-flex; align-items: center; gap: 0.3rem; font-size: 0.8rem; font-weight: 700; color: var(--g-muted); }
  .state :global(svg) { flex: none; }
  [data-status='running'] .state { color: var(--g-ink); }
  [data-status='running'] .state :global(svg) { color: var(--hc-red); }
  [data-status='upcoming'] .state { color: var(--g-ink); }
  [data-status='upcoming'] .state :global(svg) { color: color-mix(in srgb, var(--hc-orange) 85%, var(--g-ink)); }
  .pdesc { font-size: 0.875rem; line-height: 1.45; color: var(--g-muted); display: -webkit-box; -webkit-line-clamp: 2; line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
  .count { margin-top: auto; padding-top: 0.35rem; font-size: 0.85rem; font-weight: 700; color: var(--g-soft); }
  .pcard:hover .count { color: var(--g-red-text); }

  /* Which program a guide was made for: its icon and name, in the same quiet line as the facts */
  .mark { display: inline-flex; align-items: center; gap: 0.35rem; }
  /* The icon sits on the program's own colour, so a light or see-through icon still shows */
  .mark .ic { display: grid; place-items: center; width: 1.15rem; height: 1.15rem; border-radius: 0.3rem; background: var(--plate); overflow: hidden; }
  .mark img { width: 100%; height: 100%; object-fit: contain; }

  /* Every guide */
  .program .all { margin-top: 1.5rem; }
  /* A program page already has its own Guides heading, so the count stays small there */
  .program .all-head h2 { font-size: 1rem; font-weight: 700; color: var(--g-muted); }
  .all-head { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0.5rem 1rem; }
  .reset { font: inherit; font-size: 0.9rem; font-weight: 600; border: 0; padding: 0; background: none; color: var(--g-red-text); text-decoration: underline; text-underline-offset: 0.2em; cursor: pointer; }

  /* Topic tabs: an underline under the one you're on, in the topic's color */
  .tabs { display: flex; gap: 0.25rem; margin-top: 1rem; border-bottom: 1px solid var(--g-rule); overflow-x: auto; scrollbar-width: none; }
  .tabs button {
    --c: var(--g-ink);
    display: inline-flex; align-items: center; gap: 0.45rem; padding: 0.55rem 0.7rem 0.65rem; margin-bottom: -1px; flex: none;
    border: 0; border-bottom: 3px solid transparent; background: none; font: inherit; font-size: 0.95rem; font-weight: 600;
    color: var(--g-muted); cursor: pointer; transition: color 0.12s ease, border-color 0.12s ease;
  }
  .tabs button:hover { color: var(--g-ink); }
  .tabs button.on { color: var(--g-ink); border-bottom-color: var(--c); }
  .tabs button:focus-visible { outline: 2px solid var(--hc-red); outline-offset: -2px; border-radius: 0.4rem; }
  /* Each topic's icon, in the topic's color (darkened a little so it reads on white and on dark) */
  .ti { display: inline-grid; color: color-mix(in srgb, var(--c) 80%, var(--g-ink)); }
  .ti :global(svg) { display: block; }
  .n { font-size: 0.8rem; font-weight: 600; color: var(--g-muted); }

  .toolbar { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem; margin: 1rem 0 0.5rem; }
  select {
    font: inherit; font-size: 0.85rem; font-weight: 600; padding: 0.4rem 2rem 0.4rem 0.85rem;
    border: 1.5px solid var(--g-rule-strong); border-radius: 999px;
    background: var(--g-paper) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none'%3E%3Cpath d='M6 9.5L12 15.5L18 9.5' stroke='%238492a6' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") no-repeat right 0.6rem center / 1rem;
    color: var(--g-ink); appearance: none; cursor: pointer;
  }
  select:hover { border-color: var(--g-muted); }
  select option { background: var(--g-paper); color: var(--g-ink); }
  select:focus-visible, .reset:focus-visible { outline: 2px solid var(--hc-red); outline-offset: 2px; }

  /* The list: one row per guide, a small picture, then the title, one line about it and the facts */
  .rows { list-style: none; padding: 0; margin: 0; }
  .rows li { margin: 0; border-bottom: 1px solid var(--g-rule); }
  .row {
    display: grid; grid-template-columns: 7.5rem minmax(0, 1fr); align-items: center; gap: 1.25rem;
    padding: 0.85rem 0.75rem; margin-inline: -0.75rem; border-radius: var(--hc-radius-lg); text-decoration: none; color: inherit;
    transition: background 0.12s ease;
  }
  .row:hover { background: var(--g-fill); }
  /* How far you got, at the end of a row you've started */
  .row:has(.mine) { grid-template-columns: 7.5rem minmax(0, 1fr) auto; }
  .mine {
    display: inline-flex; align-items: center; gap: 0.3rem; padding: 0.2rem 0.6rem; border-radius: 999px;
    border: 1.5px solid var(--g-rule-strong); font-size: 0.8rem; font-weight: 700; color: var(--g-muted); font-variant-numeric: tabular-nums;
  }
  .mine.done { border-color: transparent; background: color-mix(in srgb, var(--hc-red) 10%, transparent); color: var(--g-red-text); }
  .more {
    display: flex; align-items: center; justify-content: center; gap: 0.5rem; width: 100%; margin-top: 1rem; padding: 0.8rem 1rem;
    border-radius: 999px; border: 1.5px solid var(--g-rule-strong); background: none; cursor: pointer;
    font: inherit; font-size: 0.95rem; font-weight: 700; color: var(--g-ink); transition: border-color 0.15s ease;
  }
  .more:hover { border-color: var(--g-ink); }
  .more:focus-visible { outline: 2px solid var(--hc-red); outline-offset: 2px; }

  /* Pick up where you left off: a picture, the title and a progress line, as small cards */
  .resume { list-style: none; padding: 0; margin: 1.1rem 0 0; display: grid; gap: 1rem; grid-template-columns: repeat(auto-fill, minmax(16rem, 1fr)); }
  .resume li { margin: 0; display: flex; }
  .rcard {
    display: grid; grid-template-columns: 5.5rem minmax(0, 1fr); align-items: center; gap: 0.9rem; width: 100%;
    padding: 0.7rem; border-radius: var(--hc-radius-card); border: 1px solid var(--g-rule); background: var(--g-paper);
    text-decoration: none; color: inherit; transition: transform 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease;
  }
  .rcard:hover { transform: translateY(-2px); border-color: var(--g-rule-strong); box-shadow: 0 6px 18px -8px color-mix(in srgb, var(--g-ink) 35%, transparent); }
  .rcard:focus-visible { outline: 2px solid var(--hc-red); outline-offset: 3px; }
  .rcard .pic { border-radius: var(--hc-radius-md); aspect-ratio: 1; }
  .rcard .pic.ph > span { display: none; }
  .rbody { display: flex; flex-direction: column; gap: 0.45rem; min-width: 0; }
  .rcard .title { font-size: 1rem; }
  .meter { display: block; height: 6px; border-radius: 99px; background: var(--g-rule-strong); overflow: hidden; }
  .meter i { display: block; height: 100%; background: var(--hc-red); border-radius: inherit; }
  .rsub { display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; font-size: 0.8rem; font-weight: 600; color: var(--g-muted); }
  .go { display: inline-flex; align-items: center; gap: 0.25rem; color: var(--g-red-text); font-weight: 700; }
  .row:hover .title { color: var(--g-red-text); }
  .row:focus-visible { outline: 2px solid var(--hc-red); outline-offset: -2px; }
  .row .pic { border-radius: var(--hc-radius-md); outline: 1px solid var(--g-rule); outline-offset: -1px; }
  .main { display: flex; flex-direction: column; gap: 0.25rem; }

  .pic { display: block; width: 100%; aspect-ratio: 16 / 10; object-fit: cover; background: var(--g-fill); }
  /* No picture yet: the topic's icon over its name, on a tint of its color */
  .pic.ph {
    display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 0.35rem;
    font-size: 0.95rem; font-weight: 700;
    color: color-mix(in srgb, var(--c) 75%, var(--g-ink)); background: color-mix(in srgb, var(--c) 14%, var(--g-paper));
  }
  .pic.ph :global(svg) { flex: none; width: 1.75rem; height: 1.75rem; }
  .starter .pic.ph { font-size: 1.4rem; gap: 0.6rem; }
  .starter .pic.ph :global(svg) { width: 3rem; height: 3rem; }
  .title { font-size: 1.1rem; font-weight: 700; line-height: 1.25; color: var(--g-ink); text-wrap: balance; transition: color 0.12s ease; }
  .ext { color: var(--g-red-text); }
  .ext :global(svg) { vertical-align: -0.15em; margin-inline-start: 0.15em; }
  .count :global(svg) { vertical-align: -0.2em; }
  .desc { font-size: 0.925rem; line-height: 1.45; color: var(--g-muted); }
  .sub { display: flex; flex-wrap: wrap; align-items: center; margin-top: 0.15rem; font-size: 0.825rem; font-weight: 600; color: var(--g-soft); }
  .sub > span + span::before { content: '·'; margin: 0 0.45em; color: var(--g-muted); }
  .row .pic.ph { font-size: 0.8rem; }

  .empty { padding: 3rem 1rem; text-align: center; color: var(--g-muted); }
  .empty p { margin: 0.25rem 0; }
  .empty a { color: var(--g-red-text); font-weight: 600; }
  .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }

  .filters-toggle { display: none; }
  @media (max-width: 62rem) {
  }
  @media (max-width: 40rem) {
    .filters-toggle {
      display: block; margin-left: auto; padding: 0.35rem 1rem; border-radius: 999px;
      border: 1.5px solid var(--g-rule-strong); background: none; font: inherit; font-size: 0.875rem; font-weight: 600; color: var(--g-ink); cursor: pointer;
    }
    .filters-toggle[aria-expanded='true'] { border-color: var(--hc-red); color: var(--g-red-text); }
    .toolbar:not(.open) { display: none; }
    .toolbar select { flex: 1 1 45%; }
    .search input { font-size: 1rem; }
    /* The three starters slide sideways on a phone, so the page stays short */
    .starters { display: flex; overflow-x: auto; scroll-snap-type: x mandatory; scroll-padding-inline: var(--sl-content-pad-x); gap: 1rem; margin-inline: calc(-1 * var(--sl-content-pad-x)); padding: 0 var(--sl-content-pad-x) 0.5rem; }
    .starters li { flex: 0 0 78%; scroll-snap-align: start; }
    .row { grid-template-columns: 4.5rem minmax(0, 1fr); gap: 0.9rem; align-items: start; }
    .row .pic { aspect-ratio: 1; }
    .row:has(.mine) { grid-template-columns: 4.5rem minmax(0, 1fr) auto; }
    /* On a phone the square is too small for the word, so only the icon shows */
    .row .pic.ph > span { display: none; }
    .row .pic.ph :global(svg) { width: 1.6rem; height: 1.6rem; }
    .row .desc { display: -webkit-box; -webkit-line-clamp: 2; line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
    .title { font-size: 1.025rem; }
    /* Program cards turn into rows: the logo on its colour at the left, the words beside it */
    .programs { grid-template-columns: 1fr; gap: 0.75rem; }
    .pcard { flex-direction: row; }
    .stage { flex: none; width: 6.5rem; height: auto; min-height: 6rem; padding: 0.75rem; }
    .stage img { max-height: 3.25rem; }
    .word { font-size: 1rem; flex-direction: column; text-align: center; }
    .pbody { padding: 0.75rem 0.9rem; gap: 0.25rem; }
    .name { font-size: 1rem; }
    section { margin-top: 2.5rem; }
    h2 { font-size: 1.35rem; }
  }
  @media (prefers-reduced-motion: reduce) {
    .row, .title, .starter .pic, .pcard, .tabs button { transition: none; }
  }
</style>
