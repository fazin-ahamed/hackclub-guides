<script lang="ts">
  import type { GuideCard } from '../lib/guides';

  let { guides, base = '/', fixedYsws = '' }: { guides: GuideCard[]; base?: string; fixedYsws?: string } = $props();

  const uniq = (xs: (string | undefined)[]) => [...new Set(xs.filter(Boolean) as string[])].sort();
  const topics = uniq(guides.flatMap((g) => g.topics));
  const languages = uniq(guides.flatMap((g) => g.languages));
  const programs = uniq(guides.map((g) => g.ysws));
  const programName = (slug: string) => guides.find((g) => g.ysws === slug)?.yswsName ?? slug;
  const levels = ['beginner', 'intermediate', 'advanced'];
  // One Hack Club color per topic, as a small dot on each card.
  const palette = ['var(--hc-green)', 'var(--hc-cyan)', 'var(--hc-blue)', 'var(--hc-purple)', 'var(--hc-orange)', 'var(--hc-yellow)', 'var(--hc-red)'];
  // Picked from the topic's name, so a topic keeps its color on every page.
  const dot = (t?: string) => {
    if (!t) return 'var(--hc-muted)';
    let h = 0;
    for (const c of t.toLowerCase()) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    return palette[h % palette.length];
  };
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
      <input type="search" placeholder="Search {guides.length} guides" bind:value={q} />
    </label>
    <div class="segmented" role="radiogroup" aria-label="Skill level" tabindex="-1" onkeydown={levelKeys}>
      {#each levelOptions as l}
        <button
          type="button"
          role="radio"
          aria-checked={level === l}
          tabindex={level === l ? 0 : -1}
          class:on={level === l}
          onclick={() => (level = l)}
        >
          {l ? l[0].toUpperCase() + l.slice(1) : 'Any level'}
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
    <span>{shown.length} of {guides.length} guides</span>
    <label class="toggle"><input type="checkbox" bind:checked={hideOutdated} /> Hide outdated</label>
    {#if q || topic || language || level || (ysws && !fixedYsws) || hideOutdated}
      <button class="reset" onclick={reset}>Clear filters</button>
    {/if}
  </div>

  {#if shown.length}
    <ul class="grid">
      {#each shown as g (g.slug)}
        <li>
          <a class="card" href={g.href ?? `${base}${g.slug}/`} rel={g.href ? 'noopener' : undefined}>
            {#if g.thumbnail}<img class="cover" src={g.thumbnail} alt="" loading="lazy" />{/if}
            <div class="body">
              <div class="top">
                <span class="topic" style:--dot={dot(g.topics[0])}>{g.topics[0] ?? g.type}</span>
                {#if g.href}<span class="ext">Link ↗</span>{/if}
                {#if g.yswsName && !fixedYsws}<span class="ysws">{g.yswsName}</span>{/if}
              </div>
              <h3>{g.title}</h3>
              <p>{g.description}</p>
              <div class="tags">
                {#if g.difficulty}<span class="pill level-{g.difficulty}">{g.difficulty}</span>{/if}
                {#if g.time}<span class="pill plain">{g.time}</span>{/if}
                {#each g.languages.slice(0, 2) as l}<span class="pill plain">{l}</span>{/each}
                {#if g.outdated}<span class="pill warn">Needs a check</span>{/if}
              </div>
            </div>
          </a>
        </li>
      {/each}
    </ul>
  {:else}
    <p class="empty">No guides match these filters yet. <a href="{base}contribute/">Write the first one</a>.</p>
  {/if}
</div>

<style>
  .library { margin-top: 1.75rem; }
  .bar { display: flex; flex-wrap: wrap; gap: 0.625rem; align-items: center; }
  .search { flex: 1 1 100%; display: flex; align-items: center; gap: 0.6rem; padding: 0 0.9rem; border-radius: 0.75rem; background: var(--g-fill); transition: background 0.12s ease, box-shadow 0.12s ease; }
  .search:hover { background: var(--g-fill-strong); }
  .search:focus-within { background: var(--g-surface); box-shadow: var(--g-shadow), 0 0 0 2px var(--hc-red); }
  .search svg { width: 1.1rem; fill: var(--g-muted); flex: none; }
  .search input { flex: 1; min-width: 0; border: 0; background: none; padding: 0.75rem 0; font: inherit; font-size: 1rem; color: var(--g-ink); outline: none; }
  .search input::placeholder { color: var(--g-muted); }

  .segmented { display: inline-flex; gap: 0.125rem; padding: 0.1875rem; border-radius: var(--g-r-control); background: var(--g-fill); }
  .segmented button { font: inherit; font-size: 0.875rem; font-weight: 600; border: 0; background: none; color: var(--g-muted); padding: 0.375rem 0.75rem; border-radius: 0.5rem; cursor: pointer; transition: background 0.12s ease, color 0.12s ease; }
  .segmented button:hover { color: var(--g-ink); }
  .segmented button.on { background: var(--g-surface); color: var(--g-ink); box-shadow: var(--g-shadow); }

  .selects { display: flex; flex-wrap: wrap; gap: 0.5rem; }
  select { font: inherit; font-size: 0.875rem; font-weight: 600; padding: 0.5rem 2rem 0.5rem 0.8rem; border: 0; border-radius: var(--g-r-control); background: var(--g-fill) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%238f97a5'%3E%3Cpath d='M7 10l5 5 5-5z'/%3E%3C/svg%3E") no-repeat right 0.55rem center / 1rem; color: var(--g-ink); appearance: none; cursor: pointer; }
  select:hover { background-color: var(--g-fill-strong); }
  select:focus-visible { outline: 2px solid var(--hc-red); outline-offset: 2px; }

  .meta { display: flex; gap: 1rem; align-items: center; margin: 1.1rem 0 1rem; font-size: 0.875rem; color: var(--g-muted); }
  .toggle { display: flex; gap: 0.4rem; align-items: center; cursor: pointer; }
  .toggle input { accent-color: var(--hc-red); }
  .reset { margin-left: auto; font: inherit; font-size: 0.875rem; font-weight: 600; border: 0; border-radius: 0.5rem; padding: 0.25rem 0.6rem; background: var(--g-fill); color: var(--g-ink); cursor: pointer; }
  .reset:hover { background: var(--g-fill-strong); }

  .grid { list-style: none; padding: 0; margin: 0; display: grid; gap: 1rem; grid-template-columns: repeat(auto-fill, minmax(16.5rem, 1fr)); }
  .card { display: flex; flex-direction: column; height: 100%; border-radius: var(--g-r-card); overflow: hidden; background: var(--g-surface); box-shadow: var(--g-shadow); text-decoration: none; color: inherit; transition: box-shadow 0.15s ease, background 0.15s ease, transform 0.15s ease; }
  .card:hover { background: var(--g-surface-hover); box-shadow: var(--g-shadow-hover); transform: translateY(-1px); }
  .card:active { transform: scale(0.99); }
  .cover { width: 100%; aspect-ratio: 16 / 9; object-fit: cover; }
  .body { padding: 1rem 1.1rem 1.1rem; display: flex; flex-direction: column; gap: 0.4rem; flex: 1; }
  .top { display: flex; align-items: center; gap: 0.5rem; font-size: 0.8rem; font-weight: 600; color: var(--g-muted); }
  .topic { display: inline-flex; align-items: center; gap: 0.4rem; }
  .topic::before { content: ''; width: 0.5rem; height: 0.5rem; border-radius: 50%; background: var(--dot); }
  .ext { color: var(--g-accent-text); }
  .ysws { margin-left: auto; padding: 0.1rem 0.5rem; border-radius: 0.4rem; background: var(--g-accent-tint); color: var(--g-accent-text); }
  h3 { margin: 0.15rem 0 0; font-size: 1.075rem; font-weight: 700; letter-spacing: -0.01em; line-height: 1.3; color: var(--g-ink); }
  p { margin: 0; font-size: 0.9rem; color: var(--g-muted); line-height: 1.5; }
  .tags { display: flex; flex-wrap: wrap; gap: 0.3rem; margin-top: auto; padding-top: 0.6rem; }
  .pill { font-size: 0.75rem; font-weight: 600; padding: 0.15rem 0.5rem; border-radius: 0.4rem; background: var(--g-fill); color: var(--sl-color-gray-2); text-transform: capitalize; }
  .plain { text-transform: none; }
  .level-beginner { background: color-mix(in srgb, var(--hc-green) 14%, transparent); color: var(--level-green); }
  .level-intermediate { background: color-mix(in srgb, var(--hc-orange) 16%, transparent); color: var(--level-orange); }
  .level-advanced { background: color-mix(in srgb, var(--hc-red) 14%, transparent); color: var(--g-accent-text); }
  .warn { background: color-mix(in srgb, var(--hc-yellow) 18%, transparent); color: var(--level-yellow); text-transform: none; }
  .empty { padding: 2.5rem 1rem; text-align: center; border-radius: var(--g-r-card); background: var(--g-fill-quiet); color: var(--g-muted); }
  .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
  @media (max-width: 40rem) {
    .segmented { width: 100%; overflow-x: auto; }
    .segmented button { flex: 1; white-space: nowrap; padding-inline: 0.5rem; }
    .selects select { flex: 1 1 45%; }
  }
</style>
