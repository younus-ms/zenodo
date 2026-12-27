/* ============================================================================
   Part 4f: analyses — section 6, across measures and forward (43–55)
   ========================================================================== */
sec("fwd", "عبر المقاييس وإلى الأمام", "Across measures and forward");

ana({ sec: "fwd", ms: ["ALL"],
  t: ["ملف مصر في كل مقياس", "Egypt's profile on every measure"],
  s: ["القيمة والمرتبة في كل مقياس من مقاييس المشروع.", "The value and rank on every measure in the project."],
  ex: { what: ["بيجمع لمصر رقمها ومرتبتها في كل مقياس، عشان تشوف الصورة كاملة في جدول واحد.",
               "It collects Egypt's value and rank on every measure so the whole picture sits in one table."],
        ana: ["زي كشف درجات في كل المواد: بيوريك في إيه قوي وفي إيه ضعيف، مش درجة واحدة.",
              "Like a report card across subjects: it shows where you are strong and where weak, not one mark."],
        why: ["مقياس واحد بيضلل. المرتبة في الحجم غير المرتبة في النوع، والاتنين محتاجين مع بعض.",
              "One measure misleads. Rank by size is not rank by kind, and both are needed together."] },
  run: function () {
    var rows = MSC.map(function (m) {
      var L = latest(m, "EGY"); if (!L) return null;
      var rk = rankOf(m, "EGY", 9999);
      return { m: m, v: L.v, y: L.y, rank: rk ? rk.rank : null, n: rankAt(m, 9999).length, sh: m === "ALL" ? null : share(m, "EGY", L.y) };
    }).filter(Boolean);
    return {
      html: tbl([t("المقياس", "Measure"), t("القيمة", "Value"), t("السنة", "Year"), t("المرتبة", "Rank"), t("نصيب من سجلات مصر", "Share of Egypt's records")],
        rows.map(function (r) {
          return ["<b>" + esc(mname(r.m)) + "</b>", fmt(r.v, 0), String(r.y), r.rank + " / " + r.n, r.sh === null ? "—" : pct(r.sh, 1)];
        })),
      f: "rank = position of Egypt among the eight countries on that measure, latest year each",
      as: t("المراتب محسوبة على ثماني دول فقط، فمرتبة «1» معناها الأولى بين الثماني مش في العالم.",
            "Ranks are computed over eight countries only, so a rank of 1 means first of eight, not first in the world."),
      cn: t("أفضل مرتبة لمصر في " + mname(rows.slice().sort(function (a, b) { return a.rank - b.rank; })[0].m) + "، وأضعف مرتبة في " + mname(rows.slice().sort(function (a, b) { return b.rank - a.rank; })[0].m) + ". الصورة مش متسقة: مصر قوية في حجم الحضور وضعيفة في نصيب المواد القابلة لإعادة الاستخدام، والاتنين بيوصفوا نفس المستودع.",
            "Egypt's best rank is on " + mname(rows.slice().sort(function (a, b) { return a.rank - b.rank; })[0].m) + " and its weakest on " + mname(rows.slice().sort(function (a, b) { return b.rank - a.rank; })[0].m) + ". The picture is not uniform: Egypt is strong in the size of its presence and weak in the share of reusable material, and both describe the same repository.")
    };
  }});

ana({ sec: "fwd", ms: ["ALL"],
  t: ["الحجم مش النوع: مصفوفة القرار", "Size is not kind: a decision grid"],
  s: ["تصنيف الدول حسب حجم الحضور ونصيب المواد القابلة لإعادة الاستخدام.", "Countries grouped by presence size and reusable-material share."],
  ex: { what: ["بيقسم الدول لمجموعتين: فوق أو تحت وسيط الحجم، وفوق أو تحت وسيط النصيب. أربع خانات.",
               "It splits countries into above or below the median size and above or below the median share: four boxes."],
        ana: ["زي ما تصنف مطاعم: كبير وغالي، كبير ورخيص، صغير وغالي، صغير ورخيص. كل خانة محتاجة قرار مختلف.",
              "Like sorting restaurants: big and expensive, big and cheap, small and expensive, small and cheap. Each box needs a different decision."],
        why: ["عشان تعرف إذا كان النمو محتاج كمية ولا نوع. دولة كبيرة بنصيب صغير محتاجة تحويل، ودولة صغيرة بنصيب كبير محتاجة توسّع.",
              "So you know whether growth needs quantity or kind. A big country with a small share needs conversion; a small one with a big share needs scale."] },
  run: function () {
    var rows = CTC.map(function (c) {
      var L = latest("ALL", c); if (!L) return null;
      var d = val("DATASET", c, L.y), s = val("SOFTWARE", c, L.y);
      if (d === null || s === null) return null;
      return { c: c, size: L.v, sh: ((d + s) / L.v) * 100 };
    }).filter(Boolean);
    if (rows.length < 2) return { html: note(t("لا توجد بيانات كافية للمصفوفة.", "Not enough data for the grid.")) };
    var mSize = median(rows.map(function (r) { return r.size; })), mSh = median(rows.map(function (r) { return r.sh; }));
    if (mSize === null || mSh === null) return { html: note(t("لا توجد بيانات كافية للمصفوفة.", "Not enough data for the grid.")) };
    var boxes = [[], [], [], []];
    rows.forEach(function (r) {
      var i = (r.size >= mSize ? 0 : 2) + (r.sh >= mSh ? 0 : 1);
      boxes[i].push(r);
    });
    var labels = [t("كبير + مواد قابلة لإعادة استخدام", "large + reusable material"), t("كبير + أغلبها ورق", "large + mostly paper"),
                  t("صغير + مواد قابلة لإعادة استخدام", "small + reusable material"), t("صغير + أغلبها ورق", "small + mostly paper")];
    var h = "";
    boxes.forEach(function (b, i) {
      h += '<div class="note"><b>' + labels[i] + ":</b> " + (b.length ? b.map(function (r) { return cname(r.c) + " (" + fmt(r.size, 0) + " · " + pct(r.sh, 1) + ")"; }).join(" · ") : t("لا دولة", "none")) + "</div>";
    });
    return {
      html: h + figs([[t("وسيط الحجم", "Median size"), fmt(mSize, 0), t("سجل", "records"), "—"],
                    [t("وسيط النصيب", "Median share"), pct(mSh, 1), "", "DATASET+SOFTWARE"]]),
      f: "median size = " + fmt(mSize, 0) + "\nmedian reusable share = " + mSh.toFixed(2) + "%\nbox = (size ≥ median?) × (share ≥ median?)",
      as: t("الوسيط على ثماني دول بيتحرك بسهولة، فخانة دولة واحدة ممكن تتغير بسنة واحدة. التصنيف بيوصف اللحظة، مش مسار.",
            "A median over eight countries moves easily, so one country's box can change in a single year. The grouping describes a moment, not a path."),
      cn: t("مصر في خانة «" + (labels[(latest("ALL", "EGY").v >= mSize ? 0 : 2) + (function () { var L = latest("ALL", "EGY"); var d = val("DATASET", "EGY", L.y), s = val("SOFTWARE", "EGY", L.y); return ((d + s) / L.v) * 100 >= mSh ? 0 : 1; })()] + "»: حجمها " + fmt(latest("ALL", "EGY").v, 0) + " سجل ونصيب المواد القابلة لإعادة الاستخدام " + (function () { var L = latest("ALL", "EGY"); var d = val("DATASET", "EGY", L.y), s = val("SOFTWARE", "EGY", L.y); return pct(((d + s) / L.v) * 100, 1); })() + ". الخانة بتقول إن المشكلة في النوع مش في الحجم.",
            "Egypt sits in the “" + labels[(latest("ALL", "EGY").v >= mSize ? 0 : 2) + (function () { var L = latest("ALL", "EGY"); var d = val("DATASET", "EGY", L.y), s = val("SOFTWARE", "EGY", L.y); return ((d + s) / L.v) * 100 >= mSh ? 0 : 1; })()] + "” box: " + fmt(latest("ALL", "EGY").v, 0) + " records and a reusable share of " + (function () { var L = latest("ALL", "EGY"); var d = val("DATASET", "EGY", L.y), s = val("SOFTWARE", "EGY", L.y); return pct(((d + s) / L.v) * 100, 1); })() + ". The box says the problem is kind, not size."))
    };
  }});

ana({ sec: "fwd", ms: ["ALL"],
  t: ["إسقاط 2030 بسجلات مصر", "A 2030 projection for Egypt's records"],
  s: ["حساب بسيط: آخر رقم × معدل النمو التاريخي.", "Simple arithmetic: the latest value times the historical growth rate."],
  ex: { what: ["بياخد آخر رقم مقاس ويطبّق عليه معدل النمو المركّب من 2013، لحد 2030.",
               "It takes the latest measured value and applies the compound growth rate from 2013 up to 2030."],
        ana: ["زي ما تحسب في كام سنة هيبقى عندك ضعف الحاجة لو النمو ثابت.",
              "Like working out when you would have double the thing if growth stayed fixed."],
        why: ["مش تنبؤ، لكنه بيوريك حجم الفرق بين معدل ومعدل: 10% و20% بيفرقوا كتير في عشر سنين.",
              "Not a forecast, but it shows how much difference one rate makes: 10% and 20% diverge hugely over ten years."] },
  run: function () {
    var L = latest("ALL", "EGY"), g = chg("ALL", "EGY", 2013, 9999);
    if (!L || !g.ok || g.cagr === null) return { html: note(t("لا توجد بيانات كافية.", "Not enough data.")) };
    var pr = L.v * Math.pow(1 + g.cagr, 2030 - L.y);
    return {
      html: figs([[t("آخر رقم مقاس", "Latest measured"), fmt(L.v, 0), t("سجل", "records"), "ALL · " + L.y],
                  [t("المعدل", "Rate"), pct(g.cagr * 100, 1), t("في السنة", "per year"), "2013→" + g.y1],
                  [t("إسقاط 2030", "Projection 2030"), fmt(pr, 0), t("سجل", "records"), t("حساب حسابي", "arithmetic")],
                  [t("الزيادة عن الأساس", "Change from base"), sgn(pr - L.v, 0), t("سجل", "records"), (2030 - L.y) + " " + t("سنة", "years")]]),
      f: "value(2030) = ALL(" + L.y + ") × (1 + " + g.cagr.toFixed(4) + ")^(2030 − " + L.y + ")\n= " + fmt(L.v, 0) + " × " + Math.pow(1 + g.cagr, 2030 - L.y).toFixed(2) + " = " + fmt(pr, 0),
      as: t("المعدل ثابت 2026–2030، ومفيش تغير في سياسة الإيداع ولا في طريقة العد. ده إسقاط حسابي، ومش رقم منشور من زينودو.",
            "The rate stays constant from 2026 to 2030, with no change in deposit policy or counting method. This is arithmetic, not a number Zenodo published."),
      cn: t("لو النمو استمر " + pct(g.cagr * 100, 1) + " في السنة، سجلات مصر في 2030 هتكون حوالي " + fmt(pr, 0) + "، أي " + sgn(pr - L.v, 0) + " سجل زيادة عن " + L.y + ". لو النمو بطأ للنص، الرقم هيبقى أقل بكتير — والفرق ده هو اللي يستاهل المتابعة.",
            "At " + pct(g.cagr * 100, 1) + " a year, Egypt's records in 2030 would be about " + fmt(pr, 0) + ", " + sgn(pr - L.v, 0) + " above " + L.y + ". If growth halved, the number would be far lower — that gap is what is worth watching.")
    };
  }});

ana({ sec: "fwd", ms: ["ALL"],
  t: ["ثلاث سرعات: سيناريوهات 2030", "Three speeds: 2030 scenarios"],
  s: ["نفس نقطة البداية بثلاثة معدلات: نصف التاريخي، التاريخي، وضعفه.", "The same base with three rates: half the historical, the historical, and double."],
  ex: { what: ["بيطبّق ثلاثة معدلات على نفس نقطة البداية: نصف المعدل التاريخي، المعدل نفسه، وضعفه.",
               "It applies three rates to the same starting point: half the historical rate, the rate itself, and double."],
        ana: ["زي ما تخطط لرحلة بثلاث سرعات: بتعرف توصل امتى في كل حالة، من غير ما تعرف أي سرعة هتحصل.",
              "Like planning a journey at three speeds: you know when you arrive in each case without knowing which speed will happen."],
        why: ["السيناريوهات بتوريك حساسية الرقم للمعدل، وده أهم من الرقم نفسه.",
              "Scenarios show how sensitive the figure is to the rate, which matters more than the figure itself."] },
  run: function () {
    var L = latest("ALL", "EGY"), g = chg("ALL", "EGY", 2013, 9999);
    if (!L || !g.ok || g.cagr === null) return { html: note(t("لا توجد بيانات كافية.", "Not enough data.")) };
    var rates = [g.cagr / 2, g.cagr, g.cagr * 2], yrs = 2030 - L.y;
    var vals = rates.map(function (r) { return L.v * Math.pow(1 + r, yrs); });
    return {
      html: tbl([t("السيناريو", "Scenario"), t("المعدل", "Rate"), t("سجلات 2030", "Records 2030"), t("الفرق عن الأساس", "Change from base")],
        rates.map(function (r, i) {
          return [["نصف المعدل", "half the rate", "المعدل التاريخي", "historical rate", "ضعف المعدل", "double the rate"][i * 2] === undefined ? "" :
            t(["نصف المعدل", "المعدل التاريخي", "ضعف المعدل"][i], ["half the rate", "the historical rate", "double the rate"][i]),
            pct(r * 100, 1), fmt(vals[i], 0), sgn(vals[i] - L.v, 0)];
        })),
      f: "records(2030, rate) = " + fmt(L.v, 0) + " × (1 + rate)^" + yrs + "\nrate = " + (g.cagr / 2 * 100).toFixed(2) + "%, " + (g.cagr * 100).toFixed(2) + "%, " + (g.cagr * 2 * 100).toFixed(2) + "%",
      as: t("التلاتة حسابات حسابية بنفس المعادلة، ومفيش أي احتمال مرجّح لأي سيناريو. البرنامج مش بيقول أيهم أقرب.",
            "All three are arithmetic with the same formula, and no probability is attached to any scenario. The app does not say which is closer."),
      cn: t("بين أبطأ وأسرع سيناريو الفرق في 2030 هو " + fmt(Math.abs(vals[2] - vals[0]), 0) + " سجل. الرقم ده بيقول إن المتابعة السنوية أهم من أي رقم واحد: الفرق بين المعدلات أكبر من الفرق بين السنين.",
            "Between the slowest and fastest scenario the 2030 difference is " + fmt(Math.abs(vals[2] - vals[0]), 0) + " records. That says yearly monitoring matters more than any single figure: the gap between rates is larger than the gap between years.")
    };
  }});

ana({ sec: "fwd", ms: ["ALL"],
  t: ["سنين اللحاق بأكبر دولة", "Years to catch the largest country"],
  s: ["الفرق في السجلات مقسوماً على فرق السرعة.", "The record gap divided by the speed difference."],
  ex: { what: ["بيحسب الفرق في العدد بين مصر وأكبر دولة، ويقسمه على الفرق في معدل النمو بينهم.",
               "It computes the count gap between Egypt and the largest country and divides it by the difference in their growth rates."],
        ana: ["زي ما تحسب امتى هتلحق عربية سبقتك: الفرق في المسافة ÷ الفرق في السرعة.",
              "Like working out when you catch a car ahead: the distance gap divided by the speed difference."],
        why: ["لو الفرق في السرعة صغير، اللحاق ممكن يبقى مستحيل عملياً، والرقم بيوضح ده بأمانة.",
              "If the speed difference is small, catching up can be practically impossible, and the figure says so honestly."] },
  run: function () {
    var rows = rankAt("ALL", 9999), eg = null;
    rows.forEach(function (r) { if (r.cty === "EGY") eg = r; });
    if (!eg) return { html: note(t("لا توجد بيانات.", "No data.")) };
    var top = rows[0];
    var ge = chg("ALL", "EGY", 2013, 9999), gt = chg("ALL", top.cty, 2013, 9999);
    var perE = ge.ok ? (ge.b - ge.a) / ge.n : null, perT = gt.ok ? (gt.b - gt.a) / gt.n : null;
    var diff = (perE !== null && perT !== null) ? perE - perT : null;
    var yrs = (diff !== null && diff > 0) ? (top.v - eg.v) / diff : null;
    return {
      html: figs([[t("الفرق الحالي", "Current gap"), fmt(top.v - eg.v, 0), t("سجل", "records"), cname(top.cty) + " − " + t("مصر", "Egypt")],
                  [t("مصر في السنة", "Egypt per year"), perE === null ? "—" : fmt(perE, 0), t("سجل", "records"), "2013→" + ge.y1],
                  [t("الأعلى في السنة", "Top country per year"), perT === null ? "—" : fmt(perT, 0), t("سجل", "records"), "2013→" + gt.y1],
                  [t("سنين اللحاق", "Years to catch up"), yrs === null ? t("لا يلحق", "never at this pace") : fmt(yrs, 0), t("سنة", "years"), "—"]]),
      f: "gap = " + fmt(top.v, 0) + " − " + fmt(eg.v, 0) + " = " + fmt(top.v - eg.v, 0) +
        "\nper year: Egypt " + (perE === null ? "—" : fmt(perE, 1)) + ", " + cname(top.cty) + " " + (perT === null ? "—" : fmt(perT, 1)) +
        "\nyears = gap / (Egypt − top) = " + (yrs === null ? "negative → never" : fmt(yrs, 0)),
      as: t("الحساب خطي وبيفترض إن المعدلات ثابتة، وإن الأعلى مش هيزيد سرعته. لو معدل مصر أقل من معدل الأعلى، اللحاق مش بيحصل أصلاً.",
            "The calculation is linear and assumes constant rates and no acceleration at the top. If Egypt's rate is below the top country's, catching up does not happen at all."),
      cn: t(yrs === null
        ? "معدل نمو مصر أقل من معدل " + cname(top.cty) + "، يعني الفرق بيكبر مش بيصغر: اللحاق بالسرعة الحالية مش هيحصل."
        : "بفرق السرعة الحالي، مصر محتاجة " + fmt(yrs, 0) + " سنة للحاق بـ" + cname(top.cty) + "، وده رقم نظري لأن المعدلات مش هتفضل ثابتة.",
        yrs === null
        ? "Egypt's growth rate is below " + cname(top.cty) + "'s, so the gap widens rather than closes: catching up at the current pace does not happen."
        : "At the current speed difference Egypt would need " + fmt(yrs, 0) + " years to catch " + cname(top.cty) + ", a theoretical figure because the rates will not stay constant.")
    };
  }});

ana({ sec: "fwd", ms: ["ALL"],
  t: ["أحدث 3 سنين: نصيب كل دولة", "The last three years: each country's share"],
  s: ["نصيب كل دولة من سجلات الثماني في آخر ثلاث سنوات.", "Each country's share of the eight countries' records in the last three years."],
  ex: { what: ["بيجمع سجلات آخر ثلاث سنوات لكل دولة، ويحسب نصيب كل واحدة من المجموع.",
               "It adds each country's records over the last three years and computes each one's share of the total."],
        ana: ["زي ما تحسب نصيب كل قسم من مبيعات آخر تلات شهور: بيقول مين بيمسك السوق دلوقتي.",
              "Like computing each department's share of the last three months' sales: it says who holds the market now."],
        why: ["النصيب التاريخي بيتأثر بالسنين القديمة. آخر تلات سنين بيقول الوضع الحالي، وده اللي بيهم في القرار.",
              "A historical share is dragged by old years. The last three years say where things stand now, which is what matters for a decision."] },
  run: function () {
    var y1 = META.span[1];
    var rows = CTC.map(function (c) { return { c: c, v: sumRange("ALL", c, y1 - 2, y1) }; }).filter(function (r) { return r.v > 0; })
      .sort(function (a, b) { return b.v - a.v; });
    if (!rows.length) return { html: note(t("لا توجد بيانات.", "No data.")) };
    var tot = rows.reduce(function (a, r) { return a + r.v; }, 0);
    var eg = rows.filter(function (r) { return r.c === "EGY"; })[0];
    return {
      html: tbl([t("الدولة", "Country"), t("آخر 3 سنين", "Last three years"), t("النصيب", "Share")],
        rows.map(function (r) { return ["<b>" + esc(cname(r.c)) + "</b>", fmt(r.v, 0), pct((r.v / tot) * 100, 1)]; })),
      f: "recent(c) = Σ ALL(c, " + (y1 - 2) + "…" + y1 + ")\nshare = recent(c) / Σ recent = " + fmt(tot, 0),
      as: t("آخر ثلاث سنوات بس، فالسنة الواحدة القوية بتأثر بقوة. الرقم بيوصف اللحظة، مش مسار.",
            "Only three years, so one strong year moves it a lot. The figure describes the moment, not a path."),
      cn: t("مصر عندها " + pct((eg.v / tot) * 100, 1) + " من سجلات الثماني في آخر ثلاث سنوات (" + fmt(eg.v, 0) + " سجل)، والأولى " + cname(rows[0].c) + " بـ" + pct((rows[0].v / tot) * 100, 1) + ". النصيب الحالي أدق من النصيب التاريخي في وصف الوضع.",
            "Egypt holds " + pct((eg.v / tot) * 100, 1) + " of the eight countries' records in the last three years (" + fmt(eg.v, 0) + " records), and the leader is " + cname(rows[0].c) + " at " + pct((rows[0].v / tot) * 100, 1) + ". The current share describes the situation better than the historical one.")
    };
  }});

ana({ sec: "fwd", ms: ["DATASET", "PUBLICATION"],
  t: ["البيانات بتكبر أسرع من الورق؟", "Is data growing faster than paper?"],
  s: ["مقارنة نمو مجموعات البيانات بنمو المنشورات في مصر.", "Dataset growth against publication growth in Egypt."],
  ex: { what: ["بيحسب معدل نمو مجموعات البيانات ومعدل نمو المنشورات من 2013، ويقارنهم.",
               "It computes the growth rate of datasets and of publications from 2013, then compares them."],
        ana: ["زي ما تقارن نمو رف البيانات برف الورق في نفس المخزن: لو واحد أسرع، المخزن بيتحول مع الوقت.",
              "Like comparing the data shelf's growth with the paper shelf's in the same warehouse: if one is faster, the warehouse is converting over time."],
        why: ["لو البيانات مش بتكبر أسرع، فالنمو كله في الورق، والمستودع مش بيتحول لمصدر بيانات — وده بيغير توقعات أي حد بيستخدمه.",
              "If data is not growing faster, all growth is paper and the repository is not becoming a data source, which changes what anyone using it should expect."] },
  run: function () {
    var gd = chg("DATASET", "EGY", 2013, 9999), gp = chg("PUBLICATION", "EGY", 2013, 9999);
    if (!gd.ok || !gp.ok || gd.cagr === null || gp.cagr === null) return { html: note(t("لا توجد بيانات كافية.", "Not enough data.")) };
    return {
      html: figs([[t("نمو البيانات", "Data growth"), pct(gd.cagr * 100, 1), t("في السنة", "per year"), "DATASET · " + gd.y0 + "→" + gd.y1],
                  [t("نمو المنشورات", "Publication growth"), pct(gp.cagr * 100, 1), t("في السنة", "per year"), "PUBLICATION · " + gp.y0 + "→" + gp.y1],
                  [t("الفرق", "Difference"), pctp((gd.cagr - gp.cagr) * 100, 1), "", t("نقطة في السنة", "points a year")],
                  [t("بيانات 2013→اليوم", "Datasets 2013→now"), fmt(gd.a, 0) + " → " + fmt(gd.b, 0), t("سجل", "records"), "—"]]),
      f: "CAGR_dataset = " + (gd.cagr * 100).toFixed(2) + "%\nCAGR_publication = " + (gp.cagr * 100).toFixed(2) + "%\ndifference = " + ((gd.cagr - gp.cagr) * 100).toFixed(2) + " pp",
      as: t("معدل نمو على أعداد صغيرة بيكون متقلب. سنة واحدة قوية في البيانات بتغير المعدل كله.",
            "A growth rate on small counts is volatile: one strong year in data changes the whole rate."),
      cn: t("البيانات بتنمو " + pct(gd.cagr * 100, 1) + " في السنة والمنشورات " + pct(gp.cagr * 100, 1) + ". " + (gd.cagr > gp.cagr ? "البيانات أسرع، والتكوين بيتحول ببطء ناحية المواد القابلة لإعادة الاستخدام." : "المنشورات أسرع، فالتكوين بيتحول ناحية الورق مش ناحية البيانات — وده أهم نتيجة في الملف."),
            "Data grows " + pct(gd.cagr * 100, 1) + " a year and publications " + pct(gp.cagr * 100, 1) + ". " + (gd.cagr > gp.cagr ? "Data is faster, and the mix is slowly turning toward reusable material." : "Publications are faster, so the mix is turning toward paper rather than data — the most important result in this file."))
    };
  }});

ana({ sec: "fwd", ms: ["OPEN"],
  t: ["المفتوح بالأعداد لا بالنسب", "Open in counts, not shares"],
  s: ["عدد السجلات المفتوحة لكل دولة، ونصيبها، في نفس الجدول.", "Each country's open record count and share in one table."],
  ex: { what: ["بيعرض العدد المطلق والنسبة مع بعض، عشان الفرق بينهم يبان.",
               "It shows the absolute count and the share together so the difference between them is visible."],
        ana: ["زي ما تقارن مدينة فيها 100 مستشفى بنسبة 90% من الاحتياج، بمدينة فيها 10 بنسبة 100%: النسبة بتخدع.",
              "Like comparing a city with 100 hospitals at 90% of need with one with 10 at 100%: the share misleads."],
        why: ["القرار بيعتمد على العدد، والتقييم بيعتمد على النسبة. لازم الاتنين في نفس الصف.",
              "A decision rests on the count, an assessment on the share. Both need to sit in the same row."] },
  run: function () {
    var rows = CTC.map(function (c) {
      var L = latest("ALL", c), o = latest("OPEN", c);
      return (L && o) ? { c: c, o: o.v, t: L.v, sh: (o.v / L.v) * 100, y: L.y } : null;
    }).filter(Boolean).sort(function (a, b) { return b.o - a.o; });
    if (!rows.length) return { html: note(t("لا توجد بيانات.", "No data.")) };
    var eg = rows.filter(function (r) { return r.c === "EGY"; })[0];
    var egRank = 1; rows.forEach(function (r, i) { if (r.c === "EGY") egRank = i + 1; });
    var shRows = rows.slice().sort(function (a, b) { return b.sh - a.sh; });
    var egShRank = 1; shRows.forEach(function (r, i) { if (r.c === "EGY") egShRank = i + 1; });
    return {
      html: tbl([t("الدولة", "Country"), t("مفتوح (عدد)", "Open (count)"), t("كل السجلات", "All records"), t("النصيب", "Share")],
        rows.map(function (r) { return ["<b>" + esc(cname(r.c)) + "</b>", fmt(r.o, 0), fmt(r.t, 0), pct(r.sh, 1)]; })),
      f: "count = OPEN(c, latest), share = OPEN / ALL × 100",
      as: t("الترتيب بالعدد بيرتب الدول الكبيرة الأول، والترتيب بالنسبة بيرتب الدول المفتوحة أولاً. نفس الدول، ترتيبين مختلفين.",
            "Ranking by count puts big countries first; ranking by share puts open ones first. Same countries, two different orders."),
      cn: t("مصر المرتبة " + egRank + " بالعدد و" + egShRank + " بالنسبة. الفرق بين الترتيبين هو اللي بيبين إن الحجم والنسبة حاجتين مختلفين، ومين يستخدم أنهي رقم في أي قرار.",
            "Egypt ranks " + egRank + " by count and " + egShRank + " by share. The gap between the two orders is what shows size and share are different things, and which figure belongs in which decision.")
    };
  }});

ana({ sec: "fwd", ms: ["ALL"],
  t: ["تدقيق السنين الصفرية", "Auditing the zero years"],
  s: ["كام خلية فيها صفر في اللقطة، وهل الصفر معقول.", "How many cells hold a zero in the snapshot, and whether zero is plausible."],
  ex: { what: ["بيعد الخلايا اللي فيها صفر في كل مقياس، ويقارنها بالخلايا اللي فيها رقم موجب. الهدف إن الصفر مايكونش غلط في التحميل.",
               "It counts the cells holding zero in every measure and compares them with positive cells. The point is that a zero is not a loading error."],
        ana: ["زي ما تراجع كشف حساب: الصفر مش معناه إن العملية ضاعت، معناه إن مفيش عملية.",
              "Like reviewing a bank statement: a zero does not mean the entry was lost, it means there was no entry."],
        why: ["الفرق بين «صفر» و«ناقص» هو الفرق بين «مفيش سجل» و«مش عارف». الخلط بينهم بيفسد أي تحليل.",
              "The difference between zero and missing is the difference between “no record” and “unknown”. Mixing them ruins any analysis."] },
  run: function () {
    var zeros = 0, pos = 0, perM = [];
    MSC.forEach(function (m) {
      var z = 0, p = 0;
      CTC.forEach(function (c) {
        for (var y = META.span[0]; y <= META.span[1]; y++) {
          var v = val(m, c, y);
          if (v === 0) z++;
          else if (v !== null && v > 0) p++;
        }
      });
      zeros += z; pos += p;
      perM.push({ m: m, z: z, p: p });
    });
    var rows = perM.map(function (x) {
      return ["<b>" + esc(mname(x.m)) + "</b>", String(x.z), String(x.p), pct((x.z / (x.z + x.p || 1)) * 100, 1)];
    });
    return {
      html: tbl([t("المقياس", "Measure"), t("خلايا صفر", "Zero cells"), t("خلايا موجبة", "Positive cells"), t("نسبة الصفر", "Zero share")], rows) +
        figs([[t("كل الخلايا", "All cells"), fmt(zeros + pos, 0), "", "—"],
              [t("صفر", "Zeros"), fmt(zeros, 0), "", pct((zeros / (zeros + pos || 1)) * 100, 1)],
              [t("موجب", "Positive"), fmt(pos, 0), "", "—"]]),
      f: "for each measure and country and year: value = 0 counts as a real zero; null counts as absent",
      as: t("الصفر هنا صفر حقيقي لأن الاستعلام رجّع «مفيش نتائج». الناقص (null) بيحصل فقط في المقاييس المشتقة قبل 2013، لأن مكوناتها مش موجودة.",
            "A zero here is a real zero because the query returned no hits. A null occurs only in derived measures before 2013, where their components do not exist."),
      cn: t("اللقطة فيها " + fmt(zeros, 0) + " خلية صفر من " + fmt(zeros + pos, 0) + " خلية فيها قيمة (" + pct((zeros / (zeros + pos || 1)) * 100, 1) + "). الصفر مش خطأ: معناه إن الاستعلام رجّع صفر سجل مطابق. لو كان الرقم ناقص كان اتسجل ناقص مش صفر.",
            "The snapshot holds " + fmt(zeros, 0) + " zero cells out of " + fmt(zeros + pos, 0) + " cells with a value (" + pct((zeros / (zeros + pos || 1)) * 100, 1) + "). A zero is not an error: it means the query returned no matching record. A missing number would be recorded as missing, not as zero.")
    };
  }});

ana({ sec: "fwd", ms: ["ALL"],
  t: ["إيه اللي البيانات دي مش بتقوله", "What these data do not say"],
  s: ["حدود محسوبة بالأرقام: حجم العيّنات، السنوات المستبعدة، والمقاييس بدون سلسلة.", "Computed limits: sample sizes, excluded years, and measures with no series."],
  ex: { what: ["بيعد الحاجات اللي اللقطة مش بتغطيها: سنوات قبل 2005، ومقاييس كليّة بس، وعيّنات بحجم 100.",
               "It counts what the snapshot does not cover: years before 2005, measures available as totals only, and samples of 100."],
        ana: ["زي ما تكتب في آخر التقرير: اللي مش داخل الحساب. التقرير اللي مابيقولش ده بيوهم القارئ إنه شامل.",
              "Like writing at the end of a report what is left out. A report that omits this makes the reader think it is complete."],
        why: ["عشان تعرف فين تقف البيانات وفين يبدأ السؤال اللي محتاج مصدر تاني.",
              "So you know where the data stop and where a question needs another source."] },
  run: function () {
    var preYears = 0;
    for (var y = 2000; y < META.span[0]; y++) preYears++;
    var sampN = 0, sampTotal = 0;
    CTC.forEach(function (c) {
      var s = samp(c, "dl");
      if (s) { sampN++; sampTotal += s.list.length; }
    });
    var noSeries = MSC.filter(function (m) { return !SER[m]; }).length;
    var rows = [
      [t("سنوات قبل 2005 مش في اللقطة", "Years before 2005 not in the snapshot"), String(preYears) + " " + t("سنة", "years"), t("اللقطة تبدأ 2005", "the snapshot starts in 2005")],
      [t("مقاييس بسلسلة سنوية", "Measures with a yearly series"), String(MSC.length - noSeries) + " / " + MSC.length, t("الباقي مشتق", "the rest derived")],
      [t("مقاييس كليّة فقط", "Measures available as a total only"), "1 (IMAGE)", t("مش سنة بسنة", "not year by year")],
      [t("عيّنات مخزّنة", "Stored samples"), String(sampN) + " × 2", t("كل عيّنة 100 سجل", "100 records each")],
      [t("سجلات في العيّنات", "Records inside the samples"), String(sampTotal), t("من إجمالي أكبر بكثير", "far below the total")],
      [t("مؤسسات مسمّاة لكل دولة", "Named institutions per country"), "6", t("قائمة مختارة يدوياً", "a hand-picked list")]
    ];
    return {
      html: tbl([t("البند", "Item"), t("القيمة", "Value"), t("ملاحظة", "Note")], rows),
      f: "counts of what the snapshot leaves out\npre-2005 years = " + preYears + "\nsample records = " + sampTotal,
      as: t("الأرقام دي وصف للحدود، ومش تقدير لما هو مفقود. الفرق بين «مش موجود» و«موجود وصغير» مهم.",
            "These figures describe limits; they do not estimate what is missing. The difference between “absent” and “present but small” matters."),
      cn: t("اللقطة بتغطي " + (META.span[1] - META.span[0] + 1) + " سنة، وفيها " + MSC.length + " مقياس، وعيّنتين لكل دولة بحجم 100 سجل. أي حاجة برة ده — سجلات قبل 2005، كل المؤسسات، كل السجلات — مش في الحساب، والبرنامج بيقول ده بدل ما يقدّر.",
            "The snapshot covers " + (META.span[1] - META.span[0] + 1) + " years with " + MSC.length + " measures and two 100-record samples per country. Anything outside that — records before 2005, every institution, every record — is not counted, and the app says so rather than estimating.")
    };
  }});

ana({ sec: "fwd", ms: ["ALL"],
  t: ["عشرة أرقام تلخص مصر", "Ten numbers that summarise Egypt"],
  s: ["جدول واحد بكل الرقم الأساسية وكل رقم بسنتنه.", "One table with every headline figure and its year."],
  ex: { what: ["بيجمع أهم عشرة أرقام في مكان واحد، وكل واحد بسنتنه ومقياسه.",
               "It gathers the ten headline figures in one place, each with its year and measure."],
        ana: ["زي الملخص اللي في أول تقرير: عشرة أسطر تقراها بدل خمسين صفحة.",
              "Like the summary at the front of a report: ten lines instead of fifty pages."],
        why: ["عشان تنقل الصورة كاملة بسرعة، وتقدر ترجع للتحليل اللي ورا أي رقم لو احتجت.",
              "So you can carry the whole picture quickly, and go back to the analysis behind any figure if needed."] },
  run: function () {
    var L = latest("ALL", "EGY"), o = latest("OPEN", "EGY"), g = chg("ALL", "EGY", 2013, 9999);
    if (!L) return { html: note(t("لا توجد بيانات.", "No data.")) };
    var rows = [
      [t("كل السجلات", "All records"), fmt(L.v, 0), String(L.y), "ALL"],
      [t("إجمالي السجلات في اللقطة", "Records in the snapshot"), fmt(total("ALL", "EGY"), 0), META.span[0] + "–" + META.span[1], "ALL"],
      [t("النمو السنوي", "Annual growth"), g.cagr === null ? "—" : pct(g.cagr * 100, 1), g.y0 + "–" + g.y1, "ALL"],
      [t("السجلات المفتوحة", "Open records"), fmt(o ? o.v : 0, 0), o ? String(o.y) : "—", "OPEN"],
      [t("نصيب الوصول المفتوح", "Open share"), o ? pct((o.v / L.v) * 100, 1) : "—", o ? String(o.y) : "—", "OPEN/ALL"],
      [t("مجموعات البيانات", "Datasets"), fmt(val("DATASET", "EGY", L.y) || 0, 0), String(L.y), "DATASET"],
      [t("البرمجيات", "Software"), fmt(val("SOFTWARE", "EGY", L.y) || 0, 0), String(L.y), "SOFTWARE"],
      [t("المنشورات", "Publications"), fmt(val("PUBLICATION", "EGY", L.y) || 0, 0), String(L.y), "PUBLICATION"],
      [t("أكبر مؤسسة", "Largest institution"), fmt(instList("EGY").length ? instList("EGY")[0].n : 0, 0), t("كل السنوات", "all years"), "INST"],
      [t("وسيط التحميلات (عيّنة)", "Median downloads (sample)"), fmt(median(sampDl("EGY")), 1), t("عيّنة", "sample"), "SAMPLE"]
    ];
    return {
      html: tbl([t("الرقم", "Figure"), t("القيمة", "Value"), t("السنة", "Year"), t("المقياس", "Measure")], rows),
      f: "each row recomputed from the snapshot at render time\nrecords = " + fmt(L.v, 0),
      as: t("الجدول ده ملخص، والرقم فيه بيتبني من نفس اللقطة زي باقي التحليلات. أي رقم هنا ليه تحليل كامل فوق.",
            "This table is a summary, and its figures are built from the same snapshot as every other analysis. Each number here has a full analysis above."),
      cn: t("عشرة أرقام: " + fmt(L.v, 0) + " سجلاً في " + L.y + "، و" + fmt(total("ALL", "EGY"), 0) + " في اللقطة كلها، ونمو " + (g.cagr === null ? "—" : pct(g.cagr * 100, 1)) + " في السنة، وانفتاح " + (o ? pct((o.v / L.v) * 100, 1) : "—") + ". الصورة: حضور كبير وسريع، مفتوح تقريباً بالكامل، لكن أغلب محتواه منشورات مش بيانات.",
            "Ten numbers: " + fmt(L.v, 0) + " records in " + L.y + ", " + fmt(total("ALL", "EGY"), 0) + " across the snapshot, growth of " + (g.cagr === null ? "—" : pct(g.cagr * 100, 1)) + " a year, and openness of " + (o ? pct((o.v / L.v) * 100, 1) : "—") + ". The picture: a large, fast, almost fully open presence whose content is mostly publications rather than data.")
    };
  }});
