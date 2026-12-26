// What comes around a guide's text: its slides or video above, and below it the credits (who wrote it, who else helped,
// where it first lived, the program it was made for), a card that asks people to share what they built, like the "We'd
// love to see what you've made" box on workshops.hackclub.com, and where to go next.
import Link from 'next/link';
import { Fragment, type ReactNode } from 'react';
import { Award, Certificate, Clapperboard, GitBranch, Globe, HandHeart, PartyPopper, Presentation, Users, type KubaiIconData } from 'kubai-icons';
import { Pencil } from 'kubai-icons/line';
import type { Entry } from '../lib/content';
import { embedFor } from '../lib/embeds';
import { authorsOf, getGuides, getPrograms, whatNext, type GuideCard, type Program } from '../lib/guides';
import { sized } from '../lib/images';
import { editUrl, historyUrl } from '../lib/site';
import { Icon } from './Icon';

const host = (u: string) => new URL(u).hostname.replace(/^www\./, '');
const iconOk = (u?: string) => !!u && /^(https:\/\/|\/[^/])/.test(u);
const youtubeId = (u?: string) => u?.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|watch\?v=))([\w-]{6,})/)?.[1];

/** Jams came with a recording and slides. Both play here when their site allows it, and are plain links when it doesn't. */
export async function GuideMedia({ entry: { data: d } }: { entry: Entry }) {
  if (!d.video && !d.slides) return null;
  const youtube = youtubeId(d.video);
  const file = !youtube && d.video && /\.(mp4|webm|mov)$/i.test(d.video.split('?')[0]) ? d.video : undefined;
  // Only a slide viewer goes here. A link that would be a download card or a video in the text stays a link: this
  // block is outside the text, where the players for PDFs, models and videos are not set up.
  const figure = d.slides ? await embedFor(d.slides) : undefined;
  const slides = figure?.includes('class="embed embed-slides"') ? figure : undefined;
  const video = !!(youtube || file);
  if (!video && !d.slides) return null;
  return (
    <section className="guide-media not-content" aria-label="Video and slides">
      {youtube && (
        <div className="player">
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${youtube}`} title={`Video: ${d.title}`} loading="lazy"
            allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowFullScreen
          />
        </div>
      )}
      {file && <div className="player"><video src={file} controls preload="none" playsInline /></div>}
      {slides && <div className="slides-embed" dangerouslySetInnerHTML={{ __html: slides }} />}
      <p className="media-line" data-pagefind-ignore="">
        <Icon icon={video ? Clapperboard : Presentation} size={22} />
        <span>
          {video ? 'Prefer watching? The video walks through the same steps.' : 'This guide was first run as a live workshop.'}
          {d.slides && <>{' '}<a href={d.slides} rel="noopener">Open the slides<span className="sr-only"> on {host(d.slides)}</span></a></>}
        </span>
      </p>
    </section>
  );
}

export async function GuideEnd({ entry }: { entry: Entry }) {
  const d = entry.data;
  const program = d.ysws ? (await getPrograms()).find((p) => p.slug === d.ysws) : undefined;
  return (
    <>
      <Credits entry={entry} program={program} />
      {d.finish !== false && <Finish entry={entry} program={program} />}
      <Neighbours slug={entry.id} />
      <WhatNext guides={await whatNext(entry.id, d.build_next)} />
    </>
  );
}

const Credit = ({ icon, name, children }: { icon: KubaiIconData; name: string; children: ReactNode }) => (
  <div>
    <dt><Icon icon={icon} size={22} />{name}</dt>
    <dd>{children}</dd>
  </div>
);

function Credits({ entry, program }: { entry: Entry; program?: Program }) {
  const d = entry.data;
  const authors = authorsOf(d);
  return (
    <section className="credits not-content" aria-labelledby="credits-title" data-pagefind-ignore="">
      <h2 id="credits-title">Credits</h2>
      <dl>
        <Credit icon={Users} name="Written by">
          {authors.map((a, i) => (
            <Fragment key={a.name}>
              {i > 0 && (i === authors.length - 1 ? ' and ' : ', ')}
              {a.github ? (
                <a className="person" href={`https://github.com/${a.github}`}>
                  <img src={`https://github.com/${a.github}.png?size=48`} alt="" width="24" height="24" loading="lazy" />{a.name}
                </a>
              ) : <span className="person">{a.name}</span>}
            </Fragment>
          ))}
        </Credit>
        {d.credits.length > 0 && (
          <Credit icon={HandHeart} name="Thanks to">
            <ul>{d.credits.map((c) => <li key={`${c.name} ${c.for}`}>{c.url ? <a href={c.url}>{c.name}</a> : <strong>{c.name}</strong>}, for {c.for}</li>)}</ul>
          </Credit>
        )}
        {d.source && <Credit icon={Globe} name="First published on"><a href={d.source}>{host(d.source)}</a></Credit>}
        {d.license && (
          <Credit icon={Certificate} name="Licence">
            {d.license === 'none' ? (
              <>
                None. The original repo has no open licence, so this copy stays its authors' work. It is here, with small changes for this site
                (layout, links and pictures), so you can read it alongside the other guides{d.source && <>; the original is on <a href={d.source}>{host(d.source)}</a></>}.
              </>
            ) : (
              <>
                {d.license === 'CC BY-SA 4.0' ? <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a> : d.license}
                {d.source && ', moved here from the original with small changes for this site (layout, links and pictures)'}. This page is shared
                under the same licence.
              </>
            )}
          </Credit>
        )}
        {program && (
          <Credit icon={Award} name="Made for">
            <Link className="person" href={`/ysws/${program.slug}/`}>
              {iconOk(program.icon) && <img className="square" src={program.icon} alt="" width="24" height="24" style={{ background: program.color }} />}
              {program.name}
            </Link>
          </Credit>
        )}
        <Credit icon={GitBranch} name="Everyone who changed it"><a href={historyUrl(entry.filePath)}>See every edit on GitHub</a></Credit>
      </dl>
    </section>
  );
}

function Finish({ entry, program }: { entry: Entry; program?: Program }) {
  // A running program with a submit page gets its own button; ended programs don't.
  const submit = program?.status === 'running' ? program.submit : undefined;
  return (
    <aside className="finish not-content" aria-label="You finished the guide" data-pagefind-ignore="">
      <Icon icon={PartyPopper} size={48} className="cheer" />
      <div className="say">
        <p className="big">You built it!</p>
        <p>
          {submit ? `Submit it to ${program!.name} on its site, then share it in #ship on the Hack Club Slack.` : 'Share what you made in the #ship channel on the Hack Club Slack.'}
          {' '}People there love seeing new projects.
        </p>
      </div>
      <div className="actions">
        {submit && (
          <a className="btn primary" href={submit}>
            {iconOk(program!.icon) && <img className="plate" src={program!.icon} alt="" width="20" height="20" style={{ background: program!.color }} />}
            Submit to {program!.name}
          </a>
        )}
        <a className={`btn${submit ? '' : ' primary'}`} href="https://hackclub.slack.com/messages/ship">Share in #ship</a>
        <a className="btn" href={editUrl(entry.filePath)}><Icon icon={Pencil} size={17} />Improve this guide</a>
      </div>
    </aside>
  );
}

/** The guide before and after this one, in its YSWS program when it has one, else its topic: easiest first, then A to Z. */
async function Neighbours({ slug }: { slug: string }) {
  const levels = ['beginner', 'intermediate', 'advanced'];
  const rank = (g: GuideCard) => (levels.includes(g.difficulty ?? '') ? levels.indexOf(g.difficulty ?? '') : levels.length);
  const all = await getGuides();
  const here = all.find((g) => g.slug === slug);
  if (!here) return null;
  const list = all
    .filter((g) => (here.ysws ? g.ysws === here.ysws : g.topics[0] === here.topics[0]) && g.type !== 'link')
    .sort((a, b) => rank(a) - rank(b) || a.title.localeCompare(b.title));
  const i = list.indexOf(here);
  const [prev, next] = [list[i - 1], i < 0 ? undefined : list[i + 1]];
  const label = here.yswsName ?? here.topics[0] ?? '';
  if (!prev && !next) return null;
  return (
    <nav className="pn not-content" aria-label={`Previous and next guides in ${label}`}>
      {prev && <Link className="prev" href={`/${prev.slug}/`} rel="prev"><span className="k">Previous in {label}</span><span className="t">{prev.title}</span></Link>}
      {next && <Link className="next" href={`/${next.slug}/`} rel="next"><span className="k">Next in {label}</span><span className="t">{next.title}</span></Link>}
    </nav>
  );
}

function WhatNext({ guides }: { guides: GuideCard[] }) {
  if (!guides.length) return null;
  const level = (l?: string) => (l ? l[0].toUpperCase() + l.slice(1) : '');
  return (
    <section className="next not-content" aria-labelledby="next-title" data-pagefind-ignore="">
      <h2 id="next-title">What to build next</h2>
      <ul>
        {guides.map((g) => (
          <li key={g.slug}>
            <Link href={`/${g.slug}/`}>
              <span className="pic"><img {...sized(g.cover, 384, '(max-width: 40rem) 40vw, 15rem')} alt="" loading="lazy" /></span>
              <span className="t">{g.title}</span>
              <span className="m">
                {[level(g.difficulty), g.time].filter(Boolean).join(' · ')}
                {g.program?.icon && <img className="plate" src={g.program.icon} alt={g.program.name} title={`A ${g.program.name} guide`} style={{ background: g.program.color }} loading="lazy" />}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
