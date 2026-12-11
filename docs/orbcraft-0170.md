# Orbcraft 0.15.9 → 0.17.0 (2026-12-11)

Every capability added in 0.16.0 and 0.17.0, adopted or not, and why. The upgrade itself changed nothing: the map's
.bin files were byte-identical and 14 fixed map views pixel-identical to 0.15.9 before any of the changes below.

## 0.16.0

| Capability | Here | Why |
| --- | --- | --- |
| `featurePaths` winds polygons as `drawRegions` (behaviour change) | — | `featurePaths` draws only the sphere outline, graticule lines and rivers here: no polygon, no `asWound` needed (views unchanged) |
| Painter `seams`, `drawRegions` seams | not applicable | the map spans about 0°–50° E; nothing crosses ±180° |
| Audit: region layer refs, `verbatim`, `nonEntityRefs`, `orphans` | not adopted | no quotations, no region layer refs in the pack |
| `FrameLink` and `/content/frames` | **adopted** | the plane frame's parent link is `local-plane` (azimuthal equidistant); `planeToGlobe` is `frameToParent` (output byte-identical) |
| `outlineContentPack({datings: true})` | not adopted | the chronicle loads its chunk anyway for claims and sources; the datings come with it (library need 1 of the first version is met by the option) |
| `/content/seeds` `seedPartition` | **adopted** (with the 0.17.0 masks) | replaces d3-delaunay + polygon-clipping |
| `/content/days` | not applicable | the setting gives years, not days |
| `/content/antimeridian` | not applicable | nothing crosses ±180° |
| `/content/nearest` | not adopted | every place names its region in `data/geography.ts`; the test checks it lies there |
| `/content/transform` `transformRegionLayer` | **adopted** | replaces the site's `densify` + move (library need 2 of the first version) |
| `/content/repair` `repairRegionLayer` | through `roundingGuard` (0.17.0) | |
| `/content/union` | not adopted | `dissolveRegions` already makes the macro-regions |
| `/data/shapefile`, `/data/contours`, `/geodesy/locate` | not applicable | no data files; positions are the editors' drawing, not solved from stated distances |
| `/raster` (Worker drawing) | not adopted | 14,000 vertices draw on the main thread within the frame budget (see performance.md) |
| `/view` plane cameras, `fitCamera`, `afterFirstPaint` | not adopted | the map is a sphere frame; the first view is framed by the site's own zoom rule on purpose |
| `/perf` `orbcraft-phone-perf` | **adopted** | replaces `scripts/perf/measure.ts` |
| `/bundler` plugin types for Vite 7/8 | in effect | the site had no casts |

## 0.17.0

| Capability | Here | Why |
| --- | --- | --- |
| `ringWinding` / `rewindForD3` polar rings (behaviour change) | not used | |
| `splitAtAntimeridian({caps: 'd3'})`, `windForSphere` | not applicable | no polar or antimeridian rings; areas are measured in the plane |
| `seedPartition` masks as `{add}/{subtract}` steps, blocks with `kind` | **adopted** | land = frame − sea + islands − lakes, islands as fixed blocks; same geometry at every vertex |
| `RefineOptions.surface`, `sphereSurface` | not applicable | refinement runs in the Continent plane before the move |
| `EncodeOptions.verify`, `roundingGuard` | **adopted** | on the atlas encoding; bytes are the plain encoding's (rounding to 4 digits breaks nothing today) |
| `/content/levels` (a file per level of detail) | not adopted yet | the atlas is 25 KB Brotli with its levels inside; a coarse first file would save little at this size (candidate when the map grows) |
| `/content/model`: `modelProfile`, `modelRules` | **adopted** | composed into the world for validation and audit in `scripts/build-content.ts` (the page bundle keeps only the world's profile) |
| `Placement` | **adopted** | every position: `{basis: 'inferred', claims: ['claim-map-editorial']}`; the entry page shows it |
| `ClaimLink.locator` | not adopted | the sources are cited per work; no chapter, quest or page pins were recorded, and none are invented |
| `textPolicy` names-only | not applicable | the site has prose entries |
| `NameRecord.verification`, `nameRecordsFrom` | not adopted | names carry their standing (original / customary / editorial); nothing marks them verified or not yet |
| Relative ages, ordinal calendars, `schematic` frames, `realm`, `PlaceRef.level` | not applicable | years are counted; one map level |
| `/labels` | **adopted** | places, regions and the graticule in one `layoutLabels` (replaces the place-label box test, the painter's region labels and `graticuleLabels`) |
| `/view/interact` | **adopted** | `mountCameraView` + `mapCameras` (projection switch by `setModel`); drag inertia |
| `/overlays/pick` | **adopted** | `pickFirst` over `pickPoint` and `regionPicker` |
| `borderClasses` | not adopted | coasts are already drawn by the macro-region outline |
| `/site`, `orbcraft-site` | **adopted** | `site.config.mjs` replaces vercel-json, precompress, smoke and serve scripts; `check` passes |
| `/bundler` `precompressAssets({extensions})`, `PRECOMPRESS_DATA_EXTENSIONS` | **adopted** (through `/site`) | the `.bin` files are Brotli 11 copies routed by vercel.json instead of gzip inflated in the page |

## Code removed

| What | Lines |
| --- | ---: |
| `scripts/vercel-json.ts`, `precompress.ts`, `smoke.ts`, `perf/serve.ts`, `perf/measure.ts` | 169 |
| Voronoi, polygon clipping and `densify` in `scripts/build-map.ts` (162 → 140 lines; the partition call and an 18-line ring-start rule replace them) | net 22 |
| gzip plugin in `vite.config.ts`, gzip sniffing in `src/map/atlas.ts` | 16 |
| bearing + `sphereDestination` in `src/world/frames.ts` (the link is data now) | net −2 |
| dev dependencies `d3-delaunay`, `polygon-clipping`, `@types/d3-delaunay` | |

`src/pages/MapPage.tsx` grew from 244 to 300 lines: the hand-written loops gave way to library calls, and the label layout
now does more (fallback positions, regions and graticule in the same ranking).
