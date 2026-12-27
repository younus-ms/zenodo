/* ============================================================================
   Part 7: added analyses — periods and breaks, and concentration between
   countries. Numbers are all computed at render time from the snapshot.
   ========================================================================== */
function yrs(m, c) {
  var out = [];
  for (var y = META.span[0]; y <= META.span[1]; y++) { var v = val(m, c, y); if (v !== null) out.push([y, v]); }
  return out;
}
function sumY(m, c, y0, y1) { var s = 0; for (var y = y0; y <= y1; y++) { var v = val(m, c, y); if (v !== null) s += v; } return s; }
function cagrAB(a, b, n) { return (a > 0 && b > 0 && n > 0) ? Math.pow(b / a, 1 / n) - 1 : null; }
function yoy(m, c) {
  var ys = yrs(m, c), out = [];
  for (var i = 1; i < ys.length; i++) {
    if (ys[i][0] - ys[i - 1][0] === 1 && ys[i - 1][1] > 0) out.push({ y: ys[i][0], g: (ys[i][1] / ys[i - 1][1] - 1) * 100, d: ys[i][1] - ys[i - 1][1] });
  }
  return out;
}
function cvx(arr) { var m = mean(arr), s = sd(arr); return (m && s !== null) ? s / m : null; }
function gini(arr) {
  var a = arr.filter(function (x) { return x !== null && isFinite(x); }).slice().sort(function (x, y) { return x - y; });
  var n = a.length, s = sumA(a);
  if (n < 2 || !s) return null;
  var num = 0;
  for (var i = 0; i < n; i++) num += (2 * (i + 1) - n - 1) * a[i];
  return num / (n * s);
}
function hhi(vals) {
  var t = sumA(vals);
  if (!t) return null;
  var h = 0;
  vals.forEach(function (x) { h += Math.pow((x / t) * 100, 2); });
  return h;
}
function sumA(arr) { var s = 0; arr.forEach(function (x) { if (x !== null && isFinite(x)) s += x; }); return s; }
function smp(c, which) { var o = SAMP[c] && SAMP[c][which]; return (o && o.list && o.list.length) ? o.list : null; }
function dlOf(c, which) { var l = smp(c, which); return l ? l.map(function (r) { return r.dl || 0; }) : null; }
function share8(m, y) { var s = 0; CTC.forEach(function (c) { var v = val(m, c, y); if (v !== null) s += v; }); return s; }
function lastYear(m) { var y = null; CTC.forEach(function (c) { var L = latest(m, c); if (L && (y === null || L.y > y)) y = L.y; }); return y; }
function byteSz(b) {
  if (b === null || b === undefined) return "—";
  if (b >= 1e12) return fmt(b / 1e12, 2) + " TB";
  if (b >= 1e9) return fmt(b / 1e9, 2) + " GB";
  if (b >= 1e6) return fmt(b / 1e6, 1) + " MB";
  if (b >= 1e3) return fmt(b / 1e3, 1) + " KB";
  return fmt(b, 0) + " B";
}

sec("era", "الفترات والانقطاعات", "Periods and breaks");

ana({ sec: "era", ms: ["ALL"],
  t: ["مصر في عصرين: نص الفترة ونصها التاني", "Egypt in two eras: the first half and the second"],
  s: ["معدل النمو في نص الفترة الأول ونصها التاني، والفرق بينهم بالنقاط.", "The growth rate in the first half of the period and the second, and the difference in points."],
  ex: { what: ["بيقسم فترة النمو لنصين متساويين ويحسب معدل النمو السنوي المركّب لكل نص.",
               "It splits the growth period into two equal halves and computes the compound annual rate for each."],
        ana: ["زي ما تقارن سرعة عربية في أول نص الطريق بسرعة آخر نص: نفس الطريق، سرعتين.",
              "Like comparing a car's speed in the first half of a trip with the second: same road, two speeds."],
        why: ["المعدل الواحد على 13 سنة بيخفي التحول. لو النص التاني أسرع بكتير، فالتخطيط على المتوسط القديم غلط.",
              "One rate over 13 years hides the shift. If the second half is much faster, planning on the old average is wrong."] },
  run: function () {
    var ys = yrs("ALL", "EGY").filter(function (p) { return p[0] >= 2013; });
    if (ys.length < 6) return { html: note(t("لا توجد بيانات كافية.", "Not enough data.")) };
    var y0 = ys[0][0], y1 = ys[ys.length - 1][0], mid = Math.round((y0 + y1) / 2);
    var a = val("ALL", "EGY", y0), b = val("ALL", "EGY", mid), c = val("ALL", "EGY", y1);
    var g1 = cagrAB(a, b, mid - y0), g2 = cagrAB(b, c, y1 - mid);
    if (g1 === null || g2 === null) return { html: note(t("لا توجد بيانات كافية.", "Not enough data.")) };
    var dd = (g2 - g1) * 100;
    return {
      html: figs([[t("العصر الأول", "First era"), pct(g1 * 100, 1), t("في السنة", "per year"), y0 + "→" + mid],
                  [t("العصر التاني", "Second era"), pct(g2 * 100, 1), t("في السنة", "per year"), mid + "→" + y1],
                  [t("الفرق", "Difference"), pctp(dd, 1), "", t("التاني ناقص الأول", "second minus first")],
                  [t("نسبة السرعتين", "Speed ratio"), fmt(g2 / g1, 2) + "×", "", t("التاني ÷ الأول", "second ÷ first")]]),
      f: "g1 = (" + fmt(b, 0) + " / " + fmt(a, 0) + ")^(1/" + (mid - y0) + ") − 1 = " + (g1 * 100).toFixed(2) + "%\n" +
         "g2 = (" + fmt(c, 0) + " / " + fmt(b, 0) + ")^(1/" + (y1 - mid) + ") − 1 = " + (g2 * 100).toFixed(2) + "%\nΔ = g2 − g1 = " + pctp(dd, 2),
      as: t("نقطة القسمة " + mid + " هي سنة فعلية في السلسلة، والنصين متساويين في الطول تقريباً. المعدل المركّب بيفترض نمو أُسّي جوه كل نص، ومش معناه إن كل سنة كانت بنفس النسبة.",
            "The split year " + mid + " is a real year in the series and the two halves are almost equal in length. The compound rate assumes exponential growth inside each half; it does not mean every year held the same rate."),
      cn: t("مصر كانت بتكبر " + pct(g1 * 100, 1) + " في السنة من " + y0 + " لـ" + mid + "، وبقت " + pct(g2 * 100, 1) + " من " + mid + " لـ" + y1 + ": " + (dd > 0 ? "تسريع " : "تباطؤ ") + pct(Math.abs(dd), 1) + " نقطة. " + (dd > 0 ? "ده معناه إن المتوسط القديم بيقلل من تقدير الوضع الحالي." : "ده معناه إن المتوسط القديم بيبالغ في تقدير الوضع الحالي."),
            "Egypt grew " + pct(g1 * 100, 1) + " a year from " + y0 + " to " + mid + ", then " + pct(g2 * 100, 1) + " from " + mid + " to " + y1 + ": " + (dd > 0 ? "an acceleration of " : "a slowdown of ") + pct(Math.abs(dd), 1) + " points. " + (dd > 0 ? "The old average therefore understates the current pace." : "The old average therefore overstates the current pace."))
    };
  }});

ana({ sec: "era", ms: ["ALL"],
  t: ["أكبر طفرة وأكبر هبوط بالنِسبة", "The biggest percentage jump and drop"],
  s: ["أكبر زيادة سنوية وأكبر نقص سنوي بالنِسبة المئوية، مع السنة والسنة اللي قبلها.", "The largest yearly rise and fall in percentage terms, with the year and the year before it."],
  ex: { what: ["بيحسب التغير السنوي بنسبة مئوية لكل سنة، ويطلع أعلى زيادة وأعلى نقص.",
               "It computes each year's change as a percentage and picks the largest rise and the largest fall."],
        ana: ["زي ما تتابع وزنك شهرياً: الفرق بالكيلو مش زي الفرق بالنِسبة لما الوزن صغير.",
              "Like tracking your weight monthly: a kilo means something different when the starting weight is small."],
        why: ["النسبة هي اللي بتوضح حجم الصدمة. قفزة 30 سجل على قاعدة 3 سجلات حاجة تانية خالص من 30 على 700.",
              "The percentage shows the size of the shock. A jump of 30 records on a base of 3 is nothing like 30 on 700."] },
  run: function () {
    var g = yoy("ALL", "EGY");
    if (g.length < 3) return { html: note(t("لا توجد بيانات كافية.", "Not enough data.")) };
    var up = g[0], dn = g[0];
    g.forEach(function (x) { if (x.g > up.g) up = x; if (x.g < dn.g) dn = x; });
    return {
      html: figs([[t("أكبر زيادة", "Biggest rise"), pct(up.g, 1), "", (up.y - 1) + "→" + up.y],
                  [t("أكبر نقص", "Biggest fall"), pct(dn.g, 1), "", (dn.y - 1) + "→" + dn.y],
                  [t("عدد السنوات المقارَنة", "Years compared"), fmt(g.length, 0), t("سنة", "years"), t("فيها سنة قبلها", "each with its predecessor")],
                  [t("وسيط التغير", "Median change"), pct(median(g.map(function (x) { return x.g; })), 1), "", t("في السنة", "per year")]]),
      f: "Δ(y) = (ALL(y) − ALL(y−1)) / ALL(y−1) × 100\nmax Δ = " + up.g.toFixed(1) + "% (" + (up.y - 1) + "→" + up.y + ")\nmin Δ = " + dn.g.toFixed(1) + "% (" + (dn.y - 1) + "→" + dn.y + ")",
      as: t("السنين الأولى في السلسلة قاعدتها صغيرة (سجلات مفردة)، فأي زيادة فيها بتطلع نسبة ضخمة. النسبة بتتقاس على السنة اللي قبلها بس، ومش بتشيل أثر سنة شاذة واحدة.",
            "The early years have a tiny base (single-digit counts), so any rise there produces a huge percentage. Each change is measured against the single previous year only, and is not smoothed for one-off years."),
      cn: t("أكبر زيادة كانت " + pct(up.g, 1) + " سنة " + up.y + "، وأكبر نقص " + pct(dn.g, 1) + " سنة " + dn.y + "، والوسيط " + pct(median(g.map(function (x) { return x.g; })), 1) + " في السنة. " + (Math.abs(up.g) > 100 ? "الزيادة الضخمة دي جاية من قاعدة صغيرة في أول السلسلة، مش من سنة كبيرة في الآخر." : "الزيادة والنقص الاتنين في نطاق طبيعي لسلسلة بتكبر."),
            "The biggest rise was " + pct(up.g, 1) + " in " + up.y + " and the biggest fall " + pct(dn.g, 1) + " in " + dn.y + ", against a median of " + pct(median(g.map(function (x) { return x.g; })), 1) + " a year. " + (Math.abs(up.g) > 100 ? "That huge rise comes from a tiny early base, not from a big late year." : "Both the rise and the fall sit inside the normal range for a series that is growing."))
    };
  }});

ana({ sec: "era", ms: ["ALL"],
  t: ["تقلّب النمو: أي دولة أهدأ؟", "Growth volatility: which country is steadiest?"],
  s: ["معامل الاختلاف للتغير السنوي في الثماني دول، من الأهدأ للأعنف.", "The coefficient of variation of yearly change across the eight countries, steadiest first."],
  ex: { what: ["بيحسب الانحراف المعياري للتغير السنوي مقسوماً على متوسطه لكل دولة، ويرتبهم.",
               "It divides the standard deviation of each country's yearly change by its mean, and ranks them."],
        ana: ["زي ما تقارن انتظام دقّات قلب: المتوسط لوحده مش كفاية، لازم تعرف بتتفاوت قد إيه.",
              "Like comparing how regular two heartbeats are: the average alone is not enough, you need the spread."],
        why: ["الدولة اللي بتقفز وتنزل صعب تتوقعها، حتى لو متوسطها عالي. التقلّب خطر على أي تخطيط.",
              "A country that jumps up and down is hard to plan for even if its average is high. Volatility is the risk."] },
  run: function () {
    var rows = [];
    CTC.forEach(function (c) {
      var g = yoy("ALL", c).filter(function (x) { return x.y >= 2013; });
      if (g.length >= 4) rows.push({ c: c, cv: cvx(g.map(function (x) { return x.g; })), n: g.length, m: mean(g.map(function (x) { return x.g; })) });
    });
    if (rows.length < 3) return { html: note(t("لا توجد بيانات كافية.", "Not enough data.")) };
    rows.sort(function (a, b) { return a.cv - b.cv; });
    return {
      html: tbl([t("الدولة", "Country"), t("معامل الاختلاف", "Coefficient of variation"), t("متوسط التغير", "Mean change"), t("سنوات", "Years")],
        rows.map(function (r) {
          return ["<b>" + esc(cname(r.c)) + "</b>", fmt(r.cv, 2), pct(r.m, 1), String(r.n)];
        })),
      f: "CV = σ(Δ%) / mean(Δ%), Δ% = " + t("التغير السنوي المئوي من 2013", "yearly percentage change from 2013") + "\n" + t("أهدأ دولة", "steadiest") + ": " + cname(rows[0].c) + " CV = " + rows[0].cv.toFixed(2) + "\n" + t("أعنف دولة", "most volatile") + ": " + cname(rows[rows.length - 1].c) + " CV = " + rows[rows.length - 1].cv.toFixed(2),
      as: t("المعامل بيقيس التشتت حول المتوسط، فدولة متوسطها قريب من الصفر بتطلع معامل كبير حتى لو تغيرها صغير بالقيمة. الحساب من 2013 عشان السنين الأولى قاعدتها صغيرة.",
            "The coefficient measures spread around the mean, so a country whose mean change is near zero gets a large coefficient even if its swings are small in absolute terms. The window starts at 2013 because the early years have a tiny base."),
      cn: t("أهدأ سلسلة هي " + cname(rows[0].c) + " بمعامل " + fmt(rows[0].cv, 2) + "، وأعنفها " + cname(rows[rows.length - 1].c) + " بمعامل " + fmt(rows[rows.length - 1].cv, 2) + "، أي " + fmt(rows[rows.length - 1].cv / rows[0].cv, 1) + " أضعاف التقلّب. الرقم بيخص تقلّب النمو مش حجم الحضور.",
            "The steadiest series is " + cname(rows[0].c) + " at " + fmt(rows[0].cv, 2) + " and the most volatile " + cname(rows[rows.length - 1].c) + " at " + fmt(rows[rows.length - 1].cv, 2) + ", " + fmt(rows[rows.length - 1].cv / rows[0].cv, 1) + " times as volatile. This measures the volatility of growth, not the size of the presence.")
    };
  }});

ana({ sec: "era", ms: ["ALL"],
  t: ["الزخم: آخر 3 سنين مقابل الـ3 اللي قبلهم", "Momentum: the last three years against the three before"],
  s: ["متوسط آخر 3 سنين، ومتوسط الـ3 اللي قبلهم، والنسبة بينهم لكل دولة.", "The average of the last three years, the three before them, and the ratio between them, for every country."],
  ex: { what: ["بياخد متوسط آخر 3 سنوات ومتوسط الـ3 اللي قبلهم لكل دولة، ويقسم الأول على التاني.",
               "It takes each country's average over its last three years and over the three before, then divides one by the other."],
        ana: ["زي ما تقارن متوسط مبيعات آخر 3 شهور بمتوسط الـ3 اللي قبلهم: الحركة الحالية أهم من صورة السنة الواحدة.",
              "Like comparing the last three months' average sales with the three before: current movement matters more than a single year's snapshot."],
        why: ["نسبة فوق 1 معناها البلد بيسرّع، وتحتها معناها بيبطّأ. ده أوضح من رقم سنة واحدة ممكن تكون شاذة.",
              "A ratio above 1 means the country is speeding up, below 1 means slowing. That is clearer than a single year that may be a one-off."] },
  run: function () {
    var rows = [];
    CTC.forEach(function (c) {
      var L = latest("ALL", c);
      if (!L) return;
      var a = sumY("ALL", c, L.y - 2, L.y) / 3, b = sumY("ALL", c, L.y - 5, L.y - 3) / 3;
      if (b > 0) rows.push({ c: c, a: a, b: b, r: a / b, c_ar: C[c].ar, c_en: C[c].en });
    });
    if (rows.length < 3) return { html: note(t("لا توجد بيانات كافية.", "Not enough data.")) };
    rows.sort(function (x, y) { return y.r - x.r; });
    return {
      html: tbl([t("الدولة", "Country"), t("آخر 3 سنين (متوسط)", "Last 3 years (mean)"), t("الـ3 قبلهم (متوسط)", "The 3 before (mean)"), t("النسبة", "Ratio")],
        rows.map(function (r) {
          return ["<b>" + esc(cname(r.c)) + "</b>", fmt(r.a, 0), fmt(r.b, 0), { html: fmt(r.r, 2) + "×", cls: "num" }];
        })),
      f: "momentum = mean(ALL, " + t("آخر 3 سنوات", "last 3 years") + ") / mean(ALL, " + t("الـ3 قبلهم", "the 3 before") + ")\n" + t("أعلى", "highest") + ": " + cname(rows[0].c) + " = " + fmt(rows[0].r, 2) + "× · " + t("أقل", "lowest") + ": " + cname(rows[rows.length - 1].c) + " = " + fmt(rows[rows.length - 1].r, 2) + "×",
      as: t("السنة الأخيرة في اللقطة جزئية (لحد 26 ديسمبر)، فمتوسطها أقل من سنة كاملة. ده بيخلي نسب الزخم متحفظة، مش متضخمة.",
            "The last year in the snapshot is partial (to 26 December), so its average is below a full year. That makes these momentum ratios conservative rather than inflated."),
      cn: t(rows[0].c_ar + " أسرع دولة في الزخم بنسبة " + fmt(rows[0].r, 2) + "×، و" + rows[rows.length - 1].c_ar + " أبطأها بنسبة " + fmt(rows[rows.length - 1].r, 2) + "×. الفرق بينهم بيقول إن ترتيب الدول ممكن يتغير لو الاتجاه ده استمر، حتى لو الترتيب الحالي ثابت.",
            rows[0].c_en + " has the strongest momentum at " + fmt(rows[0].r, 2) + "× and " + rows[rows.length - 1].c_en + " the weakest at " + fmt(rows[rows.length - 1].r, 2) + "×. The gap means today's ranking could change if the trend holds, even though the ranking now is stable.")
    };
  }});

ana({ sec: "era", ms: ["ALL"],
  t: ["الرجوع بعد الهبوط: من القمة للقمة", "Recovery after a dip: from peak to peak"],
  s: ["أول قمة، السنة اللي بعدها، وكام سنة لحد ما الرقم رجع لنفس المستوى.", "The first peak, the year after it, and how many years until the level came back."],
  ex: { what: ["بيلاقي أول سنة بتوصل قمة جديدة، ويشوف السنة اللي بعدها نزلت ولا لأ، وبعدين أول سنة بتتعدى القمة تاني.",
               "It finds the first year that sets a new peak, checks whether the next year fell, then finds the first year that passes that peak again."],
        ana: ["زي ما تشوف متجر نزلت مبيعاته سنة وبعدها رجعت لمستواها القديم: السؤال هو كام سنة ضاعت.",
              "Like watching a shop's sales fall for a year and then recover: the question is how many years were lost."],
        why: ["مدة الرجوع بتقيس قوة الاتجاه. لو الرجوع سريع، فالهبوط كان عارضاً؛ لو بطيء، فالاتجاه نفسه كان اتغير.",
              "Time to recover measures the strength of the trend. A fast recovery means the dip was incidental; a slow one means the trend itself changed."] },
  run: function () {
    var ys = yrs("ALL", "EGY").filter(function (p) { return p[0] >= 2013; });
    if (ys.length < 5) return { html: note(t("لا توجد بيانات كافية.", "Not enough data.")) };
    var peak = ys[0], dip = null, back = null;
    for (var i = 1; i < ys.length; i++) {
      if (ys[i][1] > peak[1]) { peak = ys[i]; continue; }
      if (!dip && ys[i][1] < peak[1]) dip = ys[i];
    }
    if (dip) for (var j = 0; j < ys.length; j++) if (ys[j][0] > dip[0] && ys[j][1] >= peak[1]) { back = ys[j]; break; }
    if (!dip) return { html: note(t("السلسلة من 2013 صاعدة بلا هبوط سنوي، فمفيش رجوع تحسبه.", "The series has risen every year since 2013, so there is no recovery to measure.")) };
    return {
      html: figs([[t("القمة", "The peak"), fmt(peak[1], 0), t("سجل", "records"), "ALL · " + peak[0]],
                  [t("الهبوط", "The dip"), fmt(dip[1], 0), t("سجل", "records"), "ALL · " + dip[0]],
                  [t("نسبة الهبوط", "Size of the dip"), pct((dip[1] / peak[1] - 1) * 100, 1), "", dip[0] + " / " + peak[0]],
                  [t("سنين الرجوع", "Years to recover"), back ? fmt(back[0] - peak[0], 0) : "—", t("سنة", "years"), back ? t("رجعت لمستوى " + peak[0] + " في " + back[0], "back to " + peak[0] + "'s level in " + back[0]) : t("لسه ما رجعتش", "not recovered yet")]]),
      f: "dip = ALL(" + dip[0] + ") − ALL(" + peak[0] + ") = " + sgn(dip[1] - peak[1], 0) + "\n" + t("الرجوع", "recovery") + " = " + (back ? (back[0] - peak[0]) + " " + t("سنة", "years") + " (" + back[0] + ")" : "—"),
      as: t("القمة هنا هي أول أعلى رقم في السلسلة، والرجوع بيتقاس على نفس الرقم مش على الاتجاه. لو الهبوط حصل مرتين، التحليل بياخد الأول بس.",
            "The peak here is the first highest value in the series and recovery is measured against that same number, not against the trend. If the series dipped twice, this takes the first dip only."),
      cn: t("بعد قمة " + peak[0] + " (" + fmt(peak[1], 0) + " سجل) نزلت مصر لـ" + fmt(dip[1], 0) + " في " + dip[0] + "، أي " + pct((dip[1] / peak[1] - 1) * 100, 1) + ". " + (back ? "رجعت لمستوى " + peak[0] + " في " + back[0] + "، بعد " + (back[0] - peak[0]) + " سنة. الرجوع السريع ده معناه إن الهبوط كان سنة واحدة مش تحول في الاتجاه." : "ولسه ما رجعتش لمستوى " + peak[0] + " في آخر سنة في اللقطة."),
            "After the " + peak[0] + " peak (" + fmt(peak[1], 0) + " records) Egypt fell to " + fmt(dip[1], 0) + " in " + dip[0] + ", a change of " + pct((dip[1] / peak[1] - 1) * 100, 1) + ". " + (back ? "It was back at " + peak[0] + "'s level in " + back[0] + ", " + (back[0] - peak[0]) + " years later. That fast recovery says the dip was one year, not a turn in the trend." : "It had not returned to " + peak[0] + "'s level by the last year in the snapshot."))
    };
  }});

ana({ sec: "era", ms: ["ALL"],
  t: ["أطول سلسلة صعود متواصل", "The longest unbroken run of growth"],
  s: ["أطول عدد سنين متتالية الرقم فيها بيزيد، لكل دولة.", "The longest run of consecutive years in which the number rose, for every country."],
  ex: { what: ["بيعد أكتر عدد سنين متتالية كل سنة فيها أعلى من اللي قبلها، لكل دولة.",
               "For each country it counts the longest stretch of consecutive years where each year is higher than the one before."],
        ana: ["زي ما تعد كام شهر متتالي المبيعات فيه طلعت. السلسلة الطويلة علامة ثبات مش علامة سرعة.",
              "Like counting consecutive months of rising sales. A long run is a sign of steadiness, not of speed."],
        why: ["سلسلة صعود طويلة معناها إن النمو مش صدفة سنة واحدة. القطع المتكرر معناه إن فيه عوامل بتقفله.",
              "A long run means growth is not a single lucky year. Repeated breaks mean something keeps interrupting it."] },
  run: function () {
    var rows = [];
    CTC.forEach(function (c) {
      var ys = yrs("ALL", c).filter(function (p) { return p[0] >= 2013; });
      var best = 0, run = 0;
      for (var i = 1; i < ys.length; i++) { if (ys[i][1] > ys[i - 1][1]) { run++; if (run > best) best = run; } else run = 0; }
      rows.push({ c: c, best: best, years: ys.length });
    });
    rows.sort(function (a, b) { return b.best - a.best; });
    return {
      html: tbl([t("الدولة", "Country"), t("أطول صعود متواصل", "Longest run"), t("سنوات متاحة", "Years available")],
        rows.map(function (r) { return ["<b>" + esc(cname(r.c)) + "</b>", fmt(r.best, 0) + " " + t("سنة", "years"), String(r.years)]; })),
      f: "run = " + t("أقصى عدد من السنوات المتتالية حيث ALL(y) > ALL(y−1)، من 2013", "the longest stretch of consecutive years where ALL(y) > ALL(y−1), from 2013") + "\n" + t("أطول", "longest") + ": " + cname(rows[0].c) + " = " + rows[0].best,
      as: t("العد من 2013 لأن السنين قبلها أرقامها صغيرة جداً فأي زيادة فيها بتكسر السلسلة عشوائياً. سنة 2026 جزئية، فمقارنتها بسنة كاملة قبلها ممكن تكسر صعود كان هيستمر.",
            "The count starts at 2013 because earlier years are so small that any rise breaks the run at random. The last year is partial, so comparing it with a full year before it can break a run that would otherwise have held."),
      cn: t("أطول صعود متواصل " + fmt(rows[0].best, 0) + " سنة وهو لـ" + cname(rows[0].c) + "، وأقصر صعود " + fmt(rows[rows.length - 1].best, 0) + " سنة لـ" + cname(rows[rows.length - 1].c) + ". الفرق بينهم بيقول إن بعض الدول بتكبر بقفزات وبعضها بخط ثابت.",
            "The longest run is " + fmt(rows[0].best, 0) + " years, held by " + cname(rows[0].c) + ", and the shortest " + fmt(rows[rows.length - 1].best, 0) + " years by " + cname(rows[rows.length - 1].c) + ". The difference says some countries grow in jumps and others in a straight line.")
    };
  }});

ana({ sec: "era", ms: ["ALL", "DATASET", "SOFTWARE", "PUBLICATION", "OTHER"],
  t: ["من فين جت قفزة آخر سنة؟", "Where did the latest year's jump come from?"],
  s: ["تفكيك زيادة آخر سنة على الأنواع: مين ضاف أكتر، وبكام من إجمالي الزيادة.", "Breaking the latest year's rise down by type: who added most, and how much of the total rise."],
  ex: { what: ["بيحسب فرق كل نوع بين آخر سنتين، ويقسمه على إجمالي الفرق، فيطلع نصيب كل نوع من الزيادة.",
               "It computes each type's change between the last two years, divides it by the total change, and gets each type's share of the rise."],
        ana: ["زي ما تعرف إيراد الشهر الزيادة جاي من أنهي صنف: مش المهم إن الشهر أحسن، المهم مين اللي عمل الفرق.",
              "Like finding which product line produced this month's extra revenue: not that the month was better, but what made the difference."],
        why: ["لو الزيادة كلها من نوع واحد، فالرقم بيتوقف على سلوك نوع واحد. لو موزعة، فالنمو أوسع وأثبت.",
              "If the whole rise comes from one type, the number depends on one type's behaviour. If it is spread, the growth is broader and steadier."] },
  run: function () {
    var L = latest("ALL", "EGY");
    if (!L) return { html: note(t("لا توجد بيانات.", "No data.")) };
    var y1 = L.y, y0 = y1 - 1, types = ["DATASET", "SOFTWARE", "PUBLICATION", "OTHER"];
    var tot0 = val("ALL", "EGY", y0), tot1 = val("ALL", "EGY", y1);
    if (tot0 === null) return { html: note(t("لا توجد سنة قبل الأخيرة للمقارنة.", "No year before the last to compare with.")) };
    var dt = tot1 - tot0, rows = [], sumd = 0;
    types.forEach(function (m) {
      var a = val(m, "EGY", y0), b = val(m, "EGY", y1);
      if (a === null || b === null) return;
      rows.push({ m: m, a: a, b: b, d: b - a });
      sumd += b - a;
    });
    rows.sort(function (x, y) { return y.d - x.d; });
    var top = rows[0];
    return {
      html: tbl([t("النوع", "Type"), String(y0), String(y1), t("الفرق", "Change"), t("نصيبه من الزيادة", "Share of the rise")],
        rows.map(function (r) {
          return ["<b>" + esc(mname(r.m)) + "</b>", fmt(r.a, 0), fmt(r.b, 0), sgn(r.d, 0), dt > 0 ? pct((r.d / dt) * 100, 1) : "—"];
        })),
      f: "Δ" + t("النوع", "type") + " = " + t("النوع", "type") + "(" + y1 + ") − " + t("النوع", "type") + "(" + y0 + ")\nΔ" + t("الإجمالي", "total") + " = " + fmt(tot1, 0) + " − " + fmt(tot0, 0) + " = " + sgn(dt, 0) + "\n" + t("أكبر مساهم", "largest contributor") + ": " + mname(top.m) + " = " + sgn(top.d, 0) + " (" + (dt > 0 ? pct((top.d / dt) * 100, 1) : "—") + ")",
      as: t("الأنواع الأربعة مجموعها بيساوي الإجمالي بالسنة، فالزيادة لازم تتوزع عليهم كلهم. سنة " + y1 + " جزئية (لحد 26 ديسمبر) ومع ذلك أعلى من سنة كاملة قبلها، وده بيخلي الزيادة أكبر من الحقيقي لو قارناها بسنة كاملة.",
            "The four types add up to the total for the year, so the rise must divide among all of them. " + y1 + " is a partial year (to 26 December) and still higher than a full year before it, which makes the rise larger than a like-for-like comparison would show."),
      cn: t("الزيادة " + sgn(dt, 0) + " سجل بين " + y0 + " و" + y1 + "، وأكبر مساهم فيها " + mname(top.m) + " بـ" + sgn(top.d, 0) + " سجل" + (dt > 0 ? "، أي " + pct((top.d / dt) * 100, 1) + " من الزيادة" : "") + ". " + (dt > 0 && (top.d / dt) > 0.6 ? "تركّز الزيادة في نوع واحد معناه إن الرقم كله بيتوقف على سلوكه." : "الزيادة موزّعة على أكتر من نوع، وده نمو أوسع من زيادة نوع واحد."),
            "The change between " + y0 + " and " + y1 + " was " + sgn(dt, 0) + " records, and the largest contributor was " + mname(top.m) + " with " + sgn(top.d, 0) + (dt > 0 ? ", " + pct((top.d / dt) * 100, 1) + " of the rise" : "") + ". " + (dt > 0 && (top.d / dt) > 0.6 ? "That concentration means the whole number depends on one type's behaviour." : "The rise is spread across more than one type, which is broader growth than a single type's rise."))
    };
  }});

ana({ sec: "era", ms: ["ALL"],
  t: ["أسرع 3 سنين في الفترة", "The fastest three years in the period"],
  s: ["أعلى معدل نمو لثلاث سنوات متتالية، ومقارنته بمعدل الفترة كلها.", "The highest growth rate over three consecutive years, against the rate for the whole period."],
  ex: { what: ["بيحسب معدل النمو لكل نافذة من 3 سنين متتالية، ويطلع أعلاها، ويقارنه بمعدل الفترة كاملة.",
               "It computes the growth rate for every three-year window, takes the highest, and compares it with the whole-period rate."],
        ana: ["زي ما تلاقي أسرع 3 شهور في سنة مبيعات، وتشوف السرعة دي استمرت ولا لأ.",
              "Like finding the fastest three months in a sales year, and seeing whether that speed held."],
        why: ["لو أسرع 3 سنين أضعاف المتوسط، فالمتوسط مش بيمثّل أي سنة فعلياً، والتخطيط عليه خطر.",
              "If the fastest three years are a multiple of the average, the average represents no actual year, and planning on it is risky."] },
  run: function () {
    var ys = yrs("ALL", "EGY").filter(function (p) { return p[0] >= 2013; });
    if (ys.length < 4) return { html: note(t("لا توجد بيانات كافية.", "Not enough data.")) };
    var best = null;
    for (var i = 0; i + 3 < ys.length; i++) {
      var g = cagrAB(ys[i][1], ys[i + 3][1], 3);
      if (g !== null && (!best || g > best.g)) best = { g: g, y0: ys[i][0], y1: ys[i + 3][0] };
    }
    var all = cagrAB(ys[0][1], ys[ys.length - 1][1], ys[ys.length - 1][0] - ys[0][0]);
    if (!best || all === null) return { html: note(t("لا توجد بيانات كافية.", "Not enough data.")) };
    return {
      html: figs([[t("أسرع 3 سنين", "Fastest three years"), pct(best.g * 100, 1), t("في السنة", "per year"), best.y0 + "→" + best.y1],
                  [t("معدل الفترة كلها", "Whole-period rate"), pct(all * 100, 1), t("في السنة", "per year"), ys[0][0] + "→" + ys[ys.length - 1][0]],
                  [t("النسبة بينهم", "Ratio"), fmt(best.g / all, 2) + "×", "", t("الأسرع ÷ المتوسط", "fastest ÷ average")],
                  [t("الفرق", "Difference"), pctp((best.g - all) * 100, 1), "", t("نقطة", "points")]]),
      f: "g3 = (ALL(" + best.y1 + ") / ALL(" + best.y0 + "))^(1/3) − 1 = " + (best.g * 100).toFixed(2) + "%\n" + t("معدل الفترة", "period rate") + " = (ALL(" + ys[ys.length - 1][0] + ") / ALL(" + ys[0][0] + "))^(1/" + (ys[ys.length - 1][0] - ys[0][0]) + ") − 1 = " + (all * 100).toFixed(2) + "%",
      as: t("النوافذ متداخلة، فأسرع نافذة بتشيل أثر أي سنة شاذة جواها. الرقم بيوصف سرعة قصيرة، ومش معناه إنها كانت مستدامة.",
            "The windows overlap, so the fastest one carries whatever happened inside it. The figure describes a short-run speed; it does not mean that speed was sustainable."),
      cn: t("أسرع ثلاث سنوات كانت " + best.y0 + "–" + best.y1 + " بمعدل " + pct(best.g * 100, 1) + " في السنة، مقابل " + pct(all * 100, 1) + " للفترة كلها، أي " + fmt(best.g / all, 2) + " أضعاف. الفرق ده بيوضح إن المتوسط الطويل بيخفي فترات سريعة جداً وأخرى بطيئة.",
            "The fastest three years were " + best.y0 + "–" + best.y1 + " at " + pct(best.g * 100, 1) + " a year, against " + pct(all * 100, 1) + " for the whole period, " + fmt(best.g / all, 2) + " times faster. That gap shows the long-run average hides both very fast and very slow stretches.")
    };
  }});

sec("conc", "التركّز بين الثماني دول", "Concentration among the eight countries");

ana({ sec: "conc", ms: ["ALL"],
  t: ["تركّز الحضور: مؤشر هيرفندال", "How concentrated the presence is: the Herfindahl index"],
  s: ["مؤشر هيرفندال لكل سنة، وعدد الدول الفعلي اللي بيمثله.", "The Herfindahl index for each year, and the effective number of countries it implies."],
  ex: { what: ["بيربّع نصيب كل دولة من الثماني ويجمع المربعات، وبعدين يقلب الناتج لعدد دول فعلي.",
               "It squares each country's share of the eight, adds the squares, then inverts the result into an effective number of countries."],
        ana: ["زي ما تقيس هل السوق كله في إيد محل واحد ولا موزّع: المربعات بتعاقب النصيب الكبير.",
              "Like asking whether one shop holds the whole market or it is spread out: squaring punishes the big share."],
        why: ["الرقم بيقول هل المنطقة كلها بتتحرك بفضل دولة واحدة، ولا الحضور موزّع. لو التركّز عالي، فأي تحليل للمنطقة هو تحليل لدولة.",
              "It says whether the whole region moves because of one country or the presence is spread. With high concentration, any regional reading is really a reading of one country."] },
  run: function () {
    var ys = yrs("ALL", "EGY").filter(function (p) { return p[0] >= 2013; });
    if (!ys.length) return { html: note(t("لا توجد بيانات.", "No data.")) };
    var rows = [];
    [2013, Math.round((2013 + ys[ys.length - 1][0]) / 2), ys[ys.length - 1][0]].forEach(function (y) {
      var vals = [];
      CTC.forEach(function (c) { var v = val("ALL", c, y); if (v !== null) vals.push(v); });
      var h = hhi(vals);
      if (h) rows.push({ y: y, h: h, eff: 10000 / h, n: vals.length });
    });
    if (!rows.length) return { html: note(t("لا توجد بيانات كافية.", "Not enough data.")) };
    var f0 = rows[0], fL = rows[rows.length - 1];
    return {
      html: figs([[t("هيرفندال " + f0.y, "Herfindahl " + f0.y), fmt(f0.h, 0), "", t("من 10,000", "out of 10,000")],
                  [t("هيرفندال " + fL.y, "Herfindahl " + fL.y), fmt(fL.h, 0), "", t("من 10,000", "out of 10,000")],
                  [t("الدول الفعلية " + fL.y, "Effective countries " + fL.y), fmt(fL.eff, 2), t("دولة", "countries"), t("من " + fL.n + " فعلياً", "of " + fL.n + " actually")],
                  [t("التغير", "Change"), sgn(fL.h - f0.h, 0), t("نقطة", "points"), f0.y + "→" + fL.y]]),
      f: "HHI = Σ (sᵢ × 100)² = " + rows.map(function (r) { return r.y + ": " + r.h.toFixed(0); }).join(" · ") + "\n" + t("الدول الفعلية", "effective countries") + " = 10,000 / HHI = " + (10000 / fL.h).toFixed(2),
      as: t("المؤشر محسوب على الثماني دول بس، مش على العالم، فأي قيمة ليه معناها جوه المجموعة دي. لو الدول كترت أو قلت، الرقم يتغير حتى لو الأنصبة زي ما هي.",
            "The index is computed on the eight countries only, not on the world, so its value means something only inside this group. Adding or removing a country would change it even with identical shares."),
      cn: t("هيرفندال بين " + f0.y + " و" + fL.y + " اتحرك من " + fmt(f0.h, 0) + " لـ" + fmt(fL.h, 0) + "، والدول الفعلية " + fmt(fL.eff, 2) + " من " + fL.n + ". " + (fL.h > f0.h ? "التركّز زاد: الحضور بقى في إيد عدد أقل من الدول." : "التركّز قل: الحضور بقى موزّع على عدد أكبر من الدول، وده معناه إن صورة المنطقة مش صورة دولة واحدة."),
            "Between " + f0.y + " and " + fL.y + " the index moved from " + fmt(f0.h, 0) + " to " + fmt(fL.h, 0) + ", with " + fmt(fL.eff, 2) + " effective countries out of " + fL.n + ". " + (fL.h > f0.h ? "Concentration rose: the presence sits with fewer countries." : "Concentration fell: the presence is spread across more countries, so the regional picture is not one country's picture."))
    };
  }});

ana({ sec: "conc", ms: ["ALL"],
  t: ["أكبر دولتين: نصيبهم من الثماني", "The top two countries' share of the eight"],
  s: ["نصيب أكبر دولتين، ونصيب باقي الستة، والفرق بينهم.", "The top two's share, the other six's share, and the gap between them."],
  ex: { what: ["بيرتب الدول بالرقم، ويجمع أكبر دولتين، ويقارن مجموعهم بمجموع الستة الباقيين.",
               "It ranks the countries by their numbers, adds the top two, and compares their total with the remaining six."],
        ana: ["زي ما تعرف هل نص إيراد الشركة جاي من فرعين بس ولا من كل الفروع.",
              "Like finding out whether half a company's revenue comes from two branches or from all of them."],
        why: ["لو دولتين بيمثلوا أغلب الحضور، فمعدل نمو المنطقة هو معدل نموهم، وأي مقارنة بالمنطقة مضللة لدولة صغيرة.",
              "If two countries hold most of the presence, the region's growth rate is theirs, and any regional comparison misleads a small country."] },
  run: function () {
    var rows = rankAt("ALL", 9999);
    if (rows.length < 4) return { html: note(t("لا توجد بيانات كافية.", "Not enough data.")) };
    var tot = 0; rows.forEach(function (r) { tot += r.v; });
    var t2 = rows[0].v + rows[1].v;
    return {
      html: figs([[t("أكبر دولتين", "Top two"), pct((t2 / tot) * 100, 1), "", cname(rows[0].cty) + " + " + cname(rows[1].cty)],
                  [t("باقي الستة", "The other six"), pct(((tot - t2) / tot) * 100, 1), "", t("مجموعهم", "their total")],
                  [t("الفرق", "Gap"), pctp(((t2 / tot) - ((tot - t2) / tot)) * 100, 1), "", t("لصالح الاثنين", "in the two's favour")],
                  [t("نسبة الاثنين للستة", "Two-to-six ratio"), fmt(t2 / (tot - t2), 2) + "×", "", t("مرة", "times")]]),
      f: "share(top2) = (v₁ + v₂) / Σ vᵢ × 100 = (" + fmt(rows[0].v, 0) + " + " + fmt(rows[1].v, 0) + ") / " + fmt(tot, 0) + " = " + ((t2 / tot) * 100).toFixed(1) + "%",
      as: t("كل دولة بآخر سنة متاحة عندها، والسنين مش واحدة، فالمجموع مقارنة تقريبية مش حساب سنة واحدة.",
            "Each country is taken at its own latest year, and those years are not the same, so the total is an approximate comparison rather than a single-year sum."),
      cn: t("أكبر دولتين (" + cname(rows[0].cty) + " و" + cname(rows[1].cty) + ") بيمثلوا " + pct((t2 / tot) * 100, 1) + " من حضور الثماني، مقابل " + pct(((tot - t2) / tot) * 100, 1) + " للستة الباقيين. " + ((t2 / tot) > 0.5 ? "ده معناه إن صورة المنطقة في أي سنة هي صورة دولتين." : "ده معناه إن الحضور موزّع، ومفيش دولتين بيحددوا الصورة لوحدهم."),
            "The top two (" + cname(rows[0].cty) + " and " + cname(rows[1].cty) + ") hold " + pct((t2 / tot) * 100, 1) + " of the eight's presence against " + pct(((tot - t2) / tot) * 100, 1) + " for the other six. " + ((t2 / tot) > 0.5 ? "That means the regional picture in any year is a two-country picture." : "That means the presence is spread, and no two countries define the picture alone."))
    };
  }});

ana({ sec: "conc", ms: ["ALL"],
  t: ["اللامساواة بين الدول: معامل جيني", "Inequality between countries: the Gini coefficient"],
  s: ["معامل جيني على أرقام الثماني في آخر سنة، ومعناه بعدد الدول.", "The Gini coefficient over the eight countries' latest numbers, and what it means in countries."],
  ex: { what: ["بيرتب أرقام الثماني ويحسب جيني، اللي بيقيس بُعد التوزيع عن التساوي التام.",
               "It sorts the eight numbers and computes Gini, which measures how far the distribution is from perfect equality."],
        ana: ["زي ما تقيس الفرق بين دخول ثماني عائلات: صفر معناه الكل زي بعض، و1 معناه كله في إيد واحدة.",
              "Like measuring the spread of eight households' incomes: zero means everyone equal, one means one household holds everything."],
        why: ["الفرق بين دول بيمثل تحدي سياسة: الحضور مش بينتشر بالتساوي، والمقارنة بمتوسط المنطقة بتخفي الدول الصغيرة.",
              "The spread is a policy problem: presence does not distribute evenly, and comparing with the regional average hides the small countries."] },
  run: function () {
    var rows = rankAt("ALL", 9999);
    if (rows.length < 4) return { html: note(t("لا توجد بيانات كافية.", "Not enough data.")) };
    var vals = rows.map(function (r) { return r.v; });
    var g = gini(vals), tot = sumA(vals), n = vals.length;
    var eq = tot / n;
    return {
      html: figs([[t("جيني", "Gini"), fmt(g, 3), "", t("من 0 لـ1", "from 0 to 1")],
                  [t("المتوسط", "Mean"), fmt(eq, 0), t("سجل", "records"), t("لكل دولة", "per country")],
                  [t("الأعلى", "Highest"), fmt(rows[0].v, 0), t("سجل", "records"), cname(rows[0].cty)],
                  [t("الأدنى", "Lowest"), fmt(rows[n - 1].v, 0), t("سجل", "records"), cname(rows[n - 1].cty)]]),
      f: "G = Σ(2i − n − 1)·xᵢ / (n·Σxᵢ) = " + fmt(g, 3) + "\n" + t("المتوسط", "mean") + " = " + fmt(tot, 0) + " / " + n + " = " + fmt(eq, 0),
      as: t("جيني على 8 قيم بس حساس جداً لأي رقم شاذ، والرقم بيتأثر بأن سنة كل دولة مختلفة. القيمة مقارنة داخل المجموعة، مش مقياس عالمي.",
            "Gini over only eight values is very sensitive to any outlier, and the figure is affected by each country being taken at a different year. The value is a within-group comparison, not a global measure."),
      cn: t("جيني بين الثماني " + fmt(g, 3) + "، والمتوسط " + fmt(eq, 0) + " سجل للدولة. " + (g > 0.4 ? "اللامساواة عالية: أعلى دولة عندها " + fmt(rows[0].v / rows[n - 1].v, 1) + " أضعاف أدنى دولة، فأي متوسط للمنطقة بيخفي فرق كبير." : "اللامساواة متوسطة: أعلى دولة عندها " + fmt(rows[0].v / rows[n - 1].v, 1) + " أضعاف أدنى دولة، والفرق موجود لكن مش بيسحق الصورة."),
            "Gini across the eight is " + fmt(g, 3) + ", with a mean of " + fmt(eq, 0) + " records per country. " + (g > 0.4 ? "Inequality is high: the top country holds " + fmt(rows[0].v / rows[n - 1].v, 1) + " times the bottom one, so any regional average hides a large gap." : "Inequality is moderate: the top country holds " + fmt(rows[0].v / rows[n - 1].v, 1) + " times the bottom one, and the gap is real but not overwhelming."))
    };
  }});

ana({ sec: "conc", ms: ["ALL"],
  t: ["نصيب مصر من الثماني: 2013 مقابل آخر سنة", "Egypt's share of the eight: 2013 against the latest year"],
  s: ["نصيب مصر من مجموع الثماني في بداية الفترة وفي آخرها، والفرق بالنقاط.", "Egypt's share of the eight's total at the start of the period and at the end, and the difference in points."],
  ex: { what: ["بيجمع الثماني في سنتين محددتين ويطلع نصيب مصر من المجموع في كل سنة، ويقارن.",
               "It sums the eight in two specific years, computes Egypt's share of that total in each, and compares."],
        ana: ["زي ما تحسب نصيبك من ميراث بين ثمانية: النسبة بتتغير لما حد تاني يكبر أسرع منك.",
              "Like computing your share of an inheritance split eight ways: the share changes when someone else grows faster than you."],
        why: ["الحصة بتوضح هل مصر بتكبر أسرع من جيرانها ولا أبطأ. النمو المطلق لوحده مايجاوبش السؤال ده.",
              "The share shows whether Egypt grows faster or slower than its peers. Absolute growth alone does not answer that."] },
  run: function () {
    var y0 = 2013, L = latest("ALL", "EGY");
    if (!L) return { html: note(t("لا توجد بيانات.", "No data.")) };
    var y1 = L.y, s0 = share8("ALL", y0), s1 = share8("ALL", y1);
    if (!s0 || !s1) return { html: note(t("لا توجد بيانات كافية.", "Not enough data.")) };
    var e0 = val("ALL", "EGY", y0), e1 = val("ALL", "EGY", y1);
    return {
      html: figs([[t("نصيب مصر " + y0, "Egypt's share " + y0), pct((e0 / s0) * 100, 1), "", fmt(e0, 0) + " / " + fmt(s0, 0)],
                  [t("نصيب مصر " + y1, "Egypt's share " + y1), pct((e1 / s1) * 100, 1), "", fmt(e1, 0) + " / " + fmt(s1, 0)],
                  [t("الفرق", "Change"), pctp(((e1 / s1) - (e0 / s0)) * 100, 1), "", t("نقطة مئوية", "percentage points")],
                  [t("نمو مصر مقابل نمو الثماني", "Egypt's growth vs the eight"), fmt((e1 / e0) / (s1 / s0), 2) + "×", "", t("مرة", "times")]]),
      f: "share(y) = EGY(y) / Σ₈(y) × 100\n" + y0 + ": " + fmt(e0, 0) + " / " + fmt(s0, 0) + " = " + ((e0 / s0) * 100).toFixed(1) + "%\n" + y1 + ": " + fmt(e1, 0) + " / " + fmt(s1, 0) + " = " + ((e1 / s1) * 100).toFixed(1) + "%",
      as: t("المجموع بيشمل الدول الثماني بس، فالحصة نسبية للمجموعة دي. سنة " + y1 + " جزئية للكل، فالمقارنة بين سنة كاملة وسنة جزئية بتأثر على النصيب لو سرعات الدول مختلفة.",
            "The total covers the eight countries only, so the share is relative to this group. " + y1 + " is partial for everyone, so comparing a full year with a partial one shifts the share when countries move at different speeds."),
      cn: t("نصيب مصر من الثماني اتحرك من " + pct((e0 / s0) * 100, 1) + " في " + y0 + " لـ" + pct((e1 / s1) * 100, 1) + " في " + y1 + ". نمو مصر كان " + fmt((e1 / e0) / (s1 / s0), 2) + "× نمو المجموع، " + ((e1 / e0) / (s1 / s0) > 1 ? "يعني مصر بتكسب حصة في المنطقة." : "يعني مصر بتفقد حصة في المنطقة حتى لو رقمها كبر."),
            "Egypt's share of the eight moved from " + pct((e0 / s0) * 100, 1) + " in " + y0 + " to " + pct((e1 / s1) * 100, 1) + " in " + y1 + ". Egypt grew " + fmt((e1 / e0) / (s1 / s0), 2) + " times the group, " + ((e1 / e0) / (s1 / s0) > 1 ? "so it is gaining share in the region." : "so it is losing share even while its number rises."))
    };
  }});

ana({ sec: "conc", ms: ["ALL"],
  t: ["أكبر دولة مقابل أصغر دولة عبر السنين", "Largest against smallest, year by year"],
  s: ["نسبة أكبر رقم لأصغر رقم في كل سنة من 2013، وهل الفجوة بتكبر ولا بتصغر.", "The ratio of the largest to the smallest number each year from 2013, and whether the gap is widening."],
  ex: { what: ["بيحسب في كل سنة أكبر رقم وأصغر رقم بين الثماني، ويقسم الأول على التاني، ويشوف اتجاه النسبة.",
               "For each year it takes the largest and smallest of the eight, divides one by the other, and follows the ratio."],
        ana: ["زي ما تتابع الفرق بين أغنى وأفقر فريق في دوري: النسبة بتقول هل الفجوة بتتسع.",
              "Like tracking the gap between the richest and poorest team in a league: the ratio says whether the gap is widening."],
        why: ["نسبة بتكبر معناها إن النمو مش واصل للكل. الرقم المطلق للدول الصغيرة ممكن يكبر والفجوة معاها تكبر.",
              "A rising ratio means growth is not reaching everyone. A small country's number can grow while the gap grows with it."] },
  run: function () {
    var rows = [];
    for (var y = 2013; y <= META.span[1]; y++) {
      var vals = [];
      CTC.forEach(function (c) { var v = val("ALL", c, y); if (v !== null && v > 0) vals.push(v); });
      if (vals.length >= 4) rows.push({ y: y, r: Math.max.apply(null, vals) / Math.min.apply(null, vals), hi: Math.max.apply(null, vals), lo: Math.min.apply(null, vals) });
    }
    if (rows.length < 3) return { html: note(t("لا توجد بيانات كافية.", "Not enough data.")) };
    var f0 = rows[0], fL = rows[rows.length - 1];
    return {
      html: tbl([t("السنة", "Year"), t("الأعلى", "Largest"), t("الأدنى", "Smallest"), t("النسبة", "Ratio")],
        rows.map(function (r) { return [String(r.y), fmt(r.hi, 0), fmt(r.lo, 0), fmt(r.r, 1) + "×"]; })),
      f: "ratio(y) = max₈ ALL(y) / min₈ ALL(y)\n" + f0.y + ": " + fmt(f0.hi, 0) + " / " + fmt(f0.lo, 0) + " = " + fmt(f0.r, 1) + "×\n" + fL.y + ": " + fmt(fL.hi, 0) + " / " + fmt(fL.lo, 0) + " = " + fmt(fL.r, 1) + "×",
      as: t("الأصغر في السلسلة ممكن يكون صفر في سنة، والسنين الصفرية مستبعدة من النسبة عشان القسمة على صفر. النسبة بتقيس الفجوة مش حجم أي دولة.",
            "The smallest can be zero in a year, and zero years are left out of the ratio to avoid dividing by zero. The ratio measures the gap, not any country's size."),
      cn: t("نسبة أكبر دولة لأصغر دولة كانت " + fmt(f0.r, 1) + "× في " + f0.y + " وبقت " + fmt(fL.r, 1) + "× في " + fL.y + "، " + (fL.r > f0.r ? "أي الفجوة بتتسع" : "أي الفجوة بتضيق") + " بنسبة " + fmt(Math.abs(fL.r - f0.r) / f0.r * 100, 0) + "% من قيمتها الأولى. " + (fL.r > f0.r ? "ده معناه إن النمو مش بيوصل للكل بنفس السرعة." : "ده معناه إن الدول الصغيرة بتلحق بسرعة أكبر من الكبيرة."),
            "The largest-to-smallest ratio was " + fmt(f0.r, 1) + "× in " + f0.y + " and " + fmt(fL.r, 1) + "× in " + fL.y + ", " + (fL.r > f0.r ? "so the gap widened" : "so the gap narrowed") + " by " + fmt(Math.abs(fL.r - f0.r) / f0.r * 100, 0) + "% of its first value. " + (fL.r > f0.r ? "That means growth is not reaching everyone at the same speed." : "That means the smaller countries are catching up faster than the big ones."))
    };
  }});

ana({ sec: "conc", ms: ["ALL"],
  t: ["الفجوة عن وسيط الثماني", "The gap to the eight-country median"],
  s: ["وسيط الثماني، ورقم مصر، والفرق بينهم بعدد وبنسِبة.", "The eight-country median, Egypt's number, and the gap in records and as a ratio."],
  ex: { what: ["بيرتب أرقام الثماني ويطلع الوسيط، ويقارن رقم مصر بالوسيط بعدد وبنسِبة.",
               "It ranks the eight numbers, takes the median, and compares Egypt's number with it in records and as a ratio."],
        ana: ["زي ما تقارن درجتك بمتوسط نص الفصل مش بمتوسط كل الفصل: الوسيط مش بيتأثر بالشواذ.",
              "Like comparing your grade with the middle of the class rather than the average: the median is not pulled by outliers."],
        why: ["الوسيط هو مرجع عادل لما فيه دولة واحدة ضخمة بتسحب المتوسط. الفرق عنه بيقول موقع مصر الحقيقي.",
              "The median is a fair reference when one huge country drags the average. The gap to it says where Egypt really stands."] },
  run: function () {
    var rows = rankAt("ALL", 9999);
    var eg = null;
    rows.forEach(function (r) { if (r.cty === "EGY") eg = r; });
    if (!eg || rows.length < 4) return { html: note(t("لا توجد بيانات كافية.", "Not enough data.")) };
    var vals = rows.map(function (r) { return r.v; });
    var med = median(vals);
    return {
      html: figs([[t("وسيط الثماني", "Median of the eight"), fmt(med, 0), t("سجل", "records"), t("الوسيط", "median")],
                  [t("مصر", "Egypt"), fmt(eg.v, 0), t("سجل", "records"), t("سنة " + eg.y, "year " + eg.y)],
                  [t("الفرق", "Gap"), sgn(eg.v - med, 0), t("سجل", "records"), t("مصر − الوسيط", "Egypt − median")],
                  [t("النسبة", "Ratio"), fmt(eg.v / med, 2) + "×", "", t("مصر ÷ الوسيط", "Egypt ÷ median")]]),
      f: "median = " + t("الوسيط", "median") + "(" + vals.join(", ") + ") = " + fmt(med, 0) + "\ngap = " + fmt(eg.v, 0) + " − " + fmt(med, 0) + " = " + sgn(eg.v - med, 0) + "\nratio = " + fmt(eg.v, 0) + " / " + fmt(med, 0) + " = " + (eg.v / med).toFixed(2),
      as: t("الوسيط على 8 قيم بيقع بين الرابع والخامس، فقيمته متوسطة رقمين. كل دولة بآخر سنة عندها، والسنين مش واحدة.",
            "A median over eight values sits between the fourth and fifth, so its value averages two numbers. Each country is at its own latest year, and those years differ."),
      cn: t("وسيط الثماني " + fmt(med, 0) + " سجل، ومصر عندها " + fmt(eg.v, 0) + "، أي " + (eg.v > med ? "فوق الوسيط بـ" : "تحت الوسيط بـ") + fmt(Math.abs(eg.v - med), 0) + " سجل (" + fmt(eg.v / med, 2) + "× الوسيط). " + (eg.v > med ? "موقع مصر فوق النص العلوي من المجموعة، مش في الوسط." : "موقع مصر تحت الوسيط، والفرق بيتحدد بكم سجل مش بالترتيب بس."),
            "The eight-country median is " + fmt(med, 0) + " records and Egypt has " + fmt(eg.v, 0) + ", " + (eg.v > med ? "above the median by " : "below the median by ") + fmt(Math.abs(eg.v - med), 0) + " records (" + fmt(eg.v / med, 2) + "× the median). " + (eg.v > med ? "Egypt sits in the upper half of the group, not in the middle." : "Egypt sits below the median, and the gap is set by records, not by rank alone."))
    };
  }});

ana({ sec: "conc", ms: ["ALL"],
  t: ["أنصبة الثماني في ثلاث سنوات", "The eight's shares in three years"],
  s: ["جدول نصيب كل دولة من المجموع في 2013 والوسط وآخر سنة، والفرق.", "A table of each country's share of the total in 2013, the middle year and the latest, with the change."],
  ex: { what: ["بيحسب نصيب كل دولة من مجموع الثماني في ثلاث سنوات مختلفة ويعرض الفرق لكل دولة.",
               "It computes each country's share of the eight's total in three different years and shows each country's change."],
        ana: ["زي ما تشوف حصص الشركاء في شركة في ثلاث سنوات: مش المهم مين كبر، المهم مين كسب حصة.",
              "Like reading partners' shares in a firm across three years: not who grew, but who gained share."],
        why: ["الأنصبة بتوضح إعادة توزيع حقيقية جوه المجموعة. دولة رقمها كبر ممكن تكون خسرت حصة.",
              "Shares show real redistribution inside the group. A country whose number rose can still have lost share."] },
  run: function () {
    var L = latest("ALL", "EGY");
    if (!L) return { html: note(t("لا توجد بيانات.", "No data.")) };
    var y0 = 2013, ym = Math.round((2013 + L.y) / 2), y1 = L.y;
    var tot = {}; [y0, ym, y1].forEach(function (y) { tot[y] = share8("ALL", y); });
    var rows = CTC.map(function (c) {
      var a = val("ALL", c, y0), b = val("ALL", c, ym), d = val("ALL", c, y1);
      if (a === null || b === null || d === null || !tot[y0] || !tot[ym] || !tot[y1]) return null;
      var s0 = (a / tot[y0]) * 100, s1 = (b / tot[ym]) * 100, s2 = (d / tot[y1]) * 100;
      return { c: c, s0: s0, s1: s1, s2: s2, dd: s2 - s0 };
    }).filter(function (x) { return x; });
    if (rows.length < 4) return { html: note(t("لا توجد بيانات كافية.", "Not enough data.")) };
    rows.sort(function (x, y) { return y.dd - x.dd; });
    return {
      html: tbl([t("الدولة", "Country"), String(y0), String(ym), String(y1), t("الفرق", "Change")],
        rows.map(function (r) {
          return ["<b>" + esc(cname(r.c)) + "</b>", pct(r.s0, 1), pct(r.s1, 1), pct(r.s2, 1), { html: pctp(r.dd, 1), cls: "num" }];
        })),
      f: "share(c, y) = ALL(c, y) / Σ₈ ALL(y) × 100\nΣ " + t("الأنصبة", "shares") + " = " + fmt(sumA(rows.map(function (r) { return r.s2; })), 1) + "% " + t("في " + y1, "in " + y1),
      as: t("الأنصبة بتتجمع لـ100% في كل سنة، فمكسب دولة هو خسارة دولة. سنة " + y1 + " جزئية للكل، فالمقارنة مع سنة كاملة بتأثر على الأنصبة لو السرعات مختلفة.",
            "The shares sum to 100% each year, so one country's gain is another's loss. " + y1 + " is partial for everyone, so comparing it with a full year shifts shares when speeds differ."),
      cn: t("أكبر كاسب حصة بين " + y0 + " و" + y1 + " هو " + cname(rows[0].c) + " (" + pctp(rows[0].dd, 1) + ")، وأكبر خاسر " + cname(rows[rows.length - 1].c) + " (" + pctp(rows[rows.length - 1].dd, 1) + "). الأنصبة بتتجمع لـ100% في كل سنة، فالخريطة بتتوزع من جديد مش بتكبر كلها مع بعض.",
            "The biggest gainer of share between " + y0 + " and " + y1 + " is " + cname(rows[0].c) + " (" + pctp(rows[0].dd, 1) + ") and the biggest loser " + cname(rows[rows.length - 1].c) + " (" + pctp(rows[rows.length - 1].dd, 1) + "). Shares sum to 100% each year, so the map is being redistributed rather than everyone growing together.")
    };
  }});

ana({ sec: "conc", ms: ["ALL"],
  t: ["هل التركّز زاد ولا قل؟", "Did concentration rise or fall?"],
  s: ["مقارنة تركّز الحضور في بداية الفترة وآخرها بمعيار واحد.", "A single measure of concentration at the start of the period and at the end."],
  ex: { what: ["بيحسب نفس مؤشر التركّز في سنتين ويقارن، ويطلع مين كسب ومين خسر من إعادة التوزيع.",
               "It computes the same concentration measure in two years and compares them, naming who gained and who lost in the redistribution."],
        ana: ["زي ما تقارن توزيع المبيعات على الفروع في سنتين: نفس الإجمالي مش نفس التوزيع.",
              "Like comparing how sales are spread across branches in two years: the same total is not the same distribution."],
        why: ["لو التركّز قل، فالمجموعة بقت أوسع ومقارنة أي دولة بالمنطقة بقت أعدل. العكس معناه إن الصورة بقت في إيد أقل.",
              "If concentration fell, the group broadened and comparing any country with the region became fairer. The reverse means the picture sits with fewer players."] },
  run: function () {
    var L = latest("ALL", "EGY");
    if (!L) return { html: note(t("لا توجد بيانات.", "No data.")) };
    function h(y) { var vals = []; CTC.forEach(function (c) { var v = val("ALL", c, y); if (v !== null) vals.push(v); }); return hhi(vals); }
    var h0 = h(2013), h1 = h(L.y);
    if (!h0 || !h1) return { html: note(t("لا توجد بيانات كافية.", "Not enough data.")) };
    var d = h1 - h0;
    return {
      html: figs([[t("التركّز 2013", "Concentration 2013"), fmt(h0, 0), "", t("هيرفندال", "Herfindahl")],
                  [t("التركّز " + L.y, "Concentration " + L.y), fmt(h1, 0), "", t("هيرفندال", "Herfindahl")],
                  [t("التغير", "Change"), sgn(d, 0), t("نقطة", "points"), d > 0 ? t("تركّز أعلى", "more concentrated") : t("تركّز أقل", "less concentrated")],
                  [t("الدول الفعلية", "Effective countries"), fmt(10000 / h1, 2), t("دولة", "countries"), t("مقابل " + fmt(10000 / h0, 2) + " في 2013", "against " + fmt(10000 / h0, 2) + " in 2013")]]),
      f: "HHI(y) = Σ (sᵢ(y) × 100)²\n2013: " + h0.toFixed(0) + " · " + L.y + ": " + h1.toFixed(0) + "\nΔ = " + d.toFixed(0) + " " + t("نقطة", "points"),
      as: t("المؤشر بيتأثر بعدد الدول في المجموعة، والمجموعة ثابتة على 8 في السنتين، فالفرق بينهم مقارنة عادلة داخل نفس المجموعة.",
            "The index depends on how many countries are in the group; the group is the same eight in both years, so the difference is a fair comparison inside one group."),
      cn: t("التركّز " + (d > 0 ? "زاد" : "قل") + " بـ" + fmt(Math.abs(d), 0) + " نقطة بين 2013 و" + L.y + "، والدول الفعلية " + fmt(10000 / h1, 2) + " مقابل " + fmt(10000 / h0, 2) + ". " + (d < 0 ? "ده معناه إن الحضور بقى موزّع أكتر، والمقارنة بالمنطقة بقت أعدل على الدول الصغيرة." : "ده معناه إن الحضور بقى مركّز أكتر، والمقارنة بالمنطقة بقت أقرب لمقارنة بالدول الكبيرة."),
            "Concentration " + (d > 0 ? "rose" : "fell") + " by " + fmt(Math.abs(d), 0) + " points between 2013 and " + L.y + ", with " + fmt(10000 / h1, 2) + " effective countries against " + fmt(10000 / h0, 2) + ". " + (d < 0 ? "The presence is now more spread out, and regional comparison is fairer to the small countries." : "The presence is now more concentrated, and regional comparison is closer to a comparison with the big countries."))
    };
  }});
