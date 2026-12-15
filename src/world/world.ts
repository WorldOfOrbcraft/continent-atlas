// The world definition: frames, the year count and the vocabulary of the atlas's content packs.
import { axisToYear as calendarAxisToYear, defineWorld, fictionalTimeSystem, yearToAxis as calendarYearToAxis, type Calendar, type Confidence, type ContentProfile } from '@dajiaohuang/orbcraft/content'
import { frames } from './frames'
import { NOTICE } from './notice'

/** Axis value = EPOCH − year (larger is older), so that every interval helper of Orbcraft works unchanged. */
export const EPOCH = 1300
export const northernReckoning = fictionalTimeSystem('northern-reckoning', { en: 'Northern reckoning', zh: '北方纪年' }, {
  id: 'NR', label: { en: 'Northern reckoning (the years the games and novels count; the name is editorial)', zh: '北方纪年（游戏与小说所计年份；名称为编者所加）' },
  era: { en: '', zh: '' }, epochOffset: EPOCH,
  // Years as the games write them (1263, not 1,263); Orbcraft 0.25's year-count option.
  grouping: false,
})
const reckoning = northernReckoning.calendars[0] as Extract<Calendar, { kind: 'year-count' }>
/** A year of the reckoning to the axis and back, by the calendar's own definition (Orbcraft's yearToAxis, axisToYear). */
export const yearToAxis = (year: number) => calendarYearToAxis(reckoning, year)
export const axisToYear = (value: number) => calendarAxisToYear(reckoning, value)

const label = (en: string, zh: string) => ({ en, zh })
/** The editors' confidence in a year (a claim's confidence) as Orbcraft's dating confidence levels (`Dating.confidence`). */
export const DATING_CONFIDENCE: Partial<Record<Confidence, string>> = { high: 'firm', medium: 'conventional', low: 'approximate' }
const mapped = {
  layer: { kind: 'enum', values: ['regions', 'groups'], label: label('Map layer', '地图图层') },
  group: { kind: 'string', label: label('Macro-region', '大区') },
  region: { kind: 'ref', label: label('Region', '地区') },
} as const
export const continentProfile: ContentProfile = {
  id: 'continent-atlas', label: label('Continent atlas', '大陆地图集'),
  // The words of Orbcraft's three dating confidence levels as the chronicle has always put them next to an event.
  relabel: { datingConfidences: {
    firm: label('year firm', '年份可靠'), conventional: label('year commonly given', '通行年份'), approximate: label('approximate', '约数'),
  } },
  entityTypes: [
    { id: 'macro-region', label: label('Macro-region', '大区'), expects: ['body'], attributes: mapped },
    { id: 'region', label: label('Realm or province', '国度或行省'), expects: ['body'], attributes: mapped },
    { id: 'sea', label: label('Sea or lake', '海与湖'), expects: ['body'], attributes: mapped },
    { id: 'settlement', label: label('Settlement', '聚落'), expects: ['places', 'body'], attributes: mapped },
    { id: 'metropolis', label: label('Metropolis', '大都会'), extends: 'settlement' },
    { id: 'city', label: label('City', '城市'), extends: 'settlement' },
    { id: 'town', label: label('Town', '城镇'), extends: 'settlement' },
    { id: 'fortress', label: label('Fortress', '要塞'), extends: 'settlement' },
    { id: 'ruin', label: label('Ruin', '遗迹'), extends: 'settlement' },
    { id: 'landmark', label: label('Landmark', '地标'), extends: 'settlement' },
  ],
  eventKinds: [
    { id: 'war', label: label('War or battle', '战争与战役') }, { id: 'invasion', label: label('Invasion', '入侵') },
    { id: 'fall', label: label('Fall', '陷落') }, { id: 'treaty', label: label('Treaty or summit', '和约与会议') },
    { id: 'cataclysm', label: label('Cataclysm', '浩劫') }, { id: 'coup', label: label('Coup', '政变') },
    { id: 'birth', label: label('Birth', '诞生') }, { id: 'massacre', label: label('Massacre', '屠杀') },
    { id: 'assassination', label: label('Assassination', '刺杀') }, { id: 'crime', label: label('Crimes and plots', '罪案与阴谋') },
  ],
  relationTypes: [
    { id: 'part-of', label: label('part of', '属于'), inverse: { id: 'has-part', label: label('includes', '包括') } },
  ],
}

/** The world's options; scripts/build-content.ts adds Orbcraft's modelProfile to them for validation. */
export const continentWorldOptions = {
  id: 'the-continent', title: { en: 'The Continent', zh: '大陆' }, nature: 'fictional', frames, primaryFrame: 'continent',
  time: northernReckoning, profiles: [continentProfile], notice: NOTICE,
} satisfies Parameters<typeof defineWorld>[0]
export const continentWorld = defineWorld(continentWorldOptions)
