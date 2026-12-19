# Continent Atlas · 大陆地图集

An unofficial, non-commercial, bilingual (English / 简体中文) fan atlas of the Continent, the world of CD PROJEKT
RED's Witcher games (with Andrzej Sapkowski's novels as a factual reference).

**This is an unofficial fan work and is not approved/endorsed by CD PROJEKT RED.** See docs/licensing.md.

- Map: an editor-drawn partition of the Northern Kingdoms, the Skellige Isles and the Nilfgaardian Empire's
  provinces (42 regions in 6 macro-regions), cities and landmarks, rivers and ranges, in ten projections.
- Chronicle: dated events with the editors' confidence in each year and disputed years shown side by side.
- Entries and search in both languages.

Built with [Orbcraft](https://github.com/WorldOfOrbcraft/orbcraft) (upstream GitHub release tarball; version in `package.json` and `bun.lock`), React and Vite.

```sh
bun install
bun run dev          # content + dev server
bun run check        # typecheck, content, map and vercel.json up to date, tests
bun run build
bun run map:build    # after editing data/geography.ts
bun run content:import && bun run content:build   # after new drafts in content-drafts/
bun run precompress  # Brotli 11 copies of the build (orbcraft-site, as on the host)
bun run site:check   # vercel.json against the build, .vercelignore, docs/licensing.md
bun run smoke        # every route at desktop and phone size, served by vercel.json
bun run size         # first-screen JS + CSS at Brotli 11 (a report, no budget)
```

`site.config.mjs` configures `orbcraft-site` (Orbcraft's site kit): it writes vercel.json, precompresses the
folders vercel.json routes (`.bin` included), serves the build by its vercel.json and runs the smoke test.

Data: `data/geography.ts` (seeds, coast, places, lines), `data/chronicle.ts`, `data/entries.json` (merged drafts),
`data/corrections.json` (editors' rewrites). Notes: `docs/` (the Orbcraft 0.17.0 inventory: `docs/orbcraft-0170.md`).
