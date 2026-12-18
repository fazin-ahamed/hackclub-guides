<script lang="ts">
  import type { GuideCard, Program } from '../lib/guides';
  import Dropdown from './Dropdown.svelte';
  import { coverArt } from '../lib/cover-art';
  import { colorFor, sortTopics } from '../lib/topics';
  // Kubai line icons (https://icons.kubai.design, MIT). They move when their row or card is hovered.
  import {
    ArrowRight, ArrowUpRight, BookOpen, Bot, ChevronDown, Cpu, Cube, FlagTriangleRight, Gamepad, Globe,
    Hourglass, Live, Search, Sparkles, SquareTerminal, Users,
  } from 'kubai-icons-svelte/line';

  // One icon per topic, for the tabs and for guides that have no picture yet. A topic not listed here gets the book.
  const topicIcons: Record<string, typeof Globe> = {
    web: Globe, games: Gamepad, hardware: Cpu, cad: Cube, bots: Bot, terminal: SquareTerminal, ai: Sparkles, clubs: Users,
  };
  const iconFor = (t: string) => topicIcons[t.toLowerCase()] ?? BookOpen;
  // A guide with no picture gets its topic's art: one drawing per topic, in the topic's color, on the
  // same 16:10 tile as the pictures. Drawn as an SVG so it stays sharp at any size.
  const art: Record<string, { color: string; shapes: string }> = {
    web: {
      color: '#338eda',
      shapes: '<rect x="34" y="20" width="92" height="60" rx="6" fill="none" stroke="{c}" stroke-width="3"/><path d="M34 32H126" stroke="{c}" stroke-width="3"/><circle cx="42" cy="26" r="2.5" fill="{c}"/><circle cx="50" cy="26" r="2.5" fill="{c}"/><circle cx="58" cy="26" r="2.5" fill="{c}"/><rect x="46" y="42" width="30" height="22" rx="3" fill="{c}" fill-opacity=".35"/><rect x="82" y="42" width="34" height="8" rx="3" fill="{c}" fill-opacity=".35"/><rect x="82" y="56" width="22" height="8" rx="3" fill="{c}" fill-opacity=".35"/>',
    },
    games: {
      color: '#a633d6',
      shapes: '<path d="M52 36H108Q126 36 128 54L131 70Q133 82 120 82Q110 82 104 72L98 66H62L56 72Q50 82 40 82Q27 82 29 70L32 54Q34 36 52 36Z" fill="{c}" fill-opacity=".22" stroke="{c}" stroke-width="3" stroke-linejoin="round"/><path d="M50 52V66M43 59H57" stroke="{c}" stroke-width="3" stroke-linecap="round"/><circle cx="110" cy="54" r="3.5" fill="{c}"/><circle cx="118" cy="62" r="3.5" fill="{c}"/>',
    },
    hardware: {
      color: '#ec3750',
      shapes: '<rect x="50" y="30" width="60" height="40" rx="4" fill="{c}" fill-opacity=".22" stroke="{c}" stroke-width="3"/><rect x="62" y="42" width="36" height="16" rx="2" fill="{c}"/><path d="M60 22V30M72 22V30M84 22V30M96 22V30M60 70V78M72 70V78M84 70V78M96 70V78M42 40H50M42 50H50M42 60H50M110 40H118M110 50H118M110 60H118" stroke="{c}" stroke-width="3" stroke-linecap="round"/>',
    },
    cad: {
      color: '#ff8c37',
      shapes: '<path d="M80 18L122 40V68L80 90L38 68V40Z" fill="{c}" fill-opacity=".14" stroke="{c}" stroke-width="3" stroke-linejoin="round"/><path d="M38 40L80 62L122 40M80 62V90" fill="none" stroke="{c}" stroke-width="3" stroke-linejoin="round"/><path d="M80 62L122 40V68L80 90Z" fill="{c}" fill-opacity=".3"/>',
    },
    bots: {
      color: '#5bc0de',
      shapes: '<path d="M80 14V26" stroke="{c}" stroke-width="3" stroke-linecap="round"/><circle cx="80" cy="12" r="4" fill="{c}"/><rect x="44" y="26" width="72" height="54" rx="14" fill="{c}" fill-opacity=".22" stroke="{c}" stroke-width="3"/><circle cx="62" cy="50" r="7" fill="{c}"/><circle cx="98" cy="50" r="7" fill="{c}"/><path d="M66 66H94" stroke="{c}" stroke-width="3" stroke-linecap="round"/><path d="M36 48V62M124 48V62" stroke="{c}" stroke-width="3" stroke-linecap="round"/>',
    },
    terminal: {
      color: '#33d6a6',
      shapes: '<rect x="30" y="22" width="100" height="58" rx="6" fill="none" stroke="{c}" stroke-width="3"/><path d="M30 34H130" stroke="{c}" stroke-width="3"/><path d="M42 48L52 56L42 64" fill="none" stroke="{c}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M60 66H96" stroke="{c}" stroke-width="3" stroke-linecap="round"/>',
    },
    ai: {
      color: '#e6a700',
      shapes: '<path d="M80 22C82 44 86 48 108 50C86 52 82 56 80 78C78 56 74 52 52 50C74 48 78 44 80 22Z" fill="{c}" fill-opacity=".35" stroke="{c}" stroke-width="3" stroke-linejoin="round"/><path d="M118 20L120 26L126 28L120 30L118 36L116 30L110 28L116 26Z" fill="{c}"/><path d="M40 74L42 79L47 81L42 83L40 88L38 83L33 81L38 79Z" fill="{c}" fill-opacity=".6"/>',
    },
    clubs: {
      color: '#8492a6',
      shapes: '<circle cx="58" cy="44" r="10" fill="{c}" fill-opacity=".35" stroke="{c}" stroke-width="3"/><circle cx="102" cy="44" r="10" fill="{c}" fill-opacity=".35" stroke="{c}" stroke-width="3"/><circle cx="80" cy="38" r="12" fill="{c}" fill-opacity=".5" stroke="{c}" stroke-width="3"/><path d="M36 78C36 64 46 60 58 60C64 60 68 61 72 64" fill="none" stroke="{c}" stroke-width="3" stroke-linecap="round"/><path d="M124 78C124 64 114 60 102 60C96 60 92 61 88 64" fill="none" stroke="{c}" stroke-width="3" stroke-linecap="round"/><path d="M58 82C58 66 68 62 80 62C92 62 102 66 102 82" fill="{c}" fill-opacity=".25" stroke="{c}" stroke-width="3" stroke-linecap="round"/>',
    },
  };
  // A topic with no art of its own gets a plain page, so the tile is never blank.
  const fallback = { color: '#8492a6', shapes: '<rect x="50" y="22" width="60" height="56" rx="4" fill="none" stroke="{c}" stroke-width="3"/><path d="M60 40H100M60 52H100M60 64H86" stroke="{c}" stroke-width="3" stroke-linecap="round"/>' };
  const artFor = (topic: string) => {
    const a = art[topic.toLowerCase()] ?? fallback;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 100">${a.shapes.replaceAll('{c}', a.color)}</svg>`;
    return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
  };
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
  // The program filter: running programs first, then coming soon, then ended. A program with no guides
  // here (Stardance kept none) is left out, since picking it would show an empty list.
  const counted = (slug: string) => guides.filter((g) => g.ysws === slug).length;
  const programGroups = programs.length
    ? [
        { label: 'Running now', items: programs.filter((p) => p.status === 'running') },
        { label: 'Coming soon', items: programs.filter((p) => p.status === 'upcoming') },
        { label: 'Ended', items: programs.filter((p) => p.status === 'ended') },
      ]
        .map((g) => ({ ...g, items: g.items.filter((p) => counted(p.slug)) }))
        .filter((g) => g.items.length)
    : [{ label: 'Programs', items: yswsSlugs.map((slug) => ({ slug, name: programName(slug) })) }];
  const levels = ['beginner', 'intermediate', 'advanced'];
  const levelName = (l?: string) => (l ? l[0].toUpperCase() + l.slice(1) : '');
  // Time filters, by the guide's lower estimate in minutes.
  const lengths: Record<string, { label: string; fits: (m: number) => boolean }> = {
    short: { label: 'Under an hour', fits: (m) => m < 60 },
    medium: { label: '1 to 3 hours', fits: (m) => m >= 60 && m <= 180 },
    long: { label: 'Longer', fits: (m) => m > 180 && m < 9999 },
  };

  // The options for the four dropdowns, in the order they show.
  const programOptions = $derived([
    { value: '', label: 'All programs' },
    ...programGroups.flatMap((grp) => grp.items.map((p) => ({ value: p.slug, label: `${p.name} (${counted(p.slug)})`, group: grp.label }))),
  ]);
  const levelOptions = [{ value: '', label: 'Any level' }, ...levels.map((l) => ({ value: l, label: levelName(l) }))];
  const lengthOptions = [{ value: '', label: 'Any length' }, ...Object.entries(lengths).map(([k, v]) => ({ value: k, label: v.label }))];
  const sortOptions = [
    { value: 'az', label: 'A to Z' },
    { value: 'easy', label: 'Easiest first' },
    { value: 'short', label: 'Shortest first' },
    { value: 'new', label: 'Recently checked' },
  ];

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
  const picked = $derived(fixedYsws ? undefined : programs.find((p) => p.slug === ysws));
  // How many folded filters are set, shown on the phone's Filters button so one isn't forgotten.
  // The program dropdown stays in view, so it isn't counted.
  const activeFilters = $derived([level, length, language].filter(Boolean).length);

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
    <!-- No picture yet: the topic's art on the same tile as the pictures. -->
    <span class="pic ph" style="--c: {colorFor(g.topics[0] ?? '')}" style:background-image={coverArt(g.topics[0] ?? '', g.title)} aria-hidden="true"></span>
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

  {/if}

  <section class="all" aria-labelledby="all-guides">
    <div class="all-head">
      <h2 id="all-guides">
        {#if filtering}{shown.length === 1 ? '1 guide found' : `${shown.length} guides found`}{:else if fixedYsws}{shown.length === 1 ? '1 guide' : `${shown.length} guides`}{:else}All guides{/if}
      </h2>
      {#if filtering}<button type="button" class="reset" onclick={reset}>Clear filters</button>{/if}
      <button type="button" class="filters-toggle" aria-expanded={filtersOpen} aria-controls="guide-filters" onclick={() => (filtersOpen = !filtersOpen)}>
        Filters{#if activeFilters}<span class="nf">{activeFilters}</span>{/if}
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
      {#if !fixedYsws}
        <div class="field program-pick" class:set={!!ysws}>
          <Dropdown bind:value={ysws} options={programOptions} label="Program" />
        </div>
      {/if}
      <div class="field"><Dropdown bind:value={level} options={levelOptions} label="Level" /></div>
      <div class="field"><Dropdown bind:value={length} options={lengthOptions} label="Time" /></div>
      <div class="field"><Dropdown bind:value={sort} options={sortOptions} label="Sort" /></div>
    </div>

    {#if picked}
      {@const st = statusOf[picked.status] ?? statusOf.ended}
      <a class="picked" href="{base}ysws/{picked.slug}/" data-status={picked.status}>
        {#if picked.icon}<span class="ic" style="--plate: {picked.color}"><img src={picked.icon} alt="" /></span>{/if}
        <span class="pn">{picked.name}</span>
        <span class="state"><st.icon size={15} strokeWidth={2.2} trigger="auto" />{st.text}</span>
        <span class="go">Program page <ArrowRight size={15} strokeWidth={2.2} trigger="parent" /></span>
      </a>
    {/if}

    {#if shown.length}
      <ul class="cards">
        {#each visible as g (g.slug)}
          <li>
            <a class="card" href={g.href ?? `${base}${g.slug}/`} rel={g.href ? 'noopener' : undefined}>
              {@render thumb(g)}
              <span class="title">{g.title}{@render ext(g)}</span>
              <span class="desc">{g.description}</span>
              {@render sub(g, !fixedYsws)}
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

  /* Status: an icon and a word, no coloured pill. Running gets Hack Club red's on-air mark; ended is a
     quiet finish flag; coming soon an hourglass. */
  .state { flex: none; display: inline-flex; align-items: center; gap: 0.3rem; font-size: 0.8rem; font-weight: 700; color: var(--g-muted); }
  .state :global(svg) { flex: none; }
  [data-status='running'] .state { color: var(--g-ink); }
  [data-status='running'] .state :global(svg) { color: var(--hc-red); }
  [data-status='upcoming'] .state { color: var(--g-ink); }
  [data-status='upcoming'] .state :global(svg) { color: color-mix(in srgb, var(--hc-orange) 85%, var(--g-ink)); }
  /* The program you filtered by: its icon, name and status on one line, linking to its page */
  .picked {
    display: flex; flex-wrap: wrap; align-items: center; gap: 0.4rem 0.75rem; margin: 0.25rem 0 0.75rem; padding: 0.6rem 0.9rem;
    border: 1px solid var(--g-rule); border-radius: var(--hc-radius-md); background: var(--g-paper); color: var(--g-ink); text-decoration: none;
    transition: border-color 0.15s ease;
  }
  .picked:hover { border-color: var(--g-rule-strong); }
  .picked:focus-visible { outline: 2px solid var(--hc-red); outline-offset: 2px; }
  .picked .ic { display: grid; place-items: center; width: 1.6rem; height: 1.6rem; border-radius: 0.4rem; background: var(--plate); overflow: hidden; }
  .picked .ic img { width: 100%; height: 100%; object-fit: contain; }
  .picked .pn { font-weight: 700; }
  .picked .go { margin-left: auto; display: inline-flex; align-items: center; gap: 0.3rem; font-size: 0.875rem; font-weight: 700; color: var(--g-red-text); }
  .filters-toggle .nf {
    display: inline-grid; place-items: center; min-width: 1.2rem; height: 1.2rem; margin-left: 0.4rem; padding: 0 0.3rem;
    border-radius: 999px; background: var(--hc-red); color: #fff; font-size: 0.75rem; font-weight: 700;
  }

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
  .field { display: flex; min-width: 0; max-width: 100%; }
  .field.set :global(.btn) { border-color: var(--g-ink); font-weight: 700; }
  .filters-toggle:hover { border-color: var(--g-muted); }
  .toolbar .field { flex: 0 1 auto; }
  select:focus-visible, .reset:focus-visible { outline: 2px solid var(--hc-red); outline-offset: 2px; }

  /* The list is a grid of cards, like the starters: the picture on top, then the title, one line about
     it and the facts. Two across on a phone, three from 40rem up, so a page of 24 fills whole rows. */
  .cards { list-style: none; padding: 0; margin: 0; display: grid; gap: 1.75rem 1.25rem; grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .cards li { margin: 0; display: flex; min-width: 0; }
  .card { display: flex; flex-direction: column; gap: 0.3rem; width: 100%; text-decoration: none; color: inherit; border-radius: var(--hc-radius-lg); }
  .card .pic { border-radius: var(--hc-radius-lg); margin-bottom: 0.55rem; outline: 1px solid var(--g-rule); outline-offset: -1px; transition: outline-color 0.15s ease; }
  .card:hover .pic { outline: 2px solid var(--hc-red); outline-offset: 2px; }
  .card:hover .title { color: var(--g-red-text); }
  .card:focus-visible { outline: 2px solid var(--hc-red); outline-offset: 4px; }
  .card .title { font-size: 1.05rem; }
  .card .desc { display: -webkit-box; -webkit-line-clamp: 2; line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
  @media (min-width: 40rem) {
    .cards { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  }
  .more {
    display: flex; align-items: center; justify-content: center; gap: 0.5rem; width: 100%; margin-top: 1rem; padding: 0.8rem 1rem;
    border-radius: 999px; border: 1.5px solid var(--g-rule-strong); background: none; cursor: pointer;
    font: inherit; font-size: 0.95rem; font-weight: 700; color: var(--g-ink); transition: border-color 0.15s ease;
  }
  .more:hover { border-color: var(--g-ink); }
  .more:focus-visible { outline: 2px solid var(--hc-red); outline-offset: 2px; }

  .go { display: inline-flex; align-items: center; gap: 0.25rem; color: var(--g-red-text); font-weight: 700; }

  .pic { display: block; width: 100%; aspect-ratio: 16 / 10; object-fit: cover; background: var(--g-fill); }
  /* No picture yet: the topic's icon over its name, on a tint of its color */
  .pic.ph {
    background-size: cover;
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
  .card .pic.ph { font-size: 0.8rem; }

  .empty { padding: 3rem 1rem; text-align: center; color: var(--g-muted); }
  .empty p { margin: 0.25rem 0; }
  .empty a { color: var(--g-red-text); font-weight: 600; }
  .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }

  .filters-toggle { display: none; }
  @media (max-width: 62rem) {
  }
  @media (max-width: 40rem) {
    .filters-toggle {
      display: block; margin-left: auto; height: 2.5rem; box-sizing: border-box; padding: 0 1rem; border-radius: 999px;
      border: 1.5px solid var(--g-rule-strong); background: none; font: inherit; font-size: 0.875rem; font-weight: 600; color: var(--g-ink); cursor: pointer;
    }
    .filters-toggle[aria-expanded='true'] { border-color: var(--hc-red); color: var(--g-red-text); }
    /* The program dropdown stays out on a phone; the other filters fold behind the Filters button */
    .toolbar:not(.open) > :not(.program-pick) { display: none; }
    .toolbar:not(.open) .program-pick { flex: 1 1 100%; }
    .toolbar .field { flex: 1 1 45%; }
    .toolbar .program-pick { flex: 1 1 100%; }
    .search input { font-size: 1rem; }
    /* The three starters slide sideways on a phone, so the page stays short */
    .starters { display: flex; overflow-x: auto; scroll-snap-type: x mandatory; scroll-padding-inline: var(--sl-content-pad-x); gap: 1rem; margin-inline: calc(-1 * var(--sl-content-pad-x)); padding: 0 var(--sl-content-pad-x) 0.5rem; }
    .starters li { flex: 0 0 78%; scroll-snap-align: start; }
    /* Two cards across is narrow, so a guide with no picture shows only its icon on its tile */
    .card .pic.ph > span { display: none; }
    .card .pic.ph :global(svg) { width: 1.6rem; height: 1.6rem; }
    .title { font-size: 1.025rem; }
    section { margin-top: 2.5rem; }
    h2 { font-size: 1.35rem; }
  }
  @media (prefers-reduced-motion: reduce) {
    .card .pic, .title, .starter .pic, .picked, .tabs button { transition: none; }
  }
</style>
