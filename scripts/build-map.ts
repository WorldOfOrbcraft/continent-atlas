// Builds the Continent partition from data/geography.ts and writes src/map/continent.bin (orbcraft.regions, two layers
// sharing arcs, with levels of detail) and src/map/lines.bin (orbcraft.records/v1).
//   bun scripts/build-map.ts            write the files
//   bun scripts/build-map.ts --verify   rebuild in memory and fail if the committed files differ
// Steps: Voronoi cells of each region's seeds (d3-delaunay), cut by the coast with polygon-clipping, snapped and
// checked with Orbcraft (snapRegionLayer, checkRegionTopology), refined with refineRegionLayer in the Continent plane,
// moved onto the assumed globe (frames.ts), dissolved into the macro-regions, ranked and encoded.
import { readFileSync, writeFileSync } from 'node:fs'
import { Delaunay } from 'd3-delaunay'
import clipping, { type MultiPolygon, type Polygon, type Ring } from 'polygon-clipping'
import {
  buildRegionTopology, checkRegionTopology, dissolveRegions, encodeRecords, encodeRegionTopology, rankRegionTopology,
  refineLine, refineRegionLayer, regionLayerStats, snapRegionLayer, type Region, type RegionLayer,
} from '@dajiaohuang/orbcraft/content'
import { EXTENT, GROUPS, ISLANDS, LAKES, LINES, OCEAN, REGIONS, type XY } from '../data/geography'
import { planeToGlobe } from '../src/world/frames'
import { DETAIL_TOLERANCES } from '../src/map/detail'

const verify = process.argv.includes('--verify')
const close = (ring: readonly XY[]): Ring => {
  const out = ring.map(([x, y]) => [x, y] as [number, number])
  return [...out, out[0]]
}
const { x0, y0, x1, y1 } = EXTENT
const box: Polygon = [close([[x0, y0], [x1, y0], [x1, y1], [x0, y1]])]

const islands: MultiPolygon = ISLANDS.map(island => [close(island.ring)])
const islandOf = new Map(ISLANDS.map(island => [island.id, [close(island.ring)] as Polygon]))
const ocean = clipping.difference([close(OCEAN)], islands)
const water = clipping.union(ocean, ...LAKES.map(lake => [close(lake.ring)] as Polygon))
const landMask = clipping.difference(box, water)

function ringArea(ring: Ring) {
  let sum = 0
  for (let i = 0; i < ring.length - 1; i++) sum += ring[i][0] * ring[i + 1][1] - ring[i + 1][0] * ring[i][1]
  return sum / 2
}
const polygonArea = (polygon: Polygon) => Math.abs(ringArea(polygon[0])) - polygon.slice(1).reduce((n, r) => n + Math.abs(ringArea(r)), 0)

/** The union of the Voronoi cells of every seed of each region, within a mask. Islands are not cells: a region
 * named after an island is that island's land, and the mainland's cells are cut where the islands are. */
function cells(kind: 'land' | 'water', mask: MultiPolygon) {
  if (kind === 'land') mask = clipping.difference(mask, islands)
  const regions = REGIONS.filter(region => region.kind === kind && !islandOf.has(region.id))
  const seeds = regions.flatMap(region => region.seeds.map(seed => ({ region, seed })))
  const voronoi = Delaunay.from(seeds.map(s => s.seed as [number, number])).voronoi([x0, y0, x1, y1])
  return regions.map(region => {
    const own: Polygon[] = []
    seeds.forEach((s, i) => { if (s.region === region) own.push([voronoi.cellPolygon(i) as Ring]) })
    const shape = clipping.intersection(clipping.union(own[0], ...own.slice(1)), mask)
      .filter(polygon => polygonArea(polygon) > 1e-5)
    if (!shape.length) throw Error(`build-map: ${region.id} has no ${kind} inside its cells`)
    return { region, shape }
  })
}

const rounded = (shape: MultiPolygon) => shape.map(polygon => polygon.map(ring => ring.map(([x, y]) => [Number(x.toFixed(9)), Number(y.toFixed(9))])))
const islandPieces = REGIONS.filter(region => islandOf.has(region.id)).map(region => ({ region, shape: clipping.intersection(islandOf.get(region.id)!, landMask) }))
const pieces = [...cells('land', landMask), ...islandPieces, ...cells('water', water)]
const planeRegions: Region[] = pieces.map(({ region, shape }) => {
  const coordinates = rounded(shape)
  return {
    id: region.id,
    name: { en: region.en, zh: region.zh },
    attributes: { group: region.group },
    kind: region.kind,
    geometry: coordinates.length === 1 ? { type: 'Polygon', coordinates: coordinates[0] } : { type: 'MultiPolygon', coordinates },
  }
})

const planeLayer: RegionLayer = snapRegionLayer({
  id: 'regions', title: { en: 'Realms and provinces of the Continent', zh: '大陆诸国与诸省' }, frame: 'continent-plane', regions: planeRegions, claims: ['claim-map-editorial'],
}, 1e-6)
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
// Long straight edges (the map's frame) are densified before the move, so that on the globe they stay close to the
// plane's straight line instead of becoming one long great-circle arc. Points are computed from the lexically
// smaller end, so an edge shared by two regions gets the same points in both.
const DENSIFY = 0.1
function densify(ring: number[][]): number[][] {
  const out: number[][] = []
  for (let i = 0; i < ring.length - 1; i++) {
    const a = ring[i], b = ring[i + 1]
    out.push(a)
    const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / DENSIFY)
    if (n < 2) continue
    const flip = a[0] > b[0] || (a[0] === b[0] && a[1] > b[1])
    const [p, q] = flip ? [b, a] : [a, b]
    const mid = Array.from({ length: n - 1 }, (_, k) => [p[0] + (q[0] - p[0]) * (k + 1) / n, p[1] + (q[1] - p[1]) * (k + 1) / n])
    out.push(...(flip ? mid.reverse() : mid))
  }
  out.push(ring[ring.length - 1])
  return out
}
const move = (ring: number[][]) => densify(ring).map(p => planeToGlobe(p as unknown as XY))
const toGlobe = (shape: Region['geometry']): Region['geometry'] => shape.type === 'Polygon'
  ? { type: 'Polygon', coordinates: shape.coordinates.map(move) as never }
  : { type: 'MultiPolygon', coordinates: shape.coordinates.map(polygon => polygon.map(move)) as never }

const regionLayer: RegionLayer = {
  ...refined.layer, frame: 'continent',
  regions: refined.layer.regions.map(region => ({ ...region, geometry: toGlobe(region.geometry) })),
}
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
const atlas = encodeRegionTopology(topology, { digits: 4, detail })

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
