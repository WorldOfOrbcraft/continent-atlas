// Builds the atlas's content pack from data/ and writes what the site loads to public/content/:
//   outline.json   every item without evidence or long text (outlineContentPack), for the map, lists and chronicle
//   search.json    the search index over names, aliases and summaries (buildSearchIndex)
//   manifest.json  the chunks and what each holds (contentPackManifest)
//   chunks/*.json  the full items by macro-region and the chronicle (splitContentPack)
// and docs/content-audit.json (auditContentPack). Fails on any validateContentPack problem.
//   bun scripts/build-content.ts [--check]   --check builds in memory and writes nothing
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import {
  CONTENT_PACK_FORMAT, auditContentPack, buildSearchIndex, contentPackManifest, outlineContentPack, searchDocumentsOf,
  splitContentPack, validateContentPack, worldPackFields,
  type Claim, type ContentEntity, type ContentEvent, type ContentPack, type ContentRelation, type NameRecord,
} from '@dajiaohuang/orbcraft/content'
import { decodeRegionTopology, defineWorld, topologyToLayers, regionLabelPoint, type Placement } from '@dajiaohuang/orbcraft/content'
import { modelProfile } from '@dajiaohuang/orbcraft/content/model'
import { GROUPS, PLACES, REGIONS, type Named } from '../data/geography'
import { CHRONICLE } from '../data/chronicle'
import { SOURCES, SOURCE_IDS } from '../data/sources'
import { CUSTOMARY_ZH } from '../data/names'
import { planeToGlobe } from '../src/world/frames'
import { continentWorldOptions, DATING_CONFIDENCE, yearToAxis } from '../src/world/world'

export interface DraftEntry {
  summary?: { en: string; zh: string }; body?: { en: string; zh: string }; sources?: string[]; uncertain?: string[]
}
const check = process.argv.includes('--check')
// Validated with Orbcraft's model profile too (placements, locators, name verification, text policy), so the model
// fields are checked; the site itself loads only the world's own profile.
const continentWorld = defineWorld({ ...continentWorldOptions, profiles: [...continentWorldOptions.profiles, modelProfile] })
/** Every position on the map was drawn by the editors from relative descriptions (claim-map-editorial). */
const EDITORS_DRAWING: Placement = { basis: 'inferred', claims: ['claim-map-editorial'] }
// Relative descriptions already cited by these entries; keep the editorial coordinates as authored.
const CITY_PLACEMENT_NOTES: Record<string, NonNullable<Placement['note']>> = {
  'novigrad-city': {
    en: 'The city entry cites Wild Hunt and the saga for Novigrad on the Pontar near its mouth. This locates the city at the estuary on the atlas, with the point chosen by the editors.',
    zh: '城市条目引用《狂猎》和长篇小说系列，将诺维格瑞定位于庞塔尔河口一带。图集据此把城市放在河口附近，由编者选定标注点。',
  },
  'gors-velen': {
    en: 'Time of Contempt places the town across a narrow channel from Thanedd. The atlas positions it on the coast facing the island, with the point and the channel drawn by the editors.',
    zh: '《轻蔑时代》记载城镇与仙尼德岛隔着一道狭窄水道。图集将城镇放在与岛相对的海岸，城镇标注点和水道取自编者绘制。',
  },
}
const entries: Record<string, DraftEntry> = existsSync('data/entries.json') ? JSON.parse(readFileSync('data/entries.json', 'utf8')) : {}

const claims: Claim[] = [
  { id: 'claim-map-editorial', subject: 'map', nature: 'illustrative', confidence: 'low', links: [{ sourceId: 'tw3', relation: 'contextualizes' }, { sourceId: 'blood-of-elves', relation: 'contextualizes' }],
    statement: { en: 'Coastlines, borders and positions are the atlas editors’ own drawing from the relative positions the games and novels describe; no official map was traced, and the scale is an editorial assumption.', zh: '海岸线、边界与位置均由本站编者依据游戏与小说所述的相对方位自行绘制，未描摹任何官方地图；比例尺为编者假定。' } },
  { id: 'claim-imperial-provinces', subject: 'imperial-provinces', nature: 'illustrative', confidence: 'low', links: [{ sourceId: 'baptism-of-fire', relation: 'contextualizes' }, { sourceId: 'tw3-bw', relation: 'contextualizes' }],
    statement: { en: 'The setting names these imperial provinces but describes few of their borders; their shapes and relative positions south of the Yaruga are the editors’ approximation.', zh: '设定提到这些帝国行省，却很少描述其边界；雅鲁加河以南各省的形状与相对位置为编者的近似。' } },
]
const claimFor = (id: string, sources: string[] | undefined): string[] => {
  const links = (sources ?? []).filter(source => SOURCE_IDS.has(source))
  if (!links.length) return []
  claims.push({
    id: `claim-${id}`, subject: id, nature: 'editorial', confidence: 'medium', links: links.map(sourceId => ({ sourceId, relation: 'supports' })),
    statement: { en: 'Setting lore as described in the cited sources, summarised in the editors’ words.', zh: '设定内容依据所列出处，由编者自行概述。' },
  })
  return [`claim-${id}`]
}

const nameRecords = (item: Named): NameRecord[] => [
  { text: item.en, language: 'en', standing: 'original', claims: [] },
  { text: item.zh, language: 'zh-Hans', standing: item.zhStanding === 'editorial' || !CUSTOMARY_ZH.has(item.id) ? 'editorial' : 'customary', claims: [] },
]
const entity = (item: Named, type: string, extra: Partial<ContentEntity> = {}, extraClaims: string[] = []): ContentEntity => {
  const draft = entries[item.id]
  return {
    id: item.id, ref: item.id, type, name: { en: item.en, zh: item.zh }, names: nameRecords(item),
    ...(draft?.summary ? { summary: draft.summary } : {}), ...(draft?.body ? { body: draft.body } : {}),
    ...extra, claims: [...extraClaims, ...claimFor(item.id, draft?.sources)],
  }
}

// Label points of the regions on the globe, from the built atlas.
const { topology } = decodeRegionTopology(new Uint8Array(readFileSync('src/map/continent.bin')))
const [regionLayer, groupLayer] = topologyToLayers(topology)
const labelOf = new Map([...regionLayer.regions, ...groupLayer.regions].map(region => [region.id, regionLabelPoint(region)?.point]))
const at = (id: string) => {
  const point = labelOf.get(id)
  return point ? [{ kind: 'place' as const, position: [Number(point[0].toFixed(4)), Number(point[1].toFixed(4))] as [number, number], frame: 'continent', placement: EDITORS_DRAWING }] : []
}

const relations: ContentRelation[] = []
const partOf = (from: string, to: string) => relations.push({ id: `${from}--part-of--${to}`, type: 'part-of', from, to, claims: [] })

const SOUTH = new Set(REGIONS.filter(region => region.group === 'imperial-north' || region.group === 'imperial-south').map(region => region.id))
const entities: ContentEntity[] = [
  ...GROUPS.filter(group => group.id !== 'waters').map(group => entity(group, 'macro-region', { regions: [group.id], places: at(group.id), attributes: { layer: 'groups' } }, ['claim-map-editorial'])),
  ...REGIONS.map(region => {
    if (region.group !== 'waters') partOf(region.id, region.group)
    return entity(region, region.kind === 'water' ? 'sea' : 'region', { regions: [region.id], places: at(region.id), attributes: { group: region.group, layer: 'regions' } },
      ['claim-map-editorial', ...(SOUTH.has(region.id) ? ['claim-imperial-provinces'] : [])])
  }),
  ...PLACES.map(place => {
    partOf(place.id, place.region)
    const position = planeToGlobe(place.at)
    const note = CITY_PLACEMENT_NOTES[place.id]
    return entity(place, place.type, { places: [{ kind: 'place', position, frame: 'continent', placement: note ? { ...EDITORS_DRAWING, note } : EDITORS_DRAWING }], regions: [place.region], attributes: { region: place.region } }, ['claim-map-editorial'])
  }),
]

const events: ContentEvent[] = CHRONICLE.map(event => {
  const years = `${event.start}${event.end ? `–${event.end}` : ''}`
  const claim: Claim = {
    id: `claim-event-${event.id}`, subject: `event-${event.id}`, nature: 'editorial', confidence: event.confidence,
    links: event.sources.map(sourceId => ({ sourceId, relation: 'supports' as const })),
    statement: event.dating
      ? { en: `Dated ${years}${event.approximate ? ' (approximate)' : ''}. ${event.dating.en}`, zh: `年代：${years}${event.approximate ? '（约数）' : ''}。${event.dating.zh}` }
      : { en: `Dated ${years} in the cited sources.`, zh: `出处所载年代：${years}。` },
  }
  claims.push(claim)
  return {
    id: event.id, ref: `event-${event.id}`, kind: event.kind, title: event.title, summary: event.summary,
    time: { older: yearToAxis(event.start), younger: yearToAxis(event.end ?? event.start), basis: 'fictional', display: 'NR', ...(event.approximate || event.variants ? { uncertaintyLevel: 'unstated' as const } : {}) },
    ...(event.places ? { regions: event.places } : {}), claims: [claim.id],
    ...(event.variants ? {
      datings: event.variants.map(variant => {
        const id = `claim-event-${event.id}-${variant.year}`
        claims.push({ id, subject: `event-${event.id}`, nature: 'editorial', confidence: 'low', links: variant.sources.map(sourceId => ({ sourceId, relation: 'supports' as const })),
          statement: { en: `${variant.year}: ${variant.en}.`, zh: `${variant.year} 年：${variant.zh}。` } })
        const axis = yearToAxis(variant.year)
        return { id: String(variant.year), label: { en: variant.en, zh: variant.zh }, time: { older: axis, younger: axis, basis: 'fictional' as const, display: 'NR' }, claims: [id], confidence: DATING_CONFIDENCE.low }
      }),
    } : {}),
  }
})

const pack: ContentPack = {
  format: CONTENT_PACK_FORMAT, id: 'continent-atlas', version: '0.1.0', producer: 'continent-atlas', generatedAt: '2026-12-11T00:00:00.000Z',
  license: 'Unofficial fan work under the CD PROJEKT RED Fan Content Guidelines; not approved/endorsed by CD PROJEKT RED',
  title: { en: 'Continent Atlas', zh: '大陆地图集' }, ...worldPackFields(continentWorld),
  sources: SOURCES, claims, entities, relations, events,
}

const problems = validateContentPack(pack, { registry: continentWorld.registry })
if (problems.length) { console.error([...new Set(problems.map(p => p.message.replace(/[a-z-]+ (is not|for) /, "X $1 ")))].slice(0, 30)); throw Error(`build-content: ${problems.length} problems`) }
const audit = auditContentPack(pack, { registry: continentWorld.registry })

const groupOfRegion = new Map(REGIONS.map(region => [region.id, region.group]))
const chunkOf = ({ kind, id }: { kind: string; id: string }): string | null | undefined => {
  if (kind === 'source' || kind === 'claim') return null
  if (kind === 'event') return 'chronicle'
  if (kind === 'frame') return 'world'
  if (kind === 'relation') return null
  if (kind !== 'entity') return undefined
  if (GROUPS.some(group => group.id === id)) return `group-${id}`
  const region = PLACES.find(place => place.id === id)?.region ?? id
  return `group-${groupOfRegion.get(region) ?? 'other'}`
}
const chunks = splitContentPack(pack, { chunkOf: chunkOf as never })
const manifest = await contentPackManifest(chunks, { index: true })
const outline = outlineContentPack(pack, { relations: false })
const search = buildSearchIndex(searchDocumentsOf(pack, { fields: ['name', 'alias', 'summary'] }))

const files: [string, unknown][] = [
  ['outline.json', outline], ['search.json', search], ['manifest.json', manifest],
  ...[...chunks].map(([id, chunk]): [string, unknown] => [`chunks/${id}.json`, chunk]),
]
const withBody = entities.filter(e => e.body).length
console.log(`build-content: ${entities.length} entities (${withBody} with bilingual text), ${events.length} events, ${claims.length} claims, ${chunks.size} chunks; audit ${audit.issues.length} issues`)
if (!check) {
  rmSync('public/content', { recursive: true, force: true })
  mkdirSync('public/content/chunks', { recursive: true })
  for (const [file, value] of files) writeFileSync(`public/content/${file}`, JSON.stringify(value))
  mkdirSync('docs', { recursive: true })
  writeFileSync('docs/content-audit.json', JSON.stringify({ totals: audit.totals, coverage: audit.coverage, issues: audit.issues.slice(0, 80) }, null, 1) + '\n')
}
