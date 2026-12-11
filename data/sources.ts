// Works the atlas's statements rest on. The atlas quotes none of them; entries are written in the editors' words.
import type { SourceRecord } from '@dajiaohuang/orbcraft/content'

export const SOURCES: SourceRecord[] = [
  { id: 'cdpr-fcg', title: 'Fan Content Guidelines', publisher: 'CD PROJEKT RED', url: 'https://www.cdprojektred.com/en/fan-content', accessed: '2026-12-11' },
  { id: 'tw1', title: 'The Witcher (video game)', publisher: 'CD PROJEKT RED', year: 2007 },
  { id: 'tw2', title: 'The Witcher 2: Assassins of Kings (video game)', publisher: 'CD PROJEKT RED', year: 2011 },
  { id: 'tw3', title: 'The Witcher 3: Wild Hunt (video game)', publisher: 'CD PROJEKT RED', year: 2015 },
  { id: 'tw3-hos', title: 'The Witcher 3: Wild Hunt – Hearts of Stone (expansion)', publisher: 'CD PROJEKT RED', year: 2015 },
  { id: 'tw3-bw', title: 'The Witcher 3: Wild Hunt – Blood and Wine (expansion)', publisher: 'CD PROJEKT RED', year: 2016 },
  { id: 'thronebreaker', title: 'Thronebreaker: The Witcher Tales (video game)', publisher: 'CD PROJEKT RED', year: 2018 },
  { id: 'last-wish', title: 'The Last Wish (Ostatnie życzenie), Andrzej Sapkowski', publisher: 'superNOWA', year: 1993 },
  { id: 'sword-of-destiny', title: 'Sword of Destiny (Miecz przeznaczenia), Andrzej Sapkowski', publisher: 'superNOWA', year: 1992 },
  { id: 'blood-of-elves', title: 'Blood of Elves (Krew elfów), Andrzej Sapkowski', publisher: 'superNOWA', year: 1994 },
  { id: 'time-of-contempt', title: 'Time of Contempt (Czas pogardy), Andrzej Sapkowski', publisher: 'superNOWA', year: 1995 },
  { id: 'baptism-of-fire', title: 'Baptism of Fire (Chrzest ognia), Andrzej Sapkowski', publisher: 'superNOWA', year: 1996 },
  { id: 'tower-of-the-swallow', title: 'The Tower of the Swallow (Wieża Jaskółki), Andrzej Sapkowski', publisher: 'superNOWA', year: 1997 },
  { id: 'lady-of-the-lake', title: 'The Lady of the Lake (Pani Jeziora), Andrzej Sapkowski', publisher: 'superNOWA', year: 1999 },
  { id: 'saga', title: 'The Witcher saga (Blood of Elves to The Lady of the Lake), Andrzej Sapkowski', publisher: 'superNOWA', year: 1999 },
  { id: 'season-of-storms', title: 'Season of Storms (Sezon burz), Andrzej Sapkowski', publisher: 'superNOWA', year: 2013 },
  { id: 'witcher-wiki', title: 'The Witcher Wiki', publisher: 'Fandom (fan wiki)', url: 'https://witcher.fandom.com/', accessed: '2026-12-11' },
]
export const SOURCE_IDS = new Set(SOURCES.map(source => source.id))
