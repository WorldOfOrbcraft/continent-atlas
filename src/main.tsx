// The shell: header, language switch, routes and the notice every page carries. Each page is its own chunk.
import { StrictMode, lazy } from 'react'
import { createRoot } from 'react-dom/client'
import { LangContext, NOTICE, pick, type Lang } from './i18n'
import { LanguageToggle, SearchBox, SiteShell, useLanguage, usePath } from '@dajiaohuang/orbcraft/react/shell'
import '@dajiaohuang/orbcraft/styles/tokens.css'
import '@dajiaohuang/orbcraft/styles/base.css'
import '@dajiaohuang/orbcraft/styles/components.css'
import '@dajiaohuang/orbcraft/styles/ui.css'
import '@dajiaohuang/orbcraft/styles/kit.css'
import './style.css'

const MapPage = lazy(() => import('./pages/MapPage'))
const ChroniclePage = lazy(() => import('./pages/ChroniclePage'))
const EntryPage = lazy(() => import('./pages/EntryPage'))
const IndexPage = lazy(() => import('./pages/IndexPage'))
const AboutPage = lazy(() => import('./pages/AboutPage'))

const LINKS: [string, string, string][] = [
  ['/', 'Map', '地图'], ['/chronicle', 'Chronicle', '编年'],
  ['/entries', 'Entries', '条目'], ['/about', 'About', '关于'],
]

const LANGUAGES = [{ id: 'en', label: 'EN' }, { id: 'zh', label: '中文', lang: 'zh-Hans' }] as const

function route(path: string) {
  if (path === '/' || path === '') return <MapPage />
  if (path.startsWith('/chronicle')) return <ChroniclePage />
  if (path.startsWith('/entries/')) return <EntryPage id={decodeURIComponent(path.slice(9))} />
  if (path.startsWith('/entries') || path.startsWith('/search')) return <IndexPage />
  if (path.startsWith('/about')) return <AboutPage />
  return <IndexPage />
}

function App() {
  const [lang, setLang] = useLanguage<Lang>({ languages: LANGUAGES, storageKey: 'continent-lang', initial: 'zh' })
  const path = usePath()
  return (
    <LangContext.Provider value={lang}>
      <SiteShell
        layout={path === '/' ? 'map' : 'page'}
        className="continent-shell"
        brand={lang === 'zh' ? '大陆地图集' : 'Continent Atlas'}
        nav={LINKS.map(([to, en, zh]) => ({ to, label: lang === 'zh' ? zh : en }))}
        search={<SearchBox placeholder={lang === 'zh' ? '搜索地名、国度、事件…' : 'Search places, realms, events…'} labels={{ search: lang === 'zh' ? '搜索' : 'Search', submit: lang === 'zh' ? '搜索' : 'Search' }} />}
        language={<LanguageToggle languages={LANGUAGES} value={lang} onChange={setLang} labels={{ switchTo: () => 'Switch language / 切换语言' }} />}
        notice={pick(NOTICE, lang)}
        labels={lang === 'zh' ? { skip: '跳到正文', navigation: '主导航', loading: '载入中…' } : undefined}
      >{route(path)}</SiteShell>
    </LangContext.Provider>
  )
}

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
