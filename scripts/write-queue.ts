// Lists the entries the writers draft, in batches: bun scripts/write-queue.ts > content-drafts/queue.json
import { GROUPS, PLACES, REGIONS } from '../data/geography'
const items = [
  ...GROUPS.filter(g => g.id !== 'waters').map(g => ({ id: g.id, en: g.en, zh: g.zh, type: 'macro-region' })),
  ...REGIONS.map(r => ({ id: r.id, en: r.en, zh: r.zh, type: r.kind === 'water' ? 'sea' : 'region', group: r.group })),
  ...PLACES.map(p => ({ id: p.id, en: p.en, zh: p.zh, type: p.type, region: p.region })),
]
const batches = Number(process.argv[2] ?? 4)
const size = Math.ceil(items.length / batches)
console.log(JSON.stringify(Array.from({ length: batches }, (_, i) => items.slice(i * size, (i + 1) * size)), null, 1))
