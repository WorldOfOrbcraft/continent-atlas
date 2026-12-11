// The chronicle: every dated event, oldest first, with how sure the editors are of the year and, where the novels,
// the games and the fan chronologies disagree, the disagreement written out next to the event. A strip above the
// list shows the saga's years (1250–1280) to scale; events outside it are listed but not drawn.
import { useEffect, useMemo, useState } from 'react'
import type { Claim, ContentEvent, ContentPack } from '@dajiaohuang/orbcraft/content'
import { loadChunkOf, loadOutline, type Outline } from '../content'
import { pick, useLang, useT, type Text } from '../i18n'
import { Link } from '../link'
import { axisToYear } from '../world/world'

const KIND: Record<string, Text> = {
  war: { en: 'War or battle', zh: '战争与战役' }, invasion: { en: 'Invasion', zh: '入侵' }, fall: { en: 'Fall', zh: '陷落' },
  treaty: { en: 'Treaty or summit', zh: '和约与会议' }, cataclysm: { en: 'Cataclysm', zh: '浩劫' }, coup: { en: 'Coup', zh: '政变' },
  birth: { en: 'Birth', zh: '诞生' }, massacre: { en: 'Massacre', zh: '屠杀' }, assassination: { en: 'Assassination', zh: '刺杀' },
  crime: { en: 'Crimes and plots', zh: '罪案与阴谋' },
}
const CONFIDENCE: Record<string, Text> = { high: { en: 'year firm', zh: '年份可靠' }, medium: { en: 'year commonly given', zh: '通行年份' }, low: { en: 'approximate', zh: '约数' } }
const SPAN = [1250, 1280] as const

const yearsOf = (event: ContentEvent) => {
  const start = axisToYear(event.time!.older), end = axisToYear(event.time!.younger)
  return { start, end, label: start === end ? String(start) : `${start}–${end}` }
}

export default function ChroniclePage() {
  const lang = useLang(), t = useT()
  const [outline, setOutline] = useState<Outline | null>(null)
  const [chunk, setChunk] = useState<ContentPack | null>(null)
  useEffect(() => {
    document.title = t('Chronicle · Continent Atlas', '编年 · 大陆地图集')
    loadOutline().then(setOutline, () => undefined)
    loadChunkOf('event-fall-of-cintra').then(setChunk, () => undefined)
  }, [lang])
  useEffect(() => {
    if (!outline || !location.hash) return
    document.getElementById(location.hash.slice(1))?.scrollIntoView({ block: 'center' })
  }, [outline])
  const events = useMemo(() => [...(outline?.events ?? [])].sort((a, b) => b.time!.older - a.time!.older), [outline])
  const claims = new Map((chunk?.claims ?? []).map(c => [c.id, c]))
  const sources = new Map((chunk?.sources ?? []).map(s => [s.id, s]))
  // The outline leaves out the parallel datings (they are evidence); the chronicle chunk has them.
  const datingsOf = new Map((chunk?.events ?? []).map(e => [e.id, e.datings]))
  if (!outline) return <p className="loading">{t('Loading…', '载入中…')}</p>

  const inSpan = events.filter(e => yearsOf(e).start >= SPAN[0] && yearsOf(e).end <= SPAN[1])
  const x = (year: number) => 4 + (year - SPAN[0]) / (SPAN[1] - SPAN[0]) * 92
  return (
    <article className="page">
      <h1>{t('Chronicle of the Continent', '大陆编年')}</h1>
      <p className="lede">{t(
        'Years are counted as in the games and the later novels; the setting gives the count no name, so the atlas calls it the Northern reckoning. The novels give few years outright: most dates below are the ones the games state or the fan chronologies derive. Where sources disagree, the event spans the disputed years and the note says why.',
        '年份按游戏与后期小说的计法；设定没有给这种纪年命名，本图集称之为“北方纪年”。小说很少直接写出年份：下列多数年代来自游戏的明示或同人编年的推算。出处不一致时，事件跨越有争议的年份，并附注原因。')}</p>
      <figure className="timeline-strip" aria-label={t('The saga’s years, 1250 to 1280', '传奇年代，1250—1280 年')}>
        <svg viewBox="0 0 100 18" preserveAspectRatio="none" role="img">
          <line x1="4" x2="96" y1="12" y2="12" className="axis" />
          {[1250, 1255, 1260, 1265, 1270, 1275, 1280].map(year => <g key={year}><line x1={x(year)} x2={x(year)} y1="11" y2="13" className="axis" /><text x={x(year)} y="17.5" className="tick">{year}</text></g>)}
          {inSpan.map((event, i) => {
            const { start, end } = yearsOf(event)
            return <a key={event.id} href={`#${event.id}`}><rect x={x(start) - 0.4} width={Math.max(0.8, x(end) - x(start) + 0.8)} y={2 + (i % 4) * 2.2} height="1.6" rx="0.4" className={`mark ${event.time?.uncertaintyLevel ? 'disputed' : ''}`}><title>{`${yearsOf(event).label} ${pick(event.title as Text, lang)}`}</title></rect></a>
          })}
        </svg>
        <figcaption className="sub">{t('Hatched bars: years in dispute. Click a bar to jump to the event.', '浅色条：有争议的年份。点击色条跳到对应事件。')}</figcaption>
      </figure>
      <ol className="chronicle">
        {events.map(event => {
          const { label } = yearsOf(event)
          const claim: Claim | undefined = claims.get(`claim-event-${event.id}`)
          const datings = datingsOf.get(event.id)
          const disputed = !!datings?.length || !!event.time?.uncertaintyLevel
          const confidence = claim?.confidence
          return (
            <li key={event.id} id={event.id}>
              <span className="year">{label}{event.time?.uncertaintyLevel ? <span className="sub"> ?</span> : null}</span>
              <div>
                <strong>{pick(event.title as Text, lang)}</strong> <span className="sub">· {pick(KIND[event.kind ?? ''], lang)}{confidence && <> · {pick(CONFIDENCE[confidence], lang)}</>}</span>
                <p>{pick(event.summary as Text, lang)}</p>
                {datings?.length ? <p className="dating"><strong>{t('Parallel datings: ', '并列年代：')}</strong>{datings.map((d, i) => <span key={d.id}>{i > 0 && ' · '}<strong>{axisToYear(d.time.older)}</strong> {pick(d.label as Text, lang)}</span>)}</p> : null}
                {disputed && claim && <p className="dating sub">{pick(claim.statement as Text, lang)}</p>}
                {event.regions?.length ? <p className="sub">{event.regions.map((id, i) => { const e = outline.byId.get(id); return e ? <span key={id}>{i > 0 && ' · '}<Link to={`/entries/${id}`}>{pick(e.name as Text, lang)}</Link></span> : null })}</p> : null}
                {claim && <p className="sub">{t('Sources: ', '出处：')}{claim.links.map(l => sources.get(l.sourceId)?.title ?? l.sourceId).join('; ')}</p>}
              </div>
            </li>
          )
        })}
      </ol>
      <p className="note">{t('Events the editors could not date are not listed (for example the arrival of the elves and the landing of the first humans). Corrections with a source are welcome.', '编者无法确定年代的事件未列入（例如精灵的到来与第一批人类的登陆）。欢迎附出处指正。')}</p>
    </article>
  )
}
