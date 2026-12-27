# دليل الكود — Code guide

تطبيق زينودو مبني من ملفات صغيرة بتتجمّع في ملف واحد. الدليل ده بيشرح كل ملف وإيه اللي جواه، والوظائف الأساسية، وإزاي تعيد بناء الملف أو تتحقق منه.

The Zenodo app is built from small files that are assembled into one. This guide explains each file, the main functions, and how to rebuild or verify the app.

---

## 1. الخريطة — The map

```
shell.html        ← <head> + CSS + body skeleton (header, tabs, main, footer)
Zenodo-OpenData.html = shell.html
                     + <script id="zen-data"> …snapshot JSON… </script>
                     + part1.js + part2.js + part3.js + sims.js
                     + ana1.js … ana9.js
                     + part6.js   (ends with </script></body></html>)
```

`build/build.py` performs exactly that concatenation. The whole script is one IIFE (`(function(){ … })()`), opened at the top of `part1.js` and closed at the end of `part6.js`, so nothing leaks into the global scope except `window.__SELFTEST__`.

## 2. part1.js — المحرك — the engine

| Function | What it does |
|---|---|
| `val(m, c, y)` | One value: measure `m`, country `c`, year `y`. Handles the two derived measures: `CLOSED = ALL − OPEN`, `OTHER = ALL − DATASET − SOFTWARE − PUBLICATION`. Returns `null` when a component is missing, so a derived value is never invented. |
| `raw(m, c, y)` | The stored number for a measure straight from the snapshot (no derivation). |
| `years / latest / earliest / coverage / total` | Series helpers. `coverage` also lists the years that are absent. |
| `chg(m, c, y0, y1)` | First/last value in a window, the difference, the percentage change and the compound annual rate (CAGR). |
| `share(m, c, y)` | `m / ALL` for the same country and year, as a percentage. |
| `rankAt / rankOf` | Rank countries by their latest value, high or low. |
| `pearson / median / mean / sd / doubling` | Small statistics, no libraries. `doubling = ln2 / ln(1+CAGR)`. |
| `fmt / sgn / pct / pctp / big` | Number formatting: Latin digits, thousands separators, a real minus sign, `pp` for percentage points, and `k`/`m`/`bn` short forms for axis labels. |
| `prov / figs / formula / note / concl / cap / tbl` | HTML fragments every analysis uses: the provenance line under a number, the figure boxes, the monospace formula, the assumption caption and the conclusion block. |
| `svgLine / svgBars / legend / niceTicks` | Hand-written inline SVG charts. No libraries, no canvas. Lines break at a missing year instead of joining across it; bars always start at zero. |
| `explainHtml / ex / mEx` | The collapsed «شرح مبسط» block. `ex(key)` looks up screen/chart/table/control explanations in `EX`; `mEx(code)` looks up measure explanations in `INDEX`. |

Language: `t(ar, en)` picks the string for the current language; `LANG` and `DEFLANG` come from `localStorage` (`zen.lang`, `zen.deflang`), so the default language survives a restart.

## 3. part2.js — الشروح — the explanations

- `EX` — one object per screen, chart, table, control and method note. Each entry has four parts: `what` (what it measures), `ana` (an everyday analogy), `where` (where the numbers come from) and `why` (why it matters). Every entry is a two-element array `[Arabic, English]`.
- `INDEX` — one entry per measure (ALL, OPEN, CLOSED, DATASET, SOFTWARE, PUBLICATION, OTHER, IMAGE), same four parts.

Nothing in this file computes anything: it is text only, so the wording can be revised without touching the numbers.

## 4. part3.js — الهيكل والشاشات — shell and screens

- `TABS` — the six screens.
- `state` — the current screen, the selected measure, the selected countries, the simulation settings and the analyses search box.
- `readHash / setHash` — the URL hash is the state: `#series/OPEN`, `#a37` for one analysis. Deep links work offline.
- `viewOverview / viewSeries / viewCompare / viewSimulate` — the four data screens. Each one builds its HTML as a string from the snapshot, then attaches a legend, a chart, a table and the explanation blocks.
- `viewSimulate` is pure arithmetic: `value(t) = value(base) × (1 + r)^(t − base)`, printed with the real numbers, plus the reverse `r = (target / base)^(1/n) − 1`.

## 5. ana1.js … ana9.js — التحليلات — the analyses

Each file registers a section and then its analyses:

```js
sec("size", "الحجم والنمو", "Size and growth");
ana({ sec: "size", ms: ["ALL"],
  t: ["…Arabic title…", "…English title…"],
  s: ["…subtitle AR…", "…subtitle EN…"],
  ex: { what: [ar, en], ana: [ar, en], why: [ar, en] },
  run: function () {
    // compute figures from the snapshot
    return { html: …, f: "formula with real numbers", as: "assumption", cn: "conclusion" };
  }});
```

`run()` is called at render time, so every figure and every conclusion is rebuilt from the snapshot on each render and can never drift from the data. `anaBody()` adds the formula, the assumption and the conclusion under the figures; `anaExplain()` adds the collapsed explanation.

Sections: `ana1` size and growth (1–9), `ana2` material types (10–18), `ana3` open access (19–27), `ana4` institutions (28–33), `ana5` reach and samples (34–42), `ana6` across measures and forward (43–54).

## 5b. ana7.js … ana9.js — التحليلات المضافة — the added analyses (55–104)

The 50 added analyses use the same `ana({...})` shape as the originals: `sec` (which section), `ms` (which measures the card names in its provenance line), `t`/`s` (title and one-line summary, both `[Arabic, English]`), `ex` (the four-part plain explanation), and `run()` returning `{html, f, as, cn}` — figures, formula with the real numbers substituted, assumption, conclusion.

`ana7.js` also defines the small helpers the new cards share, so they are not duplicated:

| Helper | What it does |
|---|---|
| `yrs(m, c)` | The series as `[[year, value], …]`, skipping years with no value. |
| `sumY(m, c, y0, y1)` | Sum over a window, ignoring missing years. |
| `cagrAB(a, b, n)` | Compound rate between two values over `n` years; `null` when either value is zero or negative. |
| `yoy(m, c)` | Year-on-year change in percent and in absolute terms, adjacent years only. |
| `cvx(arr)` | Coefficient of variation (σ / mean) used by the volatility ranking. |
| `gini(arr)`, `hhi(vals)` | Gini coefficient and the Herfindahl index (shares squared, out of 10,000). |
| `sumA(arr)`, `smp(c, which)`, `dlOf(c, which)` | Array sum, and the stored samples: `"dl"` for the top 100 by downloads, `"new"` for the newest 100. |
| `share8(m, y)`, `lastYear(m)` | The eight countries' total for a measure and year; the latest year across countries. |
| `byteSz(b)` | Bytes as KB/MB/GB/TB for the size analyses. |

Section ids used by the new files: `era`, `conc`, `longtail`, `deposit`, `audit`, `cross`. They appear in the analyses screen in registration order, after the original six.

## 5c. sims.js — المحاكيات الإضافية — the four added simulations

`sims.js` is loaded right after `part3.js` and before `part6.js`. It adds:

- `state.sim2` — the settings for the new simulations (`catchYear`, `openTarget`, `dlTarget`, `shareTarget`). Its own `change` listener watches any control carrying a `data-sim` attribute and re-renders, so no other file needs to know about these inputs.
- `EX["sim:catchup"]`, `EX["sim:open"]`, `EX["sim:downloads"]`, `EX["sim:share"]` — the four plain explanations, same four-part shape as every other `EX` entry.
- `simSec / simNote` — the card wrapper and the "assumptions" note style.
- `simCatchup / simOpen / simDownloads / simShare` — one function per simulation. Each returns one card: measured figures, a control, a table with `Measured` and `Projected` in separate columns, the formula with real numbers, a reverse calculation, a conclusion and the explicit assumptions.
- `viewSims2()` — concatenates the four cards. `part3.js` calls it at the end of `viewSimulate()`, so the simulation screen shows the original growth projection first, then the four new cards.

Two rules the four functions keep: no projected number is ever placed in a column labelled measured, and any simulation whose base year is the snapshot's last (partial) year prints the partial-year note that points at analysis 92.

## 6. part6.js — العرض والمصادر والاختبار — rendering, sources, self-test

- `anaCard / viewAnalyses / applyAnaFilter` — the numbered cards, the section index, and the search box (Arabic text is normalised before matching, so أ/ا and ة/ه match).
- `viewSources` — the source, the licence verbatim, the terms version and DOI, the measure filters, the example queries, the counting rule per country, the limits, and the full CSV export.
- `csvRows(which)` — the CSV builders for the four screens plus the full snapshot.
- `render()` — the single render entry point: header, tabs, screen, footer, hash.
- `selfTest()` — runs with `?selftest=1`: every screen in both languages, every explanation opened, every control exercised, and any JavaScript error collected into `window.__SELFTEST__`.

## 7. build_snapshot.py — بناء اللقطة — the snapshot

Reads `data/raw_counts.json` (the harvest output, keyed `MEASURE|COUNTRY|YEAR`) and writes `data/snapshot.json`:

```
series  { MEASURE: { COUNTRY: { YEAR: count } } }
glob    { ALL: { YEAR: count }, OPEN: { YEAR: count } }
totals  { COUNTRY: { ALL, OPEN, IMAGE } }
inst    { COUNTRY: [ { q: "Cairo University", n: 2453 } ] }
samples { COUNTRY: { dl: { total, list:[…] }, new: { total, list:[…] } } }
meta    { countries, measures, licence, terms, retrieved_utc, n_queries, … }
```

It refuses non-integer count values instead of coercing them, so a failed query can never become a zero.

## 8. harvest.js — السحب من الواجهة — the harvest

748 tasks, each `{k: "MEASURE|COUNTRY|YEAR", q: "<query text>", sort: null|"mostdownloaded"|"mostrecent"}`. It launches at most one request every 2.2 seconds with up to three in flight (the API allows 30 a minute), retries a `429` after 16 seconds, retries a network error after 5 seconds, and stores the hit count (or, for the two samples, the first 100 records with downloads, views, files, size, licence and creators). Progress and results live in `window.__Z` so a long run can be inspected without reloading.

## 9. verify.py — التحقق — verification

Two independent steps, neither sharing code with the app:

1. Recompute 27 figures from `data/raw_counts.json` with plain arithmetic (sums, shares, CAGR, medians, ranks, zero counts).
2. Render the app in headless Chrome, dump the DOM, cut it into analysis cards by `id="aN"`, and check each recomputed figure appears in its own card.

It writes `data/verification.json` and exits non-zero if any check fails.

## 10. إزاي تعيد البناء — how to rebuild

```bash
python3 build_snapshot.py        # raw_counts.json -> snapshot.json
cp data/snapshot.json data/      # (same file; keep one copy)
python3 build/build.py           # -> Zenodo-OpenData.html
python3 verify.py                # independent check + browser compare
python3 shots.py                 # 12 screenshots into screenshots/
```

To re-harvest from Zenodo, run `harvest.js` inside a browser on `zenodo.org` (the site blocks plain HTTP clients) and save the result as `data/raw_counts.json`. Keep the 2.2-second pacing; the API's limit is 30 requests a minute.

## 11. قواعد ثابتة في الكود — invariants worth keeping

- No number is invented: a missing value stays `null` and prints as a dash.
- A zero is a real zero and is labelled as such; nothing is interpolated.
- Every figure carries its measure and year.
- Projections are arithmetic, labelled, and never attributed to Zenodo.
- No causal language anywhere; correlations are described and explicitly bounded.
- Derived measures are subtraction only, and return `null` when a component is missing.
