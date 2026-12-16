# Library needs

## Met by Orbcraft 0.16.0 / 0.17.0 (2026-12-11)

The three needs of the first version are met: parallel datings in outlines (`outlineContentPack({datings: true})`;
not used, the chronicle needs its chunk anyway), moving a plane layer onto a sphere (`transformRegionLayer`), and
seed partitions with fixed pieces and composite masks (`seedPartition`). See docs/orbcraft-0170.md.

## Open (found while adopting 0.17.0)

Written as general capabilities, not as patches for this site.

1. **Label candidates on a view that clips to its canvas.** `labelProjector` (./labels) reads every position a d3
   projection's clipping cuts away as hidden. Projections made for a viewport (`createProjection`, `mountMapView`,
   `mountCameraView`) clip to the canvas, so a graticule line is never seen leaving it and
   `graticuleLabelRequests` makes no edge candidates; region anchors just off the canvas are dropped the same way.
   Hidden should mean "beyond the clip angle / on the far side", while positions off the canvas still project
   (an option, or the default for the generators that take `extent`). Also `LabelProjection`'s `stream` type does
   not accept d3's `GeoProjection`, so every page passing a d3 projection needs a cast. Site workaround:
   `labelProjection()` in src/pages/MapPage.tsx (13 lines).
2. **Arcs that do not depend on where rings start.** `buildRegionTopology` ends an arc at every ring's first vertex,
   so the same partition written with other ring starts gives other arcs, other levels of detail and other bytes
   (here 116 → 135 arcs after moving to `seedPartition`, whose ring starts differ from polygon-clipping's). Arcs
   should end only at junctions (or the library should offer one canonical ring start for partitions it makes).
   Site workaround: a ring-start rule in scripts/build-map.ts (18 lines).
3. **Region label anchors from the painter.** A page that lays out region labels with `regionLabelAnchors` needs the
   regions' geometry, so it decodes the layers again with `topologyToLayers` although the region painter holds them.
   A painter method giving each region's anchors (computed once, at the painter's detail) would serve every atlas
   that puts region labels into `layoutLabels`.
4. **A first-screen budget in the site kit.** `orbcraft-site` has no post-build size check; the site keeps
   scripts/first-screen-size.ts, which reads its own inline route-preload table. A budget over what a route preloads
   (from the Vite manifest and the built HTML) belongs beside `firstScreenGuard`.
5. **Route preloads as a bundler plugin.** vite.config.ts writes an inline script that starts the route's chunks and
   the map's data as preloads before the shell runs (about 40 lines); the same need exists in every atlas with
   per-page chunks. A `/bundler` plugin taking the routes and the data to preload per route would replace it, and
   need 4 could read its table.
6. **Phone measurement through the deployed rules.** `orbcraft-phone-perf --dist` serves files with `.br` beside
   them, not the `-br` folders that `precompressAssets` writes, so measuring a site as deployed takes
   `serveVercel` plus `--url`. A `--site` flag (or `orbcraft-site perf`) that serves by the site's vercel.json would
   make it one command.

## Orbcraft 0.20.0 (2026-12-12)
- Done by 0.20: `labelProjection()` (the off-canvas label projector) is gone; `graticuleLabelRequests` with `extent` and `regionLabelCandidates({offCanvas: true})` take the projection itself.
- Still open: region label anchors from the painter (need 3, library #171, not done in 0.20), so MapPage still decodes the layers with `topologyToLayers`; a first-screen budget and route preloads in the site kit (needs 4, 5).

## Orbcraft 0.23.0 (2026-12-15)
- Adopted: `NAME_STANDING_LABELS` (the entry page's standing table is gone, its words are now the library's) and `localized` behind `pick`.
- Still open: `labelAnchors` (0.21) is not adopted yet, so MapPage still works out anchors from `topologyToLayers`; a first-screen budget and route preloads in the site kit (needs 4, 5).

## Orbcraft 0.24.0 (2026-12-15)
- Resolved needs 4, 5 and 6: vite.config.ts uses `routePreload` of `./bundler` (the site's 40-line plugin is gone; the outline is `{public: 'content/outline.json'}` with `checkData: 'error'`), `site.config.mjs` has `firstScreen: {route: '/', budget: 160 KiB}` and `bun run size` is `orbcraft-site size` (scripts/first-screen-size.ts is gone; same 5 files, 125,254 B Brotli 11 before precompression), `bun run perf` is `orbcraft-phone-perf --site`.
- Resolved need 3 (since 0.21, noted late): MapPage takes region anchors from `painter.labelAnchors(id, regionLabelAnchors)`; 0.24's `nudgeOffsets` now adds nudged candidates to each region name.
- Adopted: `fetchBytes` of `./data/bytes` for the atlas and the lines (src/map/atlas.ts); `conic-conformal` joins the projections.
- Still open, need 2: with `ringStarts: false` (the default since 0.20) the ring-start rule in scripts/build-map.ts still matters: dropping it changes continent.bin (the refinement and the arcs follow where rings start), so it stays. A refinement whose noise does not depend on ring start or direction would let it go.
- Not adopted this round: `Datings`/`TimeAxis`/`VerificationMark` on the chronicle (the editors' year confidence needs its own levels registered in a profile first), `NameList`/`PlacementBadge` on entry pages, `placeDescribed` notes and curved labels for rivers and ranges.

## Orbcraft 0.25.0 (2026-12-15)
- Closed (budgets): the first-screen budget is gone from site.config.mjs; `bun run size` only reports.
- Resolved: the chronicle uses `TimeAxis` (`fixed`, `ticks` from `calendarTicks`, `stackMarkers`, marker `href` and `muted`) with `windowOfYears`, and `Datings` (`showMain={false}`, clash marks); the Northern reckoning writes years ungrouped (`grouping: false`).
- Resolved: entry pages use `NameList` and `PlacementBadge`.
- Resolved: the map's labels are one `createMapLabels` set (markers for the place dots); rivers and ranges are named with `curvedLineLabelCandidates` + `drawGlyphs`.
- Still open: the editors' year confidence (firm / commonly given / approximate) needs a confidence vocabulary for datings in a profile; the chronicle keeps its own words.
- Still open, need 2: the ring-start rule in scripts/build-map.ts (unchanged since 0.24).
- Not done: `placeDescribed` notes for cities and landmarks — each note is editorial text per place (a content task for the writers), not library wiring.
- New: `drawGlyphs` has no halo option; curved names over busy fills would read better with one (a `halo` like `drawMapLabel`'s).

## Orbcraft 0.26.0 (2026-12-15)
- Resolved: `addCurvedLineLabels` (`./labels`) puts the names of rivers and ranges in the label set (the site's own `glyphAdvances` + `curvedLineLabelCandidates` loop in MapPage is gone) and `drawCurvedLabel` draws them with `halo` / `haloWidth` (the `drawGlyphs` halo asked for in 0.25): a light or dark outline under each glyph where a name crosses a fill.
- Resolved: the editors' year confidence uses Orbcraft's dating confidence levels. `world.ts` maps high, medium and low to `firm`, `conventional` and `approximate` (`DATING_CONFIDENCE`) and words them in the profile (`relabel.datingConfidences`: year firm, year commonly given, approximate, as the chronicle always read); the chronicle's own table is gone, `datingConfidenceLabel` words the event line, and the parallel datings of an event carry `Dating.confidence` (`approximate`: the editors rate those claims low) which `Datings` shows next to each year.
- Not this site's item: `EventLedger`'s `kindFilter` was scp's need; the chronicle is its own list (parallel datings, anchors for the time strip, sources), not an `EventLedger`.
- Not done: `placeDescribed` notes for cities and landmarks (editorial text for each place: nothing in the sources to base it on without inventing positions).
- Still open, need 2: the ring-start rule in scripts/build-map.ts (0.26 offers no canonical ring start for `seedPartition`, and dropping the rule changes continent.bin).
- Resolved: the numeric age axis. The Northern reckoning is a `fictionalTimeSystem` calendar (`epochOffset` 1300), which is how `TimeText`, `EraList` and `formatInCalendar` read it (0.26 "already there"); `world.ts`'s `yearToAxis` / `axisToYear` now call the library's `yearToAxis(calendar, year)` / `axisToYear(calendar, value)` on that calendar instead of repeating `EPOCH - year` (the built content is unchanged: `build-content --check`).

## Orbcraft 0.27.0

- Resolved need 2 with `seedPartition({ ringStart: 'lowest-left' })`. `bun scripts/build-map.ts --check` (also `--verify`) reproduces the 42 regions, 105 arcs and both map binaries byte for byte.
- SiteShell, shell routing, language and search, ProjectionSelect, MapCard and StateMessage share Orbcraft styles. The site retains its terracotta accents, parchment background and editorial notice. The parchment map theme updates on system scheme changes.
- Local detail now stages towns and landmarks after forts and ruins, uses a finer editorial graticule, and outlines region labels. Novigrad and Gors Velen get bilingual placement notes tied to sources already cited by their entries. The atlas preserves their authored points.
- Additional coastline detail, relief and city positions need checked source evidence. The atlas does not trace protected map artwork or treat procedural refinement as source precision.
