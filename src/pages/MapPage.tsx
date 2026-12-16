import {
  azimuthalEqualAreaChoice, azimuthalEquidistantChoice, conicConformalChoice, conicEquidistantChoice,
  equalEarthChoice, equirectangularChoice, mercatorChoice, mollweideChoice, naturalEarthChoice,
  orthographicChoice, stereographicChoice,
} from '@dajiaohuang/orbcraft/projections/catalog'
import { MapCard, ProjectionSelect } from '@dajiaohuang/orbcraft/react/map-ui'
import { StateMessage } from '@dajiaohuang/orbcraft/react/ui'
import { currentColorScheme, mergeTheme, shade, themeFor, watchColorScheme } from '@dajiaohuang/orbcraft/themes'
import { createDrawMarker } from '@dajiaohuang/orbcraft/view'
// The map of the Continent. The default view is the Continent plane: the azimuthal equidistant projection about the
// plane's anchor, so the editors' plane is shown undistorted. The globe and other projections show the same data on
// the assumed globe; switching keeps the scale at the centre (matchZoom).
import { useEffect, useMemo, useRef, useState } from 'react'
import type { GeoProjection } from 'd3-geo'
import { matchZoom, type Camera, type ProjectionId } from '@dajiaohuang/orbcraft'
import { graticule } from '@dajiaohuang/orbcraft/guides'
import { addCurvedLineLabels, createMapLabels, drawCurvedLabel, drawMapLabel, nudgeOffsets, regionLabelAnchors, regionLabelCandidates, type RegionLabelAnchor } from '@dajiaohuang/orbcraft/labels'
import { createRegionPainter, featurePaths, pointInView, type RegionPainter } from '@dajiaohuang/orbcraft/overlays'
import { pickFirst, pickPoint, regionPicker, type Picker } from '@dajiaohuang/orbcraft/overlays/pick'
import { register as registerAzimuthalEquidistant } from '@dajiaohuang/orbcraft/projections/azimuthal-equidistant'
import { prepareMapCanvas } from '@dajiaohuang/orbcraft/view'
import { mapCameras, mountCameraView } from '@dajiaohuang/orbcraft/view/interact'
import type { ContentEntity } from '@dajiaohuang/orbcraft/content'
import { loadOutline, type Outline } from '../content'
import { pick, useLang, useT } from '../i18n'
import { Link, useSearchParams } from '@dajiaohuang/orbcraft/react/shell'
import { loadAtlas, type Atlas } from '../map/atlas'
import { PLANE_ON_GLOBE } from '../world/frames'

registerAzimuthalEquidistant()

const PROJECTIONS = [
  { ...azimuthalEquidistantChoice, name: { en: 'Continent plane (azimuthal equidistant)', zh: '大陆平面（方位等距）' } },
  { ...orthographicChoice, name: { en: 'Assumed globe', zh: '假定球面' } },
  equalEarthChoice, naturalEarthChoice, mercatorChoice, equirectangularChoice, stereographicChoice,
  azimuthalEqualAreaChoice, conicEquidistantChoice, conicConformalChoice, mollweideChoice,
]

// Fills by macro-region (muted, distinct in light and dark), seas in blues.
const GROUP_FILL: Record<string, string> = {
  'northern-kingdoms': '#c4cca0', skellige: '#b7c3b8', 'imperial-north': '#d8b98c', 'imperial-south': '#cfa98c', east: '#cbbfa8', waters: '#8fb3cc',
}
const DARK_GROUP_FILL: Record<string, string> = {
  'northern-kingdoms': '#555e3e', skellige: '#42554c', 'imperial-north': '#665239',
  'imperial-south': '#64473a', east: '#595447', waters: '#294757',
}
const mapTheme = (scheme: 'light' | 'dark') => mergeTheme(themeFor('parchment', scheme), {
  region: { fillOpacity: 1, selected: { stroke: '#b8322a' } },
  line: { river: { stroke: '#3f79a6', width: 1.4 }, ridge: { stroke: '#6b5440', width: 3, dash: [1, 4] } },
})
const PLACE_LABEL_POSITIONS = ['e', 'w', 'ne', 'se', 'nw', 'sw', 'n', 's'] as const
const PLACE_RANK: Record<string, number> = { metropolis: 0, city: 1, fortress: 2, ruin: 2, town: 3, landmark: 3 }
const fitZoom = (width: number, height: number) => Math.max(1.5, Math.min(Math.log2(width * 0.96 / 27), Math.log2(height * 0.96 / 20)))

interface Selection { id: string; kind: 'region' | 'place' }
/** What a river's or range's name carries to its drawing: which of the two it is (the layout keeps the glyphs). */
type LineLabel = 'river' | 'range'
const LINE_FONT = { river: 'italic 11px system-ui, sans-serif', range: '600 10.5px system-ui, sans-serif' } as const
interface RegionLabel { id: string; kind?: string; name: { en: string; zh: string }; anchors: readonly RegionLabelAnchor[] }

export default function MapPage() {
  const lang = useLang()
  const focus = useSearchParams().get('focus')
  const t = useT()
  const host = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [atlas, setAtlas] = useState<Atlas | null>(null)
  const [outline, setOutline] = useState<Outline | null>(null)
  const [projection, setProjection] = useState<ProjectionId>('azimuthal-equidistant')
  const [selected, setSelected] = useState<Selection | null>(null)
  const [error, setError] = useState<string | null>(null)
  const state = useRef({ lang, projection, selected, focus, hovered: null as string | null, camera: null as Camera | null })
  const view = useRef<ReturnType<typeof mountCameraView> | null>(null)
  state.current.lang = lang
  state.current.focus = focus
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
    if (!atlas || !painters) return null
    const cache: RegionLabel[][] = []
    return (k: number) => cache[k] ??= atlas.topology.layers[k].regions.map(region => ({
      id: region.id, kind: region.kind, name: region.name as { en: string; zh: string },
      anchors: (k ? painters.groups : painters.regions).labelAnchors(region.id, regionLabelAnchors),
    }))
  }, [atlas, painters])

  const places = useMemo(() => (outline?.pack.entities ?? [])
    .filter(e => e.type in PLACE_RANK && e.places?.[0])
    .map(e => ({ entity: e, position: e.places![0].position as [number, number], rank: PLACE_RANK[e.type] }))
    .sort((a, b) => a.rank - b.rank), [outline])

  useEffect(() => {
    if (!painters || !regionLabels || !outline || !host.current || !canvas.current) return
    const drawingCanvas = canvas.current
    const groupIds = painters ? (atlas!.topology.layers[1].regions.map(r => r.id)) : []
    const grids = [5, 2, 1].map(step => ({
      lines: graticule({ step: [step, step], precision: 1 }),
      labels: graticule({ step: [step, step], precision: 2 }),
    }))
    let screenPlaces: { id: string; x: number; y: number; r: number }[] = []
    let shown: GeoProjection | null = null
    const markDrawn = createDrawMarker()
    const s0 = state.current
    if (!s0.camera) {
      const rect = host.current.getBoundingClientRect()
      const zoom = fitZoom(rect.width, rect.height)
      const focus = state.current.focus
      const target = focus ? outline.byId.get(focus) : undefined
      const at = target?.places?.[0]?.position
      const detailZoom = target && PLACE_RANK[target.type] === 3 ? 2.5 : 1.4
      s0.camera = at ? { longitude: at[0], latitude: at[1], zoom: zoom + detailZoom } : { longitude: PLANE_ON_GLOBE[0], latitude: PLANE_ON_GLOBE[1], zoom }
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
    let theme = mapTheme(currentColorScheme(host.current))
    const mounted = view.current = mountCameraView(host.current, {
      input: drawingCanvas,
      model: mapCameras(s0.projection), camera: s0.camera, limits: { min: 0.5, max: 10 },
      onCameraChange: camera => { state.current.camera = camera },
      render(frame) {
        const s = state.current, p = frame.projection, { width, height } = frame.viewport
        shown = p
        markDrawn()
        const ctx = prepareMapCanvas(drawingCanvas, frame)
        const dark = theme.scheme === 'dark'
        ctx.fillStyle = theme.background
        ctx.fillRect(0, 0, width, height)
        const paths = featurePaths(p)
        ctx.fillStyle = theme.ocean
        ctx.fill(paths({ type: 'Sphere' }))
        const zoom = frame.camera.zoom
        const zoomDelta = zoom - fitZoom(width, height)
        const detailed = zoomDelta > 0.6
        const placeRank = zoomDelta > 1.8 ? 3 : detailed ? 2 : 1
        const grid = grids[zoomDelta > 2.6 ? 2 : zoomDelta > 1.2 ? 1 : 0]
        // Labels, laid out together before anything is drawn (Orbcraft's label set, createMapLabels): places (most
        // important first; east of the dot when it fits, else round it; every dot a marker no label covers), then
        // regions (at the anchor that fits best) or macro-regions, then the names of rivers and ranges along their
        // lines (addCurvedLineLabels: the glyphs follow the line, broken where the projection cuts it), then the
        // graticule (just inside the canvas edge where each line leaves it; never on the far side of the globe). One
        // that finds no room is left out.
        const visible = pointInView(p)
        screenPlaces = []
        const labels = createMapLabels<LineLabel>()
        for (const place of places) {
          if ((place.rank > placeRank && s.selected?.id !== place.entity.id) || !visible(place.position)) continue
          const at = p(place.position)
          if (!at) continue
          const [x, y] = at
          const font = `${place.rank === 0 ? '600 ' : ''}${place.rank === 0 ? 12.5 : 11}px system-ui, sans-serif`
          const text = pick(place.entity.name as { en: string; zh: string }, s.lang)
          ctx.font = font
          const r = place.rank === 0 ? 4.2 : place.rank === 3 ? 2.6 : 3.3
          screenPlaces.push({ id: place.entity.id, x, y, r })
          labels.point(x, y, ctx.measureText(text).width + 2, 14, text, { marker: r + 1, id: place.entity.id, font, offset: 6, positions: PLACE_LABEL_POSITIONS })
        }
        const regionFont = detailed ? `${s.lang === 'zh' ? 12 : 11}px system-ui, sans-serif` : `600 ${s.lang === 'zh' ? 13 : 12}px system-ui, sans-serif`
        ctx.font = regionFont
        for (const region of regionLabels(detailed ? 0 : 1)) {
          if (!detailed && region.kind === 'water') continue
          const text = pick(region.name, s.lang), width = ctx.measureText(text).width + 4, height = 16
          // Each anchor, then copies nudged a line up or down and a third of the width aside (0.24), for crowded kingdoms.
          const candidates = regionLabelCandidates(region.anchors, p, width, height, { minSize: detailed ? 46 : 60, offCanvas: true, offsets: nudgeOffsets(width, height) })
          if (candidates.length) labels.add({ kind: 'region', priority: region.anchors[0]?.distance ?? 0, width, height, candidates, data: { kind: 'region', text, font: regionFont, id: region.id } })
        }
        for (const kind of ['river', 'range'] as const) {
          const font = LINE_FONT[kind]
          ctx.font = font
          addCurvedLineLabels(labels, atlas!.lines.filter(line => line.kind === kind).map(line => ({ id: line.id, text: pick(line.name, s.lang), line: line.geometry, source: kind })), p, {
            measure: glyph => ctx.measureText(glyph).width + (kind === 'range' ? 1.5 : 0), height: 13, font, offset: kind === 'river' ? 7 : 0,
          })
        }
        ctx.font = '10px system-ui, sans-serif'
        labels.graticule(grid.labels, p, {
          measure: text => [ctx.measureText(text).width + 4, 12], extent: [[0, 0], [width, height]], lineCost: Infinity, font: '10px system-ui, sans-serif',
        })
        const placed = labels.layout({ width, height, order: ['point', 'region', 'line', 'graticule'] })
        painters.regions.draw(ctx, p, {
          fill: region => shade((dark ? DARK_GROUP_FILL : GROUP_FILL)[String(region.attributes?.group ?? 'waters')] ?? theme.region.land, region.id),
          theme,
          selected: s.selected?.kind === 'region' ? s.selected.id : null, hovered: s.hovered, selectedStroke: '#b8322a',
        })
        painters.groups.outline(ctx, p, groupIds, { stroke: theme.region.group.stroke, strokeWidth: theme.region.group.width })
        // Graticule of the assumed globe (body-fixed degrees, editorial placement).
        ctx.strokeStyle = theme.graticule.stroke
        ctx.lineWidth = theme.graticule.width
        for (const line of grid.lines) ctx.stroke(paths(line))
        // Rivers and ranges.
        for (const line of atlas!.lines) {
          const style = line.kind === 'river' ? theme.line.river : theme.line.ridge
          ctx.strokeStyle = style.stroke
          ctx.lineWidth = style.width
          ctx.setLineDash([...(style.dash ?? [])])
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
        for (const label of placed) {
          const data = label.request.data!
          if (data.kind === 'point') drawMapLabel(ctx, label, { fill: dark ? '#f1ece4' : '#1f1a16', halo: dark ? '#000000aa' : '#ffffffcc' })
          else if (data.kind === 'line') {
            drawCurvedLabel(ctx, label, { fill: data.source === 'river' ? (dark ? '#8fc0e6' : '#2c5f86') : (dark ? '#d9c3a6' : '#5a4532'), halo: dark ? '#000000aa' : '#ffffffaa', haloWidth: 2.5 })
          } else drawMapLabel(ctx, label, data.kind === 'graticule' ? { fill: theme.graticule.label.fill } : { fill: theme.label.region.fill, halo: theme.label.region.halo, haloWidth: 2 })
        }
        ctx.textAlign = 'start'
      },
      onPick: pixel => setSelected(pickAt(pixel)),
      onHover: pixel => {
        const id = pixel ? regionAt(pixel, 0)?.item.id ?? null : null
        if (id !== state.current.hovered) { state.current.hovered = id; mounted.invalidate() }
      },
    })
    const unwatch = watchColorScheme(scheme => { theme = mapTheme(scheme); mounted.invalidate() }, host.current)
    return () => { unwatch(); mounted.dispose(); view.current = null; (painters as { regions: RegionPainter }).regions.clear() }
  }, [painters, regionLabels, places, atlas, outline])

  useEffect(() => { view.current?.invalidate() }, [lang, selected])
  useEffect(() => {
    if (focus && outline?.byId.has(focus)) setSelected({ id: focus, kind: ['region', 'sea', 'macro-region'].includes(outline.byId.get(focus)!.type) ? 'region' : 'place' })
  }, [outline, focus])

  function chooseProjection(id: ProjectionId) {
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
        {(!atlas || !outline) && !error && <StateMessage kind="loading" className="map-wait">{t('Loading the atlas…', '地图载入中…')}</StateMessage>}
        {error && <StateMessage kind="error" className="map-wait">{error}</StateMessage>}
      </div>
      <div className="map-tools">
        <ProjectionSelect choices={PROJECTIONS} value={projection} language={lang} grouped={false}
          onChange={choice => chooseProjection(choice.id)} labels={{ projection: t('Projection', '投影') }} />
        <p className="map-note">{t('Borders and positions are the editors’ drawing, not traced from official maps; the provinces south of the Yaruga are approximate. Scale, globe and graticule are editorial assumptions.', '边界与位置为编者自绘，非描摹官方地图；雅鲁加河以南诸省为近似。比例尺、球面与经纬网为编者假定。')}</p>
      </div>
      {entity && (
        <MapCard position="top-right" headingLevel={2} title={pick(entity.name as { en: string; zh: string }, lang)}
          onClose={() => setSelected(null)} closeLabel={t('Close', '关闭')}>
          <p className="sub">{pick(entity.name as { en: string; zh: string }, lang === 'zh' ? 'en' : 'zh')}</p>
          {entity.summary && <p>{pick(entity.summary as { en: string; zh: string }, lang)}</p>}
          <Link to={`/entries/${entity.id}`}>{t('Read the entry →', '阅读条目 →')}</Link>
        </MapCard>
      )}
    </div>
  )
}
