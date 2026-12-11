// The two frames of the atlas. Only the relative layout of the Continent comes from the setting; the plane's unit,
// the planet's radius and the plane's placement on the globe are editorial choices, stated in docs/licensing.md
// and on the About page.
import type { WorldFrame } from '@dajiaohuang/orbcraft/content'
import { frameToParent } from '@dajiaohuang/orbcraft/content/frames'

/**
 * The radius of the Continent's world. Neither the games nor the novels give one, so the atlas assumes Earth's mean
 * radius. Distances on the globe follow from this assumption, not from canon.
 */
export const WORLD_RADIUS_M = 6_371_008.8
/** Plane units of the Continent frame: hundreds of kilometres (an editorial scale; no official map gives one). */
export const PLANE_UNIT_M = 100_000
/** The plane point placed at PLANE_ON_GLOBE (editorial placement, longitude east, latitude north). */
export const PLANE_ANCHOR: readonly [number, number] = [7, -5]
export const PLANE_ON_GLOBE: readonly [number, number] = [20, 45]

export const frames: WorldFrame[] = [
  {
    id: 'continent', label: { en: 'The Continent’s world (body-fixed, degrees; assumed globe)', zh: '大陆所在世界（固连坐标，度；假定球体）' },
    shape: 'sphere', radiusM: WORLD_RADIUS_M, nature: 'editorial',
  },
  {
    id: 'continent-plane', label: { en: 'Continent plane (hundreds of kilometres, editorial scale)', zh: '大陆平面（百公里，编者比例）' }, shape: 'plane', unit: '100 km',
    nature: 'editorial', extent: [-8, -21, 22, 11],
    // Azimuthal equidistant about PLANE_ANCHOR, which lies at PLANE_ON_GLOBE: distance and bearing kept from it.
    parent: {
      frame: 'continent', position: [...PLANE_ON_GLOBE],
      link: { kind: 'local-plane', projection: 'azimuthal-equidistant', center: [...PLANE_ON_GLOBE], origin: [...PLANE_ANCHOR], metresPerUnit: PLANE_UNIT_M },
    },
  },
]

/** A point of the plane on the globe, by the plane frame's link (frameToParent), to 6 decimals. */
export function planeToGlobe([x, y]: readonly [number, number]): [number, number] {
  const at = frameToParent(frames[1], frames[0], [x, y])
  if (!at) throw RangeError(`planeToGlobe: no place for [${x}, ${y}]`)
  return [Number(at[0].toFixed(6)), Number(at[1].toFixed(6))]
}
