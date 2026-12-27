/* ============================================================================
   Part 4: numbered analyses — section 1, size and growth (1–9)
   ========================================================================== */
var SECS = [], ANA = [];
function sec(id, ar, en) { SECS.push({ id: id, ar: ar, en: en }); }
function ana(o) { o.n = ANA.length + 1; ANA.push(o); return o; }
function secName(id) { for (var i = 0; i < SECS.length; i++) if (SECS[i].id === id) return t(SECS[i].ar, SECS[i].en); return ""; }

sec("size", "الحجم والنمو", "Size and growth");

ana({ sec: "size", ms: ["ALL"],
  t: ["حضور مصر: من كام لكم سجل؟", "Egypt's presence: from how many records to how many?"],
  s: ["أول رقم منشور وآخر رقم في اللقطة، والفرق بينهم بالمعدل السنوي.", "The first and last published values in the snapshot, and the difference at an annual rate."],
  ex: { what: ["بياخد أول سنة فيها سجلات لمصر وآخر سنة، ويحسب الفرق والمعدل السنوي المركّب.",
               "It takes Egypt's first year with records and its last year, and computes the difference and the compound annual rate."],
        ana: ["زي ما تحسب عدد زوار محل في أول شهر وآخر شهر، وتحوّله لمعدل نمو شهري واحد يقدر يوصف الفترة كلها.",
              "Like taking a shop's visitors in its first and last month and turning that into one monthly growth rate that describes the whole period."],
        why: ["عشان تعرف سرعة النمو برقم واحد، وتقدر تقارنها بدولة تانية أو بفترة تانية.",
              "So you get growth speed in a single number, comparable with another country or another period."] },
  run: function () {
    var g = chg("ALL", "EGY", 2005, 9999);
    if (!g.ok) return { html: note(t("لا توجد بيانات كافية.", "Not enough data.")) };
    return {
      html: figs([[t("في " + g.y0, "In " + g.y0), fmt(g.a, 0), t("سجل", "records"), "ALL · " + g.y0],
                  [t("في " + g.y1, "In " + g.y1), fmt(g.b, 0), t("سجل", "records"), "ALL · " + g.y1],
                  [t("الزيادة", "Change"), sgn(g.d, 0), t("سجل", "records"), g.y0 + "→" + g.y1],
                  [t("المعدل السنوي", "Annual rate"), g.cagr === null ? "—" : pct(g.cagr * 100, 1), t("في السنة", "per year"), "(" + g.y1 + "−" + g.y0 + ") = " + g.n + " " + t("سنة", "years")]]),
      f: "CAGR = (ALL(" + g.y1 + ") / ALL(" + g.y0 + "))^(1/" + g.n + ") − 1 = (" + fmt(g.b, 0) + " / " + fmt(g.a, 0) + ")^(1/" + g.n + ") − 1 = " + (g.cagr === null ? "—" : (g.cagr * 100).toFixed(2) + "%"),
      as: t("الرقمين منشورين من زينودو بنفس طريقة العد، ومفيش تعديل. المعدل المركّب بيفترض نمو أُسّي مستمر، ومش معناه إن كل سنة كانت بنفس النسبة.",
            "Both values come from Zenodo under the same counting rule, with no adjustment. The compound rate assumes steady exponential growth; it does not mean every year had the same percentage."),
      cn: t("سجلات مصر زادت من " + fmt(g.a, 0) + " في " + g.y0 + " لـ" + fmt(g.b, 0) + " في " + g.y1 + "، بمعدل " + (g.cagr === null ? "—" : pct(g.cagr * 100, 1)) + " في السنة، أي تضاعف كل " + (doubling(g.cagr) === null ? "—" : fmt(doubling(g.cagr), 1)) + " سنة لو استمر. ده متوسط الفترة، وفيه سنين أسرع وسنين أبطأ (التحليل اللي بعده).",
            "Egypt's records rose from " + fmt(g.a, 0) + " in " + g.y0 + " to " + fmt(g.b, 0) + " in " + g.y1 + ", a rate of " + (g.cagr === null ? "—" : pct(g.cagr * 100, 1)) + " a year, doubling every " + (doubling(g.cagr) === null ? "—" : fmt(doubling(g.cagr), 1)) + " years at that rate. That is an average for the period; some years were faster and some slower (next analysis).")
    };
  }});

ana({ sec: "size", ms: ["ALL"],
  t: ["أكبر سنة وأضعف سنة", "The strongest and weakest year"],
  s: ["أعلى قيمة، وأدناها، وأكبر قفزة سنوية وأكبر هبوط سنوي.", "The highest value, the lowest, and the largest single-year jump and drop."],
  ex: { what: ["بيدور على أعلى قيمة وأدناها في سلسلة مصر، وأكبر فرق بين سنة واللي قبلها في الاتجاهين.",
               "It finds the highest and lowest values in Egypt's series, and the largest difference between a year and the one before in both directions."],
        ana: ["زي ما تبص على مبيعات محل: مش بس المتوسط، لكن أفضل شهر وأضعف شهر وأكبر طفرة.",
              "Like reading a shop's sales: not only the average, but the best month, the worst month and the biggest jump."],
        why: ["السنة اللي فيها قفزة أو هبوط حاد تستاهل سؤال: مؤتمر؟ سياسة إيداع جديدة؟ تغيير في التصنيف؟ الرقم لوحده مايجاوبش.",
              "A year with a sharp jump or drop deserves a question: a conference, a new deposit policy, a change in classification? The number alone does not answer it."] },
  run: function () {
    var ys = years("ALL", "EGY");
    if (ys.length < 3) return { html: note(t("لا توجد بيانات كافية.", "Not enough data.")) };
    var hi = null, lo = null, up = null, dn = null;
    ys.forEach(function (y) {
      var v = val("ALL", "EGY", y);
      if (!hi || v > hi.v) hi = { y: y, v: v };
      if (!lo || v < lo.v) lo = { y: y, v: v };
      var pv = val("ALL", "EGY", y - 1);
      if (pv !== null) {
        var d = v - pv;
        if (!up || d > up.d) up = { y: y, d: d };
        if (!dn || d < dn.d) dn = { y: y, d: d };
      }
    });
    return {
      html: figs([[t("أعلى سنة", "Highest year"), fmt(hi.v, 0), t("سجل", "records"), "ALL · " + hi.y],
                  [t("أضعف سنة", "Lowest year"), fmt(lo.v, 0), t("سجل", "records"), "ALL · " + lo.y],
                  [t("أكبر قفزة", "Largest jump"), sgn(up.d, 0), t("سجل", "records"), (up.y - 1) + "→" + up.y],
                  [t("أكبر هبوط", "Largest drop"), sgn(dn.d, 0), t("سجل", "records"), (dn.y - 1) + "→" + dn.y]]),
      f: "peak = max(ALL(y))\ntrough = min(ALL(y))\njump = max(ALL(y) − ALL(y−1))\ndrop = min(ALL(y) − ALL(y−1))",
      as: t("كل القيم منشورة سنة بسنة لمصر، ومفيش ملء لفراغات. التفسير (مؤتمر أو سياسة) مش محسوب هنا.",
            "All values are published year by year for Egypt with no gap filling. The explanation (a conference or a policy) is not computed here."),
      cn: t("أعلى سنة كانت " + hi.y + " بـ" + fmt(hi.v, 0) + " سجلاً، وأضعف سنة " + lo.y + " بـ" + fmt(lo.v, 0) + ". أكبر قفزة " + sgn(up.d, 0) + " سجل من " + (up.y - 1) + " لـ" + up.y + "، وأكبر هبوط " + sgn(dn.d, 0) + " من " + (dn.y - 1) + " لـ" + dn.y + ". الرقم بيقول إن حصل تغير، ومابيقولش سببه.",
            "The strongest year was " + hi.y + " with " + fmt(hi.v, 0) + " records and the weakest " + lo.y + " with " + fmt(lo.v, 0) + ". The largest jump was " + sgn(up.d, 0) + " records from " + (up.y - 1) + " to " + up.y + ", and the largest drop " + sgn(dn.d, 0) + " from " + (dn.y - 1) + " to " + dn.y + ". The number says a change happened; it does not say why.")
    };
  }});

ana({ sec: "size", ms: ["ALL"],
  t: ["إجمالي ما أودعته مصر في اللقطة", "What Egypt deposited across the snapshot"],
  s: ["مجموع السجلات في كل السنوات، ومتوسط السنة، وحصة آخر خمس سنوات من الإجمالي.", "The sum across all years, the average year, and the share of the last five years."],
  ex: { what: ["بيجمع سجلات مصر في كل سنة في اللقطة، ويقسم على عدد السنوات، ويحسب حصة آخر خمس سنوات من المجموع.",
               "It adds Egypt's records across every year in the snapshot, divides by the number of years, and computes the last five years' share of the total."],
        ana: ["زي ما تجمع إيصالات سنة كاملة وتشوف كام شهر جاب نص الإيراد.",
              "Like adding up a year of receipts and seeing how many months produced half the revenue."],
        why: ["الحصة بتقول إن المستودع بيتحرك بسرعة: لو نص الشغل حصل في آخر خمس سنين، فالصورة القديمة مش تمثّل الحاضر.",
              "The share says how fast the repository moves: if half the work happened in the last five years, the old picture does not describe the present."] },
  run: function () {
    var ys = years("ALL", "EGY");
    if (!ys.length) return { html: note(t("لا توجد بيانات.", "No data.")) };
    var tot = total("ALL", "EGY"), n = ys.length, avg = tot / n;
    var y1 = ys[ys.length - 1], last5 = sumRange("ALL", "EGY", y1 - 4, y1);
    return {
      html: figs([[t("الإجمالي", "Total"), fmt(tot, 0), t("سجل", "records"), ys[0] + "–" + y1],
                  [t("متوسط السنة", "Average year"), fmt(avg, 1), t("سجل", "records"), n + " " + t("سنة", "years")],
                  [t("آخر خمس سنوات", "Last five years"), fmt(last5, 0), t("سجل", "records"), (y1 - 4) + "–" + y1],
                  [t("حصتها من الإجمالي", "Their share"), pct((last5 / tot) * 100, 1), "", "—"]]),
      f: "total = Σ ALL(y), y = " + ys[0] + "…" + y1 + " = " + fmt(tot, 0) + "\naverage = total / " + n + " = " + fmt(avg, 1) + "\nlast five = Σ ALL(" + (y1 - 4) + "…" + y1 + ") = " + fmt(last5, 0),
      as: t("السجلات بتتعد في سنة النشر، فالسجل المنشور 2020 واتعدل 2024 بيتعد في 2020. الرقم بيقيس الإيداع الفكري مش نشاط الحساب.",
            "Records are counted in their publication year, so a record published in 2020 and edited in 2024 counts in 2020. The figure measures intellectual deposit, not account activity."),
      cn: t("إجمالي سجلات مصر في اللقطة " + fmt(tot, 0) + " سجلاً على " + n + " سنة، بمتوسط " + fmt(avg, 1) + " في السنة. آخر خمس سنوات فيها " + fmt(last5, 0) + " سجلاً، أي " + pct((last5 / tot) * 100, 1) + " من كل الشغل: " + ((last5 / tot) > 0.5 ? "أكتر من النص في آخر خمس سنين بس." : "أقل من النص، يعني الحضور موزّع على فترة أطول."),
            "Egypt's records across the snapshot total " + fmt(tot, 0) + " over " + n + " years, averaging " + fmt(avg, 1) + " a year. The last five years hold " + fmt(last5, 0) + " records, " + pct((last5 / tot) * 100, 1) + " of all the work: " + ((last5 / tot) > 0.5 ? "more than half in the last five years alone." : "less than half, so the presence is spread over a longer period."))
    };
  }});

ana({ sec: "size", ms: ["ALL"],
  t: ["مصر بين الثماني دول", "Egypt among the eight countries"],
  s: ["الترتيب، والفرق عن الأعلى والأدنى، وكل رقم بسنتنه.", "The rank, the gap to the top and bottom, and every number with its year."],
  ex: { what: ["بيرتب الدول الثماني بآخر رقم متاح لكل واحدة، ويحسب الفرق بين مصر وأعلى دولة وأدنى دولة.",
               "It ranks the eight countries by each one's latest available value and computes Egypt's gap to the highest and the lowest."],
        ana: ["زي ترتيب في مسابقة، بس كل متسابق جرى في يوم مختلف، فمكتوب جنب كل نتيجة تاريخها.",
              "Like a race ranking where each runner ran on a different day, so every result carries its date."],
        why: ["عشان ماتقراش رقم مصر لوحده. الفرق عن الدول الشبه هو اللي بيديه معنى.",
              "So you do not read Egypt's number alone. The gap to similar countries is what gives it meaning."] },
  run: function () {
    var rows = rankAt("ALL", 9999);
    var eg = null; rows.forEach(function (r) { if (r.cty === "EGY") eg = r; });
    if (!eg) return { html: note(t("لا توجد بيانات لمصر.", "No data for Egypt.")) };
    var top = rows[0], bot = rows[rows.length - 1];
    return {
      html: tbl([t("الدولة", "Country"), t("السجلات", "Records"), t("السنة", "Year"), t("الفرق عن مصر", "Gap to Egypt")],
        rows.map(function (r) {
          return ["<b>" + esc(cname(r.cty)) + "</b>", fmt(r.v, 0), String(r.y), r.cty === "EGY" ? "—" : sgn(r.v - eg.v, 0)];
        })),
      f: "rank = position of Egypt among the eight latest values (high→low)\ngap = value(other) − value(EGY)",
      as: t("كل دولة بآخر سنة عندها، فالسنوات مش موحدة (مصر " + eg.y + "، " + cname(top.cty) + " " + top.y + ").",
            "Each country at its own latest year, so the years are not uniform (Egypt " + eg.y + ", " + cname(top.cty) + " " + top.y + ")."),
      cn: t("مصر في المرتبة " + eg.rank + " من " + rows.length + " بـ" + fmt(eg.v, 0) + " سجلاً (" + eg.y + "). الأعلى " + cname(top.cty) + " بـ" + fmt(top.v, 0) + " (" + top.y + ")، والأدنى " + cname(bot.cty) + " بـ" + fmt(bot.v, 0) + " (" + bot.y + "). الفرق عن الأعلى " + fmt(top.v - eg.v, 0) + " سجل.",
            "Egypt ranks " + eg.rank + " of " + rows.length + " with " + fmt(eg.v, 0) + " records (" + eg.y + "). The highest is " + cname(top.cty) + " at " + fmt(top.v, 0) + " (" + top.y + ") and the lowest " + cname(bot.cty) + " at " + fmt(bot.v, 0) + " (" + bot.y + "). The gap to the top is " + fmt(top.v - eg.v, 0) + " records.")
    };
  }});

ana({ sec: "size", ms: ["ALL"],
  t: ["مين كسب أكتر من 2013؟", "Who gained the most since 2013?"],
  s: ["نسبة النمو السنوي لكل دولة من 2013 لآخر سنة، مرتبة.", "Each country's compound annual growth from 2013 to its latest year, ranked."],
  ex: { what: ["بيحسب لكل دولة معدل النمو السنوي المركّب من 2013 (سنة تشغيل زينودو) لآخر سنة، ويرتبهم.",
               "For each country it computes the compound annual growth from 2013 (when Zenodo started) to its latest year, then ranks them."],
        ana: ["زي ما تقارن سرعة عربيات على نفس الطريق: الفرق بيقول مين بيسرع، مش مين وصل أول.",
              "Like comparing cars' speeds on the same road: the difference says who is accelerating, not who arrived first."],
        why: ["الترتيب في الحجم والترتيب في السرعة حاجتين مختلفين، والاتنين بيفيدوا في قرارات مختلفة.",
              "Ranking by size and ranking by speed are different things, and they serve different decisions."] },
  run: function () {
    var rows = CTC.map(function (c) { var x = chg("ALL", c, 2013, 9999); return { c: c, x: x }; })
      .filter(function (r) { return r.x.ok && r.x.cagr !== null; })
      .sort(function (a, b) { return b.x.cagr - a.x.cagr; });
    if (!rows.length) return { html: note(t("لا توجد بيانات.", "No data.")) };
    var eg = rows.filter(function (r) { return r.c === "EGY"; })[0];
    return {
      html: tbl([t("الدولة", "Country"), t("2013", "2013"), t("آخر سنة", "Latest"), t("النمو السنوي", "Annual growth"), t("التضاعف", "Doubling")],
        rows.map(function (r) {
          return ["<b>" + esc(cname(r.c)) + "</b>", fmt(r.x.a, 0), fmt(r.x.b, 0) + " (" + r.x.y1 + ")", pct(r.x.cagr * 100, 1),
                  doubling(r.x.cagr) === null ? "—" : fmt(doubling(r.x.cagr), 1) + " " + t("سنة", "years")];
        })),
      f: "CAGR(c) = (ALL(c, latest) / ALL(c, 2013))^(1/(latest − 2013)) − 1",
      as: t("كل دولة من 2013 لآخر سنة عندها، والمدد مش متساوية بالكامل، فالمعدل السنوي هو اللي ينفع للمقارنة.",
            "Each country runs from 2013 to its own latest year, and the periods are not identical, so the annual rate is what compares."),
      cn: t("أسرع نمو كان في " + cname(rows[0].c) + " (" + pct(rows[0].x.cagr * 100, 1) + " في السنة)، وأبطأ في " + cname(rows[rows.length - 1].c) + " (" + pct(rows[rows.length - 1].x.cagr * 100, 1) + "). مصر نمت " + pct(eg.x.cagr * 100, 1) + " في السنة، وهي " + (eg.x.cagr < rows[0].x.cagr ? "أبطأ" : "أسرع") + " من " + cname(rows[0].c) + ".",
            "The fastest growth was " + cname(rows[0].c) + " (" + pct(rows[0].x.cagr * 100, 1) + " a year) and the slowest " + cname(rows[rows.length - 1].c) + " (" + pct(rows[rows.length - 1].x.cagr * 100, 1) + "). Egypt grew " + pct(eg.x.cagr * 100, 1) + " a year, " + (eg.x.cagr < rows[0].x.cagr ? "slower" : "faster") + " than " + cname(rows[0].c) + ".")
    };
  }});

ana({ sec: "size", ms: ["ALL"],
  t: ["وقت التضاعف لكل دولة", "Doubling time for each country"],
  s: ["كام سنة محتاجة السجلات عشان تتضاعف بالمعدل الحالي.", "How many years the records need to double at the current rate."],
  ex: { what: ["بيحوّل معدل النمو السنوي لعدد سنين التضاعف، بمعادلة واحدة.",
               "It turns the annual growth rate into a number of years to double, with one formula."],
        ana: ["زي ما تحسب في كام سنة هيبقى عندك ضعف الفلوس لو الفايدة ثابتة.",
              "Like working out in how many years you would have double the money if the interest rate stayed fixed."],
        why: ["رقم واحد مفهوم بغير نسبة مئوية، وبيخليك تحس بالسرعة: تضاعف في 4 سنين حاجة، وفي 20 سنة حاجة تانية.",
              "One number without a percentage, and it makes speed tangible: doubling in 4 years is one thing, in 20 years another."] },
  run: function () {
    var rows = CTC.map(function (c) { var x = chg("ALL", c, 2013, 9999); return { c: c, x: x, d: x.ok ? doubling(x.cagr) : null }; })
      .filter(function (r) { return r.d !== null; })
      .sort(function (a, b) { return a.d - b.d; });
    if (!rows.length) return { html: note(t("لا توجد بيانات.", "No data.")) };
    return {
      html: tbl([t("الدولة", "Country"), t("النمو السنوي", "Annual growth"), t("التضاعف", "Doubling time")],
        rows.map(function (r) { return ["<b>" + esc(cname(r.c)) + "</b>", pct(r.x.cagr * 100, 1), fmt(r.d, 1) + " " + t("سنة", "years")]; })),
      f: "doubling = ln(2) / ln(1 + CAGR)",
      as: t("المعادلة بتفترض إن المعدل يفضل ثابت، وده مش هيحصل في الواقع. الرقم بيقيس سرعة اللحظة الحالية مش وعد.",
            "The formula assumes the rate stays constant, which will not happen in reality. The number measures the current speed, not a promise."),
      cn: t("أسرع تضاعف عند " + cname(rows[0].c) + " كل " + fmt(rows[0].d, 1) + " سنة، وأبطأ عند " + cname(rows[rows.length - 1].c) + " كل " + fmt(rows[rows.length - 1].d, 1) + " سنة. الرقم مش تنبؤ، لكنه بيوضح إن النمو في المستودع ده سريع بحيث إن أي مقارنة بعد سنين قليلة هتكون مختلفة.",
            "The fastest doubling is " + cname(rows[0].c) + " every " + fmt(rows[0].d, 1) + " years and the slowest " + cname(rows[rows.length - 1].c) + " every " + fmt(rows[rows.length - 1].d, 1) + " years. It is not a forecast, but it shows growth here is fast enough that a comparison a few years later will look different.")
    };
  }});

ana({ sec: "size", ms: ["ALL", "GLOBAL"],
  t: ["حصة مصر من كل زينودو", "Egypt's share of all of Zenodo"],
  s: ["سجلات مصر مقسومة على كل السجلات في نفس السنة.", "Egypt's records divided by all records in the same year."],
  ex: { what: ["بيحسب نصيب مصر من إجمالي السجلات العالمية المنشورة في نفس السنة، ويقارن أول سنة بآخر سنة.",
               "It computes Egypt's share of all records published worldwide in the same year, and compares the first year with the last."],
        ana: ["زي ما تحسب نسبة زباين فرع واحد من زباين السلسلة كلها: الرقم بيقول حجم الفرع في السلسلة، مش جودته.",
              "Like computing one branch's share of a chain's customers: it says the branch's size within the chain, not its quality."],
        why: ["النمو في مستودع بيكبر كله مش إنجاز لوحده. الحصة بتقول هل مصر بتكبر أسرع من المستودع ولا معاه.",
              "Growth inside a growing repository is not an achievement by itself. The share says whether Egypt grows faster than the repository or along with it."] },
  run: function () {
    var ys = years("ALL", "EGY").filter(function (y) { return GLOB.ALL && GLOB.ALL[y] !== undefined; });
    if (ys.length < 2) return { html: note(t("لا توجد بيانات.", "No data.")) };
    var y0 = ys[0], y1 = ys[ys.length - 1];
    var s0 = (val("ALL", "EGY", y0) / GLOB.ALL[y0]) * 100, s1 = (val("ALL", "EGY", y1) / GLOB.ALL[y1]) * 100;
    return {
      html: figs([[t("مصر " + y0, "Egypt " + y0), fmt(val("ALL", "EGY", y0), 0) + " / " + fmt(GLOB.ALL[y0], 0), "", pct(s0, 3)],
                  [t("مصر " + y1, "Egypt " + y1), fmt(val("ALL", "EGY", y1), 0) + " / " + fmt(GLOB.ALL[y1], 0), "", pct(s1, 3)],
                  [t("التغير في الحصة", "Change in share"), pctp(s1 - s0, 3), "", y0 + "→" + y1],
                  [t("نسبة النمو", "Ratio"), s0 > 0 ? fmt(s1 / s0, 2) + "×" : "—", "", t("حصة آخر سنة ÷ أول سنة", "latest share ÷ first share")]]),
      f: "share(y) = EGY_ALL(y) / GLOBAL_ALL(y) × 100\n" + y0 + ": " + fmt(val("ALL", "EGY", y0), 0) + " / " + fmt(GLOB.ALL[y0], 0) + " = " + s0.toFixed(4) + "%\n" + y1 + ": " + fmt(val("ALL", "EGY", y1), 0) + " / " + fmt(GLOB.ALL[y1], 0) + " = " + s1.toFixed(4) + "%",
      as: t("المقام هو كل السجلات المنشورة في السنة على زينودو بغض النظر عن الانتماء. البسط سجلات فيها انتماء مصري مكتوب، فالحصة أقل من الحقيقية لو فيه سجلات مصرية بلا انتماء مكتوب.",
            "The denominator is every record published on Zenodo that year regardless of affiliation. The numerator counts records with a written Egyptian affiliation, so the share understates the truth if Egyptian records carry no written affiliation."),
      cn: t("حصة مصر من كل سجلات زينودو كانت " + pct(s0, 3) + " في " + y0 + " وبقت " + pct(s1, 3) + " في " + y1 + "، يعني " + (s1 > s0 ? "كبرت" : "صغرت") + " " + pct(Math.abs(s1 - s0), 3) + " نقطة. الحصة الصغيرة طبيعية: مصر واحدة من مئات الدول في مستودع عالمي، والمقياس هنا هو الاتجاه مش الحجم.",
            "Egypt's share of all Zenodo records was " + pct(s0, 3) + " in " + y0 + " and " + pct(s1, 3) + " in " + y1 + ", " + (s1 > s0 ? "growing" : "shrinking") + " by " + pct(Math.abs(s1 - s0), 3) + " points. A small share is normal: Egypt is one of hundreds of countries in a global repository, and the signal here is the direction, not the size.")
    };
  }});

ana({ sec: "size", ms: ["ALL"],
  t: ["استقرار النمو: سنة بسنة", "How steady is the growth?"],
  s: ["تقلب معدل النمو السنوي لمصر مقابل الدول التانية.", "The volatility of Egypt's yearly growth against the other countries."],
  ex: { what: ["بيحسب معدل النمو كل سنة، وبعدين الانحراف المعياري بتاعه: كل ما كبر، كل ما النمو كان أقل استقراراً.",
               "It computes each year's growth rate, then the standard deviation of those rates: the larger it is, the less steady the growth."],
        ana: ["زي الفرق بين عربية بتمشي بسرعة ثابتة وأخرى بتقف وتجري: المتوسط ممكن يكون واحد، لكن الرحلة مختلفة.",
              "Like the difference between a car at a steady speed and one that stops and sprints: the average can match while the journey differs."],
        why: ["النمو المتقلب بيصعّب التخطيط: مستودع بيعتمد على مؤتمر سنوي أو دفعة مشروع بيبان متقلب.",
              "Volatile growth is hard to plan around: a repository that depends on an annual conference or a project batch looks volatile."] },
  run: function () {
    var rows = CTC.map(function (c) {
      var rates = [];
      for (var y = 2014; y <= META.span[1]; y++) {
        var a = val("ALL", c, y - 1), b = val("ALL", c, y);
        if (a !== null && b !== null && a > 0) rates.push(((b - a) / a) * 100);
      }
      return { c: c, s: sd(rates), n: rates.length };
    }).filter(function (r) { return r.s !== null && r.n >= 5; }).sort(function (a, b) { return a.s - b.s; });
    if (!rows.length) return { html: note(t("لا توجد بيانات كافية.", "Not enough data.")) };
    var eg = rows.filter(function (r) { return r.c === "EGY"; })[0];
    return {
      html: tbl([t("الدولة", "Country"), t("عدد سنوات النمو", "Growth years"), t("تقلب النمو (نقطة)", "Growth volatility (pp)")],
        rows.map(function (r) { return ["<b>" + esc(cname(r.c)) + "</b>", String(r.n), fmt(r.s, 1)]; })),
      f: "g(y) = (ALL(y) − ALL(y−1)) / ALL(y−1) × 100\nvolatility = standard deviation of g(y), y = 2014…" + META.span[1],
      as: t("الانحراف المعياري بيقيس تشتت النسب حول متوسطها، ومش بيقول إذا كان النمو كويس ولا وحش. سنة واحدة كبيرة بتأثر فيه بقوة.",
            "The standard deviation measures how far the rates spread around their mean; it does not say whether growth is good or bad. One big year moves it a lot."),
      cn: t("أقل تقلب عند " + cname(rows[0].c) + " (" + fmt(rows[0].s, 1) + " نقطة)، وأعلى تقلب عند " + cname(rows[rows.length - 1].c) + " (" + fmt(rows[rows.length - 1].s, 1) + " نقطة). مصر عندها " + fmt(eg.s, 1) + " نقطة، وهي " + (eg.s > median(rows.map(function (r) { return r.s; })) ? "أعلى" : "أقل") + " من وسيط الثماني دول.",
            "The steadiest is " + cname(rows[0].c) + " (" + fmt(rows[0].s, 1) + " points) and the least steady " + cname(rows[rows.length - 1].c) + " (" + fmt(rows[rows.length - 1].s, 1) + " points). Egypt sits at " + fmt(eg.s, 1) + " points, " + (eg.s > median(rows.map(function (r) { return r.s; })) ? "above" : "below") + " the eight-country median.")
    };
  }});

ana({ sec: "size", ms: ["ALL"],
  t: ["نص الحضور: في أي سنة؟", "Half the presence: in which year?"],
  s: ["السنة اللي عندها نص إجمالي سجلات مصر التراكمية.", "The year at which Egypt's cumulative records pass half its total."],
  ex: { what: ["بيجمع سجلات مصر سنة ورا سنة، ويدور على السنة اللي المجموع التراكمي عندها عدّى النص.",
               "It accumulates Egypt's records year after year and finds the year when the running total passes half."],
        ana: ["زي ما تسأل: نص الشغل اللي في الملف اتعمل امتى؟",
              "Like asking: when was half the work in this file done?"],
        why: ["بيحوّل منحنى النمو لجملة واحدة مفهومة، وبيوضح إن المستودع بيتحرك بسرعة.",
              "It turns a growth curve into one understandable sentence and shows the repository moves fast."] },
  run: function () {
    var ys = years("ALL", "EGY");
    if (!ys.length) return { html: note(t("لا توجد بيانات.", "No data.")) };
    var tot = total("ALL", "EGY"), run = 0, half = null;
    for (var i = 0; i < ys.length; i++) {
      run += val("ALL", "EGY", ys[i]);
      if (half === null && run >= tot / 2) half = { y: ys[i], cum: run };
    }
    return {
      html: figs([[t("الإجمالي", "Total"), fmt(tot, 0), t("سجل", "records"), ys[0] + "–" + ys[ys.length - 1]],
                  [t("سنة النص", "Half-way year"), String(half.y), "", t("تراكمي ", "cumulative ") + fmt(half.cum, 0)],
                  [t("نصيبها من السنوات", "Share of the years"), pct(((half.y - ys[0] + 1) / ys.length) * 100, 0), "", (ys[0] + "–" + half.y)],
                  [t("باقي السنوات", "Remaining years"), String(ys.length - (half.y - ys[0] + 1)), t("سنة", "years"), (half.y + 1) + "–" + ys[ys.length - 1]]]),
      f: "cumulative(y) = Σ ALL(t), t = " + ys[0] + "…y\nfind y where cumulative(y) ≥ total / 2\ntotal / 2 = " + fmt(tot / 2, 0),
      as: t("الحساب على سجلات اللقطة فقط، ولو أضفت سنين أقدم أو أحدث ممكن تتغير السنة. السنوات الأولى فيها أرقام صغيرة جداً فبتأثر قليل.",
            "The computation uses only the snapshot's records; adding older or newer years could move the year. The earliest years hold very small numbers, so they barely move it."),
      cn: t("نص سجلات مصر اتحقق في " + half.y + "، يعني في " + (half.y - ys[0] + 1) + " سنة من " + ys.length + " سنة. النص التاني كله في السنين اللي بعده. ده يوضح إن أي صورة عن «حضور مصر» قبل " + half.y + " مش هتمثل الحاضر.",
            "Half of Egypt's records were in place by " + half.y + ", within " + (half.y - ys[0] + 1) + " of " + ys.length + " years; the other half came after. Any picture of “Egypt's presence” from before " + half.y + " does not describe the present.")
    };
  }});
