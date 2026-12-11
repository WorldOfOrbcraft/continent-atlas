// Loads the built atlas: the partition (two layers on shared arcs, with levels of detail) and the lines. The host
// serves both .bin files Brotli-compressed (orbcraft-site precompress and the vercel.json it routes by).
import { decodeRecords, decodeRegionTopology, type DetailLevels, type RegionTopology } from '@dajiaohuang/orbcraft/content'
import atlasUrl from './continent.bin?url'
import linesUrl from './lines.bin?url'

export interface LineRecord { id: string; kind: 'river' | 'range'; name: { en: string; zh: string }; geometry: GeoJSON.LineString }
export interface Atlas { topology: RegionTopology; detail?: DetailLevels; lines: LineRecord[] }

async function bytes(url: string): Promise<Uint8Array> {
  const response = await fetch(url)
  if (!response.ok) throw Error(`${url}: ${response.status}`)
  return new Uint8Array(await response.arrayBuffer())
}

let atlas: Promise<Atlas> | undefined
export function loadAtlas(): Promise<Atlas> {
  return atlas ??= Promise.all([bytes(atlasUrl), bytes(linesUrl)]).then(([regions, lines]) => {
    const { topology, detail } = decodeRegionTopology(regions)
    return { topology, detail, lines: decodeRecords(lines) as unknown as LineRecord[] }
  })
}
