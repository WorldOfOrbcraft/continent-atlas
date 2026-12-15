// Loads the built atlas: the partition (two layers on shared arcs, with levels of detail) and the lines. The host
// serves both .bin files Brotli-compressed (orbcraft-site precompress and the vercel.json it routes by).
import { fetchBytes } from '@dajiaohuang/orbcraft/data/bytes'
import { decodeRecords, decodeRegionTopology, type DetailLevels, type RegionTopology } from '@dajiaohuang/orbcraft/content'
import atlasUrl from './continent.bin?url'
import linesUrl from './lines.bin?url'

export interface LineRecord { id: string; kind: 'river' | 'range'; name: { en: string; zh: string }; geometry: GeoJSON.LineString }
export interface Atlas { topology: RegionTopology; detail?: DetailLevels; lines: LineRecord[] }

// fetchBytes throws on a status other than 2xx; the limit is far above the atlas (about 50 KB) and the lines.
const bytes = (url: string) => fetchBytes(url, { maximumBytes: 8 * 1024 * 1024 })

let atlas: Promise<Atlas> | undefined
export function loadAtlas(): Promise<Atlas> {
  return atlas ??= Promise.all([bytes(atlasUrl), bytes(linesUrl)]).then(([regions, lines]) => {
    const { topology, detail } = decodeRegionTopology(regions)
    return { topology, detail, lines: decodeRecords(lines) as LineRecord[] }
  })
}
