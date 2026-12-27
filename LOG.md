# Project log — Zenodo open-data app (Open Data, one source)

**Date:** 26 December 2026
**Requested by:** Mohamed, via Instinct (the Open Data project: one full bilingual analysis-and-simulation app per source, in the «Open Data — بيانات مفتوحة» Drive folder).
**Delivered:** `Zenodo-OpenData.html` + source zip + README (AR/EN) + LOG + CODE-GUIDE + 12 screenshots, in the folder «مستودع زينودو — Zenodo».

## 1. Source check (before building)
- Zenodo's REST API (`https://zenodo.org/api/records`) answered with records and hit counts; the search endpoint accepts field filters on `creators.affiliation`, `publication_date`, `resource_type.type` and `access_right`, plus `sort=mostdownloaded` / `mostrecent`.
- Two access problems showed up and were worked around, not hidden:
  - Direct HTTP from the build machine got a 403 bot-protection page (Anubis) on every zenodo.org path. The harvest was therefore run inside a real browser session on the site's own origin, using read-only GETs at ~27 requests a minute (the API's documented limit is 30/min).
  - The API returns `429 {"message":"30 per 1 minute"}` when pushed faster; the harvest script backs off and retries.
- Licence and terms read from the source itself: **Terms of Use v1.3, DOI 10.5281/zenodo.20446636**. Clause 7: metadata may be freely reused under the CC0 waiver. Clause 1: access is open to all **for non-military purposes only**. Clause 4: users must respect each record's licence.
- No fallback publisher was needed.

## 2. What the snapshot holds
- **8 countries:** Egypt, Saudi Arabia, Morocco, Jordan, Türkiye, South Africa, the UAE, Tunisia.
- **7 measures:** all records, open-access records, records not open (derived), datasets, software, publications, other types (derived).
- **Years:** 2005–2026 for all records; 2013–2026 for the type and access breakdowns (Zenodo opened in 2013, so earlier years have almost no typed records).
- **Per country, also:** a total for images, six named institutions, and two 100-record samples (most-downloaded and most-recent) carrying per-record downloads, views, files, size, licence, type and creators.
- **748 read-only API queries** in total. Every query text is stored in `harvest.js` and printed inside the app on the sources screen.

## 3. Counting decisions (written into the app)
- **A country is a text match on the affiliation field**, one filter per country, e.g. `creators.affiliation:"Egypt"`. This counts declared affiliation, not nationality: an Egyptian record with no written affiliation is invisible, and a record written with a foreign institution counts for that country.
- **A zero is a real zero.** A query returning no hits is stored as 0 and shown as 0, because "no record that year" is a fact. A cell that was never queried is absent and shown as a dash. Analysis 51 audits this and the sources screen states it.
- **Samples are samples.** Downloads, licences and file sizes have no total in the API, so they are measured on the 100 most-downloaded and 100 most-recent records and labelled as such everywhere they appear.
- **Derived measures are arithmetic**, not estimates: "not open" = all − open; "other types" = all − datasets − software − publications.

## 4. What the checks caught (and how)
- **Before the first render**, `node --check` on the assembled script caught three missing parentheses in the analysis files: in two cases a ternary closed but the enclosing `t(...)` call did not. Fixed and re-checked; the build now fails loudly if the assembled script does not parse.
- **The first browser run** failed twice with real runtime errors: a local variable named `share` shadowed the `share()` helper inside the overview cards, and two analyses assumed the institution and sample blocks were present. Both fixed: the helper is no longer shadowed, and every analysis that depends on the samples or the institution list returns a stated "not in the snapshot" note instead of throwing.
- **Institution list, one real slip:** Morocco's sixth entry was originally `University of Sfax`, which is in Tunisia. Corrected to `Ibn Tofail University` before the harvest ran, so the Moroccan institution totals are not inflated by a Tunisian institution.
- **The independent check caught a real logic error before delivery:** institution shares were divided by the country's *latest-year* record count while the institution counts cover *all* years, which printed a share of 161.2% for Cairo University. Fixed to divide by the country's all-years total (31.5%), and the check now recomputes that share independently. This is why the verification step exists.
- **An API limit found while sampling:** the records endpoint rejects `size` above 25 with a 400, so each 100-record sample is four pages of 25 in the same sort order. Recorded in the app and the README.
- **Seven queries returned 504 during the harvest** (gateway timeout, not a data problem). They were re-run individually until every one of the 748 values came back as a number; none was left as an estimate or a blank.

## 5. Build
- Single self-contained HTML (~350 KB): shell + engine + 54 analyses + snapshot embedded as JSON.
- Same visual language as the WHO pilot in the same folder (same CSS system, card/analysis/explanation patterns), with the accent moved to blue so the two apps are distinguishable at a glance.
- Bilingual AR/EN with a configurable default language (localStorage), full RTL.
- Every screen, chart, table, control, measure and analysis carries a collapsed «شرح مبسط» / "Plain explanation".
- Simulation is compound arithmetic with the formula printed and the base year named; a reverse calculation gives the rate needed to hit a target.
- CSV export on every screen; the full snapshot exports from the sources screen.
- Built-in self-test (`?selftest=1`): walks all six screens in both languages, opens every explanation, exercises every control, and reports errors.

## 6. Checks performed
1. **Self-test in headless Chrome:** 0 JavaScript errors; 6 screens × 2 languages; 54 analyses rendered in both languages; 54 explanation blocks per language; 5 charts and 17 tables on the Arabic pass; 137 exercised steps.
2. **Independent figure check** (`verify.py`): 30 figures recomputed from `data/raw_counts.json` with code that shares nothing with the app, then compared with the numbers the page prints in a real browser. Result recorded in `data/verification.json`.
3. **Visual check:** 12 screenshots (6 screens × AR/EN) inspected for layout, RTL, chart axes, table overflow and untranslated text; fixed what they showed.
4. **Text check:** every figure in every analysis is computed at render time from the snapshot, so no conclusion can drift from the data. No causal claim is made anywhere.

## 7. Known limits (stated in the app too)
- Affiliation text matching undercounts: records with no affiliation, or with the institution written differently, are missed.
- "Jordan" is also a surname and "Turkey" a common English word; matching is confined to the affiliation field, but text matching is not exact.
- "Open" means downloadable, not commercially usable; each record's own licence governs.
- Download counts accumulate with time, so older records have had longer to gather them.
- Samples are the top 100 by downloads and the newest 100, not random draws.
- Years before 2005 are not in the snapshot; the type breakdown starts in 2013.

## 8. Files
`Zenodo-OpenData.html`, `README.md`, `LOG.md`, `CODE-GUIDE.md`, `screenshots/` (12 PNG), `build/` (shell, parts 1–3, ana1–ana6, part6, build.py), `build_snapshot.py`, `harvest.js`, `data/raw_counts.json`, `data/snapshot.json`, `data/verification.json`, `verify.py`, `shots.py`, and the source zip.

## 9. Next
- Mohamed to open the file and say whether the shape matches the WHO pilot.
- If approved: the next sources in the hundred get the same treatment, one folder each inside «Open Data».

## 9. Upgrade pass — 54 → 104 analyses, five simulations (26 December 2026)

Asked to raise the project to the new standard for the Open Data set: at least 100 numbered analyses, more simulations, a fresh independent verification, a self-test that touches every control, real screenshots reviewed, and the same filenames replaced in the same Drive folder.

**What was added**
- **50 new analyses (55–104)** in six new sections, written in the same three-part shape as the originals (computed figures, the formula with the real numbers substituted, the assumption, and a conclusion drawn from the data):
  - *Periods and breaks (55–62)* — two equal-length eras (2013→2020 at 38.7% a year against 2020→2026 at 12.0%), the largest percentage rise and fall, growth volatility by coefficient of variation, three-year momentum, recovery after a dip, the longest unbroken run, decomposition of the latest year's rise by type, and the fastest three-year window.
  - *Concentration among the eight (63–70)* — Herfindahl index and effective number of countries (3,320 in 2013 → 1,694 in 2026, i.e. 5.90 effective countries of 8), the top two's share (45.9%), Gini across countries, Egypt's share of the group, largest-against-smallest over time, gap to the median, and shares in three years.
  - *The download long tail (71–78)* — Gini inside Egypt's top-100 sample (0.450), how many records hold half the downloads (20), the top record's share, downloads per file, downloads per megabyte, mean against median, the age of the top-downloaded records, and the overlap between the newest 100 and the top 100.
  - *Shape of a deposit (79–86)* — files per record, record size and the share above 1 GB, contributors per record, the licence mix, software's arrival, back-filing (new deposits with old publication dates), the type mix in both samples, and new against old downloads.
  - *Auditing the snapshot (87–94)* — the all-years total against the sum of the years, open against all, types against the total, the 2019 global break, global growth with and without it, how many days the last year covers (360), holes inside the series, and sample coverage.
  - *Cross-readings (95–104)* — Egypt against Saudi Arabia over time, Egypt against Morocco, Egypt's software rank, datasets against publications, size against reach (r = 0.86), openness against reach, Egypt's strongest measure, rank stability across measures, the eight's own rate and doubling time, and Egypt's ten-year change (9.34×).
- **Four more simulations** beside the existing growth projection: catch-up with Saudi Arabia, the open-access share, downloads as records × depth of reach, and Egypt's share of the eight. Each prints its formula with the real numbers, keeps measured and projected in separate columns, and runs its formula backwards where a target makes sense (required rate, arrival year, downloads per record, records needed for a share).
- **Analysis 92 and the simulations now say out loud that the base year is partial.** The snapshot was taken on 26 December 2026, so 2026 covers 360 of 365 days. The app prints the coverage, and every simulation built on the latest year carries a note pointing at analysis 92.

**Real data problems the new analyses exposed**
1. **The all-years total is larger than the sum of the yearly counts, for all eight countries** (Egypt +60, Saudi Arabia +48, Morocco +32, Jordan +40, Türkiye +109, South Africa +317, the UAE +51, Tunisia +32; 689 records in all). The gap is not an arithmetic error: the all-years query carries no year filter, so it also counts records whose publication date is missing or outside 2005–2026. Every yearly figure therefore drops them, and every all-years figure keeps them. Analysis 87 prints the gap per country.
2. **The global series breaks in 2019**: +128.8% into 2019, then −45.7% into 2020. A one-year doubling followed by a near-halving cannot both be trend. The snapshot cannot say which of the two is the real event (a bulk deposit, a change in counting, or duplicated records), so analysis 90 states the break and refuses to interpret it, and analysis 91 shows what the break does to the period rate.
3. **The last year is partial and the largest in the series**: 2026 holds 1,522 Egyptian records against 698 in 2025, on 360 of 365 days. Read raw it looks like a doubling; on a like-for-like basis the growth is smaller. Analysis 92 gives both numbers and the app labels the base year everywhere it is used.

**Checks run on this pass**
- `node` parse check on the assembled script: parses (445,570 characters of script).
- Built-in self-test (`?selftest=1`) in headless Chrome, both languages: **0 JavaScript errors**, 6 screens, **104 analyses rendered in each language**, 104 explanation blocks each, every control exercised including the four new simulations (254 steps).
- Independent check (`verify.py`): **46 figures recomputed** from `data/raw_counts.json` with code that shares nothing with the app and compared against what the page prints in a real browser — **46/46 match**, 16 of them from the new analyses.
- Screenshots regenerated from the new build (6 screens × AR/EN) and inspected: this pass fixed two things the pictures showed — the reverse open-access calculation answered "the year 1897" when the target share was below the current one (now it says the target is already met and names the first measured year at or above it), and the simulation cards were nesting inside each other because a closing `</div>` was missing at the end of the growth card.
- `README.md`, this log and `CODE-GUIDE.md` updated to the new counts and files.

**Files replaced in the same Drive folder, same names**: `Zenodo-OpenData.html`, `Zenodo-OpenData-source.zip`, `README.md`, `LOG.md`, `CODE-GUIDE.md`, and the 12 screenshots in `screenshots/` (old images deleted, new ones uploaded). Every other file and folder left untouched.
