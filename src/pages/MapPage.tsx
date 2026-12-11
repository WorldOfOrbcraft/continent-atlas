// The map of the Continent. The default view is the Continent plane: the azimuthal equidistant projection about the
// plane's anchor, so the editors' plane is shown undistorted. The globe and other projections show the same data on
// the assumed globe; switching keeps the scale at the centre (matchZoom).
import { useEffect, useMemo, useRef, useState } from 'react'
import type { GeoProjection } from 'd3-geo'
import { matchZoom, type Camera, type ProjectionId } from '@dajiaohuang/orbcraft'
import { topologyToLayers } from '@dajiaohuang/orbcraft/content'
import { graticule } from '@dajiaohuang/orbcraft/guides'
import { graticuleLabelRequests, layoutLabels, pointLabelCandidates, regionLabelAnchors, regionLabelCandidates, type LabelProjection, type LabelRequest, type RegionLabelAnchor } from '@dajiaohuang/orbcraft/labels'
import { createRegionPainter, featurePaths, pointInView, type RegionPainter } from '@dajiaohuang/orbcraft/overlays'
import { pickFirst, pickPoint, regionPicker, type Picker } from '@dajiaohuang/orbcraft/overlays/pick'
import { register as registerAzimuthalEquidistant } from '@dajiaohuang/orbcraft/projections/azimuthal-equidistant'
import { prepareMapCanvas } from '@dajiaohuang/orbcraft/view'
import { mapCameras, mountCameraView } from '@dajiaohuang/orbcraft/view/interact'
import type { ContentEntity } from '@dajiaohuang/orbcraft/content'
import { loadOutline, type Outline } from '../content'
import { pick, useLang, useT } from '../i18n'
import { Link } from '../link'
import { loadAtlas, type Atlas } from '../map/atlas'
import { PLANE_ON_GLOBE } from '../world/frames'

registerAzimuthalEquidistant()

/** Projections offered; the extended ones are registered when chosen. */
const PROJECTIONS: { id: ProjectionId; en: string; zh: string; load?: () => Promise<{ register(): void }> }[] = [
  { id: 'azimuthal-equidistant', en: 'Continent plane (azimuthal equidistant)', zh: '大陆平面（方位等距）' },
  { id: 'orthographic', en: 'Assumed globe', zh: '假定球面' },
  { id: 'equal-earth', en: 'Equal Earth', zh: '等地球' },
  { id: 'natural-earth', en: 'Natural Earth', zh: '自然地球' },
  { id: 'mercator', en: 'Mercator', zh: '墨卡托' },
  { id: 'equirectangular', en: 'Plate carrée', zh: '等距圆柱' },
  { id: 'stereographic', en: 'Stereographic', zh: '球极平面', load: () => import('@dajiaohuang/orbcraft/projections/stereographic') },
  { id: 'azimuthal-equal-area', en: 'Azimuthal equal-area', zh: '方位等积', load: () => import('@dajiaohuang/orbcraft/projections/azimuthal-equal-area') },
  { id: 'conic-equidistant', en: 'Conic equidistant', zh: '等距圆锥', load: () => import('@dajiaohuang/orbcraft/projections/conic-equidistant') },
  { id: 'mollweide', en: 'Mollweide', zh: '摩尔威德', load: () => import('@dajiaohuang/orbcraft/projections/mollweide') },
]

// Fills by macro-region (muted, distinct in light and dark), seas in blues.
const GROUP_FILL: Record<string, string> = {
  'northern-kingdoms': '#c4cca0', skellige: '#b7c3b8', 'imperial-north': '#d8b98c', 'imperial-south': '#cfa98c', east: '#cbbfa8', waters: '#8fb3cc',
}
const shade = (hex: string, id: string) => {
  let h = 0
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) | 0
  const k = ((h >>> 0) % 7 - 3) * 6
  const n = parseInt(hex.slice(1), 16)
  const ch = (v: number) => Math.max(0, Math.min(255, v + k)).toString(16).padStart(2, '0')
  return `#${ch(n >> 16)}${ch((n >> 8) & 255)}${ch(n & 255)}`
}

/** Where a place's label may go round its dot, in order of preference. */
const PLACE_LABEL_POSITIONS = ['e', 'w', 'ne', 'se', 'nw', 'sw', 'n', 's'] as const
const PLACE_RANK: Record<string, number> = { metropolis: 0, city: 1, fortress: 2, ruin: 2, town: 3, landmark: 3 }
/**
 * The projection for label candidates: positions off the canvas still project (the graticule's edge candidates are
 * found where a line leaves the canvas), positions beyond the clip angle (the far side of a globe) do not. The view's
 * own projection clips to the canvas, which ./labels reads as hidden.
 */
function labelProjection(p: GeoProjection): LabelProjection {
  const angle = p.clipAngle?.(), [lambda, phi] = p.rotate(), rad = Math.PI / 180
  const c = [Math.cos(-phi * rad) * Math.cos(-lambda * rad), Math.cos(-phi * rad) * Math.sin(-lambda * rad), Math.sin(-phi * rad)]
  return ([lon, lat]) => {
    if (angle) {
      const k = Math.cos(lat * rad), dot = k * Math.cos(lon * rad) * c[0] + k * Math.sin(lon * rad) * c[1] + Math.sin(lat * rad) * c[2]
      if (Math.acos(Math.min(1, Math.max(-1, dot))) / rad > angle) return null
    }
    const q = p([lon, lat])
    return q && Number.isFinite(q[0]) && Number.isFinite(q[1]) ? q : null
  }
}
const fitZoom = (width: number, height: number) => Math.max(1.5, Math.min(Math.log2(width * 0.96 / 27), Math.log2(height * 0.96 / 20)))

interface Selection { id: string; kind: 'region' | 'place' }
/** A label to lay out: its text and font, and for a place its index among the places drawn. */
interface Label { text: string; font: string; place?: number }
interface RegionLabel { id: string; kind?: string; name: { en: string; zh: string }; anchors: RegionLabelAnchor[] }

export default function MapPage() {
  const lang = useLang()
  const t = useT()
  const host = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [atlas, setAtlas] = useState<Atlas | null>(null)
  const [outline, setOutline] = useState<Outline | null>(null)
  const [projection, setProjection] = useState<ProjectionId>('azimuthal-equidistant')
  const [selected, setSelected] = useState<Selection | null>(null)
  const [error, setError] = useState<string | null>(null)
  const state = useRef({ lang, projection, selected, hovered: null as string | null, camera: null as Camera | null })
  const view = useRef<ReturnType<typeof mountCameraView> | null>(null)
  state.current.lang = lang
  state.current.selected = selected

  useEffect(() => {
    loadAtlas().then(setAtlas, e => setError(String(e)))
    loadOutline().then(setOutline, e => setError(String(e)))
  }, [])

  const painters = useMemo(() => atlas && {
    regions: createRegionPainter(atlas.topology, { layer: 0, detail: atlas.detail }),
    groups: createRegionPainter(atlas.topology, { layer: 1, detail: atlas.detail }),
  }, [atlas])
  // Where in each region (and macro-region) its label may go: the pole of inaccessibility, the centre of area, the
  // other islands; the widest regions are labelled first. Worked out for a layer the first time it is labelled (the
  // first view shows only the macro-regions).
  const regionLabels = useMemo(() => {
    if (!atlas) return null
    const cache: RegionLabel[][] = []
    let layers: ReturnType<typeof topologyToLayers> | undefined
    return (k: number) => cache[k] ??= (layers ??= topologyToLayers(atlas.topology))[k].regions.map(region => ({
      id: region.id, kind: region.kind, name: region.name as { en: string; zh: string }, anchors: regionLabelAnchors(region.geometry) as RegionLabelAnchor[],
    }))
  }, [atlas])

  const places = useMemo(() => (outline?.pack.entities ?? [])
    .filter(e => e.type in PLACE_RANK && e.places?.[0])
    .map(e => ({ entity: e, position: e.places![0].position as [number, number], rank: PLACE_RANK[e.type] }))
    .sort((a, b) => a.rank - b.rank), [outline])

  useEffect(() => {
    if (!painters || !regionLabels || !outline || !host.current || !canvas.current) return
    const groupIds = painters ? (atlas!.topology.layers[1].regions.map(r => r.id)) : []
    const graticuleLines = graticule({ step: [5, 5], precision: 1 })
    // The labels only need where each line crosses the canvas edge: a coarser copy of the lines is enough.
    const graticuleLabelLines = graticule({ step: [5, 5], precision: 5 })
    let screenPlaces: { id: string; x: number; y: number; r: number }[] = []
    let shown: GeoProjection | null = null
    let drawn = false
    const s0 = state.current
    if (!s0.camera) {
      const rect = host.current.getBoundingClientRect()
      const zoom = fitZoom(rect.width, rect.height)
      const focus = new URLSearchParams(location.search).get('focus')
      const at = focus ? outline.byId.get(focus)?.places?.[0]?.position : undefined
      s0.camera = at ? { longitude: at[0], latitude: at[1], zoom: zoom + 1.4 } : { longitude: PLANE_ON_GLOBE[0], latitude: PLANE_ON_GLOBE[1], zoom }
    }
    // Places first (within 9 px of a dot's centre), then the region under the pointer.
    const regionAt: Picker<{ id: string; kind: Selection['kind'] }> = (p, tolerance) => {
      const hit = shown && regionPicker(painters.regions, shown)(p, tolerance)
      return hit ? { ...hit, item: { id: hit.item.id, kind: 'region' } } : null
    }
    const pickAt = (pixel: [number, number]) => {
      if (!shown) return null
      const pickers: Picker<{ id: string; kind: Selection['kind'] }>[] = [
        (p, tolerance) => {
          const hit = pickPoint(screenPlaces, p, tolerance)
          return hit && { ...hit, item: { id: hit.item.id, kind: 'place' } }
        },
        regionAt,
      ]
      return pickFirst(pickers, pixel, 9)?.item ?? null
    }
    const mounted = view.current = mountCameraView(host.current, {
      input: canvas.current,
      model: mapCameras(s0.projection), camera: s0.camera, limits: { min: 0.5, max: 10 },
      onCameraChange: camera => { state.current.camera = camera },
      render(frame) {
        const s = state.current, p = frame.projection, { width, height } = frame.viewport
        shown = p
        if (!drawn) { drawn = true; performance.mark('map-drawn') }
        const ctx = prepareMapCanvas(canvas.current!, frame)
        const dark = matchMedia('(prefers-color-scheme: dark)').matches
        ctx.fillStyle = dark ? '#101319' : '#e9ecef'
        ctx.fillRect(0, 0, width, height)
        const paths = featurePaths(p)
        ctx.fillStyle = dark ? '#1d2a36' : '#a9c4d8'
        ctx.fill(paths({ type: 'Sphere' }))
        const zoom = frame.camera.zoom
        const detailed = zoom > fitZoom(width, height) + 0.6
        // Labels, laid out together before anything is drawn: places (most important first; east of the dot when it
        // fits, else round it), then regions (at the anchor that fits best) or macro-regions, then the graticule (just
        // inside the canvas edge where each line leaves it; never on the far side of the globe). No label covers a dot
        // or another label; one that finds no room is left out.
        const visible = pointInView(p)
        screenPlaces = []
        const fonts: string[] = [], texts: string[] = []
        const placeRequests = places.flatMap((place): LabelRequest<Label>[] => {
          if (place.rank > (detailed ? 3 : 1) || !visible(place.position)) return []
          const at = p(place.position)
          if (!at) return []
          const [x, y] = at
          const font = `${place.rank === 0 ? '600 ' : ''}${place.rank === 0 ? 12.5 : 11}px system-ui, sans-serif`
          const text = pick(place.entity.name as { en: string; zh: string }, s.lang)
          ctx.font = font
          const w = ctx.measureText(text).width
          screenPlaces.push({ id: place.entity.id, x, y, r: place.rank === 0 ? 4.2 : place.rank === 3 ? 2.6 : 3.3 })
          fonts.push(font); texts.push(text)
          const candidates = pointLabelCandidates(x, y, w + 2, 14, { offset: 6, positions: PLACE_LABEL_POSITIONS })
          return [{ kind: 'point', width: w + 2, height: 14, candidates, data: { text, font, place: screenPlaces.length - 1 } }]
        })
        const project = labelProjection(p)
        const regionFont = detailed ? `${s.lang === 'zh' ? 12 : 11}px system-ui, sans-serif` : `600 ${s.lang === 'zh' ? 13 : 12}px system-ui, sans-serif`
        ctx.font = regionFont
        const regionRequests = regionLabels(detailed ? 0 : 1).flatMap((region): LabelRequest<Label>[] => {
          if (!detailed && region.kind === 'water') return []
          const text = pick(region.name, s.lang), width = ctx.measureText(text).width + 4, height = 16
          const candidates = regionLabelCandidates(region.anchors, project, width, height, { minSize: detailed ? 46 : 60 })
          return candidates.length ? [{ kind: 'region', priority: region.anchors[0]?.distance ?? 0, width, height, candidates, data: { text, font: regionFont } }] : []
        })
        ctx.font = '10px system-ui, sans-serif'
        const graticuleRequests = graticuleLabelRequests(graticuleLabelLines, project, {
          measure: text => [ctx.measureText(text).width + 4, 12], extent: [[0, 0], [width, height]], lineCost: Infinity,
        }).map(request => ({ ...request, data: { text: request.data!.text, font: '10px system-ui, sans-serif' } }))
        const dots = screenPlaces.map(({ x, y, r }) => [x - r - 1, y - r - 1, x + r + 1, y + r + 1] as const)
        const labels = layoutLabels<Label>([...placeRequests, ...regionRequests, ...graticuleRequests], { width, height, order: ['point', 'region', 'graticule'], keepOut: dots })
        const placeLabel = new Map(labels.flatMap(label => label.request.data!.place === undefined ? [] : [[label.request.data!.place, label] as const]))
        painters.regions.draw(ctx, p, {
          fill: region => shade(GROUP_FILL[String(region.attributes?.group ?? 'waters')] ?? '#ccc', region.id),
          stroke: dark ? '#00000066' : '#5a4a3a55', strokeWidth: 0.7,
          selected: s.selected?.kind === 'region' ? s.selected.id : null, hovered: s.hovered, selectedStroke: '#b8322a',
        })
        painters.groups.outline(ctx, p, groupIds, { stroke: dark ? '#20160c' : '#4a3a2a', strokeWidth: 1.6 })
        // Graticule of the assumed globe (body-fixed degrees, editorial placement).
        ctx.strokeStyle = dark ? '#ffffff22' : '#00000022'
        ctx.lineWidth = 0.6
        for (const line of graticuleLines) ctx.stroke(paths(line))
        // Rivers and ranges.
        for (const line of atlas!.lines) {
          ctx.strokeStyle = line.kind === 'river' ? '#3f79a6' : '#6b5440'
          ctx.lineWidth = line.kind === 'range' ? 3 : 1.4
          ctx.setLineDash(line.kind === 'range' ? [1, 4] : [])
          ctx.stroke(paths(line.geometry))
        }
        ctx.setLineDash([])
        ctx.textBaseline = 'middle'
        screenPlaces.forEach(({ id, x, y, r }) => {
          const entity = outline.byId.get(id)!
          ctx.beginPath()
          ctx.arc(x, y, r, 0, Math.PI * 2)
          ctx.fillStyle = s.selected?.id === id ? '#b8322a' : entity.type === 'ruin' ? '#7d6c5c' : '#1f1a16'
          ctx.fill()
          ctx.strokeStyle = '#fff'
          ctx.lineWidth = 1
          ctx.stroke()
        })
        ctx.textAlign = 'center'
        for (const [i, label] of placeLabel) {
          ctx.font = fonts[i]
          ctx.lineWidth = 3
          ctx.strokeStyle = dark ? '#000000aa' : '#ffffffcc'
          ctx.strokeText(texts[i], label.x, label.y)
          ctx.fillStyle = dark ? '#f1ece4' : '#1f1a16'
          ctx.fillText(texts[i], label.x, label.y)
        }
        for (const { request, x, y } of labels) {
          const { text, font, place } = request.data!
          if (place !== undefined) continue
          ctx.font = font
          ctx.fillStyle = request.kind === 'graticule' ? (dark ? '#cfd6de' : '#3d4650') : '#2b2118'
          ctx.fillText(text, x, y)
        }
        ctx.textAlign = 'start'
      },
      onPick: pixel => setSelected(pickAt(pixel)),
      onHover: pixel => {
        const id = pixel ? regionAt(pixel, 0)?.item.id ?? null : null
        if (id !== state.current.hovered) { state.current.hovered = id; mounted.invalidate() }
      },
    })
    return () => { mounted.dispose(); view.current = null; (painters as { regions: RegionPainter }).regions.clear() }
  }, [painters, regionLabels, places, atlas, outline])

  useEffect(() => { view.current?.invalidate() }, [lang, selected])
  useEffect(() => {
    const focus = new URLSearchParams(location.search).get('focus')
    if (focus && outline?.byId.has(focus)) setSelected({ id: focus, kind: ['region', 'sea', 'macro-region'].includes(outline.byId.get(focus)!.type) ? 'region' : 'place' })
  }, [outline])

  async function chooseProjection(id: ProjectionId) {
    const option = PROJECTIONS.find(p => p.id === id)!
    if (option.load) (await option.load()).register()
    const s = state.current
    if (s.camera) {
      const zoom = matchZoom(s.projection, id, s.camera)
      s.camera = { ...s.camera, zoom }
    }
    s.projection = id
    if (s.camera) view.current?.controller.setModel(mapCameras(id), s.camera)
    setProjection(id)
    view.current?.invalidate()
  }

  const entity: ContentEntity | undefined = selected ? outline?.byId.get(selected.id) : undefined
  return (
    <div className="map-page">
      <div className="map-host" ref={host}>
        <canvas ref={canvas} tabIndex={0} aria-label={t('Map of the Continent. Drag to pan, scroll or pinch to zoom, click a realm or place.', '大陆地图。拖动平移，滚轮或双指缩放，点击国度或地点。')} />
        {(!atlas || !outline) && !error && <p className="map-wait">{t('Loading the atlas…', '地图载入中…')}</p>}
        {error && <p className="map-wait">{error}</p>}
      </div>
      <div className="map-tools">
        <label>{t('Projection', '投影')}{' '}
          <select value={projection} onChange={event => void chooseProjection(event.target.value as ProjectionId)}>
            {PROJECTIONS.map(p => <option key={p.id} value={p.id}>{lang === 'zh' ? p.zh : p.en}</option>)}
          </select>
        </label>
        <p className="map-note">{t('Borders and positions are the editors’ drawing, not traced from official maps; the provinces south of the Yaruga are approximate. Scale, globe and graticule are editorial assumptions.', '边界与位置为编者自绘，非描摹官方地图；雅鲁加河以南诸省为近似。比例尺、球面与经纬网为编者假定。')}</p>
      </div>
      {entity && (
        <aside className="map-card">
          <button className="close" onClick={() => setSelected(null)} aria-label={t('Close', '关闭')}>×</button>
          <h2>{pick(entity.name as { en: string; zh: string }, lang)}</h2>
          <p className="sub">{pick(entity.name as { en: string; zh: string }, lang === 'zh' ? 'en' : 'zh')}</p>
          {entity.summary && <p>{pick(entity.summary as { en: string; zh: string }, lang)}</p>}
          <Link to={`/entries/${entity.id}`}>{t('Read the entry →', '阅读条目 →')}</Link>
        </aside>
      )}
    </div>
  )
}
