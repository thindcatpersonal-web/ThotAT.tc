# ThotAT.tc — Thot AI 2.3 for the web

**Live site:** https://thindcatpersonal-web.github.io/ThotAT.tc/

ThotAT.tc is the browser edition of Thot AI 2.3: a blue cat AI who reads live
websites, shows his source, and learns which websites you trust from a 5-star
rating on every answer. It is a static site — no server, no account and no build
step. Open `index.html` or serve this folder with any static host.

## What it does

- **Live answers** from Wikipedia (English and Simple English), with the source
  shown under the reply.
- **Live weather** from Open-Meteo for any city, with a three-day outlook and
  city lookup by Photon (OpenStreetMap data).
- **Dictionary** meanings, examples and synonyms from dictionaryapi.dev.
- **The full 2.3 rating system**:
  - 5 stars — mostly use that website and clarify answers with it.
  - 4 stars — use it about 60% of the time and look for a better website.
  - 3 stars — two multi-select questions: “What gave us the 3 stars?” and
    “What made us lose 2 stars?”.
  - 2 stars — use it 20% of the time. 1 star — use it 5% of the time.
- Three-star effects: more explanation, shorter answers, a “meet Nathaniel”
  support message for bugs, a different website for “knew everything”,
  voice pitch/deepness changes, and a 20% cap for misinformation.
- ThotChats saved in the browser, ThotNOTE with the Note model, a safe local
  calculator, the daily wheel, credits and gems, nine colour themes, read-aloud,
  and an optional Groq API key for real AI answers.
- The Image creator draws SVG shapes in the browser and lets you download them.

## Rating rules

The rating engine lives in `ratings.js` and mirrors `src/ai/ratings.js` in the
desktop app. Site weights are stored per domain in `localStorage` under
`thotat.tc.v23`. Three stars adjusts the weight and reply style; five stars adds
the domain to the favourites list. A rating cannot be submitted twice for the
same answer.

## Privacy

Chats, notes, ratings, credits, gems, themes and the optional Groq key stay in
this browser's `localStorage`. The page sends requests only to the listed public
APIs (Wikipedia, Open-Meteo, Photon/OpenStreetMap, dictionaryapi.dev, and Groq
when you add a key and choose the Groq brain). There is no ThotAT.tc backend.

## Desktop-only features

Opening and closing programs, message watching, the floating cat, the Music
Creator and the song player need Windows APIs, so they stay in the Thot desktop
app. The web edition labels this in the sidebar.

## Local development

```bash
# from the repository root
npx serve ThotAT.tc
# or simply open ThotAT.tc/index.html
```

No npm dependencies are required for the site itself. The live site is hosted
from the public GitHub repository **ThotAT.tc** using GitHub Pages.
