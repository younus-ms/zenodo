#!/usr/bin/env python3
"""Independent verification for the Zenodo open-data app.

Two things, deliberately not sharing code with the app:
  1. Recompute figures from the raw API counts (data/raw_counts.json) with
     plain Python arithmetic.
  2. Read the numbers the app actually renders in a real browser (headless
     Chrome, DOM dump) and check each recomputed figure appears in the
     matching analysis card.

Run:  python3 verify.py
Writes data/verification.json and prints a table.
"""
import json, math, os, re, subprocess, sys, statistics, datetime

HERE = os.path.dirname(os.path.abspath(__file__))
RAW = json.load(open(os.path.join(HERE, "data", "raw_counts.json"), encoding="utf-8"))
SNAP = json.load(open(os.path.join(HERE, "data", "snapshot.json"), encoding="utf-8"))
APP = os.path.join(HERE, "Zenodo-OpenData.html")

CTY = ["EGY", "SAU", "MAR", "JOR", "TUR", "ZAF", "ARE", "TUN"]


def num(k):
    v = RAW.get(k)
    return v if isinstance(v, int) else None


def sample(k):
    v = RAW.get(k)
    return v if isinstance(v, dict) else None


def f0(x):
    return "{:,}".format(int(round(x)))


def f1(x):
    return "{:,.1f}".format(x)


def f2(x):
    return "{:,.2f}".format(x)


def dom(path):
    """Dump the rendered DOM of the analyses screen from headless Chrome."""
    url = "file://" + os.path.abspath(path) + "?lang=en#analyses"
    cmd = ["google-chrome", "--headless=new", "--disable-gpu", "--no-sandbox",
           "--virtual-time-budget=8000", "--dump-dom", url]
    out = subprocess.run(cmd, capture_output=True, text=True, timeout=180).stdout
    return out


def cards(html):
    """Map analysis number -> plain text of that card."""
    out = {}
    for m in re.finditer(r'<section class="ana" id="a(\d+)".*?</section>', html, re.S):
        n = int(m.group(1))
        txt = re.sub(r"<[^>]+>", " ", m.group(0))
        txt = re.sub(r"\s+", " ", txt)
        out[n] = txt
    return out


def main():
    html = dom(APP)
    C = cards(html)
    if not C:
        print("FAIL: no analysis cards found in the rendered page")
        return 1

    checks = []

    def chk(label, value, analysis, note=""):
        """value: the string the app must print inside that analysis card."""
        card = C.get(analysis, "")
        ok = value in card
        checks.append({"label": label, "expected": value, "analysis": analysis,
                       "found": ok, "note": note})

    # 1-4: raw counts straight from the API harvest
    chk("Egypt records 2005", f0(num("ALL|EGY|2005")), 1, "ALL|EGY|2005")
    chk("Egypt records 2013", f0(num("ALL|EGY|2013")), 5, "ALL|EGY|2013 (analysis 5 table)")
    latest_year = max(int(k.split("|")[2]) for k in RAW if k.startswith("ALL|EGY|"))
    a13, a26 = num("ALL|EGY|2013"), num("ALL|EGY|%d" % latest_year)
    chk("Egypt records latest year", f0(a26), 1, "ALL|EGY|%d" % latest_year)

    # 5: total across the snapshot
    tot = sum(num("ALL|EGY|%d" % y) for y in range(2005, latest_year + 1)
              if num("ALL|EGY|%d" % y) is not None)
    chk("Egypt records in snapshot", f0(tot), 3, "sum of yearly counts")

    # 6-7: CAGR and doubling time
    n = latest_year - 2013
    cagr = (a26 / a13) ** (1.0 / n) - 1
    chk("Egypt CAGR 2013-latest", "{:,.1f}%".format(cagr * 100), 6, "compound annual rate (analysis 6 table)")
    chk("Doubling time", f1(math.log(2) / math.log(1 + cagr)), 6, "ln2 / ln(1+g)")

    # 8-10: open access
    o26 = num("OPEN|EGY|%d" % latest_year)
    osh = o26 / a26 * 100
    chk("Egypt open records", f0(o26), 19, "OPEN|EGY|%d" % latest_year)
    chk("Egypt open share", "{:,.1f}%".format(osh), 19, "open / all")
    chk("Egypt closed records", f0(a26 - o26), 22, "all - open")

    # 11-13: material types
    d26 = num("DATASET|EGY|%d" % latest_year)
    s26 = num("SOFTWARE|EGY|%d" % latest_year)
    p26 = num("PUBLICATION|EGY|%d" % latest_year)
    chk("Egypt datasets", f0(d26), 10, "DATASET|EGY|%d" % latest_year)
    chk("Egypt software", f0(s26), 10, "SOFTWARE|EGY|%d" % latest_year)
    chk("Egypt publications", f0(p26), 10, "PUBLICATION|EGY|%d" % latest_year)
    chk("Egypt other types", f0(a26 - d26 - s26 - p26), 10, "all - d - s - p")
    chk("Publication share", "{:,.1f}%".format(p26 / a26 * 100), 11, "p / all")

    # 14-15: open share change in points
    o13 = num("OPEN|EGY|2013")
    s0 = o13 / a13 * 100
    chk("Open share 2013", "{:,.1f}%".format(s0), 20, "OPEN|EGY|2013")
    diff = osh - s0
    chk("Open share change (pp)", ("+" if diff > 0 else ("−" if diff < 0 else "")) + "{:,.1f}".format(abs(diff)) + " pp", 20, "points")

    # 16-17: ranking and share of the eight
    latest = {}
    for c in CTY:
        ys = [int(k.split("|")[2]) for k in RAW if k.startswith("ALL|%s|" % c)]
        y = max(ys)
        latest[c] = (y, num("ALL|%s|%d" % (c, y)))
    order = sorted(CTY, key=lambda c: -latest[c][1])
    rank = order.index("EGY") + 1
    chk("Egypt rank among eight", "ranks %d of 8" % rank, 4, "rank by latest count")
    l3 = {}
    for c in CTY:
        ys = [y for y in range(latest_year - 2, latest_year + 1) if num("ALL|%s|%d" % (c, y)) is not None]
        l3[c] = sum(num("ALL|%s|%d" % (c, y)) for y in ys)
    eight = sum(l3.values())
    chk("Egypt share of the eight, last three years", "{:,.1f}%".format(l3["EGY"] / eight * 100), 49, "egy / sum over last three years")

    # 18-19: global share
    g = num("GLOBAL|.|%d" % latest_year)
    chk("Egypt share of all Zenodo", "{:,.3f}%".format(latest["EGY"][1] / g * 100), 7, "GLOBAL|.|%d" % latest_year)

    # 20: top institution
    insts = [(k.split("|")[2], v) for k, v in RAW.items()
             if k.startswith("INST|EGY|") and isinstance(v, int)]
    insts.sort(key=lambda x: -x[1])
    chk("Top Egyptian institution count", f0(insts[0][1]), 28, insts[0][0])
    chk("Top institution share", "{:,.1f}%".format(insts[0][1] / tot * 100), 28, "share of Egypt all-years total")

    # 21-24: sample of the 100 most downloaded
    s = sample("SAMPLE_DL|EGY|0")
    dl = sorted([r.get("dl") or 0 for r in s["list"]], reverse=True)
    chk("Sample median downloads", f1(statistics.median(dl)), 35, "median of 100")
    chk("Sample total downloads", f0(sum(dl)), 35, "sum of 100")
    chk("Sample top downloads", f0(dl[0]), 35, "max")
    chk("Top ten share of sample", "{:,.1f}%".format(sum(dl[:10]) / sum(dl) * 100), 37, "top10 / total")
    lic = {}
    for r in s["list"]:
        lic[r.get("lic")] = lic.get(r.get("lic"), 0) + 1
    top_lic = max(lic.items(), key=lambda kv: kv[1])
    chk("Most common licence in sample", str(top_lic[1]), 40, str(top_lic[0]))
    chk("Sample total file size", f0(sum((r.get("sz") or 0) for r in s["list"])), 41, "sum of file sizes")

    # 25: eight-country median reusable share
    shares = []
    for c in CTY:
        y, tot_c = latest[c]
        dd = num("DATASET|%s|%d" % (c, y))
        ss = num("SOFTWARE|%s|%d" % (c, y))
        if dd is not None and ss is not None:
            shares.append((dd + ss) / tot_c * 100)
    med = statistics.median(shares)
    chk("Median reusable share", "{:,.1f}%".format(med), 17, "median of eight")

    # 26: last three years
    last3 = sum(num("ALL|EGY|%d" % y) for y in range(latest_year - 2, latest_year + 1)
                if num("ALL|EGY|%d" % y) is not None)
    chk("Egypt records last three years", f0(last3), 49, "sum of three years")

    # 27: zero cells
    def g(m, c, y):
        if m in ("CLOSED", "OTHER"):
            a = num("ALL|%s|%d" % (c, y))
            if a is None:
                return None
            if m == "CLOSED":
                o = num("OPEN|%s|%d" % (c, y))
                return None if o is None else a - o
            d, s2, p2 = (num("DATASET|%s|%d" % (c, y)), num("SOFTWARE|%s|%d" % (c, y)),
                         num("PUBLICATION|%s|%d" % (c, y)))
            return None if None in (d, s2, p2) else a - d - s2 - p2
        return num("%s|%s|%d" % (m, c, y))

    zeros = 0
    for m in ("ALL", "OPEN", "CLOSED", "DATASET", "SOFTWARE", "PUBLICATION", "OTHER"):
        for c in CTY:
            for y in range(2005, latest_year + 1):
                if g(m, c, y) == 0:
                    zeros += 1
    chk("Zero cells in the snapshot", f0(zeros), 52, "count of zeros")

    # ---- the added analyses (55-104): recomputed from the raw harvest ----
    def cagr(a, b, n):
        return (b / a) ** (1.0 / n) - 1

    a20 = num("ALL|EGY|2020")
    chk("Era 1 rate 2013-2020", "{:,.1f}%".format(cagr(a13, a20, 7) * 100), 55, "cagr 2013->2020")
    chk("Era 2 rate 2020-latest", "{:,.1f}%".format(cagr(a20, a26, latest_year - 2020) * 100), 55, "cagr 2020->latest")

    ser = [(y, num("ALL|EGY|%d" % y)) for y in range(2005, latest_year + 1)
           if num("ALL|EGY|%d" % y) is not None]
    ch = [((b / a - 1) * 100) for (y, b), (py, a) in zip(ser[1:], ser[:-1]) if a]
    chk("Biggest yearly rise %", "{:,.1f}%".format(max(ch)), 56, "max yoy %")
    chk("Biggest yearly fall %", "{:,.1f}%".format(min(ch)), 56, "min yoy %")

    p_prev = num("PUBLICATION|EGY|%d" % (latest_year - 1))
    rise = a26 - num("ALL|EGY|%d" % (latest_year - 1))
    chk("Publications share of the latest rise",
        "{:,.1f}%".format((num("PUBLICATION|EGY|%d" % latest_year) - p_prev) / rise * 100), 61,
        "(pub26-pub25)/(all26-all25)")

    vals = [num("ALL|%s|%d" % (c, 2026)) for c in CTY]
    vals = [v for v in vals if v is not None]
    tot = sum(vals)
    hhi = sum((v / tot * 100) ** 2 for v in vals)
    chk("Herfindahl of the eight 2026", "{:,.0f}".format(hhi), 63, "sum of squared shares")
    chk("Effective number of countries", "{:,.2f}".format(10000 / hhi), 63, "10000/HHI")
    top2 = sorted(vals, reverse=True)[:2]
    chk("Top two share of the eight", "{:,.1f}%".format(sum(top2) / tot * 100), 64, "top2/total")

    def gini(xs):
        a = sorted(xs)
        n = len(a)
        ssum = sum(a)
        return sum((2 * (i + 1) - n - 1) * a[i] for i in range(n)) / (n * ssum)

    sdl = sample("SAMPLE_DL|EGY|0")["list"]
    dls = [r.get("dl") or 0 for r in sdl]
    chk("Gini of sample downloads", "{:,.3f}".format(gini(dls)), 71, "Gini over 100")
    half = sum(dls) / 2.0
    acc, k = 0, 0
    for v in sorted(dls, reverse=True):
        if acc >= half:
            break
        acc += v
        k += 1
    chk("Records holding half the downloads", "%d%%" % k, 72, "k of 100")
    chk("Files per record (mean)", "{:,.2f}".format(sum((r.get("nf") or 0) for r in sdl) / len(sdl)), 79, "mean nf")
    cc = sum(1 for r in sdl if str(r.get("lic") or "").lower().startswith("cc-"))
    chk("Creative Commons share of sample", "{:,.1f}%".format(cc / len(sdl) * 100), 82, "cc/licences")
    tot_egy = sum(num("ALL|EGY|%d" % y) for y in range(2005, latest_year + 1)
                  if num("ALL|EGY|%d" % y) is not None)
    chk("Egypt total-minus-years gap", "%+d" % (num("TOTAL|EGY|0") - tot_egy), 87, "TOTAL - sum of years")

    ret = SNAP["meta"]["retrieved_utc"]
    d0 = datetime.datetime.strptime(ret[:10], "%Y-%m-%d")
    days = (d0 - datetime.datetime(d0.year, 1, 1)).days + 1
    chk("Days covered by the last year", f0(days), 92, "Jan 1 to harvest date")

    xs, ys2 = [], []
    for c in CTY:
        y, v = latest[c]
        sd = sample("SAMPLE_DL|%s|0" % c)["list"]
        xs.append(v)
        ys2.append(statistics.median([r.get("dl") or 0 for r in sd]))
    n_ = len(xs)
    mx, my = sum(xs) / n_, sum(ys2) / n_
    cov = sum((xs[i] - mx) * (ys2[i] - my) for i in range(n_))
    den = (sum((x - mx) ** 2 for x in xs) * sum((y - my) ** 2 for y in ys2)) ** 0.5
    chk("Correlation size vs median downloads", "{:,.2f}".format(cov / den), 99, "Pearson over eight")

    chk("Egypt 2016 to latest multiple", "{:,.2f}×".format(a26 / num("ALL|EGY|2016")), 104, "all26/all16")

    # report
    passed = sum(1 for c in checks if c["found"])
    for c in checks:
        print(("PASS " if c["found"] else "FAIL ") + "a%-3d %-34s %-14s %s" %
              (c["analysis"], c["label"], c["expected"], c["note"]))
    print("\n%d/%d checks matched the rendered page" % (passed, len(checks)))

    res = {"checked_at": datetime.datetime.utcnow().strftime("%Y-%m-%dT%H:%M:%SZ"),
           "checks": checks, "passed": passed, "total": len(checks),
           "app": os.path.basename(APP), "raw_entries": len(RAW)}
    json.dump(res, open(os.path.join(HERE, "data", "verification.json"), "w", encoding="utf-8"),
              ensure_ascii=False, indent=1)
    return 0 if passed == len(checks) else 2


if __name__ == "__main__":
    sys.exit(main())
