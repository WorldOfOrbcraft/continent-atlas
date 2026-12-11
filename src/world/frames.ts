// The two frames of the atlas. Only the relative layout of the Continent comes from the setting; the plane's unit,
// the planet's radius and the plane's placement on the globe are editorial choices, stated in docs/licensing.md
// and on the About page.
import type { WorldFrame } from '@dajiaohuang/orbcraft/content'
import { sphereDestination } from '@dajiaohuang/orbcraft/geodesy'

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
    nature: 'editorial', extent: [-8, -21, 22, 11], parent: { frame: 'continent', position: [...PLANE_ON_GLOBE] },
  },
]

/** A point of the plane on the globe: azimuthal equidistant about PLANE_ANCHOR (distance and bearing kept from it). */
export function planeToGlobe([x, y]: readonly [number, number]): [number, number] {
  const dx = x - PLANE_ANCHOR[0], dy = y - PLANE_ANCHOR[1]
  const distance = Math.hypot(dx, dy) * PLANE_UNIT_M
  if (distance === 0) return [PLANE_ON_GLOBE[0], PLANE_ON_GLOBE[1]]
  const bearing = Math.atan2(dx, dy) * 180 / Math.PI
  const [lon, lat] = sphereDestination([PLANE_ON_GLOBE[0], PLANE_ON_GLOBE[1]], bearing, distance, WORLD_RADIUS_M)
  return [Number(lon.toFixed(6)), Number(lat.toFixed(6))]
}
