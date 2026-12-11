import { expect, test } from 'bun:test'
import { existsSync, readFileSync } from 'node:fs'
import { searchContent, type ContentPack, type SearchIndex } from '@dajiaohuang/orbcraft/content'
import { CHRONICLE } from '../data/chronicle'

const outline: ContentPack = JSON.parse(readFileSync('public/content/outline.json', 'utf8'))
const chronicle: ContentPack = JSON.parse(readFileSync('public/content/chunks/chronicle.json', 'utf8'))
const search: SearchIndex = JSON.parse(readFileSync('public/content/search.json', 'utf8'))

test('content has been built', () => { expect(existsSync('public/content/manifest.json')).toBe(true) })
test('every entity is bilingual, with a summary in both languages', () => {
  const missing = (outline.entities ?? []).filter(e => !(e.name as { en: string; zh: string }).zh || !(e.summary as { en?: string; zh?: string } | undefined)?.zh || !(e.summary as { en?: string })?.en)
  expect(missing.map(e => e.id)).toEqual([])
})
test('search finds places in both languages', () => {
  expect(searchContent(search, '诺维格瑞', { limit: 5, within: true }).map(h => h.ref)).toContain('novigrad-city')
  expect(searchContent(search, 'brokilon', { limit: 5 }).map(h => h.ref)).toContain('brokilon')
})
test('disputed events carry their parallel datings', () => {
  for (const event of CHRONICLE.filter(e => e.variants)) {
    const built = chronicle.events?.find(e => e.id === event.id)!
    expect(built.datings?.map(d => Number(d.id))).toEqual(event.variants!.map(v => v.year))
  }
})
test('the notice names CD PROJEKT RED and says unofficial', () => {
  const notice = readFileSync('src/world/notice.ts', 'utf8')
  expect(notice).toContain('This is an unofficial fan work and is not approved/endorsed by CD PROJEKT RED.')
})
