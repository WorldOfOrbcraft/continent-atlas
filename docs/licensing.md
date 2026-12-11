# Licensing — Continent Atlas

Checked 2026-12-11 before any content was written.

## The policy

**CD PROJEKT RED — Fan Content Guidelines**
<https://www.cdprojektred.com/en/fan-content> (accessed 2026-12-11; the page says "Last updated on December 10, 2020").

Short quotes of the terms that decide this site:

| Topic | Quote |
| --- | --- |
| Scope | "We're happy for you to make nearly any kind of fan content within reason." Among the examples: "creating a community website, fan page or news group for our games." |
| Commerce | Golden rule: "No commercial usage." Donations: "you're not allowed to make people pay for it or have it behind any sort of paywall". |
| Notice | "This is an unofficial fan work and is not approved/endorsed by CD PROJEKT RED." — "(or similar) wording" "in a sensible and obvious location". |
| Names | Websites: "make sure that any domains do not include any of our game or company names, trade marks or anything similar". |
| Apps and games | "Please do not make a video game or any mobile app that uses, is related to, or is based on our games." |
| Ownership | "You own the new, original fan content you create"; "the content from our games (e.g. characters, setting, gameplay and appearance) is and will be still owned by us." Fan content is licensed back to CDPR ("non-exclusive, permanent, irrevocable, worldwide, sub-licensable, royalty-free"). |
| Conduct | "Don't create, do or say anything regarding our games that is racist, xenophobic, sexist, defamatory, illegal or offensive…" |
| Third parties | "don't infringe the rights of other people (e.g. creators of other games, movies, books, TV shows etc.)." |
| AI | The page says nothing about AI-generated, machine-learning or generative content. |

## Verdict

Allowed, public repository. A free, non-commercial community website about the setting is named as permitted fan
content. The policy is silent on AI-assisted writing; it does not prohibit it. The site is a website, not a game or
a mobile app.

## How the site complies

- **Name.** The repository and site are called *continent-atlas* / *Continent Atlas* (大陆地图集). No CD PROJEKT RED
  game or company name or trade mark appears in the repository name or in any domain the site will use. The game
  title appears only in descriptive text and in the notice.
- **Notice.** Every page carries, in its footer: "This is an unofficial fan work and is not approved/endorsed by CD
  PROJEKT RED." with the Chinese equivalent, plus a statement that the setting belongs to its owners and that the
  site is non-commercial.
- **Non-commercial.** No advertising, paywall, donations, accounts, tracking, merchandise or affiliate links.
- **No official assets.** No game art, screenshots, logos, fonts, music or map images are hosted or hot-linked. The
  map's coastlines, borders and positions are the editors' own geometry from the relative positions the games and
  novels describe (which kingdom lies on which bank of which river, which coast a city is on); nothing was traced
  or digitised from an official map image.
- **Text.** Entries are written in the editors' own words (drafted with AI writing tools and checked by the
  editors). Nothing is copied from the games' text, the novels or fan wikis; quotations are not used.
- **The novels.** Andrzej Sapkowski's Witcher novels are separately copyrighted and not covered by CDPR's
  guidelines. The atlas uses them only as a factual reference (names, places, dates) and never reproduces their text.
- **Distinct natures.** Setting lore (CDPR, Sapkowski), the editors' map geometry and placement (editorial /
  illustrative), and the assumed planet radius (editorial assumption) are labelled separately on each entry and on
  the About page.

## robots.txt

Checked 2026-12-11 (orbcraft 0.17.0 upgrade), with an ordinary client and no change of user agent; only the
robots.txt files themselves were requested.

| Source | robots.txt | Result | Use |
| --- | --- | --- | --- |
| CD PROJEKT RED, <https://www.cdprojektred.com/en/fan-content> | <https://www.cdprojektred.com/robots.txt> | allowed: the file reads "User-agent: GPTBot / Disallow: /" and nothing else; it names no other agent, no wildcard and no ai-train rule, so it does not refuse ClaudeBot | the policy page, quoted above |
| The Witcher Wiki (Fandom), <https://witcher.fandom.com/> | <https://witcher.fandom.com/robots.txt> | unreadable: HTTP 403 (a bot challenge page) on 2026-12-11; not retried by other means | listed as a secondary reference beside primary works (20 entries, 5 chronicle events cite it); no text copied. No page of it was fetched in this check; until its robots.txt can be read, no further pages are fetched from it |

## Not covered

- No Netflix series material is used (separate rights holder).
- Fan wikis are cited only alongside a primary work and never copied.
