<script lang="ts">
  import type { GuideCard } from '../lib/guides';

  let { guides, base = '/', fixedYsws = '' }: { guides: GuideCard[]; base?: string; fixedYsws?: string } = $props();

  const uniq = (xs: (string | undefined)[]) => [...new Set(xs.filter(Boolean) as string[])].sort();
  const topics = uniq(guides.flatMap((g) => g.topics));
  const languages = uniq(guides.flatMap((g) => g.languages));
  const programs = uniq(guides.map((g) => g.ysws));
  const programName = (slug: string) => guides.find((g) => g.ysws === slug)?.yswsName ?? slug;
  const levels = ['beginner', 'intermediate', 'advanced'];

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
    level = p.get('level') ?? '';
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
      easy: (a, b) => levels.indexOf(a.difficulty ?? 'x') - levels.indexOf(b.difficulty ?? 'x'),
    };
    return [...list].sort(order[sort] ?? order.az);
  });

  const reset = () => { q = ''; topic = ''; language = ''; level = ''; if (!fixedYsws) ysws = ''; sort = 'az'; hideOutdated = false; };
</script>

<div class="library not-content">
  <div class="bar">
    <label class="search">
      <span class="sr-only">Search guides</span>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.5 4a6.5 6.5 0 1 0 4 11.6l4.4 4.4 1.4-1.4-4.4-4.4A6.5 6.5 0 0 0 10.5 4Zm0 2a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9Z" /></svg>
      <input type="search" placeholder="Search {guides.length} guides" bind:value={q} />
    </label>
    <div class="selects">
      <select bind:value={level} aria-label="Skill level">
        <option value="">Any level</option>
        {#each levels as l}<option value={l}>{l[0].toUpperCase() + l.slice(1)}</option>{/each}
      </select>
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
          <a class="card" href={`${base}${g.slug}/`}>
            <div class="thumb" data-topic={g.topics[0] ?? 'other'}>
              {#if g.thumbnail}<img src={g.thumbnail} alt="" loading="lazy" />{:else}<span>{g.topics[0] ?? g.type}</span>{/if}
              {#if g.yswsName && !fixedYsws}<span class="ysws">{g.yswsName}</span>{/if}
            </div>
            <div class="body">
              <h3>{g.title}</h3>
              <p>{g.description}</p>
              <div class="tags">
                {#if g.difficulty}<span class="pill level-{g.difficulty}">{g.difficulty}</span>{/if}
                {#if g.time}<span class="pill plain">{g.time}</span>{/if}
                {#each g.languages.slice(0, 2) as l}<span class="pill">{l}</span>{/each}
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
  .library { margin-top: 1.5rem; }
  .bar { display: flex; flex-wrap: wrap; gap: 0.75rem; align-items: center; }
  .search { flex: 1 1 18rem; display: flex; align-items: center; gap: 0.5rem; padding: 0 0.9rem; border-radius: var(--hc-radius-pill); background: var(--sl-color-bg-nav); border: 1px solid var(--sl-color-hairline); box-shadow: var(--hc-shadow-pill); }
  .search:focus-within { border-color: var(--hc-red); box-shadow: var(--hc-shadow-focus); }
  .search svg { width: 1.1rem; fill: var(--sl-color-gray-3); }
  .search input { flex: 1; border: 0; background: none; padding: 0.7rem 0; font: inherit; font-size: 1rem; color: var(--sl-color-white); outline: none; }
  .selects { display: flex; flex-wrap: wrap; gap: 0.5rem; }
  select { font: inherit; font-size: 0.9rem; padding: 0.55rem 2rem 0.55rem 0.9rem; border-radius: var(--hc-radius-pill); border: 1px solid var(--sl-color-hairline); background: var(--sl-color-bg-nav) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%238492a6'%3E%3Cpath d='M7 10l5 5 5-5z'/%3E%3C/svg%3E") no-repeat right 0.6rem center / 1rem; color: var(--sl-color-white); appearance: none; cursor: pointer; }
  select:focus { outline: none; border-color: var(--hc-red); box-shadow: var(--hc-shadow-focus); }
  .meta { display: flex; gap: 1rem; align-items: center; margin: 1rem 0 1.25rem; font-size: 0.9rem; color: var(--sl-color-gray-3); }
  .toggle { display: flex; gap: 0.35rem; align-items: center; cursor: pointer; }
  .toggle input { accent-color: var(--hc-red); }
  .reset { margin-left: auto; font: inherit; font-size: 0.9rem; border: 0; background: none; color: var(--sl-color-text-accent); cursor: pointer; text-decoration: underline; }
  .grid { list-style: none; padding: 0; margin: 0; display: grid; gap: 1.25rem; grid-template-columns: repeat(auto-fill, minmax(16rem, 1fr)); }
  .card { display: flex; flex-direction: column; height: 100%; border-radius: var(--hc-radius-card); overflow: hidden; background: var(--sl-color-bg-nav); border: 1px solid var(--sl-color-hairline); box-shadow: var(--hc-shadow-card); text-decoration: none; color: inherit; transition: transform 0.12s ease, box-shadow 0.12s ease; }
  .card:hover { transform: translateY(-3px) scale(1.01); box-shadow: var(--hc-shadow-raised), 0 0 0 2px var(--hc-red); }
  .thumb { position: relative; aspect-ratio: 16 / 8; display: grid; place-items: center; background: linear-gradient(135deg, var(--hc-orange), var(--hc-red)); color: #fff; }
  .thumb[data-topic='Hardware'] { background: linear-gradient(135deg, var(--hc-green), var(--hc-cyan)); }
  .thumb[data-topic='CAD'] { background: linear-gradient(135deg, var(--hc-cyan), var(--hc-blue)); }
  .thumb[data-topic='Games'] { background: linear-gradient(135deg, var(--hc-purple), var(--hc-red)); }
  .thumb[data-topic='Bots'] { background: linear-gradient(135deg, var(--hc-blue), var(--hc-purple)); }
  .thumb[data-topic='Terminal'] { background: linear-gradient(135deg, #3c4858, #17171d); }
  .thumb img { width: 100%; height: 100%; object-fit: cover; }
  .thumb > span:first-child { font-family: var(--hc-font-display); font-size: 1.8rem; text-transform: lowercase; opacity: 0.95; }
  .ysws { position: absolute; top: 0.6rem; left: 0.6rem; padding: 0.15rem 0.6rem; border-radius: var(--hc-radius-pill); background: rgba(0, 0, 0, 0.45); color: #fff; font-size: 0.75rem; font-weight: 600; letter-spacing: 0.02em; backdrop-filter: blur(4px); }
  .body { padding: 1rem 1.1rem 1.1rem; display: flex; flex-direction: column; gap: 0.4rem; flex: 1; }
  h3 { margin: 0; font-size: 1.1rem; font-weight: 700; line-height: 1.25; color: var(--sl-color-white); }
  p { margin: 0; font-size: 0.9rem; color: var(--sl-color-gray-2); line-height: 1.45; }
  .tags { display: flex; flex-wrap: wrap; gap: 0.35rem; margin-top: auto; padding-top: 0.5rem; }
  .pill { font-size: 0.75rem; padding: 0.1rem 0.55rem; border-radius: var(--hc-radius-pill); background: var(--sl-color-gray-6); color: var(--sl-color-gray-2); text-transform: capitalize; }
  .plain { text-transform: none; }
  @media (max-width: 40rem) { .thumb { aspect-ratio: 16 / 6; } .selects select { flex: 1 1 45%; } }
  .level-beginner { background: color-mix(in srgb, var(--hc-green) 20%, transparent); color: var(--level-green); }
  .level-intermediate { background: color-mix(in srgb, var(--hc-orange) 22%, transparent); color: var(--level-orange); }
  .level-advanced { background: color-mix(in srgb, var(--hc-red) 20%, transparent); color: var(--hc-red-text); }
  .warn { background: color-mix(in srgb, var(--hc-yellow) 25%, transparent); color: var(--level-yellow); text-transform: none; }
  .empty { padding: 2rem; text-align: center; border: 2px dashed var(--sl-color-hairline); border-radius: var(--hc-radius-card); }
  .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
</style>
