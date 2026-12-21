<script lang="ts">
  import type { GuideCard, Program, SectionList } from '../lib/guides';
  import { tick, untrack } from 'svelte';
  import Dropdown from './Dropdown.svelte';
  import { lockScroll, PHONE } from '../lib/sheet';
  import { colorFor, sortTopics, topicLabel } from '../lib/topics';
  // Kubai line icons (https://icons.kubai.design, MIT). They move when their row or card is hovered.
  import {
    ArrowRight, ArrowUpRight, BookOpen, Bot, ChevronDown, CircuitBoard, Code, Cpu, Cube, FlagTriangleRight, Gamepad, Globe,
    Hourglass, Live, Search, Sparkles, SquareTerminal, Toolbox, Users,
  } from 'kubai-icons-svelte/line';

  // One icon per topic, for the tabs and for guides that have no picture yet. A topic not listed here gets the book.
  const topicIcons: Record<string, typeof Globe> = {
    web: Globe, games: Gamepad, hardware: Cpu, cad: Cube, bots: Bot, terminal: SquareTerminal, ai: Sparkles, clubs: Users,
    software: Code, pcb: CircuitBoard, tools: Toolbox,
  };
  // Only a topic the list names gets its icon; a plain lookup would also take inherited keys such as "constructor".
  const iconFor = (t: string) => (Object.prototype.hasOwnProperty.call(topicIcons, t.toLowerCase()) ? topicIcons[t.toLowerCase()] : BookOpen);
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
    topicSections = {},
  }: { guides: GuideCard[]; base?: string; fixedYsws?: string; programs?: Program[]; topicSections?: Record<string, SectionList> } = $props();

  // A phone shows a shorter search hint, so it isn't cut off.
  let narrow = $state(false);
  $effect(() => {
    const mq = matchMedia('(max-width: 30rem)');
    const set = () => (narrow = mq.matches);
    set();
    mq.addEventListener('change', set);
    return () => mq.removeEventListener('change', set);
  });
  // A phone gets the phone layout: a sticky strip of topic tabs with one Filters button, and the
  // filters in a bottom sheet.
  let phone = $state(false);
  $effect(() => {
    const mq = matchMedia(PHONE);
    const set = () => (phone = mq.matches);
    set();
    mq.addEventListener('change', set);
    return () => mq.removeEventListener('change', set);
  });

  const uniq = (xs: (string | undefined)[]) => [...new Set(xs.filter(Boolean) as string[])].sort();
  // The same topics as the sidebar: every topic that is some guide's main topic. A topic that is only ever
  // second (like APIs) is still searchable, but gets no tab of its own, just as it has no sidebar group.
  const topics = sortTopics(uniq(guides.map((g) => g.sectionTopic)));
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
    tiny: { label: 'Under 30 minutes', fits: (m) => m < 30 },
    short: { label: '30 minutes to an hour', fits: (m) => m >= 30 && m < 60 },
    medium: { label: '1 to 3 hours', fits: (m) => m >= 60 && m <= 180 },
    long: { label: 'Longer', fits: (m) => m > 180 && m < 9999 },
  };

  // The options for the four dropdowns, in the order they show.
  const programOptions = $derived([
    { value: '', label: 'All programs' },
    ...programGroups.flatMap((grp) => grp.items.map((p) => ({ value: p.slug, label: `${p.name} (${counted(p.slug)})`, group: grp.label }))),
  ]);
  // The subcategories of the picked topic (like "Raspberry Pi"), as a dropdown.
  const sectionOptions = $derived(
    sectionList ? [{ value: '', label: `All ${topicLabel(topic)}` }, ...sectionList.items.map((i) => ({ value: i.label, label: `${i.label} (${i.count})` }))] : [],
  );
  const levelOptions = [{ value: '', label: 'Any level' }, ...levels.map((l) => ({ value: l, label: levelName(l) }))];
  const lengthOptions = [{ value: '', label: 'Any length' }, ...Object.entries(lengths).map(([k, v]) => ({ value: k, label: v.label }))];
  // The languages of the topic you're in (or of every guide), with how many guides use each. A language with
  // one guide is left out: a filter for it would show a single card.
  const languageOptions = $derived.by(() => {
    const counts = new Map<string, number>();
    // Each guide counts under its main language, the same one the sidebar files it under.
    for (const g of guides) if ((!topic || g.topics.includes(topic)) && g.language) counts.set(g.language, (counts.get(g.language) ?? 0) + 1);
    const langs = [...counts].filter(([, n]) => n >= 2).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
    return [{ value: '', label: 'Any language' }, ...langs.map(([l, n]) => ({ value: l, label: `${l} (${n})` }))];
  });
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
  let searchBox: HTMLInputElement | undefined = $state();
  let language = $state('');
  let level = $state('');
  let length = $state('');
  let ysws = $state(fixedYsws);
  // A section inside the topic you're in, the same subcategories as the sidebar, like "Raspberry Pi" under
  // Hardware (src/lib/sections.ts).
  let section = $state('');
  const sectionList = $derived(topic ? topicSections[topic] : undefined);
  // When a topic's sections are its languages, the section chips do the Language dropdown's job, so it hides.
  const byLanguage = $derived(sectionList?.kind === 'language');
  let sort = $state('az');
  // On phones the filters fold away behind one button, so the guides show sooner.
  let filtersOpen = $state(false);
  const picked = $derived(fixedYsws ? undefined : programs.find((p) => p.slug === ysws));
  // A language only applies within the topic it was picked in: when the topic changes (or the link named one
  // that has no guides here) the language is cleared, so the list never shows nothing behind a stale choice.
  $effect(() => {
    if (language && (byLanguage || !languageOptions.some((o) => o.value === language))) language = '';
  });
  // How many of the folded filters are set, shown on the phone's Filters button so one isn't forgotten.
  const activeFilters = $derived(
    [section, fixedYsws ? '' : ysws, language, level, length, sort !== 'az' ? sort : ''].filter(Boolean).length,
  );

  // The phone's filter sheet: it stops the page scrolling behind it, closes on Escape, and hands focus
  // back to the Filters button when it closes.
  let filtersButton = $state<HTMLButtonElement>();
  let sheetEl = $state<HTMLElement>();
  const sheetOpen = $derived(phone && filtersOpen);
  $effect(() => {
    if (!sheetOpen) return;
    const unlock = lockScroll();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeFilters();
    };
    window.addEventListener('keydown', onKey);
    tick().then(() => sheetEl?.focus({ preventScroll: true }));
    return () => {
      unlock();
      window.removeEventListener('keydown', onKey);
    };
  });
  const closeFilters = () => {
    filtersOpen = false;
    if (phone) filtersButton?.focus({ preventScroll: true });
  };
  // "Show N guides" closes the sheet and puts the top of the list in view.
  const showResults = () => {
    closeFilters();
    toList('smooth');
  };
  // On a phone, bring the list's heading to the top (under the header) when it has scrolled away.
  const toList = (behavior: ScrollBehavior = 'instant') => {
    const head = document.getElementById('all-guides');
    if (!head) return;
    const top = head.getBoundingClientRect().top;
    // Just under the fixed header, a little closer than an in-page link lands, so more of the list shows.
    const nav = document.querySelector('header.header')?.getBoundingClientRect().height ?? 60;
    if (top < 0 || behavior === 'instant') scrollTo({ top: scrollY + top - nav - 12, behavior });
  };
  // Picking a topic from the sticky strip, far down the list, starts the new list from its top.
  const pickTopic = (t: string) => {
    topic = t;
    if (phone && (document.getElementById('all-guides')?.getBoundingClientRect().top ?? 0) < 0) tick().then(() => toList('smooth'));
  };

  // Filters live in the URL, so a filtered list can be shared as a link. The URL is read once, when the page
  // loads: read inside a plain effect, it re-ran on every filter change and put the old value back before the
  // URL below was updated, so "All", "Clear filters" and "See all" did nothing.
  $effect(() => untrack(() => {
    const p = new URLSearchParams(location.search);
    q = p.get('q') ?? '';
    const askedTopic = p.get('topic') ?? '';
    topic = topics.find((t) => t.toLowerCase() === askedTopic.toLowerCase()) ?? '';
    // "category" is the old name for a section, kept so older links still work. In a topic split by
    // language, a language link (lang=Python) picks that language's section.
    const askedSection = p.get('section') ?? p.get('category') ?? '';
    const askedLang = p.get('lang') ?? '';
    const list = topic ? topicSections[topic] : undefined;
    const known = (label: string) => !!list?.items.some((i) => i.label === label);
    section = known(askedSection) ? askedSection : list?.kind === 'language' && known(askedLang) ? askedLang : '';
    language = list?.kind === 'language' ? '' : askedLang;
    // Only a known value counts, so a mistyped link never leaves a row with nothing chosen.
    const askedLevel = (p.get('level') ?? '').toLowerCase();
    level = levels.includes(askedLevel) ? askedLevel : '';
    const askedLength = p.get('time') ?? '';
    length = askedLength in lengths ? askedLength : '';
    const askedYsws = p.get('ysws') ?? '';
    // Only a program the Program list offers counts (one that has guides), so a link never shows an empty list.
    if (!fixedYsws) ysws = programGroups.some((grp) => grp.items.some((x) => x.slug === askedYsws)) ? askedYsws : '';
    const askedSort = p.get('sort') ?? '';
    sort = ['az', 'easy', 'short', 'new'].includes(askedSort) ? askedSort : 'az';
    // "Show all" in the sidebar lands here ready to type.
    if (p.get('focus') === 'search') requestAnimationFrame(() => { searchBox?.focus({ preventScroll: true }); searchBox?.scrollIntoView({ block: 'start', behavior: 'smooth' }); });
    // A filtered link on a phone opens at the list it asked for rather than at the intro above it. A link
    // with its own #anchor already lands where it points.
    else if (!fixedYsws && !location.hash && matchMedia(PHONE).matches && ['q', 'topic', 'section', 'category', 'lang', 'level', 'time', 'ysws', 'sort'].some((k) => p.get(k)))
      tick().then(() => requestAnimationFrame(() => toList()));
  }));

  // The topic you're on stays in view in the row of tabs, also when a link opens on a topic far along it.
  $effect(() => {
    void topic;
    if (!tabsEl) return;
    const el = tabsEl;
    tick().then(() => {
      const on = el.querySelector<HTMLElement>('button.on');
      if (!on) return;
      const box = el.getBoundingClientRect();
      const r = on.getBoundingClientRect();
      // A tab already in full view stays put, so the row doesn't jump under your finger.
      if (r.left >= box.left && r.right <= box.right) return;
      const left = el.scrollLeft + (r.left - box.left) - (box.width - r.width) / 2;
      el.scrollTo({ left: Math.max(0, left), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    });
  });
  $effect(() => {
    const p = new URLSearchParams();
    if (q) p.set('q', q);
    if (topic) p.set('topic', topic);
    if (language) p.set('lang', language);
    if (section && topic) p.set('section', section);
    if (level) p.set('level', level);
    if (length) p.set('time', length);
    if (ysws && !fixedYsws) p.set('ysws', ysws);
    if (sort !== 'az') p.set('sort', sort);
    const s = p.toString();
    history.replaceState(null, '', s ? `?${s}` : location.pathname);
    window.dispatchEvent(new Event('guides:urlchange'));
  });

  // A section only means something inside its topic, so it goes when the topic changes.
  $effect(() => {
    if (section && !sectionList?.items.some((i) => i.label === section)) section = '';
  });

  const filtering = $derived(
    !!(q.trim() || topic || section || language || level || length || (ysws && !fixedYsws) || sort !== 'az'),
  );

  // Typed words match the way the header search matches them (src/overrides/Search.astro), so its
  // "See all N matching guides" link lands on the same N: every word has to start a word somewhere in the
  // guide's title, description, topics, languages, tags or program, in any order.
  const fold = (t: string) => t.normalize('NFKD').replace(/\p{M}/gu, '').replace(/[\s\u00a0]+/g, ' ').toLowerCase().trim();
  const wordsOf = (t: string) => fold(t).split(/[^\p{L}\p{N}+#]+/u).filter(Boolean);
  const wordsByGuide = new Map(
    guides.map((g) => [g, wordsOf([g.title, g.description, ...g.topics, ...g.languages, ...g.tags, g.yswsName ?? ''].join(' '))]),
  );
  const matches = (g: GuideCard, query: string[]) => query.every((w) => wordsByGuide.get(g)!.some((x) => x.startsWith(w)));

  const shown = $derived.by(() => {
    const query = wordsOf(q);
    const list = guides.filter(
      (g) =>
        (!query.length || matches(g, query)) &&
        (!topic || g.topics.includes(topic)) &&
        (!section || (g.sectionTopic === topic && g.section === section)) &&
        (!language || g.language === language) &&
        (!level || g.difficulty === level) &&
        (!length || lengths[length].fits(g.minutes)) &&
        (!ysws || g.ysws === ysws),
    );
    const order: Record<string, (a: GuideCard, b: GuideCard) => number> = {
      // Inside one section, the same order as the sidebar (byPlace in src/lib/sections.ts): a series by its
      // order (1, 2, 3), then guides you read here before links, then easiest first, then A to Z.
      az: (a, b) =>
        (section
          ? (a.order ?? Infinity) - (b.order ?? Infinity) || 0 ||
            Number(!!a.href) - Number(!!b.href) ||
            rank(a) - rank(b)
          : 0) || a.title.localeCompare(b.title),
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
  // The topic tabs stay on one line. Arrows scroll them, and each shows only when there is more to scroll to.
  let tabsEl = $state<HTMLElement>();
  let canBack = $state(false);
  let canForward = $state(false);
  const syncTabs = () => {
    if (!tabsEl) return;
    canBack = tabsEl.scrollLeft > 2;
    canForward = tabsEl.scrollLeft + tabsEl.clientWidth < tabsEl.scrollWidth - 2;
  };
  const scrollTabs = (dir: number) => tabsEl?.scrollBy({ left: dir * 240, behavior: 'smooth' });
  $effect(() => {
    if (!tabsEl) return;
    syncTabs();
    const ro = new ResizeObserver(syncTabs);
    ro.observe(tabsEl);
    window.addEventListener('resize', syncTabs);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', syncTabs);
    };
  });

  // The home page shows each topic as its own row: a few guides, and a link to the whole topic.
  const PER_TOPIC = 6;
  const sections = topics.map((t) => ({
    topic: t,
    color: colorFor(t),
    count: guides.filter((g) => g.topics.includes(t)).length,
    items: guides
      .filter((g) => g.topics.includes(t))
      .sort((a, b) => a.title.localeCompare(b.title))
      .slice(0, PER_TOPIC),
  }));

  const reset = () => {
    q = '';
    topic = '';
    section = '';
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
    void [q, topic, section, language, level, length, ysws, sort];
    limit = PAGE;
  });
  const visible = $derived(shown.slice(0, limit));

  const facts = (g: GuideCard) =>
    [levelName(g.difficulty), g.time].filter(Boolean);
</script>

{#snippet thumb(g: GuideCard)}
  <!-- A guide with no picture of its own shows a drawn cover in its topic's color. -->
  <img class="pic" class:drawn={!g.thumbnail} src={g.cover} alt="" loading="lazy" decoding="async" />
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

{#snippet card(g: GuideCard)}
  <a class="card" href={g.href ?? `${base}${g.slug}/`} rel={g.href ? 'noopener' : undefined}>
    {@render thumb(g)}
    <span class="title">{g.title}{@render ext(g)}</span>
    <span class="desc">{g.description}</span>
    {@render sub(g, !fixedYsws)}
  </a>
{/snippet}

{#snippet ext(g: GuideCard)}
  {#if g.href}<span class="ext" aria-hidden="true"><ArrowUpRight size={15} strokeWidth={2.2} trigger="auto" /></span><span class="sr-only"> (opens another site)</span>{/if}
{/snippet}

<div class="library not-content" class:program={!!fixedYsws} id="guides">
  <!-- On the home page the header search (Ctrl K) does this job, so the box shows only on a program's page. -->
  {#if fixedYsws}
  <label class="search">
    <span class="sr-only">Search guides</span>
    <Search size={19} trigger="parent" />
    <input bind:this={searchBox}
      type="search"
      placeholder={fixedYsws ? 'Search these guides' : narrow ? 'Search guides' : 'Search for a macropad, a Discord bot, a game…'}
      bind:value={q}
    />
  </label>
  {/if}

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
    </div>

    <!-- On a phone this strip sticks under the header: the topic tabs and one Filters button, so a filter
         is one tap away anywhere in the list. On wider screens it adds no box of its own. -->
    <div class="strip" class:solo={fixedYsws || tabs.length <= 1}>
    {#if !fixedYsws && tabs.length > 1}
      <div class="tabs-row">
      <button type="button" class="arrow" disabled={!canBack} aria-label="Scroll topics left" onclick={() => scrollTabs(-1)}>‹</button>
      <div class="tabs" role="group" aria-label="Topic" bind:this={tabsEl} onscroll={syncTabs} style="--tab-c: {topic ? colorFor(topic) : 'var(--g-ink)'}" data-back={canBack || undefined} data-forward={canForward || undefined}>
        <button type="button" class:on={!topic} aria-pressed={!topic} onclick={() => pickTopic('')}>All <span class="n">{guides.length}</span></button>
        {#each tabs as t (t.topic)}
          {@const Topic = iconFor(t.topic)}
          <button type="button" class:on={topic === t.topic} aria-pressed={topic === t.topic} style="--c: {t.color}" onclick={() => pickTopic(topic === t.topic ? '' : t.topic)}>
            <span class="ti" aria-hidden="true"><Topic size={17} strokeWidth={2} trigger="parent" /></span>{topicLabel(t.topic)} <span class="n">{t.count}</span>
          </button>
        {/each}
      </div>
      <button type="button" class="arrow" disabled={!canForward} aria-label="Scroll topics right" onclick={() => scrollTabs(1)}>›</button>
      </div>
    {/if}
      <button type="button" class="filters-toggle" bind:this={filtersButton} aria-expanded={filtersOpen} aria-controls="guide-filters" onclick={() => (filtersOpen = !filtersOpen)}>
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/></svg>
        Filters{#if activeFilters}<span class="nf"><span class="sr-only">, </span>{activeFilters}<span class="sr-only"> set</span></span>{/if}
      </button>
    </div>

    {#if sheetOpen}
      <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions (Escape closes it from the keyboard) -->
      <div class="sheet-scrim" onclick={closeFilters}></div>
    {/if}
    <div
      class="toolbar"
      class:open={filtersOpen}
      id="guide-filters"
      bind:this={sheetEl}
      role={phone ? 'dialog' : undefined}
      aria-modal={sheetOpen || undefined}
      aria-labelledby={phone ? 'filters-title' : undefined}
      tabindex={phone ? -1 : undefined}
    >
      {#if phone}
        <div class="sheet-head">
          <span class="handle" aria-hidden="true"></span>
          <h3 id="filters-title">Filters</h3>
          <button type="button" class="sheet-close" aria-label="Close filters" onclick={closeFilters}>✕</button>
        </div>
      {/if}
      {#if !fixedYsws && sectionList}
        <div class="field program-pick" class:set={!!section}>
          {#if phone}<span class="fl">{byLanguage ? 'Language' : 'Section'}</span>{/if}
          <Dropdown bind:value={section} options={sectionOptions} label={byLanguage ? 'Language' : 'Section'} />
        </div>
      {/if}
      {#if !fixedYsws}
        <div class="field program-pick" class:set={!!ysws}>
          {#if phone}<span class="fl">Program</span>{/if}
          <Dropdown bind:value={ysws} options={programOptions} label="Program" />
        </div>
      {/if}
      {#if languageOptions.length > 1 && !byLanguage}
        <div class="field" class:set={phone && !!language}>{#if phone}<span class="fl">Language</span>{/if}<Dropdown bind:value={language} options={languageOptions} label="Language" /></div>
      {/if}
      <div class="field" class:set={phone && !!level}>{#if phone}<span class="fl">Level</span>{/if}<Dropdown bind:value={level} options={levelOptions} label="Level" /></div>
      <div class="field" class:set={phone && !!length}>{#if phone}<span class="fl">Time</span>{/if}<Dropdown bind:value={length} options={lengthOptions} label="Time" /></div>
      <div class="field" class:set={phone && sort !== 'az'}>{#if phone}<span class="fl">Sort</span>{/if}<Dropdown bind:value={sort} options={sortOptions} label="Sort" /></div>
      {#if phone}
        <div class="sheet-foot">
          <button type="button" class="sheet-clear" disabled={!activeFilters} onclick={() => { section = ''; language = ''; level = ''; length = ''; sort = 'az'; if (!fixedYsws) ysws = ''; }}>Clear</button>
          <button type="button" class="sheet-go" onclick={showResults}>Show {shown.length === 1 ? '1 guide' : `${shown.length} guides`}</button>
        </div>
      {/if}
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

    {#if !filtering && !fixedYsws && sections.length > 1}
      {#each sections as s (s.topic)}
        <div class="topic-row" style="--c: {s.color}">
          <div class="topic-head">
            <h3>{topicLabel(s.topic)} <span class="n">{s.count}</span></h3>
            <button type="button" class="see-all" onclick={() => (topic = s.topic)}>See all {s.count} <ArrowRight size={15} strokeWidth={2.2} trigger="parent" /></button>
          </div>
          <ul class="cards">
            {#each s.items as g (g.slug)}
              <li>{@render card(g)}</li>
            {/each}
            {#if phone && s.count > s.items.length}
              <li class="rest"><button type="button" class="see-tile" onclick={() => pickTopic(s.topic)}>See all {s.count}<ArrowRight size={18} strokeWidth={2.2} trigger="parent" /></button></li>
            {/if}
          </ul>
        </div>
      {/each}
    {:else if shown.length}
      <ul class="cards">
        {#each visible as g (g.slug)}
          <li>{@render card(g)}</li>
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
    border-radius: 999px; background: var(--hc-red-button); color: #fff; font-size: 0.75rem; font-weight: 700;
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
  .tabs-row { display: flex; align-items: center; gap: 0.35rem; margin-top: 1rem; }
  .tabs { display: flex; flex: 1; min-width: 0; gap: 0.25rem; border-bottom: 1px solid var(--g-rule); overflow-x: auto; scrollbar-width: none; }
  .tabs::-webkit-scrollbar { display: none; }
  .arrow {
    flex: none; width: 2rem; height: 2rem; border-radius: 50%; border: 1px solid var(--g-rule); background: var(--sl-color-bg, #fff);
    color: var(--g-ink); font: inherit; font-size: 1.2rem; line-height: 1; cursor: pointer; padding: 0 0 0.15rem;
  }
  .arrow:hover:not(:disabled) { border-color: var(--g-ink); }
  .arrow:disabled { opacity: 0.35; cursor: default; }
  .tabs button {
    --c: var(--g-ink);
    display: inline-flex; align-items: center; gap: 0.45rem; padding: 0.55rem 0.7rem 0.65rem; margin-bottom: -1px; flex: none;
    border: 0; border-bottom: 3px solid transparent; background: none; font: inherit; font-size: 0.95rem; font-weight: 600;
    color: var(--g-muted); cursor: pointer; transition: color 0.12s ease, border-color 0.12s ease;
  }
  .tabs button:hover { color: var(--g-ink); }
  .tabs button.on { color: var(--g-ink); border-bottom-color: var(--c); }
  .tabs button:focus-visible { outline: 2px solid var(--hc-red); outline-offset: -2px; border-radius: 0.4rem; }
  /* Where the browser can anchor one element to another, the underline is a single bar that slides and
     stretches from the old tab to the new one, changing colour on the way. */
  @supports (anchor-name: --tab-on) {
    .tabs { position: relative; }
    .tabs button.on { border-bottom-color: transparent; anchor-name: --tab-on; }
    .tabs::after {
      content: ''; position: absolute; position-anchor: --tab-on; pointer-events: none;
      left: anchor(left); right: anchor(right); top: calc(anchor(bottom) - 3px); height: 3px; border-radius: 3px 3px 0 0;
      background: var(--tab-c, var(--g-ink));
      transition: left var(--m-morph) var(--m-spring-soft), right var(--m-morph) var(--m-spring-soft), top var(--m-morph) var(--m-spring-soft),
        background-color var(--m-slow) var(--m-fluid);
    }
  }
  /* Each topic's icon, in the topic's color (darkened a little so it reads on white and on dark) */
  .ti { display: inline-grid; color: color-mix(in srgb, var(--c) 80%, var(--g-ink)); }
  .ti :global(svg) { display: block; }
  .n { font-size: 0.8rem; font-weight: 600; color: var(--g-muted); }
  /* A topic's sections, as a row of pills under the tabs. They wrap rather than scroll, so every one shows. */
  .sections { display: flex; flex-wrap: wrap; gap: 0.4rem; margin-top: 0.85rem; }
  .sections button {
    display: inline-flex; align-items: center; gap: 0.35rem; padding: 0.35rem 0.8rem; border-radius: 999px;
    border: 1px solid var(--g-rule); background: none; color: var(--g-muted); font: inherit; font-size: 0.875rem; font-weight: 600; cursor: pointer;
    transition: color var(--m-fast, 120ms) ease, border-color var(--m-fast, 120ms) ease, background var(--m-fast, 120ms) ease;
  }
  .sections button:hover { color: var(--g-ink); border-color: var(--g-ink); }
  .sections button.on { color: var(--g-ink); border-color: var(--c); background: color-mix(in srgb, var(--c) 14%, transparent); }
  .sections button.on .n { color: var(--g-ink); }
  .sections button:focus-visible { outline: 2px solid var(--hc-red); outline-offset: 2px; }
  /* On a phone the pills scroll sideways in one line, so the guides aren't pushed far down. */
  @media (max-width: 50rem) {
    .sections { flex-wrap: nowrap; overflow-x: auto; scrollbar-width: none; margin-inline: -0.25rem; padding: 0 0.25rem 0.15rem; }
    .sections button { flex: none; }
  }

  .toolbar { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem; margin: 1rem 0 0.5rem; }
  .field { display: flex; min-width: 0; max-width: 100%; }
  .field.set :global(.btn) { border-color: var(--g-ink); font-weight: 700; }
  .filters-toggle:hover { border-color: var(--g-muted); }
  .toolbar .field { flex: 0 1 auto; }
  .reset:focus-visible { outline: 2px solid var(--hc-red); outline-offset: 2px; }

  /* The list is a grid of cards, like the starters: the picture on top, then the title, one line about
     it and the facts. Two across on a phone, three from 40rem up, so a page of 24 fills whole rows. */
  .cards { list-style: none; padding: 0; margin: 0; display: grid; gap: 1.75rem 1.25rem; grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .cards li { margin: 0; display: flex; min-width: 0; }

  /* Home: one row per topic, with a coloured rule, its name and a link to the whole topic */
  .topic-row { margin-top: 2.75rem; }
  .topic-head { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 0.5rem 1rem; margin-bottom: 1.1rem; }
  .topic-head h3 { margin: 0; font-size: 1.3rem; font-weight: 700; text-transform: capitalize; color: var(--g-ink); }
  .topic-head .n { margin-left: 0.35rem; font-size: 0.85rem; font-weight: 600; color: var(--g-muted); }
  .see-all {
    display: inline-flex; align-items: center; gap: 0.3rem; padding: 0; border: 0; background: none; cursor: pointer;
    font: inherit; font-size: 0.9rem; font-weight: 700; color: var(--g-red-text);
  }
  .see-all:hover { text-decoration: underline; }
  .see-all:focus-visible { outline: 2px solid var(--hc-red); outline-offset: 3px; border-radius: 4px; }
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
  .title { font-size: 1.1rem; font-weight: 700; line-height: 1.25; color: var(--g-ink); text-wrap: balance; transition: color 0.12s ease; }
  .ext { color: var(--g-red-text); }
  .ext :global(svg) { vertical-align: -0.15em; margin-inline-start: 0.15em; }
  .count :global(svg) { vertical-align: -0.2em; }
  /* Every description stops after two lines with "…", so the cards stay the same height. */
  .desc { font-size: 0.925rem; line-height: 1.45; color: var(--g-muted); display: -webkit-box; -webkit-line-clamp: 2; line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
  .sub { display: flex; flex-wrap: wrap; align-items: center; margin-top: 0.15rem; font-size: 0.825rem; font-weight: 600; color: var(--g-soft); }
  .sub > span + span::before { content: '·'; margin: 0 0.45em; color: var(--g-muted); }

  .empty { padding: 3rem 1rem; text-align: center; color: var(--g-muted); }
  .empty p { margin: 0.25rem 0; }
  .empty a { color: var(--g-red-text); font-weight: 600; }
  .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }

  .filters-toggle { display: none; }
  /* On wide screens the strip is not a box at all: the tabs and the filter row sit as they always have. */
  .strip { display: contents; }
  @media (max-width: 40rem) {
    /* No grey flash on tap; a pressed state shows instead */
    .library :is(a, button) { -webkit-tap-highlight-color: transparent; }

    /* The sticky strip: topic tabs that swipe sideways, and the Filters button, under the header */
    .strip {
      position: sticky; top: var(--sl-nav-height, 3.75rem); z-index: 5;
      display: flex; align-items: center; gap: 0.5rem;
      margin: 0.75rem calc(-1 * var(--sl-content-pad-x, 1rem)) 0.75rem;
      padding: 0 max(var(--sl-content-pad-x, 1rem), env(safe-area-inset-right)) 0 max(var(--sl-content-pad-x, 1rem), env(safe-area-inset-left));
      background: var(--g-canvas); border-bottom: 1px solid var(--g-rule);
    }
    .strip.solo { justify-content: flex-end; padding-block: 0.4rem; }
    .strip .tabs-row { flex: 1; min-width: 0; margin-top: 0; }
    /* A finger swipes the tabs, so the arrows go; a fade at an edge shows there is more that way */
    .strip .arrow { display: none; }
    .tabs { border-bottom: 0; scroll-snap-type: x proximity; }
    .tabs[data-forward] { mask-image: linear-gradient(to right, #000 calc(100% - 2.5rem), transparent); }
    .tabs[data-back] { mask-image: linear-gradient(to right, transparent, #000 2.5rem); }
    .tabs[data-back][data-forward] { mask-image: linear-gradient(to right, transparent, #000 2.5rem, #000 calc(100% - 2.5rem), transparent); }
    .tabs button { min-height: 3rem; padding-inline: 0.6rem; scroll-snap-align: center; }
    .tabs button:active { color: var(--g-ink); background: var(--g-fill); }
    .filters-toggle {
      display: inline-flex; align-items: center; gap: 0.4rem; flex: none; height: 2.75rem; box-sizing: border-box; padding: 0 0.95rem 0 0.8rem;
      border-radius: 999px; border: 1.5px solid var(--g-rule-strong); background: var(--g-canvas);
      font: inherit; font-size: 0.9375rem; font-weight: 700; color: var(--g-ink); cursor: pointer;
      transition: scale var(--m-base, 200ms) var(--m-spring, ease), background-color 0.12s ease;
    }
    .filters-toggle svg { flex: none; color: var(--g-muted); }
    .filters-toggle:active { scale: 0.96; background: var(--g-fill); }
    .filters-toggle[aria-expanded='true'] { border-color: var(--hc-red); color: var(--g-red-text); }
    .filters-toggle .nf { margin-left: 0.1rem; }

    /* The filters: a bottom sheet with one full-width row per filter, a name above each */
    .toolbar { display: none; }
    .sheet-scrim { position: fixed; inset: 0; z-index: 999; background: rgb(0 0 0 / 0.45); -webkit-tap-highlight-color: transparent; }
    .toolbar.open {
      position: fixed; z-index: 1000; inset: auto 0 0 0;
      display: flex; flex-direction: column; flex-wrap: nowrap; align-items: stretch; gap: 0.9rem;
      max-height: 85dvh; margin: 0; overflow-y: auto; overscroll-behavior: contain;
      padding: 0 max(1rem, env(safe-area-inset-right)) 0 max(1rem, env(safe-area-inset-left));
      background: var(--g-paper); border-top: 1px solid var(--g-rule); border-radius: 1.25rem 1.25rem 0 0;
      box-shadow: 0 -12px 40px rgb(0 0 0 / 0.3);
    }
    .toolbar.open:focus { outline: none; }
    .toolbar .field, .toolbar .program-pick { flex: none; flex-direction: column; gap: 0.35rem; }
    .fl { font-size: 0.8125rem; font-weight: 700; letter-spacing: 0.02em; color: var(--g-muted); }
    .sheet-head {
      position: sticky; top: 0; z-index: 1; display: flex; align-items: center; justify-content: space-between;
      min-height: 3.5rem; padding-top: 0.5rem; background: var(--g-paper);
    }
    .sheet-head h3 { margin: 0; font-size: 1.125rem; font-weight: 700; color: var(--g-ink); }
    .handle { position: absolute; top: 0.45rem; left: 50%; translate: -50% 0; width: 2.5rem; height: 0.3rem; border-radius: 999px; background: var(--g-rule-strong); }
    .sheet-close {
      display: grid; place-items: center; width: 2.75rem; height: 2.75rem; padding: 0; border: 0; border-radius: 999px;
      background: var(--g-fill); color: var(--g-ink); font: inherit; font-size: 1rem; cursor: pointer;
    }
    .sheet-close:active { scale: 0.94; }
    /* The way out stays at the bottom of the sheet, above the home bar */
    .sheet-foot {
      position: sticky; bottom: 0; display: flex; gap: 0.6rem; margin-top: 0.25rem;
      padding: 0.75rem 0 calc(0.75rem + env(safe-area-inset-bottom)); background: var(--g-paper); border-top: 1px solid var(--g-rule);
    }
    .sheet-foot button {
      height: 3rem; border-radius: 999px; font: inherit; font-size: 1rem; font-weight: 700; cursor: pointer;
      transition: scale var(--m-base, 200ms) var(--m-spring, ease);
    }
    .sheet-foot button:active:not(:disabled) { scale: 0.97; }
    .sheet-clear { flex: none; padding: 0 1.25rem; border: 1.5px solid var(--g-rule-strong); background: none; color: var(--g-ink); }
    .sheet-clear:disabled { opacity: 0.4; cursor: default; }
    .sheet-go { flex: 1; border: 0; background: var(--hc-red-button); color: #fff; }
    :is(.sheet-close, .sheet-foot button):focus-visible { outline: 2px solid var(--hc-red); outline-offset: 2px; }

    /* Thumb-sized links in the list's headings */
    .all-head { align-items: center; }
    .reset { min-height: 2.75rem; padding: 0 0.25rem; }
    .empty .reset { min-height: 0; }
    .topic-head { align-items: center; margin-bottom: 0.6rem; }
    .see-all { min-height: 2.75rem; padding: 0 0.25rem; margin-inline-end: -0.25rem; }
    .see-all:active, .reset:active { opacity: 0.7; }

    /* On the home page each topic is one row that swipes sideways, so thirteen topics don't make a
       page many screens long. The last tile opens the whole topic. */
    .topic-row { margin-top: 2rem; }
    .topic-row .cards {
      display: flex; gap: 1rem; overflow-x: auto; overscroll-behavior-x: contain; scroll-snap-type: x mandatory; scrollbar-width: none;
      scroll-padding-inline: var(--sl-content-pad-x, 1rem); margin-inline: calc(-1 * var(--sl-content-pad-x, 1rem)); padding: 0 var(--sl-content-pad-x, 1rem) 0.25rem;
    }
    .topic-row .cards { align-items: flex-start; }
    .topic-row .cards::-webkit-scrollbar, .starters::-webkit-scrollbar { display: none; }
    .starters { scrollbar-width: none; }
    .topic-row .cards li { flex: 0 0 72%; scroll-snap-align: start; }
    .topic-row .cards li.rest { flex-basis: 40%; align-self: stretch; }
    .see-tile {
      display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 0.5rem; width: 100%; min-height: 10rem;
      border: 1.5px dashed var(--g-rule-strong); border-radius: var(--hc-radius-lg); background: none; cursor: pointer;
      font: inherit; font-size: 0.95rem; font-weight: 700; color: var(--g-red-text); text-align: center;
    }
    .see-tile:active { background: var(--g-fill); }

    /* A filtered list on a phone: one guide per row, picture on the left, so names and lines aren't cut short */
    .all > .cards { grid-template-columns: minmax(0, 1fr); gap: 0; }
    .all > .cards li + li { border-top: 1px solid var(--g-rule); }
    .all > .cards .card {
      display: grid; grid-template-columns: 6.75rem minmax(0, 1fr); grid-template-rows: auto auto 1fr; column-gap: 0.9rem; row-gap: 0.2rem;
      align-items: start; padding: 0.85rem 0; border-radius: 0;
    }
    .all > .cards .card .pic { grid-row: 1 / span 3; margin: 0; aspect-ratio: 4 / 3; border-radius: 0.7rem; }
    .all > .cards .card .title { font-size: 1rem; }
    .all > .cards .card .desc { font-size: 0.875rem; }

    /* Pressed: the picture gives a little under the finger */
    :is(.card, .starter) .pic { transition: outline-color 0.15s ease, scale var(--m-base, 200ms) var(--m-spring, ease); }
    :is(.card, .starter):active .pic { scale: 0.97; }
    :is(.card, .starter):active .title { color: var(--g-red-text); }
    .more:active { background: var(--g-fill); }

    /* The dot follows a fact, so a wrapped line of facts never starts with one */
    .sub > span + span::before { content: none; }
    .sub > span:not(:last-child)::after { content: '·'; margin: 0 0.45em; color: var(--g-muted); }

    .search input { font-size: 1rem; }
    /* The three starters slide sideways on a phone, so the page stays short */
    .starters { display: flex; overflow-x: auto; scroll-snap-type: x mandatory; scroll-padding-inline: var(--sl-content-pad-x); gap: 1rem; margin-inline: calc(-1 * var(--sl-content-pad-x)); padding: 0 var(--sl-content-pad-x) 0.5rem; }
    .starters li { flex: 0 0 78%; scroll-snap-align: start; }
    .title { font-size: 1.025rem; }
    section { margin-top: 2.5rem; }
    h2 { font-size: 1.35rem; }
  }
  @media (max-width: 40rem) and (prefers-reduced-motion: no-preference) {
    .toolbar.open { animation: sheet-up var(--m-morph, 300ms) cubic-bezier(0.32, 0.72, 0, 1); }
    .sheet-scrim { animation: sheet-fade var(--m-base, 200ms) ease-out both; }
  }
  /* No fill-mode on the sheet: once it has risen it has no transform left, so a dropdown's own sheet inside it
     still sits against the screen rather than against this one. */
  @keyframes sheet-up { from { translate: 0 100%; } }
  @keyframes sheet-fade { from { opacity: 0; } }
  @media (prefers-reduced-motion: reduce) {
    .card .pic, .title, .starter .pic, .picked, .tabs button, .tabs::after, .sections button { transition: none; }
  }
</style>
