import { NOTICE, pick, useLang, useT } from '../i18n'

export default function AboutPage() {
  const lang = useLang(), t = useT()
  return (
    <article className="page">
      <h1>{t('About this atlas', '关于本图集')}</h1>
      <p className="lede">{pick(NOTICE, lang)}</p>
      <h2>{t('What is what', '各类内容的性质')}</h2>
      <ul>
        <li><strong>{t('Setting lore', '设定')}</strong> — {t('names, histories and events belong to CD PROJEKT RED (the games) and Andrzej Sapkowski (the novels). The entries summarise them in the editors’ own words and cite the game or book each rests on. Nothing from the Netflix series is used.', '名称、历史与事件归 CD PROJEKT RED（游戏）与安杰伊·萨普科夫斯基（小说）所有。条目由编者以自己的话概述，并注明所依据的游戏或书籍。本站未使用 Netflix 剧集的任何内容。')}</li>
        <li><strong>{t('The map (illustrative)', '地图（示意）')}</strong> — {t('the editors’ drawing from the relative positions the games and novels describe: which bank of which river a kingdom lies on, which coast a city is on. Nothing is traced from an official map. Borders grow from editor-placed seed points and are refined deterministically. South of the Yaruga, where the sources say least, the provinces are approximate.', '由编者依据游戏与小说所述的相对方位绘制：王国在哪条河的哪一岸、城市在哪段海岸。未描摹任何官方地图。边界由编者放置的种子点生长而成，并经确定性细化。雅鲁加河以南出处描述最少，各省形状为近似。')}</li>
        <li><strong>{t('Editorial assumptions', '编者假定')}</strong> — {t('no source gives a scale or a planet: the plane’s unit (100 km), the planet’s radius (Earth’s mean radius), the Continent’s place on that globe and the graticule are the editors’ choices, so that the map can be projected and measured. They are not canon.', '没有任何出处给出比例尺或星球数据：平面单位（100 公里）、星球半径（取地球平均半径）、大陆在球面上的位置与经纬网均为编者所定，以便地图能够投影与量算。它们并非官方设定。')}</li>
        <li><strong>{t('Dates', '年代')}</strong> — {t('each event in the chronicle carries the editors’ confidence in its year; where the novels, the games and the fan chronologies disagree, the disagreement is written out.', '编年中的每个事件都标有编者对年份的把握程度；小说、游戏与同人编年不一致之处均有说明。')}</li>
        <li><strong>{t('Writing', '写作')}</strong> — {t('entries were drafted with the help of AI writing tools and checked by the editors, who rewrote those with errors; statements no one could stand behind were left out. Corrections with a source are welcome.', '条目在 AI 写作工具协助下起草，经编者核对，有误者已由编者改写；无人能确认的内容已删去。欢迎附出处指正。')}</li>
      </ul>
      <h2>{t('Not included', '未收录的内容')}</h2>
      <p>{t('No official art, screenshots, logos, fonts, music, maps or game text are hosted or linked here. The site is free, has no advertising, takes no donations and sells nothing.', '本站不托管、不引用任何官方美术、截图、标志、字体、音乐、地图或游戏文本。本站免费、无广告、不接受捐赠、不出售任何东西。')}</p>
      <h2>{t('Built with', '技术')}</h2>
      <p>{t('Orbcraft (regions, refinement, topology, encoding, drawing, projections, search, time systems), React and Vite.', 'Orbcraft（分区、细化、拓扑、编码、绘制、投影、搜索、时间系统）、React 与 Vite。')}</p>
    </article>
  )
}
