# Japan in Figures — a national statistics explorer

[![make.fun · best-national-statistics-site-20261126-0539](https://make.fun/badge/best-national-statistics-site-20261126-0539.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)
[![rank](https://make.fun/badge/best-national-statistics-site-20261126-0539/anko65126/national-statistics-site/rank.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)
[![reward](https://make.fun/badge/best-national-statistics-site-20261126-0539/anko65126/national-statistics-site/reward.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)

A static, fully offline explorer of Japan's official statistics: **28 indicators across six domains** —
population, economy, labour, health & longevity, education, and land, housing & energy. Every indicator
carries its latest published value, a chart drawn from the real published time series, a plain-language
explanation of what the statistic measures and why it matters, and the **source office and reference year**
printed on the page. Indicator pages add a range toggle (all years / from 2000 / from 2010) that redraws the
chart from the same published series, and the header search filters all 28 indicators live. No figure is estimated by the site; where an official figure was corrected after
first publication (the fiscal 2024 university advancement rate), the corrected value is used and the
correction is noted.

Highlights on the site:

- Population 123.80 million (Oct 2024, 14th straight yearly fall) and a 29.3% share aged 65+
- Births 686,173 against deaths 1,605,378 in 2024 — the vital-statistics crossover, charted since 1970
- Nominal GDP of ¥609.3 trillion (2024) and a record 36.87 million visitors
- The average monthly wage of ¥330,400, up 3.8% — the largest rise in 33 years
- Life expectancy of 87.13 years (women) and 81.09 (men), 95,119 centenarians
- 9.00 million vacant homes (13.8% of all dwellings) and a 22.9% renewable share of electricity

## Data sources

All figures are published official statistics, cited on each page:

- **Statistics Bureau of Japan** — Population Census and Estimates, Labour Force Survey, Consumer Price Index, Housing and Land Survey
- **Ministry of Health, Labour and Welfare** — Vital Statistics, Abridged Life Tables, Basic Survey on Wage Structure, minimum-wage and employment statistics
- **Cabinet Office** — National Accounts (SNA); **Ministry of Finance / Japan Customs** — trade statistics and balance of payments
- **Immigration Services Agency** — statistics on foreign residents; **MEXT** — School Basic Survey
- **METI / Agency for Natural Resources and Energy** — energy supply and demand; **JNTO** — visitor arrivals
- **OECD** — PISA 2022 and Education at a Glance; **World Bank** — World Development Indicators

## Run it

The site is plain static files — no build step, no network needed:

```sh
node serve.ts          # then open http://localhost:8123
# or serve the app/ folder with any static file server
```

To reproduce the graded hand-in (copies `app/` and `screenshots/` to an output
folder and writes `dossier.json` beside them):

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `app/` — the site: `index.html` (shell), `style.css` (design), `data.js` (all figures and sources),
  `charts.js` (inline-SVG chart builders), `views.js` (page renderers), `main.js` (hash router and search)
- `main.ts` — the hand-in program; `serve.ts` — local preview server
- `screenshots/` — the four judged screenshots; `shots.json` — how they were captured
- `vendor/makefun-frontend.ts` — the dossier library shipped with the competition kit, unmodified

## License

MIT — see `LICENSE`.

---

Entered in [make.fun's best national statistics site bounty](https://make.fun/bounty/best-national-statistics-site-20261126-0539) — more bounties like it at [make.fun](https://make.fun/?ref=m2a7shmr&campaign=best-national-statistics-site-20261126-0539).
