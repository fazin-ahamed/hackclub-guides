import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  API_VERSION, getApiGuide, getApiGuidesByProgram, getApiGuidesByTopic, getApiProgram, getApiProgramsByStatus, getApiSearchIndex,
  getApiStats, getApiTopic,
} from './api';
import { HOME } from './site';

/** The text at the top of /api-reference/, with this site's own address in its code. */
const intro = (site?: URL) => {
  const text = readFileSync(join(process.cwd(), 'src/content/api-reference.md'), 'utf8');
  return site ? text.replaceAll(HOME, site.origin) : text;
};

/** A real answer for each kind of record, so the reference never shows made-up data. Long lists are cut to two. */
async function realExamples(site?: URL): Promise<Record<string, object>> {
  const short = (list: readonly unknown[]) => list.slice(0, 2);
  const stats = await getApiStats(site);
  const { apiVersion, generatedAt, guideCount, programCount, topicCount } = stats;
  const head = { apiVersion, generatedAt };
  const guide = await getApiGuide('atari-breakout', site);
  const program = await getApiProgram('sprig', site);
  const topic = await getApiTopic('hardware', site);
  const search = await getApiSearchIndex(site);
  const cut = <T extends { guideSlugs: readonly string[] }>(item?: T) =>
    item && { ...item, guideSlugs: short(item.guideSlugs) };
  const running = await getApiProgramsByStatus('running', site);
  const ofProgram = await getApiGuidesByProgram('sprig', site);
  const ofTopic = await getApiGuidesByTopic('hardware', site);
  const examples = {
    Guide: guide,
    GuideList: { ...head, count: guideCount, guides: [guide] },
    Program: cut(program),
    ProgramList: { ...head, count: programCount, programs: [cut(program)] },
    Topic: cut(topic),
    TopicList: { ...head, count: topicCount, topics: [cut(topic)] },
    SearchIndex: { ...search, guides: search.guides.slice(0, 1) },
    Stats: stats,
    // These three use the schema of a full list, but have their own count and records.
    RunningPrograms: { ...running, programs: running.programs.slice(0, 1).map((p) => cut(p)) },
    ProgramGuides: ofProgram && { ...ofProgram, guides: ofProgram.guides.slice(0, 1) },
    TopicGuides: ofTopic && { ...ofTopic, guides: ofTopic.guides.slice(0, 1) },
  };
  return Object.fromEntries(Object.entries(examples).filter(([, value]) => value)) as Record<string, object>;
}

const notFound = {
  description: 'There is nothing with this name. You get a web page here, not JSON.',
};

const listParameters = (name: string, example: string) => [
  {
    name: 'slug',
    in: 'path',
    required: true,
    description: `The slug of the ${name.toLowerCase()}, like \`${example}\`.`,
    example,
    schema: { type: 'string', example },
  },
];

/** The six addresses of ApiMaterials, except the slides, which say more. */
const materials = Object.fromEntries(
  Object.entries({
    slidesSource: 'The same slides where they can be copied and edited.',
    slidesPdf: 'The slides as a PDF.',
    notes: 'Speaker notes or a sheet to hand out.',
    poster: 'A poster to hang up before the workshop.',
    video: 'A walkthrough video.',
  }).map(([name, description]) => [name, { type: ['string', 'null'], format: 'uri-reference', description }]),
);

export async function openApiDocument(site?: URL) {
  const server = site ? site.origin : '/';
  const examples = await realExamples(site);
  const json = (schema: string, example = schema) => ({
    description: 'It worked',
    content: {
      'application/json': {
        schema: { $ref: `#/components/schemas/${schema}` },
        ...(examples[example] && { example: examples[example] }),
      },
    },
  });
  return {
    openapi: '3.1.0',
    info: {
      title: 'Hack Club Workshops API',
      version: API_VERSION,
      description: intro(site),
    },
    servers: [{ url: server }],
    tags: [
      {
        name: 'Guides',
        description: 'Every guide on the site, with everything we know about it.',
      },
      {
        name: 'Programs',
        description: 'YSWS means "You Ship, We Ship". You build something, and Hack Club sends you something back.',
      },
      {
        name: 'Topics',
        description: 'The topics from the top of the home page, like Web or Hardware.',
      },
      {
        name: 'Search and stats',
        description: 'Small files for search boxes and dashboards.',
      },
      {
        name: 'Everything at once',
        description: 'Files that are not only about one thing.',
      },
      {
        name: 'Old addresses',
        description: 'From before version 1. They still work, but they give you less.',
      },
    ],
    paths: {
      '/api/v1/index.json': {
        get: {
          operationId: 'getApiIndex',
          tags: ['Everything at once'],
          summary: 'Get all the addresses',
          description: 'Every address of the API in one list, so your code can find them by itself.',
          responses: { '200': json('ApiIndex') },
        },
      },
      '/api/v1/catalog.json': {
        get: {
          operationId: 'getCatalog',
          tags: ['Everything at once'],
          summary: 'Get everything at once',
          description:
            "The stats and all three lists in one file. It's the biggest one, so only use it if you really need all of it.",
          responses: { '200': json('Catalog') },
        },
      },
      '/api/v1/guides.json': {
        get: {
          operationId: 'listGuides',
          tags: ['Guides'],
          summary: 'List all guides',
          description:
            "Every guide with every field. You want to show a link? Use `external`, and if that's `null`, use `url`.",
          responses: { '200': json('GuideList') },
        },
      },
      '/api/v1/guides/{slug}.json': {
        get: {
          operationId: 'getGuide',
          tags: ['Guides'],
          summary: 'Get one guide',
          description:
            'In the lists the slug looks like `guides/atari-breakout`. Leave out the `guides/` here. You want the whole text of the guide too? Its address is in the field `markdown`.',
          parameters: listParameters('Guide', 'atari-breakout'),
          responses: { '200': json('Guide'), '404': notFound },
        },
      },
      '/api/v1/programs.json': {
        get: {
          operationId: 'listPrograms',
          tags: ['Programs'],
          summary: 'List all programs',
          description: 'Every YSWS program, and the running ones come first.',
          responses: { '200': json('ProgramList') },
        },
      },
      '/api/v1/programs/{slug}.json': {
        get: {
          operationId: 'getProgram',
          tags: ['Programs'],
          summary: 'Get one program',
          description: '`guideSlugs` has all the guides of the program, the example only shows two.',
          parameters: listParameters('Program', 'sprig'),
          responses: { '200': json('Program'), '404': notFound },
        },
      },
      '/api/v1/programs/status/{status}.json': {
        get: {
          operationId: 'listProgramsByStatus',
          tags: ['Programs'],
          summary: 'List programs by status',
          description: 'Only the programs that are `running`, `upcoming` or `ended`.',
          parameters: [
            {
              name: 'status',
              in: 'path',
              required: true,
              description: 'running, upcoming or ended.',
              schema: { type: 'string', enum: ['running', 'upcoming', 'ended'] },
            },
          ],
          responses: { '200': json('ProgramList', 'RunningPrograms'), '404': notFound },
        },
      },
      '/api/v1/guides/by-program/{slug}.json': {
        get: {
          operationId: 'listGuidesByProgram',
          tags: ['Guides'],
          summary: 'List the guides of a program',
          description: 'You get a `count` of 0 if the program has no guides here.',
          parameters: listParameters('Program', 'sprig'),
          responses: { '200': json('GuideList', 'ProgramGuides'), '404': notFound },
        },
      },
      '/api/v1/guides/by-topic/{slug}.json': {
        get: {
          operationId: 'listGuidesByTopic',
          tags: ['Guides'],
          summary: 'List the guides of a topic',
          description:
            'The slug is the topic in small letters. A guide can have more than one topic, so it can be in more than one of these lists.',
          parameters: listParameters('Topic', 'hardware'),
          responses: { '200': json('GuideList', 'TopicGuides'), '404': notFound },
        },
      },
      '/api/v1/topics.json': {
        get: {
          operationId: 'listTopics',
          tags: ['Topics'],
          summary: 'List all topics',
          description: 'In the same order as on the home page.',
          responses: { '200': json('TopicList') },
        },
      },
      '/api/v1/topics/{slug}.json': {
        get: {
          operationId: 'getTopic',
          tags: ['Topics'],
          summary: 'Get one topic',
          description: '`guideSlugs` has all the guides of the topic, the example only shows two.',
          parameters: listParameters('Topic', 'hardware'),
          responses: { '200': json('Topic'), '404': notFound },
        },
      },
      '/api/v1/search-index.json': {
        get: {
          operationId: 'getSearchIndex',
          tags: ['Search and stats'],
          summary: 'Get the search index',
          description:
            "Every guide, but only with the fields you need for a search box. It's a lot smaller than all the guides.",
          responses: { '200': json('SearchIndex') },
        },
      },
      '/api/v1/stats.json': {
        get: {
          operationId: 'getStats',
          tags: ['Search and stats'],
          summary: 'Get the stats',
          description:
            'Only the counts. This file is tiny, so look at `generatedAt` in here before you download a big one again.',
          responses: { '200': json('Stats') },
        },
      },
      '/api/guides.json': {
        get: {
          operationId: 'listGuidesLegacy',
          deprecated: true,
          tags: ['Old addresses'],
          summary: 'Old list of guides',
          description: 'Please use `/api/v1/guides.json` for everything new.',
          responses: { '200': json('LegacyGuideList') },
        },
      },
      '/api/programs.json': {
        get: {
          operationId: 'listProgramsLegacy',
          deprecated: true,
          tags: ['Old addresses'],
          summary: 'Old list of programs',
          description: 'Please use `/api/v1/programs.json` for everything new.',
          responses: { '200': json('LegacyProgramList') },
        },
      },
      '/api/topics.json': {
        get: {
          operationId: 'listTopicsLegacy',
          deprecated: true,
          tags: ['Old addresses'],
          summary: 'Old list of topics',
          description: 'Please use `/api/v1/topics.json` for everything new.',
          responses: { '200': json('LegacyTopicList') },
        },
      },
    },
    components: {
      schemas: {
        Error: {
          type: 'object',
          required: ['error'],
          properties: { error: { type: 'string' } },
        },
        ApiIndex: {
          type: 'object',
          required: ['apiVersion', 'description', 'openapi', 'endpoints', 'legacy'],
          properties: {
            apiVersion: { type: 'string', example: API_VERSION },
            description: { type: 'string' },
            openapi: { type: 'string', format: 'uri' },
            endpoints: {
              type: 'object',
              additionalProperties: { type: 'string' },
            },
            legacy: {
              type: 'object',
              additionalProperties: { type: 'string', format: 'uri-reference' },
            },
          },
        },
        Author: {
          type: 'object',
          required: ['name'],
          properties: {
            name: { type: 'string' },
            github: { type: 'string', description: 'GitHub username.' },
          },
        },
        Credit: {
          type: 'object',
          required: ['name', 'for'],
          properties: {
            name: { type: 'string' },
            for: {
              type: 'string',
              description: 'Contribution being credited.',
            },
            url: { type: 'string', format: 'uri' },
          },
        },
        ProgramSummary: {
          type: 'object',
          required: ['slug', 'name', 'status', 'url', 'site', 'icon', 'logo', 'art', 'color'],
          properties: {
            slug: { type: 'string' },
            name: { type: 'string' },
            status: { type: 'string', enum: ['running', 'upcoming', 'ended'] },
            url: { type: 'string', format: 'uri-reference' },
            site: { type: ['string', 'null'], format: 'uri' },
            icon: { type: ['string', 'null'], format: 'uri-reference' },
            logo: { type: ['string', 'null'], format: 'uri-reference' },
            art: {
              type: ['string', 'null'],
              description: 'Program artwork credit or attribution.',
            },
            color: { type: 'string' },
          },
        },
        Guide: {
          type: 'object',
          required: [
            'slug',
            'title',
            'description',
            'type',
            'url',
            'markdown',
            'external',
            'authors',
            'credits',
            'topics',
            'languages',
            'tags',
            'difficulty',
            'time',
            'minutes',
            'ysws',
            'program',
            'source',
            'license',
            'lastChecked',
            'unverified',
            'outdated',
            'thumbnail',
            'cover',
            'slides',
            'slidesSource',
            'slidesPdf',
            'notes',
            'poster',
            'video',
            'parts',
            'translations',
            'buildNext',
            'finish',
          ],
          properties: {
            slug: { type: 'string', example: 'guides/weather-grapher' },
            title: { type: 'string' },
            description: { type: 'string' },
            type: {
              type: 'string',
              enum: ['guide', 'jam', 'batch', 'workshop', 'link'],
            },
            url: { type: 'string', format: 'uri-reference' },
            markdown: {
              type: ['string', 'null'],
              format: 'uri-reference',
              description: "The guide's whole text as Markdown. Null for a link guide.",
            },
            external: { type: ['string', 'null'], format: 'uri' },
            authors: {
              type: 'array',
              items: { $ref: '#/components/schemas/Author' },
            },
            credits: {
              type: 'array',
              items: { $ref: '#/components/schemas/Credit' },
            },
            topics: { type: 'array', items: { type: 'string' } },
            languages: { type: 'array', items: { type: 'string' } },
            tags: { type: 'array', items: { type: 'string' } },
            difficulty: {
              type: ['string', 'null'],
              enum: ['beginner', 'intermediate', 'advanced', null],
            },
            time: {
              type: ['string', 'null'],
              description: 'Original duration text.',
            },
            minutes: {
              type: ['number', 'null'],
              description: 'Parsed estimate, or null when unavailable.',
            },
            ysws: {
              type: ['string', 'null'],
              description: 'Associated program slug.',
            },
            program: {
              oneOf: [{ $ref: '#/components/schemas/ProgramSummary' }, { type: 'null' }],
            },
            source: { type: ['string', 'null'], format: 'uri' },
            license: { type: ['string', 'null'] },
            lastChecked: { type: ['string', 'null'], format: 'date' },
            unverified: {
              type: 'boolean',
              description: 'True when the guide has no last_checked date.',
            },
            outdated: {
              type: 'boolean',
              description: 'True when a known check date is more than one year old.',
            },
            thumbnail: { type: ['string', 'null'], format: 'uri-reference' },
            cover: { type: 'string', format: 'uri-reference' },
            slides: {
              type: ['string', 'null'],
              format: 'uri',
              description:
                'A slide deck link. Google Slides, Figma, Canva, Pitch, Slides.com, OneDrive embed links and PowerPoint files at a web address play in the page; other links show as an "Open the slides" link.',
            },
            ...materials,
            parts: {
              type: 'array',
              description: 'For a workshop in parts: the materials of each part.',
              items: {
                type: 'object',
                required: ['part', 'slides', ...Object.keys(materials)],
                properties: {
                  part: { type: 'integer', minimum: 1 },
                  slides: { type: ['string', 'null'], format: 'uri' },
                  ...materials,
                },
              },
            },
            translations: {
              type: 'array',
              description: 'The same guide in other languages.',
              items: {
                type: 'object',
                required: ['locale', 'url'],
                properties: {
                  locale: { type: 'string', example: 'pt-br' },
                  url: { type: 'string', format: 'uri-reference' },
                },
              },
            },
            buildNext: {
              type: 'array',
              items: { type: 'string' },
              description: 'Guide IDs to build next.',
            },
            finish: {
              type: 'boolean',
              description: 'Whether the page presents a finished-build prompt.',
            },
          },
        },
        Program: {
          type: 'object',
          required: [
            'slug',
            'name',
            'description',
            'status',
            'url',
            'site',
            'icon',
            'logo',
            'art',
            'color',
            'submit',
            'help',
            'guideCount',
            'guideSlugs',
          ],
          properties: {
            slug: { type: 'string' },
            name: { type: 'string' },
            description: { type: 'string' },
            status: { type: 'string', enum: ['running', 'upcoming', 'ended'] },
            url: { type: 'string', format: 'uri-reference' },
            site: { type: ['string', 'null'], format: 'uri' },
            icon: { type: ['string', 'null'], format: 'uri-reference' },
            logo: { type: ['string', 'null'], format: 'uri-reference' },
            art: {
              type: ['string', 'null'],
              description: 'Program artwork credit or attribution.',
            },
            color: { type: 'string' },
            submit: { type: ['string', 'null'], format: 'uri' },
            help: {
              oneOf: [
                {
                  type: 'object',
                  required: ['channel', 'url'],
                  properties: {
                    channel: { type: 'string' },
                    url: { type: 'string', format: 'uri' },
                  },
                },
                { type: 'null' },
              ],
            },
            guideCount: { type: 'integer', minimum: 0 },
            guideSlugs: { type: 'array', items: { type: 'string' } },
          },
        },
        Topic: {
          type: 'object',
          required: ['slug', 'name', 'description', 'url', 'guideCount', 'guideSlugs'],
          properties: {
            slug: { type: 'string' },
            name: { type: 'string' },
            description: { type: 'string' },
            url: { type: 'string', format: 'uri-reference' },
            guideCount: { type: 'integer', minimum: 0 },
            guideSlugs: { type: 'array', items: { type: 'string' } },
          },
        },
        Stats: {
          type: 'object',
          required: [
            'apiVersion',
            'generatedAt',
            'guideCount',
            'programCount',
            'topicCount',
            'linkCount',
            'unverifiedGuideCount',
            'outdatedGuideCount',
            'byType',
            'byDifficulty',
            'byProgramStatus',
          ],
          properties: {
            apiVersion: { type: 'string' },
            generatedAt: { type: 'string', format: 'date-time' },
            guideCount: { type: 'integer' },
            programCount: { type: 'integer' },
            topicCount: { type: 'integer' },
            linkCount: { type: 'integer' },
            unverifiedGuideCount: { type: 'integer' },
            outdatedGuideCount: { type: 'integer' },
            byType: {
              type: 'object',
              additionalProperties: { type: 'integer' },
            },
            byDifficulty: {
              type: 'object',
              additionalProperties: { type: 'integer' },
            },
            byProgramStatus: {
              type: 'object',
              additionalProperties: { type: 'integer' },
            },
          },
        },
        StatsBreakdown: {
          type: 'object',
          required: [
            'guideCount',
            'programCount',
            'topicCount',
            'linkCount',
            'unverifiedGuideCount',
            'outdatedGuideCount',
            'byType',
            'byDifficulty',
            'byProgramStatus',
          ],
          properties: {
            guideCount: { type: 'integer' },
            programCount: { type: 'integer' },
            topicCount: { type: 'integer' },
            linkCount: { type: 'integer' },
            unverifiedGuideCount: { type: 'integer' },
            outdatedGuideCount: { type: 'integer' },
            byType: {
              type: 'object',
              additionalProperties: { type: 'integer' },
            },
            byDifficulty: {
              type: 'object',
              additionalProperties: { type: 'integer' },
            },
            byProgramStatus: {
              type: 'object',
              additionalProperties: { type: 'integer' },
            },
          },
        },
        GuideList: {
          type: 'object',
          required: ['apiVersion', 'generatedAt', 'count', 'guides'],
          properties: {
            apiVersion: { type: 'string' },
            generatedAt: { type: 'string', format: 'date-time' },
            count: { type: 'integer' },
            guides: {
              type: 'array',
              items: { $ref: '#/components/schemas/Guide' },
            },
          },
        },
        ProgramList: {
          type: 'object',
          required: ['apiVersion', 'generatedAt', 'count', 'programs'],
          properties: {
            apiVersion: { type: 'string' },
            generatedAt: { type: 'string', format: 'date-time' },
            count: { type: 'integer' },
            programs: {
              type: 'array',
              items: { $ref: '#/components/schemas/Program' },
            },
          },
        },
        TopicList: {
          type: 'object',
          required: ['apiVersion', 'generatedAt', 'count', 'topics'],
          properties: {
            apiVersion: { type: 'string' },
            generatedAt: { type: 'string', format: 'date-time' },
            count: { type: 'integer' },
            topics: {
              type: 'array',
              items: { $ref: '#/components/schemas/Topic' },
            },
          },
        },
        SearchIndex: {
          type: 'object',
          required: ['apiVersion', 'generatedAt', 'count', 'guides'],
          properties: {
            apiVersion: { type: 'string' },
            generatedAt: { type: 'string', format: 'date-time' },
            count: { type: 'integer' },
            guides: {
              type: 'array',
              items: {
                type: 'object',
                required: [
                  'slug',
                  'title',
                  'description',
                  'url',
                  'external',
                  'topics',
                  'languages',
                  'tags',
                  'difficulty',
                  'time',
                  'minutes',
                  'ysws',
                  'program',
                ],
                properties: {
                  slug: { type: 'string' },
                  title: { type: 'string' },
                  description: { type: 'string' },
                  url: { type: 'string', format: 'uri-reference' },
                  external: { type: ['string', 'null'], format: 'uri' },
                  topics: { type: 'array', items: { type: 'string' } },
                  languages: { type: 'array', items: { type: 'string' } },
                  tags: { type: 'array', items: { type: 'string' } },
                  difficulty: { type: ['string', 'null'] },
                  time: { type: ['string', 'null'] },
                  minutes: { type: ['number', 'null'] },
                  ysws: { type: ['string', 'null'] },
                  program: {
                    oneOf: [
                      {
                        type: 'object',
                        required: ['slug', 'name'],
                        properties: {
                          slug: { type: 'string' },
                          name: { type: 'string' },
                        },
                      },
                      { type: 'null' },
                    ],
                  },
                },
              },
            },
          },
        },
        Catalog: {
          type: 'object',
          required: ['apiVersion', 'generatedAt', 'stats', 'guides', 'programs', 'topics'],
          properties: {
            apiVersion: { type: 'string' },
            generatedAt: { type: 'string', format: 'date-time' },
            stats: { $ref: '#/components/schemas/StatsBreakdown' },
            guides: {
              type: 'array',
              items: { $ref: '#/components/schemas/Guide' },
            },
            programs: {
              type: 'array',
              items: { $ref: '#/components/schemas/Program' },
            },
            topics: {
              type: 'array',
              items: { $ref: '#/components/schemas/Topic' },
            },
          },
        },
        LegacyGuideList: {
          type: 'object',
          required: ['newer', 'count', 'guides'],
          properties: {
            newer: { type: 'string', format: 'uri' },
            count: { type: 'integer' },
            guides: {
              type: 'array',
              items: { type: 'object', additionalProperties: true },
            },
          },
        },
        LegacyProgramList: {
          type: 'object',
          required: ['newer', 'count', 'programs'],
          properties: {
            newer: { type: 'string', format: 'uri' },
            count: { type: 'integer' },
            programs: {
              type: 'array',
              items: { type: 'object', additionalProperties: true },
            },
          },
        },
        LegacyTopicList: {
          type: 'object',
          required: ['newer', 'count', 'topics'],
          properties: {
            newer: { type: 'string', format: 'uri' },
            count: { type: 'integer' },
            topics: {
              type: 'array',
              items: { type: 'object', additionalProperties: true },
            },
          },
        },
      },
    },
  };
}
