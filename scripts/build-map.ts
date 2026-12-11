// Builds the Continent partition from data/geography.ts and writes src/map/continent.bin (orbcraft.regions, two layers
// sharing arcs, with levels of detail) and src/map/lines.bin (orbcraft.records/v1).
//   bun scripts/build-map.ts            write the files
//   bun scripts/build-map.ts --verify   rebuild in memory and fail if the committed files differ
// Steps, all Orbcraft: the seeds' Voronoi cells within the land and water masks, islands kept whole (seedPartition),
// snapped and checked (snapRegionLayer, checkRegionTopology), refined in the Continent plane (refineRegionLayer),
// moved onto the assumed globe (transformRegionLayer with frames.ts), dissolved into the macro-regions, ranked and
// encoded with the rounding guard (roundingGuard: the bytes are the plain encoding's when rounding breaks nothing).
import { readFileSync, writeFileSync } from 'node:fs'
import {
  buildRegionTopology, checkRegionTopology, dissolveRegions, encodeRecords, encodeRegionTopology, rankRegionTopology,
  refineLine, refineRegionLayer, regionLayerStats, snapRegionLayer, type Region, type RegionLayer,
} from '@dajiaohuang/orbcraft/content'
import { roundingGuard } from '@dajiaohuang/orbcraft/content/repair'
import { seedPartition, type PartitionSeed } from '@dajiaohuang/orbcraft/content/seeds'
import { transformRegionLayer } from '@dajiaohuang/orbcraft/content/transform'
import type { Polygon, Position } from 'geojson'
import { EXTENT, GROUPS, ISLANDS, LAKES, LINES, OCEAN, REGIONS, type XY } from '../data/geography'
import { planeToGlobe } from '../src/world/frames'
import { DETAIL_TOLERANCES } from '../src/map/detail'

const verify = process.argv.includes('--verify')
const polygon = (ring: readonly XY[]): Polygon => ({ type: 'Polygon', coordinates: [[...ring.map(([x, y]) => [x, y]), [ring[0][0], ring[0][1]]]] })
const many = (rings: readonly { ring: readonly XY[] }[]) => ({ type: 'MultiPolygon' as const, coordinates: rings.map(r => polygon(r.ring).coordinates) })
const { x0, y0, x1, y1 } = EXTENT
const box = polygon([[x0, y0], [x1, y0], [x1, y1], [x0, y1]])

// Land is the frame less the sea, with the islands, less the lakes; water is what the land leaves. Each region is
// the union of the Voronoi cells of its seeds within its mask; an island is kept whole and the cells give way.
const islandIds = new Set(ISLANDS.map(island => island.id))
const seeds: PartitionSeed[] = REGIONS.filter(region => !islandIds.has(region.id))
  .flatMap(region => region.seeds.map((point, i) => ({ id: `${region.id}#${i}`, point: [point[0], point[1]], region: region.id, mask: region.kind })))
const byId = new Map(REGIONS.map(region => [region.id, region]))
const partition = seedPartition({
  surface: 'plane', seeds,
  masks: [
    { id: 'land', kind: 'land', geometry: [{ add: box }, { subtract: polygon(OCEAN) }, { add: many(ISLANDS) }, { subtract: many(LAKES) }] },
    { id: 'water', kind: 'water', geometry: box },
  ],
  fixed: ISLANDS.map(island => ({ id: island.id, mask: 'land', geometry: polygon(island.ring) })),
  layer: { id: 'regions', title: { en: 'Realms and provinces of the Continent', zh: '大陆诸国与诸省' }, frame: 'continent-plane', claims: ['claim-map-editorial'] },
  region: id => {
    const region = byId.get(id)!
    return { name: { en: region.en, zh: region.zh }, attributes: { group: region.group }, kind: region.kind }
  },
})
if (partition.empty.length) throw Error(`build-map: no ground inside the cells of ${partition.empty.join(', ')}`)
// Regions in the order of data/geography.ts: land, then the islands, then the waters.
const rank = (region: Region) => {
  const source = byId.get(region.id)!
  return (source.kind === 'water' ? 2 : islandIds.has(region.id) ? 1 : 0) * 1000 + REGIONS.indexOf(source)
}
// buildRegionTopology ends an arc at every ring's first vertex, so where rings start decides the arcs and with them
// the levels of detail. Each ring starts at its lowest-left vertex, exteriors anticlockwise and holes clockwise,
// holes from the left.
const startLowLeft = (ring: Position[]): Position[] => {
  const open = ring.slice(0, -1)
  let k = 0
  open.forEach((p, i) => { if (p[0] < open[k][0] || (p[0] === open[k][0] && p[1] < open[k][1])) k = i })
  const out = [...open.slice(k), ...open.slice(0, k)]
  return [...out, out[0]]
}
const signed = (ring: Position[]) => ring.slice(0, -1).reduce((sum, p, i) => sum + p[0] * ring[i + 1][1] - ring[i + 1][0] * p[1], 0)
const before = (a: Position[], b: Position[]) => a[0][0] - b[0][0] || a[0][1] - b[0][1]
const orient = (polygon: Position[][]) => {
  const rings = polygon.map((ring, k) => startLowLeft((signed(ring) > 0) === (k === 0) ? ring : [...ring].reverse()))
  return [rings[0], ...rings.slice(1).sort(before)]
}
const planeRegions = [...partition.layer.regions].sort((a, b) => rank(a) - rank(b)).map((region): Region => ({
  ...region,
  geometry: region.geometry.type === 'Polygon'
    ? { type: 'Polygon', coordinates: orient(region.geometry.coordinates) }
    : { type: 'MultiPolygon', coordinates: region.geometry.coordinates.map(orient) },
}))

const planeLayer: RegionLayer = snapRegionLayer({ ...partition.layer, regions: planeRegions }, 1e-6)
const problems = checkRegionTopology(planeLayer, { tolerance: 1e-7 })
if (problems.length) throw Error(`build-map: the plane partition has problems:\n${problems.slice(0, 20).map(p => `${p.region} ${p.kind} ${p.message}`).join('\n')}`)

// Coasts rougher than land borders; the map's own edge stays straight.
const onExtent = (a: number[], b: number[]) =>
  (a[0] === x0 && b[0] === x0) || (a[0] === x1 && b[0] === x1) || (a[1] === y0 && b[1] === y0) || (a[1] === y1 && b[1] === y1)
const kindOf = new Map(planeRegions.map(region => [region.id, region.kind]))
const refined = refineRegionLayer(planeLayer, {
  seed: 'continent-atlas/plane/1', maxSegment: 0.07, maxDeviation: 0.35,
  lock: edge => onExtent(edge.a, edge.b),
  roughness: edge => {
    const kinds = new Set(edge.regions.map(id => kindOf.get(id)))
    return kinds.size > 1 || edge.regions.length === 1 ? 0.3 : kinds.has('water') ? 0.05 : 0.16
  },
})
// Moved onto the globe; long straight edges (the map's frame) are densified first, so that they stay close to the
// plane's straight line instead of becoming one long great-circle arc (both sides of an edge get the same points).
const regionLayer: RegionLayer = transformRegionLayer(refined.layer, p => planeToGlobe(p as unknown as XY), { maxSegment: 0.1, layer: { frame: 'continent' } })
const globeProblems = checkRegionTopology(regionLayer, { tolerance: 1e-9 })
if (globeProblems.length) throw Error(`build-map: the globe partition has problems:\n${globeProblems.slice(0, 20).map(p => `${p.region} ${p.kind} ${p.message}`).join('\n')}`)

const groupName = new Map(GROUPS.map(group => [group.id, group]))
const groupLayer: RegionLayer = {
  ...dissolveRegions(regionLayer, {
    group: region => region.attributes?.group as string,
    describe: (group, members) => ({ name: { en: groupName.get(group as never)!.en, zh: groupName.get(group as never)!.zh }, kind: members[0].kind }),
  }),
  id: 'groups', title: { en: 'Macro-regions of the Continent', zh: '大陆大区' }, frame: 'continent', claims: ['claim-map-editorial'],
}

const topology = buildRegionTopology([regionLayer, groupLayer])
const detail = rankRegionTopology(topology, [...DETAIL_TOLERANCES])
const atlas = encodeRegionTopology(topology, { digits: 4, detail, verify: roundingGuard })

const lineRecords = LINES.map(line => ({
  id: line.id, kind: line.kind, name: { en: line.en, zh: line.zh },
  geometry: {
    type: 'LineString' as const,
    coordinates: refineLine(line.points.map(([x, y]) => [x, y]), { seed: `continent-atlas/lines/${line.id}`, maxSegment: 0.07, roughness: line.kind === 'river' ? 0.18 : 0.1 })
      .map(p => planeToGlobe(p as unknown as XY)),
  },
}))
const lines = encodeRecords(lineRecords, { digits: 4 })

const stats = regionLayerStats(regionLayer)
const summary = {
  regions: regionLayer.regions.length, land: regionLayer.regions.filter(r => r.kind === 'land').length,
  water: regionLayer.regions.filter(r => r.kind === 'water').length, groups: groupLayer.regions.length,
  verticesBefore: refined.stats.verticesBefore, verticesAfter: refined.stats.verticesAfter,
  arcs: topology.arcs.length, atlasBytes: atlas.length, linesBytes: lines.length, stats,
}

const outputs: [string, Uint8Array][] = [['src/map/continent.bin', atlas], ['src/map/lines.bin', lines]]
if (verify) {
  const stale = outputs.filter(([file, bytes]) => {
    try { return !Buffer.from(readFileSync(file)).equals(Buffer.from(bytes)) } catch { return true }
  })
  if (stale.length) { console.error(`build-map --verify: ${stale.map(([f]) => f).join(', ')} differ from data/geography.ts; run bun run map:build`); process.exit(1) }
  console.log(`build-map --verify: ok (${summary.regions} regions, ${summary.arcs} arcs, ${atlas.length} + ${lines.length} B)`)
} else {
  for (const [file, bytes] of outputs) writeFileSync(file, bytes)
  writeFileSync('docs/map-stats.json', JSON.stringify(summary, null, 2) + '\n')
  console.log(summary)
}
