/* ============================================================================
   Part 4c: analyses — section 3, open access (19–27)
   ========================================================================== */
sec("open", "الوصول المفتوح", "Open access");

ana({ sec: "open", ms: ["OPEN", "ALL"],
  t: ["كام سجل مصري متاح للجميع؟", "How many Egyptian records are open to everyone?"],
  s: ["السجلات المفتوحة، ونصيبها من كل السجلات، في آخر سنة.", "Open records, and their share of all records, in the latest year."],
  ex: { what: ["بياخد السجلات المفتوحة في آخر سنة ويقسمها على كل السجلات في نفس السنة.",
               "It takes the open records in the latest year and divides them by all records in the same year."],
        ana: ["زي ما تعد كام باب في المبنى مفتوح لكام باب مقفول: النسبة بتقول كام تقدر تدخله من غير إذن.",
              "Like counting how many doors in a building are open against how many are locked: the ratio says how much you can enter without asking."],
        why: ["ده الرقم اللي بيحدد إذا كان المستودع فعلاً «مفتوح» ولا مجرد فهرس. الحضور المقفول بيبان في الأعداد ومش بيبان في الاستخدام.",
              "This is the figure that decides whether a repository is genuinely open or just an index. A locked presence shows up in counts but not in use."] },
  run: function () {
    var L = latest("ALL", "EGY"), o = latest("OPEN", "EGY");
    if (!L || !o) return { html: note(t("لا توجد بيانات.", "No data.")) };
    var sh = (o.v / L.v) * 100;
    var closed = L.v - o.v;
    return {
      html: figs([[t("سجلات مفتوحة", "Open records"), fmt(o.v, 0), t("سجل", "records"), "OPEN · " + o.y],
                  [t("كل السجلات", "All records"), fmt(L.v, 0), t("سجل", "records"), "ALL · " + L.y],
                  [t("النصيب المفتوح", "Open share"), pct(sh, 1), "", o.y],
                  [t("غير مفتوح", "Not open"), fmt(closed, 0), t("سجل", "records"), t("محسوب بالطرح", "by subtraction")]]),
      f: "open share = OPEN(" + o.y + ") / ALL(" + L.y + ") × 100 = " + fmt(o.v, 0) + " / " + fmt(L.v, 0) + " = " + sh.toFixed(2) + "%\nnot open = " + fmt(L.v, 0) + " − " + fmt(o.v, 0) + " = " + fmt(closed, 0),
      as: t("«مفتوح» هنا معناه إن المودِع خلا الملفات قابلة للتحميل. مش معناه إن الترخيص يسمح باستخدام تجاري — الترخيص حاجة تانية خالص.",
            "“Open” here means the depositor made the files downloadable. It does not mean the licence allows commercial use — that is a separate thing entirely."),
      cn: t("من " + fmt(L.v, 0) + " سجلاً مصرياً في " + L.y + "، " + fmt(o.v, 0) + " مفتوح (" + pct(sh, 1) + ") و" + fmt(closed, 0) + " مش مفتوح. النسبة دي عالية جداً مقارنة بمستودعات تانية، والتحليل اللي بعده بيقول هل ده تغير ولا حال ثابت.",
            "Of " + fmt(L.v, 0) + " Egyptian records in " + L.y + ", " + fmt(o.v, 0) + " are open (" + pct(sh, 1) + ") and " + fmt(closed, 0) + " are not. That is a very high share against other repositories, and the next analysis asks whether it moved or stood still.")
    };
  }});

ana({ sec: "open", ms: ["OPEN"],
  t: ["هل الانفتاح اتغير؟", "Did openness change?"],
  s: ["النصيب المفتوح في أول سنة وآخر سنة، والفرق بالنقاط.", "The open share in the first and last year, and the difference in points."],
  ex: { what: ["بيحسب النصيب المفتوح في 2013 وفي آخر سنة، ويطرح الاتنين.",
               "It computes the open share in 2013 and in the latest year, then subtracts."],
        ana: ["زي ما تقيس حرارة يومين وتقول الفرق بكام درجة، مش بكام في المية.",
              "Like measuring two days' temperatures and giving the difference in degrees, not in percent."],
        why: ["النسبة المئوية للفرق مضللة لما الرقم قريب من 100: الفرق بين 95% و97% نقطتين، مش ضعف.",
              "A percentage difference misleads when the figure is near 100: the gap between 95% and 97% is two points, not double."] },
  run: function () {
    var a = earliest("OPEN", "EGY", 2013), L = latest("OPEN", "EGY");
    var A = earliest("ALL", "EGY", 2013), Lall = latest("ALL", "EGY");
    if (!a || !L || !A || !Lall) return { html: note(t("لا توجد بيانات.", "Not enough data.")) };
    var s0 = (a.v / A.v) * 100, s1 = (L.v / Lall.v) * 100;
    return {
      html: figs([[t("النصيب " + a.y, "Share " + a.y), pct(s0, 1), "", fmt(a.v, 0) + " / " + fmt(A.v, 0)],
                  [t("النصيب " + L.y, "Share " + L.y), pct(s1, 1), "", fmt(L.v, 0) + " / " + fmt(Lall.v, 0)],
                  [t("الفرق", "Change"), pctp(s1 - s0, 1), "", a.y + "→" + L.y],
                  [t("عدد السنين", "Years"), String(L.y - a.y), t("سنة", "years"), "—"]]),
      f: "share(y) = OPEN(y) / ALL(y) × 100\n" + a.y + ": " + a.v + " / " + A.v + " = " + s0.toFixed(2) + "%\n" + L.y + ": " + L.v + " / " + Lall.v + " = " + s1.toFixed(2) + "%\nchange = " + (s1 - s0).toFixed(2) + " pp",
      as: t("سنتان طرفيتان، مش اتجاه كامل. ممكن يكون فيه صعود ونزول في النص مش ظاهر هنا.",
            "Two end years, not a full trend. There could be rises and falls in between that are not visible here."),
      cn: t("النصيب المفتوح اتحرك من " + pct(s0, 1) + " في " + a.y + " لـ" + pct(s1, 1) + " في " + L.y + "، يعني " + pctp(s1 - s0, 1) + ". " + (Math.abs(s1 - s0) < 2 ? "الحركة صغيرة: الانفتاح حالة ثابتة في المستودع ده، مش حملة اتعملت في سنة." : "الحركة معتبرة: فيه تغير حقيقي في سياسة الإيداع أو في نوع المواد المودعة."),
            "The open share moved from " + pct(s0, 1) + " in " + a.y + " to " + pct(s1, 1) + " in " + L.y + ", " + pctp(s1 - s0, 1) + ". " + (Math.abs(s1 - s0) < 2 ? "That is a small move: openness is a standing condition of this repository, not a one-year campaign." : "That is a material move: a real change in deposit policy or in the kind of material deposited."))
    };
  }});

ana({ sec: "open", ms: ["OPEN"],
  t: ["ترتيب مصر في الانفتاح", "Egypt's rank on openness"],
  s: ["النصيب المفتوح لكل دولة، مرتب.", "The open share for every country, ranked."],
  ex: { what: ["بيحسب النصيب المفتوح لكل دولة في آخر سنة عندها، ويرتبهم من الأعلى للأقل.",
               "It computes each country's open share at its latest year and ranks them high to low."],
        ana: ["زي ترتيب فصول المدرسة في نسبة الحضور: الرقم بيقول الالتزام، مش مستوى الدراسة.",
              "Like ranking school classes by attendance: the number says commitment, not academic level."],
        why: ["الانفتاح سياسة وليس إنجاز بحثي. الفرق بين الدول بيقول سياسات مختلفة، مش بحث أفضل.",
              "Openness is a policy, not a research achievement. Differences between countries reflect different policies, not better research."] },
  run: function () {
    var rows = CTC.map(function (c) {
      var L = latest("ALL", c), o = latest("OPEN", c);
      if (!L || !o) return null;
      return { c: c, sh: (o.v / L.v) * 100, o: o.v, t: L.v, y: L.y };
    }).filter(Boolean).sort(function (a, b) { return b.sh - a.sh; });
    if (!rows.length) return { html: note(t("لا توجد بيانات.", "No data.")) };
    var rank = 1; rows.forEach(function (r, i) { if (r.c === "EGY") rank = i + 1; });
    var eg = rows[rank - 1];
    return {
      html: tbl([t("الدولة", "Country"), t("مفتوح", "Open"), t("كل السجلات", "All records"), t("النصيب", "Share"), t("السنة", "Year")],
        rows.map(function (r) { return ["<b>" + esc(cname(r.c)) + "</b>", fmt(r.o, 0), fmt(r.t, 0), pct(r.sh, 1), String(r.y)]; })),
      f: "share(c) = OPEN(c, latest) / ALL(c, latest) × 100\nrank by share, high→low",
      as: t("كل دولة بسنتها. النسبة بتتأثر بنوع المواد: الأرشيف الورقي القديم غالباً مقفول، والبيانات الحديثة غالباً مفتوحة.",
            "Each country at its own year. The share depends on material type: older paper archives are often closed, newer data often open."),
      cn: t("مصر في المرتبة " + rank + " من " + rows.length + " بنصيب مفتوح " + pct(eg.sh, 1) + "، مقابل أعلى " + cname(rows[0].c) + " (" + pct(rows[0].sh, 1) + ") وأقل " + cname(rows[rows.length - 1].c) + " (" + pct(rows[rows.length - 1].sh, 1) + "). الفرق بين الدول مش في جهد البحث، لكن في سياسة الإيداع.",
            "Egypt ranks " + rank + " of " + rows.length + " with an open share of " + pct(eg.sh, 1) + ", against the highest " + cname(rows[0].c) + " (" + pct(rows[0].sh, 1) + ") and the lowest " + cname(rows[rows.length - 1].c) + " (" + pct(rows[rows.length - 1].sh, 1) + "). The difference is deposit policy, not research effort.")
    };
  }});

ana({ sec: "open", ms: ["CLOSED"],
  t: ["السجلات غير المفتوحة", "The records that are not open"],
  s: ["العدد المحسوب بالطرح، ونصيبه، والفرق عن الدول.", "The count by subtraction, its share, and the gap to other countries."],
  ex: { what: ["بيطرح المفتوح من الكل، ويطلع عدد ونسبة السجلات اللي مش متاحة للتحميل.",
               "It subtracts open from all, giving the count and share of records not downloadable."],
        ana: ["زي ما تعد الأدراج المقفولة في مكتبة: موجودة، لكن محتاج مفتاح.",
              "Like counting the locked drawers in a library: they exist, but you need a key."],
        why: ["الرقم ده هو اللي بيحدد إذا كان المستودع مصدر متاح ولا مجرد سجل ببليوغرافي.",
              "This figure decides whether the repository is an available source or only a bibliographic register."] },
  run: function () {
    var L = latest("ALL", "EGY"), c = latest("CLOSED", "EGY");
    if (!L || !c) return { html: note(t("لا توجد بيانات.", "No data.")) };
    var sh = (c.v / L.v) * 100;
    var rows = CTC.map(function (k) {
      var A = latest("ALL", k), C2 = latest("CLOSED", k);
      return (A && C2) ? { c: k, v: C2.v, sh: (C2.v / A.v) * 100, y: A.y } : null;
    }).filter(Boolean).sort(function (a, b) { return b.sh - a.sh; });
    return {
      html: figs([[t("غير مفتوح في مصر", "Not open in Egypt"), fmt(c.v, 0), t("سجل", "records"), "CLOSED · " + c.y],
                  [t("نصيبه", "Its share"), pct(sh, 1), "", "—"],
                  [t("أعلى نصيب بين الثماني", "Highest share of the eight"), pct(rows[0].sh, 1), "", cname(rows[0].c) + " · " + rows[0].y],
                  [t("أقل نصيب", "Lowest share"), pct(rows[rows.length - 1].sh, 1), "", cname(rows[rows.length - 1].c) + " · " + rows[rows.length - 1].y]]),
      f: "CLOSED(y) = ALL(y) − OPEN(y) = " + fmt(L.v, 0) + " − " + fmt(L.v - c.v, 0) + " = " + fmt(c.v, 0),
      as: t("الطرح بيفترض إن كل سجل إما مفتوح أو لأ، وده صحيح في تصنيف زينودو. السجلات المقيّدة (restricted) داخلة في «غير مفتوح».",
            "The subtraction assumes every record is either open or not, which matches Zenodo's classification. Restricted records fall inside “not open”."),
      cn: t("السجلات غير المفتوحة لمصر " + fmt(c.v, 0) + " (" + pct(sh, 1) + "). أعلى نسبة بين الثماني عند " + cname(rows[0].c) + " (" + pct(rows[0].sh, 1) + "). الفرق بين 3% و" + pct(rows[0].sh, 0) + " هو الفرق بين مستودع مفتوح فعلاً وأرشيف ببليوغرافي.",
            "Egypt's non-open records are " + fmt(c.v, 0) + " (" + pct(sh, 1) + "). The highest share of the eight is " + cname(rows[0].c) + " at " + pct(rows[0].sh, 1) + ". The difference between 3% and " + pct(rows[0].sh, 0) + " is the difference between a genuinely open repository and a bibliographic archive.")
    };
  }});

ana({ sec: "open", ms: ["OPEN", "ALL"],
  t: ["مين بينمو أسرع: المفتوح ولا الكل؟", "Which grows faster: open or all?"],
  s: ["معدل نمو السجلات المفتوحة مقابل معدل نمو كل السجلات.", "The growth rate of open records against that of all records."],
  ex: { what: ["بيحسب معدل نمو السجلات المفتوحة ومعدل نمو كل السجلات من 2013، ويقارنهم.",
               "It computes the growth rate of open records and of all records from 2013, then compares them."],
        ana: ["زي ما تقارن سرعة قسم معين بسرعة المحل كله: لو القسم أسرع، مركزه بيكبر.",
              "Like comparing one department's speed with the whole shop's: if the department is faster, its weight grows."],
        why: ["لو الكل بينمو أسرع من المفتوح، معناها إن النمو الجديد بيجي مقفول، والنسبة هتنزل مع الوقت.",
              "If all records grow faster than open ones, new growth is arriving closed and the share will fall over time."] },
  run: function () {
    var go = chg("OPEN", "EGY", 2013, 9999), ga = chg("ALL", "EGY", 2013, 9999);
    if (!go.ok || !ga.ok || go.cagr === null || ga.cagr === null) return { html: note(t("لا توجد بيانات كافية.", "Not enough data.")) };
    return {
      html: figs([[t("نمو المفتوح", "Open growth"), pct(go.cagr * 100, 1), t("في السنة", "per year"), "OPEN · " + go.y0 + "→" + go.y1],
                  [t("نمو الكل", "All growth"), pct(ga.cagr * 100, 1), t("في السنة", "per year"), "ALL · " + ga.y0 + "→" + ga.y1],
                  [t("الفرق", "Difference"), pctp((go.cagr - ga.cagr) * 100, 1), "", t("نقطة في السنة", "points a year")],
                  [t("الحصيلة", "Reading"), go.cagr > ga.cagr ? t("المفتوح بيكسب", "open is winning") : t("المقفول بيكسب", "closed is winning"), "", "—"]]),
      f: "CAGR_open = " + (go.cagr * 100).toFixed(2) + "%   CAGR_all = " + (ga.cagr * 100).toFixed(2) + "%\ndifference = " + ((go.cagr - ga.cagr) * 100).toFixed(2) + " pp per year",
      as: t("الاتنين محسوبين من نفس المصدر ونفس الفترة، فالمقارنة عادلة. لكن نسبة الوصول المفتوح قريبة من السقف، فمساحة نموها أصغر بالطبيعة.",
            "Both come from the same source over the same period, so the comparison is fair. But the open share is near its ceiling, so it has less room to grow by nature."),
      cn: t("السجلات المفتوحة بتنمو " + pct(go.cagr * 100, 1) + " في السنة، وكل السجلات بتنمو " + pct(ga.cagr * 100, 1) + ". " + (go.cagr > ga.cagr ? "المفتوح أسرع، فالنسبة هتفضل قريبة من 100%." : "الكل أسرع، فالنسبة ممكن تنزل شوية، لكن من مستوى عالي أصلاً."),
            "Open records grow " + pct(go.cagr * 100, 1) + " a year and all records " + pct(ga.cagr * 100, 1) + ". " + (go.cagr > ga.cagr ? "Open is faster, so the share will stay near 100%." : "All is faster, so the share may dip a little, but from an already high level."))
    };
  }});

ana({ sec: "open", ms: ["OPEN"],
  t: ["كل الدول: حركة الانفتاح", "All countries: the openness move"],
  s: ["النصيب المفتوح في 2013 وآخر سنة لكل دولة، والفرق.", "Each country's open share in 2013 and its latest year, and the change."],
  ex: { what: ["بيحسب النصيب المفتوح في سنتين لكل دولة، ويطلع الفرق عشان المقارنة تبقى على نفس المقياس.",
               "It computes each country's open share in two years and takes the difference, so the comparison is on one scale."],
        ana: ["زي ما تقارن تحسّن كل طالب من أول السنة لآخرها، مش الدرجة النهائية بس.",
              "Like comparing each student's improvement from the start of the year, not only the final mark."],
        why: ["دولة عندها 99% ماعندهاش مساحة تتحسن، ودولة عندها 60% عندها مساحة كبيرة. الفرق بيقول مين اتحرك.",
              "A country at 99% has no room to improve, one at 60% has plenty. The change says who moved."] },
  run: function () {
    var rows = CTC.map(function (c) {
      var A0 = earliest("ALL", c, 2013), O0 = earliest("OPEN", c, 2013), A1 = latest("ALL", c), O1 = latest("OPEN", c);
      if (!A0 || !O0 || !A1 || !O1) return null;
      var s0 = (O0.v / A0.v) * 100, s1 = (O1.v / A1.v) * 100;
      return { c: c, s0: s0, s1: s1, d: s1 - s0, y1: A1.y };
    }).filter(Boolean).sort(function (a, b) { return b.d - a.d; });
    if (!rows.length) return { html: note(t("لا توجد بيانات.", "No data.")) };
    return {
      html: tbl([t("الدولة", "Country"), t("2013", "2013"), t("آخر سنة", "Latest"), t("التغير", "Change")],
        rows.map(function (r) { return ["<b>" + esc(cname(r.c)) + "</b>", pct(r.s0, 1), pct(r.s1, 1) + " (" + r.y1 + ")", pctp(r.d, 1)]; })),
      f: "change = share(latest) − share(2013), in percentage points",
      as: t("الفرق بالنقاط مش بالنسبة: من 90% لـ95% فرق 5 نقاط، ومش تحسّن 5.5%.",
            "The change is in points, not percent: 90% to 95% is five points, not a 5.5% improvement."),
      cn: t("أكبر تحسّن عند " + cname(rows[0].c) + " (" + pctp(rows[0].d, 1) + ")، وأكبر تراجع عند " + cname(rows[rows.length - 1].c) + " (" + pctp(rows[rows.length - 1].d, 1) + "). الحركة صغيرة في كل الدول لأن النسب أصلاً عالية، فالانفتاح في المستودع ده هو القاعدة مش الاستثناء.",
            "The largest gain is " + cname(rows[0].c) + " (" + pctp(rows[0].d, 1) + ") and the largest fall " + cname(rows[rows.length - 1].c) + " (" + pctp(rows[rows.length - 1].d, 1) + "). Movement is small everywhere because the shares start high, so openness here is the rule, not the exception.")
    };
  }});

ana({ sec: "open", ms: ["OPEN"],
  t: ["لو مصر وصلت نسبة أعلى دولة", "If Egypt matched the most open country"],
  s: ["حساب بديل: كام سجل مفتوح زيادة لو النسبة بقت زي الأعلى.", "A counterfactual: how many more open records if the share matched the highest."],
  ex: { what: ["بياخد أعلى نسبة انفتاح بين الدول ويطبّقها على سجلات مصر في آخر سنة، ويطرح الواقع.",
               "It takes the highest open share among the countries, applies it to Egypt's records in the latest year, and subtracts reality."],
        ana: ["زي ما تسأل: لو كل باب في المبنى اتفتح زي الطابق الأول، كام باب زيادة؟",
              "Like asking: if every door in the building were opened like the first floor, how many more doors would that be?"],
        why: ["بيحوّل فرق النسبة لحاجة محسوسة: عدد سجلات، مش رقم في المية.",
              "It turns a share difference into something tangible: a number of records, not a percentage."] },
  run: function () {
    var rows = CTC.map(function (c) {
      var L = latest("ALL", c), o = latest("OPEN", c);
      return (L && o) ? { c: c, sh: (o.v / L.v) * 100, y: L.y } : null;
    }).filter(Boolean).sort(function (a, b) { return b.sh - a.sh; });
    var L = latest("ALL", "EGY"), o = latest("OPEN", "EGY");
    if (!rows.length || !L || !o) return { html: note(t("لا توجد بيانات.", "No data.")) };
    var best = rows[0], cur = (o.v / L.v) * 100;
    var wouldBe = Math.round(L.v * (best.sh / 100));
    return {
      html: figs([[t("الواقع", "Actual"), fmt(o.v, 0), t("سجل مفتوح", "open records"), pct(cur, 1)],
                  [t("لو النسبة زي " + cname(best.c), "If the share matched " + cname(best.c)), fmt(wouldBe, 0), t("سجل", "records"), pct(best.sh, 1)],
                  [t("الفرق", "Difference"), sgn(wouldBe - o.v, 0), t("سجل", "records"), "—"]]),
      f: "counterfactual = ALL(" + L.y + ") × share(" + cname(best.c) + ") = " + fmt(L.v, 0) + " × " + (best.sh / 100).toFixed(4) + " = " + fmt(wouldBe, 0) + "\ndifference = " + fmt(wouldBe, 0) + " − " + fmt(o.v, 0) + " = " + fmt(wouldBe - o.v, 0),
      as: t("ده حساب افتراضي، مش توصية. كمان بيطرح إن سجلات مصر كلها ممكن تبقى مفتوحة، وده مش واقعي لأن فيه سجلات مقفولة لأسباب حقوق ملكية أو بيانات شخصية.",
            "This is a counterfactual, not a recommendation. It also assumes all Egyptian records could be open, which is unrealistic: some are closed for copyright or personal-data reasons."),
      cn: t("لو مصر بقت بنفس نسبة " + cname(best.c) + " (" + pct(best.sh, 1) + ")، كان عندها " + fmt(wouldBe, 0) + " سجلاً مفتوحاً بدل " + fmt(o.v, 0) + "، أي " + sgn(wouldBe - o.v, 0) + " سجلاً. الفرق صغير لأن مصر أصلاً قريبة من السقف، واللي بيفرق فعلاً هو نوع السجلات المفتوحة مش عددها.",
            "If Egypt reached " + cname(best.c) + "'s share (" + pct(best.sh, 1) + "), it would have " + fmt(wouldBe, 0) + " open records instead of " + fmt(o.v, 0) + ", a difference of " + sgn(wouldBe - o.v, 0) + ". The gap is small because Egypt is already near the ceiling, and what matters is the kind of open records, not their count.")
    };
  }});

ana({ sec: "open", ms: ["OPEN", "GLOBAL"],
  t: ["مصر مقابل كل زينودو في الانفتاح", "Egypt against all of Zenodo on openness"],
  s: ["النصيب المفتوح لمصر مقابل النصيب المفتوح لكل السجلات في نفس السنة.", "Egypt's open share against the open share of all records in the same year."],
  ex: { what: ["بيحسب نسبة السجلات المفتوحة عالمياً في السنة، ويقارنها بنسبة مصر.",
               "It computes the worldwide open share for the year and compares it with Egypt's."],
        ana: ["زي ما تقارن نسبة المتاح في فرع واحد بنسبة المتاح في السلسلة كلها.",
              "Like comparing one branch's availability with the whole chain's."],
        why: ["لو مصر أعلى من العالم، فده أثر سياسة محلية؛ ولو أقل، فده مؤشر على مشكلة في الوصول.",
              "If Egypt is above the world, that is the effect of a local policy; if below, it points to an access problem."] },
  run: function () {
    var L = latest("ALL", "EGY"), o = latest("OPEN", "EGY");
    if (!L || !o || !GLOB.OPEN || GLOB.OPEN[L.y] === undefined) return { html: note(t("لا توجد بيانات كافية.", "Not enough data.")) };
    var eg = (o.v / L.v) * 100, gl = (GLOB.OPEN[L.y] / GLOB.ALL[L.y]) * 100;
    return {
      html: figs([[t("مصر", "Egypt"), pct(eg, 1), "", fmt(o.v, 0) + " / " + fmt(L.v, 0) + " · " + L.y],
                  [t("كل زينودو", "All of Zenodo"), pct(gl, 1), "", fmt(GLOB.OPEN[L.y], 0) + " / " + fmt(GLOB.ALL[L.y], 0) + " · " + L.y],
                  [t("الفرق", "Difference"), pctp(eg - gl, 1), "", eg > gl ? t("مصر أعلى", "Egypt higher") : t("مصر أقل", "Egypt lower")]]),
      f: "Egypt = " + o.v + " / " + L.v + " = " + eg.toFixed(2) + "%\nWorld = " + GLOB.OPEN[L.y] + " / " + GLOB.ALL[L.y] + " = " + gl.toFixed(2) + "%\ndifference = " + (eg - gl).toFixed(2) + " pp",
      as: t("المقام العالمي بيشمل كل السجلات، وفيه سجلات قديمة كتير مقفولة، فالمقارنة بتقيس سياسة الإيداع السائدة في كل مكان مش جودة البحث.",
            "The world denominator includes every record, many of them old and closed, so the comparison measures prevailing deposit policy everywhere, not research quality."),
      cn: t("مصر عندها " + pct(eg, 1) + " مقابل " + pct(gl, 1) + " لكل زينودو، يعني " + pctp(eg - gl, 1) + ". الفرق ده بيقول إن الانفتاح في مصر مش استثناء عالمي، لكنه جزء من قاعدة عامة في المستودع.",
            "Egypt sits at " + pct(eg, 1) + " against " + pct(gl, 1) + " for all of Zenodo, a difference of " + pctp(eg - gl, 1) + ". That says Egyptian openness is not a world exception but part of the repository's general rule.")
    };
  }});

ana({ sec: "open", ms: ["ALL", "OPEN"],
  t: ["الحجم والانفتاح: فيه علاقة؟", "Size and openness: is there a relation?"],
  s: ["ارتباط بين عدد سجلات الدولة ونصيبها المفتوح.", "The correlation between a country's record count and its open share."],
  ex: { what: ["بيحسب معامل ارتباط بين حجم الدولة ونسبة انفتاحها، على ثماني نقاط فقط.",
               "It computes a correlation coefficient between country size and open share, on only eight points."],
        ana: ["زي ما تسأل: المحلات الكبيرة بتبقى أفتح ولا أقفل؟ بثماني محلات بس، الإجابة ضعيفة مهما كان الرقم.",
              "Like asking whether bigger shops stay open later: with only eight shops, the answer is weak whatever the number."],
        why: ["عشان تعرف إن الارتباط على نقاط قليلة مش دليل، وماتبنِش عليه قرار.",
              "So you know a correlation on few points is not evidence, and you do not build a decision on it."] },
  run: function () {
    var pairs = [], rows = [];
    CTC.forEach(function (c) {
      var L = latest("ALL", c), o = latest("OPEN", c);
      if (!L || !o) return;
      pairs.push([L.v, (o.v / L.v) * 100]);
      rows.push({ c: c, v: L.v, sh: (o.v / L.v) * 100 });
    });
    var r = pearson(pairs);
    if (r === null) return { html: note(t("لا توجد نقاط كافية.", "Not enough points.")) };
    return {
      html: tbl([t("الدولة", "Country"), t("السجلات", "Records"), t("النصيب المفتوح", "Open share")],
        rows.sort(function (a, b) { return b.v - a.v; }).map(function (x) {
          return ["<b>" + esc(cname(x.c)) + "</b>", fmt(x.v, 0), pct(x.sh, 1)];
        })) + figs([[t("معامل الارتباط", "Correlation"), fmt(r, 3), "", "Pearson r"],
                    [t("عدد النقاط", "Points"), String(pairs.length), t("دولة", "countries"), "—"]]),
      f: "r = Pearson correlation of (ALL, open share) over " + pairs.length + " countries = " + r.toFixed(3),
      as: t("ارتباط مش سببية، وعلى ثماني نقاط ممكن رقم كبير يطلع من الصدفة. مفيش هنا أي استنتاج عن سبب.",
            "Correlation is not causation, and on eight points a large figure can arise by chance. Nothing here infers a cause."),
      cn: t("الارتباط " + fmt(r, 2) + " على " + pairs.length + " دول. " + (Math.abs(r) > 0.6 ? "الرقم كبير، لكن عدد النقاط صغير جداً فالاعتماد عليه غلط." : "الرقم قريب من الصفر، يعني مفيش علاقة واضحة بين حجم الدولة وانفتاحها.") + " المهم إن الاتنين بيتقاسوا من نفس المصدر، فالاختلاف مش في البيانات.",
            "The correlation is " + fmt(r, 2) + " over " + pairs.length + " countries. " + (Math.abs(r) > 0.6 ? "That is large, but the number of points is tiny, so relying on it would be wrong." : "It is near zero, meaning no clear relation between size and openness.") + " Both come from the same source, so the difference is not in the data.")
    };
  }});
