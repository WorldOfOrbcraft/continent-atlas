// The Continent as this site draws it. Every coordinate was written by the site's editors from the relative
// positions the games and novels describe (which bank of which river a kingdom lies on, which coast a city is on,
// which lands border Brokilon). Nothing is traced or digitised from an official map image, and no official map
// gives a scale: the plane's unit (100 km) and every distance that follows from it are editorial assumptions.
//
// Units: hundreds of kilometres in the Continent plane (frame `continent-plane`), x east, y north, origin at the
// mouth of the Pontar by Novigrad. scripts/build-map.ts moves the plane onto an assumed globe (frame `continent`)
// with the azimuthal equidistant placement in src/world/frames.ts.
//
// Regions are not drawn as outlines: each region names seed points, and the partition is the union of the Voronoi
// cells of its seeds, cut by the coast (land) or by the water (seas and lakes). Shared borders are shared exactly,
// and the build refines them with Orbcraft's deterministic edge refinement.

export type XY = readonly [number, number]
export interface Named { id: string; en: string; zh: string; zhStanding?: 'customary' | 'editorial' }

/** The map's extent in the plane. */
export const EXTENT = { x0: -8, y0: -21, x1: 22, y1: 11 } as const

/** The sea: the Great Sea west of the Continent and the northern waters off Kovir and the Hengfors League. */
export const OCEAN: XY[] = [
  [-8, 11], [22, 11], [22, 9.7],
  // North coast, east to west: the Hengfors League, then Kovir and Poviss
  [20.6, 9.5], [19.2, 9.75], [17.9, 9.4], [16.6, 9.65], [15.3, 9.2], [14.1, 9.45], [13.0, 9.05], [12.0, 9.3],
  [11.0, 8.85], [10.1, 9.1], [9.2, 8.7], [8.4, 8.95], [7.5, 8.55], [6.7, 8.75], [5.8, 8.3], [5.0, 8.5], [4.2, 8.05],
  [3.5, 7.7],
  // West coast of Redania, Gors Velen's bay, Novigrad and the Pontar mouth
  [2.9, 7.1], [2.5, 6.4], [2.15, 5.7], [1.7, 5.1], [1.45, 4.4], [1.25, 3.7], [1.0, 3.1], [0.62, 2.55], [0.55, 2.15],
  [0.78, 1.75], [0.55, 1.25], [0.3, 0.8], [0.1, 0.35], [0.0, -0.05],
  // Velen, Kerack, Cidaris, Verden
  [-0.2, -0.6], [-0.35, -1.2], [-0.6, -1.75], [-0.75, -2.3], [-0.95, -2.85], [-1.05, -3.4], [-1.25, -4.0],
  [-1.3, -4.6], [-1.5, -5.2], [-1.6, -5.8], [-1.75, -6.4], [-1.85, -6.9],
  // Cintra, Ebbing and the coast of the Empire
  [-2.05, -7.4], [-2.35, -8.0], [-2.5, -8.7], [-2.4, -9.4], [-2.6, -10.1], [-2.8, -10.9], [-2.65, -11.7],
  [-2.9, -12.5], [-3.15, -13.4], [-3.0, -14.3], [-3.35, -15.3], [-3.5, -16.4], [-3.3, -17.5], [-3.6, -18.7],
  [-3.85, -19.9], [-3.7, -21], [-8, -21],
]

/** Lakes, cut from the land. */
export const LAKES: { id: string; ring: XY[] }[] = [
  { id: 'lake-vizima', ring: [[3.72, -1.2], [4.05, -1.12], [4.38, -0.95], [4.5, -0.62], [4.3, -0.38], [3.98, -0.42], [3.74, -0.62], [3.64, -0.92]] },
  { id: 'loc-eskalott', ring: [[9.55, -4.0], [9.8, -4.05], [9.96, -3.85], [9.88, -3.62], [9.62, -3.6], [9.5, -3.78]] },
]

/** Islands of the sea (their land is cut from OCEAN). */
export const ISLANDS: { id: string; ring: XY[] }[] = [
  { id: 'thanedd', ring: [[0.12, 2.2], [0.3, 2.32], [0.32, 2.12], [0.2, 2.02], [0.08, 2.06]] },
  { id: 'ard-skellig', ring: [[-4.6, -6.3], [-4.0, -6.05], [-3.45, -6.35], [-3.3, -6.95], [-3.55, -7.5], [-4.15, -7.65], [-4.6, -7.25], [-4.75, -6.75]] },
  { id: 'an-skellig', ring: [[-5.35, -7.9], [-4.95, -7.75], [-4.7, -8.05], [-4.85, -8.45], [-5.25, -8.5], [-5.45, -8.2]] },
  { id: 'spikeroog', ring: [[-6.3, -6.4], [-5.95, -6.25], [-5.7, -6.5], [-5.85, -6.85], [-6.25, -6.85]] },
  { id: 'undvik', ring: [[-5.9, -4.95], [-5.45, -4.8], [-5.2, -5.15], [-5.4, -5.5], [-5.85, -5.45]] },
  { id: 'faroe', ring: [[-3.55, -8.6], [-3.2, -8.5], [-3.0, -8.8], [-3.2, -9.15], [-3.55, -9.05]] },
  { id: 'hindarsfjall', ring: [[-3.15, -5.55], [-2.85, -5.45], [-2.7, -5.7], [-2.9, -5.95], [-3.15, -5.85]] },
]

export type GroupId = 'northern-kingdoms' | 'skellige' | 'imperial-north' | 'imperial-south' | 'east' | 'waters'

export const GROUPS: (Named & { id: GroupId })[] = [
  { id: 'northern-kingdoms', en: 'The Northern Kingdoms', zh: '北方诸国' },
  { id: 'skellige', en: 'The Skellige Isles', zh: '史凯利杰群岛' },
  { id: 'imperial-north', en: 'Imperial provinces north of the Amell', zh: '阿梅尔山以北的帝国诸省' },
  { id: 'imperial-south', en: 'Nilfgaard and the southern provinces', zh: '尼弗迦德本土与南方诸省' },
  { id: 'east', en: 'The Blue Mountains and the east', zh: '蓝山与东方' },
  { id: 'waters', en: 'Seas and lakes', zh: '海与湖' },
]

export interface RegionSeed extends Named { group: GroupId; kind: 'land' | 'water'; seeds: XY[] }
const land = (id: string, en: string, zh: string, group: GroupId, seeds: XY[], zhStanding?: 'editorial'): RegionSeed =>
  ({ id, en, zh, group, kind: 'land', seeds, ...(zhStanding ? { zhStanding } : {}) })
const water = (id: string, en: string, zh: string, seeds: XY[]): RegionSeed => ({ id, en, zh, group: 'waters', kind: 'water', seeds })

export const REGIONS: RegionSeed[] = [
  // The Northern Kingdoms
  land('kovir', 'Kovir and Poviss', '科维尔与波维斯', 'northern-kingdoms', [[4.4, 7.3], [5.8, 7.6], [7.2, 7.7], [8.6, 7.9], [5.2, 6.5], [6.8, 6.7]]),
  land('hengfors-league', 'Hengfors League', '亨佛斯联盟', 'northern-kingdoms', [[10.4, 8.0], [11.8, 8.2], [13.2, 8.3], [14.8, 8.5], [16.4, 8.6], [11.0, 7.0], [12.6, 7.2]]),
  land('redania', 'Redania', '瑞达尼亚', 'northern-kingdoms', [
    [2.4, 4.4], [3.4, 3.4], [4.6, 2.4], [5.6, 3.4], [1.6, 2.4], [3.0, 5.6], [4.4, 4.8], [6.2, 2.2], [1.3, 1.2],
    [2.4, 1.2], [3.6, 1.1], [4.8, 1.2], [6.0, 1.4], [1.0, 3.4], [3.6, 6.6], [5.6, 5.0],
  ]),
  land('novigrad', 'Free City of Novigrad', '诺维格瑞自由市', 'northern-kingdoms', [[0.45, 0.3], [0.75, 0.55]]),
  land('thanedd', 'Thanedd', '萨内德岛', 'northern-kingdoms', [[0.2, 2.17]]),
  land('kaedwen', 'Kaedwen', '科德温', 'northern-kingdoms', [[7.8, 3.4], [9.2, 4.2], [10.4, 5.2], [8.6, 5.4], [7.4, 4.6], [10.6, 3.6], [11.2, 4.8], [9.6, 2.8], [8.2, 2.4], [9.8, 6.2], [7.2, 5.6]]),
  land('aedirn', 'Aedirn', '亚甸', 'northern-kingdoms', [[8.6, 0.4], [9.8, -0.4], [10.9, 0.3], [9.0, -1.4], [10.6, -1.4], [11.4, -0.6], [8.4, 1.4], [10.2, 1.4]]),
  land('dol-blathanna', 'Dol Blathanna', '多尔·布雷坦纳', 'northern-kingdoms', [[11.8, 1.6], [12.0, 2.4], [11.4, 2.2]]),
  land('temeria', 'Temeria', '泰莫利亚', 'northern-kingdoms', [[3.4, -1.6], [4.8, -0.4], [5.6, -1.6], [2.9, -2.6], [4.2, -2.8], [6.0, -0.3], [5.2, -3.2], [3.4, -0.2], [2.4, 0.0], [6.2, -2.4]]),
  land('velen', 'Velen', '威伦', 'northern-kingdoms', [[0.8, -0.6], [1.5, -0.3], [1.3, -1.3], [0.6, -1.4], [2.0, -1.0]]),
  land('mahakam', 'Mahakam', '玛哈坎', 'northern-kingdoms', [[7.3, -1.5], [7.4, -0.6], [7.1, -2.5], [7.6, -3.2]]),
  land('lyria-and-rivia', 'Lyria and Rivia', '莉瑞亚与利维亚', 'northern-kingdoms', [[9.4, -3.0], [10.6, -3.3], [11.6, -2.6], [9.8, -4.4], [11.0, -4.4], [8.6, -3.6], [12.2, -3.8]]),
  land('kerack', 'Kerack', '克拉克', 'northern-kingdoms', [[0.0, -1.95], [0.5, -2.2]]),
  land('cidaris', 'Cidaris', '希达里斯', 'northern-kingdoms', [[-0.45, -3.0], [0.2, -3.25]]),
  land('verden', 'Verden', '维登', 'northern-kingdoms', [[-0.7, -4.3], [-0.6, -5.3], [0.2, -4.7], [-0.9, -6.1]]),
  land('brugge', 'Brugge', '布鲁格', 'northern-kingdoms', [[1.5, -3.5], [2.3, -4.1], [1.1, -4.2]]),
  land('brokilon', 'Brokilon', '布洛克莱昂', 'northern-kingdoms', [[1.3, -5.4], [2.3, -5.6], [1.8, -6.1], [0.6, -5.8]]),
  land('sodden', 'Sodden', '索登', 'northern-kingdoms', [[3.4, -5.2], [4.6, -5.6], [5.8, -5.0], [4.2, -4.4], [6.6, -4.6], [3.2, -4.2]]),
  // The Skellige Isles: one region per island
  land('ard-skellig', 'Ard Skellig', '大史凯利杰岛', 'skellige', [[-4.0, -6.8]]),
  land('an-skellig', 'An Skellig', '安·史凯利杰岛', 'skellige', [[-5.07, -8.15]]),
  land('spikeroog', 'Spikeroog', '斯派克罗格岛', 'skellige', [[-6.0, -6.55]]),
  land('undvik', 'Undvik', '恩德维克岛', 'skellige', [[-5.55, -5.15]]),
  land('faroe', 'Faroe', '法罗岛', 'skellige', [[-3.27, -8.82]]),
  land('hindarsfjall', 'Hindarsfjall', '欣达斯菲尔岛', 'skellige', [[-2.92, -5.7]]),
  // Imperial provinces north of the Amell
  land('cintra', 'Cintra', '辛特拉', 'imperial-north', [[-1.1, -7.8], [0.4, -7.9], [1.8, -7.6], [-1.4, -8.8], [0.2, -8.9], [2.6, -8.2]]),
  land('ebbing', 'Ebbing', '艾宾', 'imperial-north', [[-1.6, -10.2], [-0.2, -10.8], [-1.8, -11.9], [-0.4, -12.0]]),
  land('metinna', 'Metinna', '梅特纳', 'imperial-north', [[1.6, -9.8], [2.8, -10.6], [2.0, -11.6], [3.4, -9.4]]),
  land('mag-turga', 'Mag Turga', '玛格图尔加', 'imperial-north', [[4.4, -8.0], [5.0, -9.2], [4.4, -10.4]]),
  land('maecht', 'Maecht', '梅克特', 'imperial-north', [[6.4, -7.6], [6.6, -8.8], [6.0, -10.0]]),
  land('nazair', 'Nazair', '纳扎尔', 'imperial-north', [[8.4, -7.6], [9.2, -8.8], [10.4, -7.6], [7.8, -9.4]]),
  land('geso', 'Geso', '格索', 'imperial-north', [[12.0, -6.2], [12.8, -7.8], [11.6, -8.8], [13.4, -5.6]]),
  land('toussaint', 'Toussaint', '陶森特', 'imperial-north', [[8.6, -11.0], [9.8, -11.4], [7.6, -11.4], [10.8, -10.8], [9.0, -10.0]]),
  // Nilfgaard and the southern provinces
  land('nilfgaard', 'Nilfgaard', '尼弗迦德', 'imperial-south', [[6.0, -15.0], [8.0, -16.8], [10.0, -15.0], [4.4, -16.4], [11.4, -16.8], [8.2, -14.2], [6.4, -18.0], [9.8, -18.2]]),
  land('vicovaro', 'Vicovaro', '维可瓦罗', 'imperial-south', [[0.6, -14.4], [1.6, -16.2], [-1.4, -15.6], [0.0, -13.0], [2.4, -13.6]]),
  land('gemmera', 'Gemmera', '杰玛拉', 'imperial-south', [[3.0, -19.8], [5.0, -20.4], [0.8, -19.4], [7.6, -20.4], [-1.4, -19.6]]),
  land('etolia', 'Etolia', '伊托利亚', 'imperial-south', [[14.0, -14.2], [15.8, -16.2], [13.6, -17.8], [16.4, -12.8], [14.6, -19.6], [12.8, -12.4]]),
  // The east
  land('blue-mountains', 'Blue Mountains', '蓝山', 'east', [[13.4, 1.0], [13.4, 3.4], [13.2, 5.6], [13.6, -1.0], [14.0, 6.8], [13.8, -2.8]]),
  land('zerrikania', 'Zerrikania', '泽瑞坎尼亚', 'east', [[18.0, -6.0], [19.4, -9.0], [20.4, -4.4], [17.4, -11.0], [20.6, -12.6], [19.0, -15.6], [21.0, -18.6], [17.8, -18.8]]),
  land('beyond-the-mountains', 'Lands beyond the Blue Mountains', '蓝山以东诸地', 'east', [[17.0, 2.0], [19.0, 5.6], [16.0, -1.2], [20.6, 1.0], [16.4, 5.8], [20.4, 8.2], [18.2, -2.4]], 'editorial'),
  // Waters
  water('great-sea', 'Great Sea', '大海', [[-2.0, 1.0], [-2.0, -2.0], [-3.0, -5.0], [-3.2, -8.0], [-4.0, -12.0], [-4.6, -16.0], [-5.6, -20.0], [-0.6, 4.0], [0.6, 7.6], [4.0, 9.8], [8.0, 10.0], [13.0, 10.2], [18.0, 10.2], [-6.4, 6.0], [-6.4, -2.0], [-7.2, -12.0], [-1.0, -4.0], [-1.4, 2.8]]),
  water('lake-vizima', 'Lake Vizima', '维兹玛湖', [[4.05, -0.8]]),
  water('loc-eskalott', 'Loc Eskalott', '艾斯卡洛特湖', [[9.73, -3.83]]),
]

export type PlaceType = 'metropolis' | 'city' | 'town' | 'fortress' | 'ruin' | 'landmark'
export interface Place extends Named { type: PlaceType; at: XY; region: string }
const place = (id: string, en: string, zh: string, type: PlaceType, at: XY, region: string, zhStanding?: 'editorial'): Place =>
  ({ id, en, zh, type, at, region, ...(zhStanding ? { zhStanding } : {}) })

export const PLACES: Place[] = [
  place('novigrad-city', 'Novigrad', '诺维格瑞', 'metropolis', [0.5, 0.25], 'novigrad'),
  place('oxenfurt', 'Oxenfurt', '奥克森福特', 'city', [2.1, 0.75], 'redania'),
  place('tretogor', 'Tretogor', '崔托格', 'city', [3.4, 3.7], 'redania'),
  place('gors-velen', 'Gors Velen', '戈尔斯·维伦', 'city', [0.98, 2.05], 'redania'),
  place('aretuza', 'Aretuza', '艾瑞图萨', 'landmark', [0.22, 2.2], 'thanedd'),
  place('lan-exeter', 'Lan Exeter', '兰·埃克塞特', 'city', [6.2, 8.15], 'kovir'),
  place('pont-vanis', 'Pont Vanis', '庞特·瓦尼斯', 'city', [4.3, 7.75], 'kovir'),
  place('ard-carraigh', 'Ard Carraigh', '阿德·卡瑞', 'city', [9.3, 4.2], 'kaedwen'),
  place('ban-ard', 'Ban Ard', '班·阿德', 'town', [8.0, 3.0], 'kaedwen'),
  place('kaer-morhen', 'Kaer Morhen', '凯尔·莫罕', 'fortress', [11.5, 4.9], 'kaedwen'),
  place('vengerberg', 'Vengerberg', '温格堡', 'city', [9.8, -0.45], 'aedirn'),
  place('vergen', 'Vergen', '维尔根', 'town', [10.9, 0.9], 'aedirn', 'editorial'),
  place('vizima', 'Vizima', '维吉玛', 'city', [3.6, -1.3], 'temeria'),
  place('maribor', 'Maribor', '马里波', 'city', [5.5, -1.9], 'temeria'),
  place('ellander', 'Ellander', '艾兰德', 'town', [4.3, -3.0], 'temeria'),
  place('crookback-bog', 'Crookback Bog', '弯背沼泽', 'landmark', [1.0, -0.95], 'velen'),
  place('white-orchard', 'White Orchard', '白果园', 'town', [2.7, -1.9], 'temeria'),
  place('flotsam', 'Flotsam', '弗罗依堡', 'town', [6.5, 0.15], 'temeria'),
  place('brenna', 'Brenna', '布雷纳', 'landmark', [5.1, -3.4], 'temeria'),
  place('crows-perch', 'Crow’s Perch', '乌鸦窝', 'fortress', [1.4, -1.0], 'velen'),
  place('rivia', 'Rivia', '利维亚', 'town', [9.75, -4.2], 'lyria-and-rivia'),
  place('lyria', 'Lyria', '莉瑞亚', 'city', [10.9, -2.8], 'lyria-and-rivia'),
  place('kerack-city', 'Kerack', '克拉克城', 'city', [-0.5, -2.0], 'kerack'),
  place('cidaris-city', 'Cidaris', '希达里斯城', 'city', [-0.85, -3.2], 'cidaris'),
  place('brugge-city', 'Brugge', '布鲁格城', 'city', [1.9, -3.8], 'brugge'),
  place('duen-canell', 'Duén Canell', '杜恩·卡奈尔', 'landmark', [1.8, -5.8], 'brokilon', 'editorial'),
  place('sodden-hill', 'Sodden Hill', '索登山', 'landmark', [4.6, -5.4], 'sodden'),
  place('kaer-trolde', 'Kaer Trolde', '凯尔·卓尔德', 'fortress', [-3.6, -6.6], 'ard-skellig'),
  // Wild Hunt: Skellige signposts. Coordinates are schematic placements within the island.
  place('arinbjorn', 'Arinbjorn', '阿林比约恩', 'town', [-4.53, -6.64], 'ard-skellig'),
  place('kaer-muire', 'Kaer Muire', '凯尔·穆尔', 'fortress', [-4.33, -7.15], 'ard-skellig'),
  place('fyresdal', 'Fyresdal', '菲雷斯达尔', 'town', [-3.91, -7.31], 'ard-skellig'),
  place('blandare', 'Blandare', '布兰达雷', 'town', [-4.03, -6.89], 'ard-skellig'),
  place('rannvaig', 'Rannvaig', '兰维格', 'town', [-4.48, -6.82], 'ard-skellig'),
  place('rogne', 'Rogne', '罗格内', 'town', [-3.75, -6.54], 'ard-skellig'),
  place('boxholm', 'Boxholm', '博克斯霍尔姆', 'ruin', [-3.8, -6.98], 'ard-skellig'),
  place('fornhala', 'Fornhala', '福恩哈拉', 'ruin', [-4.11, -7.11], 'ard-skellig'),
  place('gedyneith', 'Gedyneith', '盖迪尼斯', 'landmark', [-3.48, -6.57], 'ard-skellig'),
  place('redgill', 'Redgill', '红鳃村', 'town', [-3.49, -6.89], 'ard-skellig'),
  place('cintra-city', 'Cintra', '辛特拉城', 'city', [-1.4, -7.5], 'cintra'),
  place('beauclair', 'Beauclair', '博克莱尔', 'city', [9.0, -11.1], 'toussaint'),
  place('city-of-golden-towers', 'City of the Golden Towers', '金塔之城', 'metropolis', [8.0, -15.6], 'nilfgaard'),
]

/** Long lines drawn over the regions: rivers and ranges as the editors place them. */
export interface Line extends Named { kind: 'river' | 'range'; points: XY[] }
export const LINES: Line[] = [
  { id: 'pontar', en: 'Pontar', zh: '庞塔尔河', kind: 'river', points: [[12.6, 2.0], [11.4, 1.5], [10.2, 1.9], [9.0, 1.7], [8.0, 1.2], [7.0, 0.7], [6.0, 0.55], [5.0, 0.4], [4.0, 0.5], [3.0, 0.45], [2.0, 0.55], [1.2, 0.35], [0.6, 0.05], [0.0, -0.05]] },
  { id: 'yaruga', en: 'Yaruga', zh: '雅鲁加河', kind: 'river', points: [[12.4, -4.6], [11.0, -5.2], [9.6, -5.6], [8.0, -6.2], [6.6, -6.5], [5.4, -6.4], [4.2, -6.7], [3.0, -7.0], [1.6, -6.9], [0.4, -6.95], [-0.8, -6.9], [-1.85, -6.9]] },
  { id: 'ina', en: 'Ina', zh: '伊纳河', kind: 'river', points: [[5.6, -2.8], [5.4, -3.8], [5.2, -4.8], [5.5, -5.8], [5.4, -6.4]] },
  { id: 'ribbon', en: 'Ribbon', zh: '缎带河', kind: 'river', points: [[0.9, -4.4], [1.2, -5.0], [1.6, -5.6], [1.5, -6.3], [1.6, -6.9]] },
  { id: 'alba', en: 'Alba', zh: '阿尔巴河', kind: 'river', points: [[12.4, -13.8], [10.8, -14.6], [9.2, -15.2], [8.0, -15.6], [6.6, -15.8], [5.0, -16.4], [3.2, -16.8], [1.4, -17.6], [-0.6, -18.2], [-3.55, -18.4]] },
  { id: 'sansretour', en: 'Sansretour', zh: '桑瑞图尔河', kind: 'river', points: [[10.8, -11.9], [9.9, -11.5], [9.0, -11.15], [8.0, -10.9], [7.2, -10.4]] },
  { id: 'amell', en: 'Amell Mountains', zh: '阿梅尔山脉', kind: 'range', points: [[1.0, -12.7], [3.0, -12.9], [5.0, -12.6], [7.0, -12.9], [9.0, -12.5], [11.0, -12.9], [12.6, -12.4]] },
  { id: 'blue-mountains-range', en: 'Blue Mountains', zh: '蓝山山脉', kind: 'range', points: [[13.8, 7.6], [13.4, 5.6], [13.2, 3.6], [13.5, 1.4], [13.4, -0.6], [13.7, -2.6]] },
  { id: 'mahakam-range', en: 'Mountains of Mahakam', zh: '玛哈坎群山', kind: 'range', points: [[7.5, -0.2], [7.3, -1.2], [7.2, -2.2], [7.5, -3.2]] },
]
