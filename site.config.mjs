// The site kit's configuration (Orbcraft ./site, `orbcraft-site`): vercel.json, precompression with the extensions
// vercel.json routes, the checks (vercel.json against the build, .vercelignore, docs/licensing.md) and the smoke test.
//   orbcraft-site vercel [--check] | precompress | check | serve | smoke [--shots dir] | size
// firstScreen is what `orbcraft-site size` reports (no budget since Orbcraft 0.25): index.html's scripts and stylesheets
// plus what the map route preloads (the routePreload table of vite.config.ts), Brotli as sent.
import { defineSite } from '@dajiaohuang/orbcraft/site'

const pages = ['/chronicle', '/entries', '/entries/:id', '/search', '/about']

export default defineSite({
  routes: ['/', '/chronicle', '/entries', '/entries/novigrad-city', '/search', '/about'],
  vercel: {
    framework: 'vite',
    installCommand: 'bun install --frozen-lockfile',
    buildCommand: 'bun run build && orbcraft-site precompress',
    // Hashed assets are immutable; the content files keep their names between builds and are revalidated.
    precompressed: ['/assets', { path: '/content', hashed: false }],
    spa: pages,
    data: [],
  },
  firstScreen: { route: '/' },
  smoke: {
    routes: [
      {
        path: '/', name: 'map', mark: 'map-drawn', canvas: true,
        act: async page => {
          const box = await page.locator('canvas').boundingBox()
          await page.mouse.click(box.x + box.width * 0.42, box.y + box.height * 0.45)
          await page.waitForSelector('.oc-map-card h2', { timeout: 5000 })
          await page.selectOption('select', 'orthographic')
          await page.waitForFunction(() => performance.getEntriesByName('map-drawn').length > 0)
        },
      },
      { path: '/chronicle', name: 'chronicle', selector: ['.chronicle li', '.dating'] },
      { path: '/?focus=gedyneith', name: 'ard-skellig-detail', mark: 'map-drawn', canvas: true, selector: '.oc-map-card h2' },
      { path: '/entries/gedyneith', name: 'gedyneith-entry', selector: ['.prose p', '.claim'] },
      { path: '/entries', name: 'entries', selector: '.list li' },
      { path: '/entries/novigrad-city', name: 'entry', selector: ['.prose p', '.claim'] },
      { path: '/search?q=%E8%AF%BA%E7%BB%B4%E6%A0%BC%E7%91%9E', name: 'search-zh', selector: '.list li a' },
      { path: '/search?q=brokilon', name: 'search-en', selector: '.list li a' },
      { path: '/about', name: 'about', selector: 'h1' },
    ],
    context: { locale: 'zh-CN' },
  },
})
