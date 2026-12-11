import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { checkRegionTopology, decodeRecords, decodeRegionTopology, regionAt, topologyToLayers } from '@dajiaohuang/orbcraft/content'
import { GROUPS, PLACES, REGIONS } from '../data/geography'
import { planeToGlobe, PLANE_ANCHOR, PLANE_ON_GLOBE } from '../src/world/frames'

const { topology, detail } = decodeRegionTopology(new Uint8Array(readFileSync('src/map/continent.bin')))
const [regions, groups] = topologyToLayers(topology)

test('the atlas holds every region and macro-region as a clean partition', () => {
  expect(regions.regions.map(r => r.id).sort()).toEqual(REGIONS.map(r => r.id).sort())
  expect(groups.regions.map(r => r.id).sort()).toEqual(GROUPS.map(g => g.id).sort())
  expect(checkRegionTopology(regions)).toEqual([])
  expect(detail?.tolerances).toEqual([0, 0.02, 0.05, 0.1, 0.25])
})
test('every place lies in the region it is filed under, or on its coast', () => {
  const misplaced = PLACES.filter(place => {
    const found = regionAt(regions, planeToGlobe(place.at))
    return found?.id !== place.region && found?.kind !== 'water'
  }).map(p => `${p.id} in ${regionAt(regions, planeToGlobe(p.at))?.id}`)
  expect(misplaced).toEqual([])
})
test('each Skellige island is its own region and holds only its island', () => {
  for (const id of ['ard-skellig', 'an-skellig', 'spikeroog', 'undvik', 'faroe', 'hindarsfjall']) {
    const region = regions.regions.find(r => r.id === id)!
    expect(region.geometry.type).toBe('Polygon')
  }
})
test('the rivers that bound realms run between them', () => {
  // A point just north of the Pontar is Redanian, just south of it Temerian (west of Mahakam).
  expect(regionAt(regions, planeToGlobe([4.0, 0.9]))?.id).toBe('redania')
  expect(regionAt(regions, planeToGlobe([4.0, 0.0]))?.id).toBe('temeria')
  // Cintra lies south of the Yaruga's mouth.
  expect(regionAt(regions, planeToGlobe([0.0, -7.6]))?.id).toBe('cintra')
})
test('the plane maps onto the globe with distances kept from the anchor', () => {
  expect(planeToGlobe(PLANE_ANCHOR)).toEqual([PLANE_ON_GLOBE[0], PLANE_ON_GLOBE[1]])
  const [, lat] = planeToGlobe([PLANE_ANCHOR[0], PLANE_ANCHOR[1] + 10])
  expect(Math.abs(lat - (PLANE_ON_GLOBE[1] + 1000 / 111.195))).toBeLessThan(0.01)
})
test('lines decode with their names', () => {
  const lines = decodeRecords(new Uint8Array(readFileSync('src/map/lines.bin'))) as unknown as { id: string; name: { zh: string } }[]
  expect(lines.find(l => l.id === 'pontar')?.name.zh).toBe('庞塔尔河')
})
