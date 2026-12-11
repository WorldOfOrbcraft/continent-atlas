// Events dated in the years the games and the later novels count (the atlas calls the count "Northern reckoning";
// the setting gives it no official name). Each event has the confidence the editors give its year: high where the
// novels and the games agree, medium where the year is the one commonly given but rests on one kind of source,
// low where it is approximate. Where sources disagree, `dating` says how, and the event spans the disputed years.
// Events the editors could not date are left out (docs/remaining.md lists them).
import type { Confidence } from '@dajiaohuang/orbcraft/content'

export interface ChronicleEvent {
  id: string; kind: string; start: number; end?: number; approximate?: boolean; confidence: Confidence; sources: string[]
  title: { en: string; zh: string }; summary: { en: string; zh: string }; places?: string[]
  /** How the sources date it, when they disagree or give no year. */
  dating?: { en: string; zh: string }
  /** The competing years, each with who gives it; shown side by side (ContentEvent.datings). */
  variants?: { year: number; en: string; zh: string; sources: string[] }[]
}

export const CHRONICLE: ChronicleEvent[] = [
  { id: 'conjunction', kind: 'cataclysm', start: -240, approximate: true, confidence: 'low', sources: ['blood-of-elves', 'tw3'],
    title: { en: 'The Conjunction of the Spheres', zh: '天球交汇' },
    summary: { en: 'A collision of worlds strands creatures from other planes on the Continent, among them the monsters witchers would later hunt, and brings the magic that mages draw on.', zh: '诸界相撞，把来自其他位面的生物困在大陆上，其中包括后来猎魔人所猎杀的怪物，也带来了术士所汲取的魔力。' },
    dating: { en: 'No source gives a year. The setting places it roughly fifteen centuries before the saga; the year shown is the editors’ conversion and only marks the order of events.', zh: '没有任何出处给出年份。设定称其约在故事前十五个世纪；所示年份为编者换算，仅表示先后。' } },
  { id: 'ciri-born', kind: 'birth', start: 1252, end: 1253, confidence: 'medium', sources: ['blood-of-elves', 'witcher-wiki'], places: ['cintra'],
    variants: [
      { year: 1252, en: 'as some fan chronologies count her ages', zh: '部分同人编年按其年龄推算', sources: ['witcher-wiki', 'saga'] },
      { year: 1253, en: 'as others count them', zh: '另一些编年的推算', sources: ['witcher-wiki', 'saga'] },
    ],
    title: { en: 'Ciri is born in Cintra', zh: '希里出生于辛特拉' },
    summary: { en: 'Cirilla, granddaughter of Queen Calanthe of Cintra and heir to the Elder Blood, is born.', zh: '辛特拉女王卡兰瑟的外孙女、上古之血的继承人希里雅出生。' },
    dating: { en: 'Fan chronologies give 1252 or 1253: the novels state her age at several points but not her birth year, and the ages do not fit a single year exactly.', zh: '同人编年给出 1252 或 1253 年：小说多处提到她的年龄，却未给出出生年份，而各处年龄无法精确对应同一年。' } },
  { id: 'fall-of-cintra', kind: 'fall', start: 1263, confidence: 'high', sources: ['sword-of-destiny', 'blood-of-elves', 'tw3'], places: ['cintra'],
    title: { en: 'The fall of Cintra', zh: '辛特拉陷落' },
    summary: { en: 'Nilfgaard’s army crosses the Amell passes and takes Cintra; Queen Calanthe dies and the city is sacked.', zh: '尼弗迦德大军越过阿梅尔山口攻下辛特拉；卡兰瑟女王身亡，城市遭洗劫。' },
    dating: { en: 'The novels do not number the wars. “First Northern War” for the war of 1263 is the games’ and the fans’ name.', zh: '小说没有为战争编号。“第一次北方战争”是游戏与同人对 1263 年战争的称呼。' } },
  { id: 'sodden-hill', kind: 'war', start: 1263, confidence: 'medium', sources: ['blood-of-elves', 'baptism-of-fire'], places: ['sodden'],
    title: { en: 'The Battle of Sodden Hill', zh: '索登山之战' },
    summary: { en: 'Northern armies and a circle of mages halt the Nilfgaardian advance at the Yaruga; several of the mages who fought are later honoured as the fallen of Sodden.', zh: '北方军队与一群术士在雅鲁加河畔阻止了尼弗迦德的推进；参战术士中有数人阵亡，后被尊为“索登烈士”。' } },
  { id: 'thanedd-coup', kind: 'coup', start: 1267, confidence: 'medium', sources: ['time-of-contempt'], places: ['thanedd'],
    title: { en: 'The Thanedd coup', zh: '萨内德政变' },
    summary: { en: 'A gathering of mages on the isle of Thanedd ends in a fight between mages loyal to the Northern kings and mages in league with Nilfgaard; the Brotherhood of Sorcerers breaks apart.', zh: '萨内德岛上的术士集会演变为效忠北方诸王者与暗通尼弗迦德者之间的混战，术士兄弟会就此瓦解。' } },
  { id: 'second-invasion', kind: 'invasion', start: 1267, end: 1268, confidence: 'medium', sources: ['time-of-contempt', 'baptism-of-fire', 'lady-of-the-lake'], places: ['aedirn', 'lyria-and-rivia', 'brugge', 'verden', 'sodden'],
    title: { en: 'Nilfgaard’s second war on the North', zh: '尼弗迦德第二次北伐' },
    summary: { en: 'Nilfgaard strikes again as Thanedd falls apart; Aedirn and Lyria are overrun, and Verden and Brugge come under the Empire.', zh: '萨内德事变的同时尼弗迦德再度进攻；亚甸与莉瑞亚沦陷，维登与布鲁格归于帝国。' } },
  { id: 'brenna', kind: 'war', start: 1268, confidence: 'medium', sources: ['lady-of-the-lake'], places: ['temeria'],
    title: { en: 'The Battle of Brenna', zh: '布雷纳之战' },
    summary: { en: 'Northern forces defeat a Nilfgaardian army near Brenna in one of the bloodiest battles of the war, turning it in the North’s favour.', zh: '北方军队在布雷纳附近击败一支尼弗迦德大军。此战是这场战争中最惨烈的战役之一，扭转了战局。' } },
  { id: 'peace-of-cintra', kind: 'treaty', start: 1268, confidence: 'medium', sources: ['lady-of-the-lake'], places: ['cintra'],
    title: { en: 'The Peace of Cintra', zh: '辛特拉和约' },
    summary: { en: 'A peace concluded in Cintra ends the war and redraws borders; Cintra stays with the Empire.', zh: '在辛特拉缔结的和约结束了战争、重划了边界，辛特拉仍归帝国。' } },
  { id: 'rivia-pogrom', kind: 'massacre', start: 1268, confidence: 'medium', sources: ['lady-of-the-lake'], places: ['lyria-and-rivia'],
    title: { en: 'The Rivian pogrom', zh: '利维亚屠杀' },
    summary: { en: 'A riot against non-humans in Rivia ends the novels’ saga; what happens to Geralt and Yennefer afterwards is left open by the books.', zh: '利维亚的反非人类暴乱是小说正传的终章；杰洛特与叶奈法此后的命运书中未作交代。' },
    dating: { en: 'The novels leave the outcome open; the games, set two to eight years later, continue with both alive. The two lines are told apart in the entries.', zh: '小说对结局不作交代；游戏设定于其后二至八年，延续了两人仍在世的故事线。条目中分别说明两条线。' } },
  { id: 'salamandra-raid', kind: 'war', start: 1270, confidence: 'medium', sources: ['tw1'], places: ['kaedwen', 'temeria'],
    title: { en: 'The Salamandra raid and the Vizima troubles', zh: '火蜥蜴突袭与维吉玛之乱' },
    summary: { en: 'Raiders of the Salamandra steal the witchers’ secrets from Kaer Morhen; the trail leads to Vizima, torn between the Order of the Flaming Rose and the Scoia’tael.', zh: '火蜥蜴组织袭击凯尔·莫罕，盗走猎魔人的秘术；线索指向维吉玛，那里正陷于炽焰玫瑰骑士团与松鼠党的冲突之中。' } },
  { id: 'foltest-killed', kind: 'assassination', start: 1271, confidence: 'medium', sources: ['tw2'], places: ['temeria'],
    title: { en: 'King Foltest is assassinated', zh: '弗尔泰斯特国王遇刺' },
    summary: { en: 'The king of Temeria is murdered by a witcher in the service of Nilfgaard, one of several kingslayings that leave the North leaderless.', zh: '泰莫利亚国王遭一名为尼弗迦德效力的猎魔人刺杀。这是使北方群龙无首的一连串弑君事件之一。' } },
  { id: 'loc-muinne-summit', kind: 'treaty', start: 1271, confidence: 'medium', sources: ['tw2'], places: ['aedirn', 'kaedwen'],
    title: { en: 'The summit at Loc Muinne', zh: '洛克·穆印峰会' },
    summary: { en: 'Northern rulers meet at the ruined elven city of Loc Muinne; the meeting collapses, a dragon attacks and the persecution of mages begins in earnest.', zh: '北方诸王在精灵古城遗址洛克·穆印会晤；会议破裂，巨龙来袭，对术士的迫害由此全面展开。' } },
  { id: 'third-invasion', kind: 'invasion', start: 1272, confidence: 'medium', sources: ['tw2', 'tw3'], places: ['temeria', 'velen', 'redania', 'aedirn'],
    variants: [
      { year: 1271, en: 'Assassins of Kings: the invasion begins as the game ends', zh: '《刺客之王》：入侵在游戏结尾开始', sources: ['tw2'] },
      { year: 1272, en: 'Wild Hunt: the war under way', zh: '《狂猎》：战事正酣', sources: ['tw3'] },
    ],
    title: { en: 'Nilfgaard’s third war on the North', zh: '尼弗迦德第三次北伐' },
    summary: { en: 'Nilfgaard invades again; Temeria falls and the front settles on the Pontar against Redania, leaving Velen a ravaged no man’s land.', zh: '尼弗迦德再度入侵，泰莫利亚沦陷，战线推进到庞塔尔河与瑞达尼亚对峙，威伦沦为满目疮痍的无主之地。' },
    dating: { en: 'The game Assassins of Kings ends with the invasion beginning (1271); Wild Hunt is set during it (1272). Shown as the year of the campaign’s main events.', zh: '《刺客之王》以入侵开始收尾（1271 年）；《狂猎》发生于入侵期间（1272 年）。此处取战事主要年份。' } },
  { id: 'battle-of-kaer-morhen', kind: 'war', start: 1272, confidence: 'medium', sources: ['tw3'], places: ['kaedwen'],
    title: { en: 'The Battle of Kaer Morhen', zh: '凯尔·莫罕之战' },
    summary: { en: 'Witchers, sorceresses and allies defend the old witcher keep against the Wild Hunt.', zh: '猎魔人、女术士与盟友在古老的猎魔人要塞抵御狂猎的进攻。' } },
  { id: 'wild-hunt-ends', kind: 'cataclysm', start: 1272, confidence: 'medium', sources: ['tw3'], places: ['skellige'],
    title: { en: 'The end of the Wild Hunt and the White Frost', zh: '狂猎覆灭与白霜' },
    summary: { en: 'The Wild Hunt is defeated in Skellige and the White Frost is turned back; how the war and Ciri’s path end depends on the player’s choices.', zh: '狂猎在史凯利杰被击败，白霜得以消退；战争结局与希里的去向取决于玩家的选择。' } },
  { id: 'blood-and-wine', kind: 'crime', start: 1275, end: 1276, confidence: 'low', sources: ['tw3-bw'], places: ['toussaint'],
    variants: [
      { year: 1275, en: 'as some fan chronologies give it', zh: '部分同人编年', sources: ['witcher-wiki', 'tw3-bw'] },
      { year: 1276, en: 'as others give it', zh: '另一些同人编年', sources: ['witcher-wiki', 'tw3-bw'] },
    ],
    title: { en: 'The Beast of Beauclair', zh: '博克莱尔野兽事件' },
    summary: { en: 'A series of murders in Toussaint draws Geralt to the duchy; the trail leads to a vampire plot against the duchess.', zh: '陶森特接连发生命案，杰洛特应邀前往公国，线索指向一桩针对女公爵的吸血鬼阴谋。' },
    dating: { en: 'The expansion places itself about two years after Wild Hunt; fan chronologies give 1275 or 1276.', zh: '资料片设定在《狂猎》约两年之后；同人编年给出 1275 或 1276 年。' } },
]
