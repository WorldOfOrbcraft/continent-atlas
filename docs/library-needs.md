# Library needs found while building the first version

1. **Parallel datings in the outline.** `outlineContentPack` drops `ContentEvent.datings` (as evidence), so a
   chronicle that shows disputed years side by side has to load the full chronicle chunk. An option to keep
   `datings` (they are short) would let the first view show them. Site workaround: ChroniclePage reads them from the
   chunk.
2. **Moving a plane layer onto a sphere.** Long straight edges (a map's neat-line) become single long great-circle
   arcs when a plane partition is moved onto a globe, and `checkRegionTopology` then finds crossings. A
   `transformRegionLayer(layer, fn, { maxSegment })` that densifies shared edges identically before transforming would
   replace the site's `densify()` in scripts/build-map.ts.
3. **Seed partitions with fixed pieces.** Like toril-atlas, the site builds its partition from editor-placed seeds
   (d3-delaunay + polygon-clipping). Islands must be fixed pieces outside the Voronoi step. A library
   `seedPartition({ regions, mask, fixed })` would remove two dev dependencies and ~40 lines from each fantasy atlas.
