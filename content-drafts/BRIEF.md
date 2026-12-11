# Writer brief: continent-atlas entries (bilingual)

You write encyclopedia entries for an unofficial, non-commercial fan atlas of the Continent, the world of the
Witcher games by CD PROJEKT RED (and of Andrzej Sapkowski's novels, used only as a factual reference). You write in
your own words. Never copy or closely paraphrase sentences from any book, game text, wiki or the Netflix series. Do
not use the Netflix series as a source at all. No game mechanics: no quests as checklists, levels, experience, skill
trees, item stats or gameplay tips.

## Accuracy rules (most important)
- Write only what you are confident is established lore of the games or the novels. If you are unsure of a date, a
  ruler's name, a number or a detail, leave it out of the text and list it under `uncertain` instead.
- Prefer stable, widely known facts (where the place is, the character of the land and people, its rulers and its
  part in the wars, what it is famous for) over fine details. A short accurate entry beats a long one with guesses.
- When the novels and the games differ, or the games change something over time (for example who rules a kingdom
  after the wars), say so plainly ("in the novels… in the games…") rather than picking one silently.
- Years: use the plain year count of the games and novels (e.g. 1263, 1268, 1272) only when you are sure.
- The atlas's map is approximate: do not describe exact distances or sizes.
- Many imperial provinces (Metinna, Mag Turga, Maecht, Geso, Vicovaro, Gemmera, Etolia, Ebbing, Nazair) are only
  mentioned in passing in the sources. For them, write a SHORT entry (the lower word limit is fine) saying what is
  actually known — that it is a province of the Nilfgaardian Empire, any event it is named in — and say plainly that
  little is recorded. Do not invent geography, rulers, products or customs.

## Output
Write exactly one file, the path given in your task, containing one JSON object keyed by entry id:

{
  "<id>": {
    "summary": {"en": "one sentence, at most 35 words", "zh": "一句话，不超过 70 个汉字"},
    "body": {"en": "Markdown, 70–220 words, 2–3 short paragraphs", "zh": "与英文内容一致的中文，自然流畅，不是逐词直译"},
    "sources": ["one or more ids from the list below"],
    "uncertain": ["statements you left out because you were not sure (may be empty)"]
  }
}

- Use the Chinese name given for each entry (`zh`) consistently in the Chinese text. For other names, use the name
  common in the Chinese releases if you know it (杰洛特, 叶奈法, 希里, 特莉丝, 丹德里恩/亚斯克尔, 恩希尔, 拉多维德,
  弗尔泰斯特, 卡兰瑟…); otherwise give a transliteration followed by the English name in parentheses the first time.
- `type` tells you what the entry is (macro-region, region, sea, metropolis, city, town, fortress, landmark).
  `group` and `region` tell you where it is.
- For macro-regions, describe the area as a whole and name its main realms.
- Valid JSON only: escape double quotes inside strings, no trailing commas, no comments. Use the typographic
  apostrophe ’ in English text instead of ' where convenient.

## Source ids (cite the ones your knowledge of that entry rests on)
- `tw1` The Witcher (2007) — Vizima, Temeria, Kaer Morhen
- `tw2` The Witcher 2: Assassins of Kings (2011) — Flotsam, Vergen, Aedirn, Loc Muinne
- `tw3` The Witcher 3: Wild Hunt (2015) — Velen, Novigrad, Oxenfurt, Skellige, Kaer Morhen, White Orchard, Vizima
- `tw3-hos` Hearts of Stone (2015) — Oxenfurt and Novigrad surroundings
- `tw3-bw` Blood and Wine (2016) — Toussaint, Beauclair
- `thronebreaker` Thronebreaker: The Witcher Tales (2018) — Lyria and Rivia, Aedirn, Mahakam
- `last-wish` The Last Wish (1993), `sword-of-destiny` Sword of Destiny (1992) — short stories (Cintra, Brokilon, Rivia…)
- `blood-of-elves` (1994), `time-of-contempt` (1995), `baptism-of-fire` (1996), `tower-of-the-swallow` (1997),
  `lady-of-the-lake` (1999) — the saga novels
- `season-of-storms` Season of Storms (2013) — Kerack
- `witcher-wiki` The Witcher Wiki (fan wiki; use only alongside a game or book)
