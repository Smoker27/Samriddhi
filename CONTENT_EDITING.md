# Editing content

Everything personal lives in `content/`. Edit the text between quotes and keep the commas/brackets.

| I want to change… | File | Where |
|---|---|---|
| Birthday title, "You're officially 20!", birthday wish, button labels | `content/content.js` | `garden` |
| Bouquet message | `content/content.js` | `bouquet.message` |
| Music Room title, subtitle, group headings | `content/content.js` | `music` |
| The **one shared note** for "Your 5 Additions" | `content/content.js` | `music.sharedNote` |
| Hidden-bonus teaser text | `content/content.js` | `music.bonusLocked` / `bonusUnlocked` |
| Secret popup text and button | `content/content.js` | `secret` |
| Song titles, artists, artwork path | `content/songs.js` | each track |
| Notes for the five favourites | `content/songs.js` | `note` on each favourite |
| Mark a song/artist as "check me" | `content/songs.js` | `verify: true` |
| Audio files and listen links | `content/audio-config.js` | see `AUDIO_SETUP.md` |
| The final letter, closing, signature | `content/letter.js` | `paragraphs`, `closing`, `signature` |

## Songs

- Favourites have a `note`; additions have none (they share `music.sharedNote`). Don't add `note` to additions.
- An empty `artist: ""` displays "Artist to confirm" — fill it in when you've checked.
- Artwork: drop an image in `assets/art/` and point `art` at it (square, ~600×600, WebP/JPG/SVG).

## Letter

Each string in `paragraphs` is one paragraph. The line *"I'm genuinely lucky to have met you in the most unexpected way."* is preserved on purpose.

## Look & feel

- Bouquet shape: `HEADS` array at the top of `js/bouquet.js`; colours in `css/bouquet.css`.
- Garden density and lily colours: `build()` in `js/garden.js`; palette variables in `css/base.css` (`.lily--*`).
- Page palettes: `css/garden.css`, `bouquet.css`, `music.css`, `letter.css`.
