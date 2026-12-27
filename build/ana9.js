/* ============================================================================
   Part 9: added analyses — auditing the snapshot, and cross-readings
   ========================================================================== */
sec("audit", "تدقيق اللقطة", "Auditing the snapshot");

ana({ sec: "audit", ms: ["ALL"],
  t: ["الإجمالي مقابل مجموع السنوات", "The all-years total against the sum of the years"],
  s: ["الفرق بين الرقم الكلي المنشور ومجموع الأرقام السنوية، لكل دولة.", "The gap between the published all-years total and the sum of the yearly numbers, for every country."],
  ex: { what: ["بيقارن الرقم الكلي اللي رجّعه الاستعلام بلا فلتر سنة، بمجموع الأرقام السنوية لنفس الدولة.",
               "It compares the total returned by a query with no year filter against the sum of that country's yearly numbers."],
        ana: ["زي ما تجمع فواتير سنة وتلاقيها أقل من إجمالي كشف الحساب: فيه حركات بلا تاريخ أو بتاريخ بره الفترة.",
              "Like adding up a year's invoices and finding less than the statement total: some entries have no date or a date outside the period."],
        why: ["الفرق ده مش خطأ حسابي، هو عدد السجلات اللي مالهاش تاريخ نشر داخل الفترة. لازم يظهر عشان أي مجموع يبقى مفهوم.",
              "The gap is not an arithmetic error: it is the records with no publication date inside the period. It has to be shown so any total is understood."] },
  run: function () {
    var rows = [], sumGap = 0;
    CTC.forEach(function (c) {
      var t0 = TOT[c] && TOT[c].ALL;
      if (t0 === undefined) return;
      var s = sumY("ALL", c, META.span[0], META.span[1]);
      rows.push({ c: c, t: t0, s: s, g: t0 - s });
      sumGap += t0 - s;
    });
    if (!rows.length) return { html: note(t("الإجماليات مش في اللقطة.", "The totals are not in the snapshot.")) };
    rows.sort(function (a, b) { return b.g - a.g; });
    return {
      html: tbl([t("الدولة", "Country"), t("الإجمالي", "Total"), t("مجموع السنوات", "Sum of years"), t("الفرق", "Gap"), t("نصيبه", "Share of total")],
        rows.map(function (r) {
          return ["<b>" + esc(cname(r.c)) + "</b>", fmt(r.t, 0), fmt(r.s, 0), { html: sgn(r.g, 0), cls: "num" }, pct((r.g / r.t) * 100, 2)];
        })),
      f: "gap = ALL(" + t("كل السنوات", "all years") + ") − Σ ALL(y), y = " + META.span[0] + "…" + META.span[1] + "\n" + rows.slice(0, 3).map(function (r) { return cname(r.c) + ": " + fmt(r.t, 0) + " − " + fmt(r.s, 0) + " = " + r.g; }).join("\n"),
      as: t("الاستعلام الكلي مابيفلترش على سنة، فبيرجّع كل السجلات المطابقة للانتماء. المجموع السنوي بيغطي " + META.span[0] + "–" + META.span[1] + " بس، فالفرق هو سجلات بلا تاريخ نشر أو بتاريخ خارج الفترة.",
            "The all-years query has no year filter, so it returns every record matching the affiliation. The yearly sum covers " + META.span[0] + "–" + META.span[1] + " only, so the gap is records with no publication date or a date outside that range."),
      cn: t("مجموع الفروق " + fmt(sumGap, 0) + " سجل، وأكبرها " + cname(rows[0].c) + " بـ" + fmt(rows[0].g, 0) + " (" + pct((rows[0].g / rows[0].t) * 100, 2) + " من إجماليها). الرقم بيقول إن فيه سجلات موجودة في الإجمالي ومش في أي سنة: أي قراءة سنوية بتشيلها، وأي قراءة كلية بتشملها.",
            "The gaps add up to " + fmt(sumGap, 0) + " records, the largest being " + cname(rows[0].c) + " at " + fmt(rows[0].g, 0) + " (" + pct((rows[0].g / rows[0].t) * 100, 2) + " of its total). The figure says some records sit in the total and in no year: a yearly reading drops them, an all-years reading keeps them.")
    };
  }});

ana({ sec: "audit", ms: ["OPEN", "ALL"],
  t: ["هل المفتوح أكبر من الكل في أي سنة؟", "Does open ever exceed all in any year?"],
  s: ["فحص كل خلية: عدد السنوات اللي فيها المفتوح أكبر من الإجمالي، وهي حالة مستحيلة.", "A check of every cell: how many years have open above all, which cannot happen."],
  ex: { what: ["بيلف على كل دولة وكل سنة ويقارن السجلات المفتوحة بالإجمالي، ويعد الحالات المستحيلة.",
               "It walks every country and year, compares open records with the total, and counts the impossible cases."],
        ana: ["زي ما تعد الفواكه وتلاقي التفاح أكتر من كل الفواكه: علامة إن العد اتكرر أو اتلغى منه حاجة.",
              "Like counting fruit and finding more apples than all fruit: a sign of double counting or a missing subtraction."],
        why: ["لو الفحص رجّع صفر، فالبيانات متسقة والاشتقاق (الكل − المفتوح) سليم. لو رجّع حالات، فالأرقام مش قابلة للاستخدام قبل التصحيح.",
              "A zero result means the data is consistent and the derived closed count is sound. Any violation means the numbers cannot be used before correction."] },
  run: function () {
    var bad = [], cells = 0;
    CTC.forEach(function (c) {
      for (var y = META.span[0]; y <= META.span[1]; y++) {
        var a = val("ALL", c, y), o = val("OPEN", c, y);
        if (a === null || o === null) continue;
        cells++;
        if (o > a) bad.push({ c: c, y: y, a: a, o: o });
      }
    });
    return {
      html: figs([[t("خلايا مفحوصة", "Cells checked"), fmt(cells, 0), "", t("دولة × سنة", "country × year")],
                  [t("حالات مستحيلة", "Impossible cases"), fmt(bad.length, 0), "", bad.length ? t("محتاجة تصحيح", "need correcting") : t("مفيش ولا واحدة", "none at all")],
                  [t("أكبر فرق", "Largest excess"), bad.length ? sgn(Math.max.apply(null, bad.map(function (x) { return x.o - x.a; })), 0) : "0", "", t("سجل", "records")],
                  [t("نسبة الخلايا السليمة", "Share of sound cells"), pct(cells ? ((cells - bad.length) / cells) * 100 : 0, 1), "", t("من المفحوص", "of those checked")]]),
      f: "check: OPEN(c, y) ≤ ALL(c, y) " + t("لكل خلية", "for every cell") + "\nviolations = " + bad.length + " / " + cells,
      as: t("الفحص على الخلايا اللي فيها رقمين معاً. الخلية الناقصة مستبعدة لأنها مش قابلة للمقارنة أصلاً.",
            "The check covers cells where both numbers exist. Missing cells are excluded because they cannot be compared at all."),
      cn: t(bad.length === 0 ? "كل " + fmt(cells, 0) + " خلية متسقة: المفتوح مش أكبر من الكل في أي سنة، فالاشتقاق (الكل − المفتوح) سليم ويقدر يتستخدم." : "فيه " + fmt(bad.length, 0) + " خلية المفتوح فيها أكبر من الكل، ودي حالة مستحيلة لازم تتصحح قبل أي استخدام للاشتقاق.",
            bad.length === 0 ? "All " + fmt(cells, 0) + " cells are consistent: open never exceeds all in any year, so the derived closed count is sound and usable." : fmt(bad.length, 0) + " cells have open above all, which cannot happen and must be corrected before the derived count is used.")
    };
  }});

ana({ sec: "audit", ms: ["DATASET", "SOFTWARE", "PUBLICATION", "OTHER", "ALL"],
  t: ["هل الأنواع أكبر من الإجمالي في أي سنة؟", "Do the types ever exceed the total in any year?"],
  s: ["فحص أن مجموع الأنواع لا يتعدى الإجمالي في أي دولة وسنة.", "A check that the types' sum never exceeds the total in any country and year."],
  ex: { what: ["بيجمع الأنواع الأربعة في كل خلية ويقارنها بالإجمالي، ويعد الحالات اللي المجموع فيها أكبر.",
               "It adds the four types in every cell, compares with the total, and counts the cells where the sum is larger."],
        ana: ["زي ما تجمع أقسام ميزانية وتلاقي مجموعها أكبر من الميزانية نفسها: قسم اتحسب مرتين.",
              "Like adding budget lines and finding they exceed the budget: one line was counted twice."],
        why: ["لو المجموع أكبر من الإجمالي، فنوع «أخرى» بيطلع بالسالب، وده رقم مستحيل لازم يتوقف عنده.",
              "If the sum exceeds the total, the \"other\" type turns negative, which is impossible and must be flagged."] },
  run: function () {
    var bad = [], cells = 0, neg = 0;
    CTC.forEach(function (c) {
      for (var y = META.span[0]; y <= META.span[1]; y++) {
        var a = val("ALL", c, y), d = val("DATASET", c, y), s = val("SOFTWARE", c, y), p = val("PUBLICATION", c, y);
        if (a === null || d === null || s === null || p === null) continue;
        cells++;
        if (d + s + p > a) bad.push({ c: c, y: y, sum: d + s + p, a: a });
        if (a - d - s - p < 0) neg++;
      }
    });
    return {
      html: figs([[t("خلايا مفحوصة", "Cells checked"), fmt(cells, 0), "", t("فيها الأنواع الأربعة", "with all four types")],
                  [t("مجموع أكبر من الإجمالي", "Sum above the total"), fmt(bad.length, 0), "", bad.length ? t("محتاجة تصحيح", "need correcting") : t("مفيش", "none")],
                  [t("«أخرى» بالسالب", "Negative \"other\""), fmt(neg, 0), "", t("خلية", "cells")],
                  [t("نسبة السليم", "Sound share"), pct(cells ? ((cells - bad.length) / cells) * 100 : 0, 1), "", t("من المفحوص", "of those checked")]]),
      f: "check: DATASET(c, y) + SOFTWARE(c, y) + PUBLICATION(c, y) ≤ ALL(c, y)\nviolations = " + bad.length + " / " + cells,
      as: t("الأنواع الثلاثة مقاسة باستعلامات مستقلة، فالمجموع ممكن يتعدى الإجمالي لو فيه سجل مصنّف بنوعين أو لو الإجمالي محسوب بفلتر أوسع. الفحص بيظهر ده مش بيصلحه.",
            "The three types come from independent queries, so their sum can exceed the total if a record carries two types or if the total uses a wider filter. The check surfaces this; it does not correct it."),
      cn: t(bad.length === 0 ? "كل الخلايا سليمة: مجموع الأنواع مش أكبر من الإجمالي في أي سنة، فنوع «أخرى» مش بيطلع بالسالب في أي مكان." : "فيه " + fmt(bad.length, 0) + " خلية مجموع الأنواع فيها أكبر من الإجمالي، و" + fmt(neg, 0) + " خلية نوع «أخرى» فيها بالسالب. الأرقام دي محتاجة تصحيح قبل الاستخدام.",
            bad.length === 0 ? "Every cell is sound: the types' sum never exceeds the total, so \"other\" never turns negative anywhere." : fmt(bad.length, 0) + " cells have a type sum above the total and " + fmt(neg, 0) + " cells produce a negative \"other\". Those numbers need correcting before use.")
    };
  }});

ana({ sec: "audit", ms: ["ALL", "GLOBAL"],
  t: ["الانقطاع العالمي سنة 2019", "The global break in 2019"],
  s: ["قفزة وهبوط متتاليان في السلسلة العالمية، وحجم أثرهما على أي اتجاه يمر بهما.", "A jump and a fall in the global series back to back, and how much they distort any trend passing through them."],
  ex: { what: ["بيلاقي أكبر قفزة وأكبر هبوط في السلسلة العالمية، ويشوف هل الاتنين ورا بعض، ويقيس أثرهما.",
               "It finds the largest jump and the largest fall in the global series, checks whether they follow each other, and measures their effect."],
        ana: ["زي ما تلاقي إيصال كبير اتسجل مرتين وبعدها اترجع: الرقم في السنتين مش حقيقي.",
              "Like a large receipt recorded twice and then reversed: the number in both years is not real."],
        why: ["لو الانقطاع حقيقي، فهو حدث في المستودع نفسه. لو مش حقيقي، فأي اتجاه بيحسب عليه غلط. لازم يبان في التحليل.",
              "If the break is real it is an event in the repository itself. If it is not, any trend computed through it is wrong. Either way it has to be visible."] },
  run: function () {
    var ys = [];
    for (var y = META.span[0]; y <= META.span[1]; y++) if (GLOB.ALL && GLOB.ALL[y] !== undefined) ys.push([y, GLOB.ALL[y]]);
    if (ys.length < 4) return { html: note(t("السلسلة العالمية مش في اللقطة.", "The global series is not in the snapshot.")) };
    var ch = [];
    for (var i = 1; i < ys.length; i++) if (ys[i - 1][1] > 0) ch.push({ y: ys[i][0], g: (ys[i][1] / ys[i - 1][1] - 1) * 100, d: ys[i][1] - ys[i - 1][1] });
    var up = ch[0], dn = ch[0];
    ch.forEach(function (x) { if (x.g > up.g) up = x; if (x.g < dn.g) dn = x; });
    var adj = up.y + 1 === dn.y;
    var all = Math.pow(ys[ys.length - 1][1] / ys[0][1], 1 / (ys[ys.length - 1][0] - ys[0][0])) - 1;
    return {
      html: figs([[t("أكبر قفزة", "Largest jump"), pct(up.g, 1), "", String(up.y)],
                  [t("أكبر هبوط", "Largest fall"), pct(dn.g, 1), "", String(dn.y)],
                  [t("ورا بعض؟", "Back to back?"), adj ? t("أيوه", "Yes") : t("لأ", "No"), "", adj ? up.y + " " + t("ثم", "then") + " " + dn.y : "—"],
                  [t("معدل الفترة", "Period rate"), pct(all * 100, 1), t("في السنة", "per year"), t("مركّب على السلسلة كلها", "compound over the whole series")]]),
      f: "jump = (" + fmt(ys[up.y - ys[0][0]][1], 0) + " / " + fmt(ys[up.y - ys[0][0] - 1][1], 0) + " − 1) × 100 = " + up.g.toFixed(1) + "%\nfall = (" + fmt(ys[dn.y - ys[0][0]][1], 0) + " / " + fmt(ys[dn.y - ys[0][0] - 1][1], 0) + " − 1) × 100 = " + dn.g.toFixed(1) + "%",
      as: t("الرقمين من نفس المصدر ونفس طريقة العد. اللقطة لوحدها مابتفهمش السبب: قفزة زي دي ممكن تكون دفعة إيداع ضخمة، أو تغيير في طريقة العد، أو سجلات مكرّرة. التحليل بيثبت الانقطاع مش تفسيره.",
            "Both numbers come from the same source and counting rule. The snapshot alone does not explain the cause: a jump this size could be one huge deposit, a change in counting, or duplicated records. The analysis establishes the break, not its cause."),
      cn: t("السلسلة العالمية فيها قفزة " + pct(up.g, 1) + " سنة " + up.y + " وهبوط " + pct(dn.g, 1) + " سنة " + dn.y + (adj ? "، أي حركة ذهاب وعودة في سنتين ورا بعض" : "") + ". معدل الفترة كلها " + pct(all * 100, 1) + " في السنة، وهو رقم بيتأثر بحركة واحدة غريبة: لازم يتقرأ مع الانقطاع مش بدونه.",
            "The global series jumps " + pct(up.g, 1) + " in " + up.y + " and falls " + pct(dn.g, 1) + " in " + dn.y + (adj ? ", a round trip in two consecutive years" : "") + ". The period rate is " + pct(all * 100, 1) + " a year, a figure shaped by one strange move: it has to be read with the break, not without it.")
    };
  }});

ana({ sec: "audit", ms: ["ALL", "GLOBAL"],
  t: ["النمو العالمي مع 2019 وبدونها", "Global growth with and without 2019"],
  s: ["المعدل المركّب للسلسلة العالمية كاملة، ثم بعد استبعاد سنة الانقطاع.", "The compound rate for the whole global series, then after excluding the break year."],
  ex: { what: ["بيحسب معدل النمو على كل السنوات، وبعدين يشيل سنة القفزة من الحساب ويعيد، ويقارن الرقمين.",
               "It computes the growth rate over all years, then removes the jump year and recomputes, and compares the two."],
        ana: ["زي ما تحسب متوسط درجاتك مرة بمشاجبة واحدة ومرة بدونها: الرقم بيبان حقيقته لما تشيل الشاذ.",
              "Like computing your average grade with one fight and then without it: the real figure shows once the outlier is removed."],
        why: ["لو الرقمين مختلفين بكتير، فأي استنتاج على المعدل الكلي بيتوقف على سنة واحدة، وده خطر.",
              "If the two differ a lot, any conclusion from the overall rate rests on one year, which is a risk."] },
  run: function () {
    var ys = [];
    for (var y = META.span[0]; y <= META.span[1]; y++) if (GLOB.ALL && GLOB.ALL[y] !== undefined) ys.push([y, GLOB.ALL[y]]);
    if (ys.length < 6) return { html: note(t("السلسلة العالمية مش في اللقطة.", "The global series is not in the snapshot.")) };
    var ch = [];
    for (var i = 1; i < ys.length; i++) if (ys[i - 1][1] > 0) ch.push({ y: ys[i][0], g: (ys[i][1] / ys[i - 1][1] - 1) * 100 });
    var up = ch[0]; ch.forEach(function (x) { if (x.g > up.g) up = x; });
    var keep = ys.filter(function (p) { return p[0] !== up.y; });
    var gAll = Math.pow(ys[ys.length - 1][1] / ys[0][1], 1 / (ys[ys.length - 1][0] - ys[0][0])) - 1;
    var gNo = Math.pow(keep[keep.length - 1][1] / keep[0][1], 1 / (keep[keep.length - 1][0] - keep[0][0])) - 1;
    return {
      html: figs([[t("مع " + up.y, "With " + up.y), pct(gAll * 100, 1), t("في السنة", "per year"), ys[0][0] + "→" + ys[ys.length - 1][0]],
                  [t("بدون " + up.y, "Without " + up.y), pct(gNo * 100, 1), t("في السنة", "per year"), keep[0][0] + "→" + keep[keep.length - 1][0]],
                  [t("الفرق", "Difference"), pctp((gAll - gNo) * 100, 1), "", t("نقطة", "points")],
                  [t("أثر السنة", "The year's weight"), pct((up.g / 100) * 100, 1), "", t("قفزة " + up.y, "the " + up.y + " jump")]]),
      f: "g(all) = (" + fmt(ys[ys.length - 1][1], 0) + " / " + fmt(ys[0][1], 0) + ")^(1/" + (ys[ys.length - 1][0] - ys[0][0]) + ") − 1 = " + (gAll * 100).toFixed(2) + "%\ng(no " + up.y + ") = (" + fmt(keep[keep.length - 1][1], 0) + " / " + fmt(keep[0][1], 0) + ")^(1/" + (keep[keep.length - 1][0] - keep[0][0]) + ") − 1 = " + (gNo * 100).toFixed(2) + "%",
      as: t("الاستبعاد بيشيل سنة من الحساب لكن الأرقام السنوية نفسها ما اتعدلتش، فالسنة اللي بعدها بتبقى بلا أساس. الرقمين بيعرضوا الحساسية، ومش بيقولوا أنهي واحد الصح.",
            "Excluding a year drops it from the calculation but leaves the yearly numbers untouched, so the year after has no base. The two figures show sensitivity; they do not say which one is right."),
      cn: t("المعدل العالمي " + pct(gAll * 100, 1) + " في السنة مع " + up.y + "، و" + pct(gNo * 100, 1) + " بدونها، أي فرق " + pctp((gAll - gNo) * 100, 1) + ". " + (Math.abs(gAll - gNo) > 0.01 ? "الفرق ملحوظ، فالمعدل الكلي بيتأثر بسنة واحدة، وأي استنتاج عليه لازم يذكر ده." : "الفرق صغير، فالمعدل الكلي مستقر ومش معتمد على سنة واحدة."),
            "The global rate is " + pct(gAll * 100, 1) + " a year with " + up.y + " and " + pct(gNo * 100, 1) + " without it, a difference of " + pctp((gAll - gNo) * 100, 1) + ". " + (Math.abs(gAll - gNo) > 0.01 ? "The gap is visible, so the overall rate is shaped by a single year and any conclusion on it has to say so." : "The gap is small, so the overall rate is stable and does not rest on one year."))
    };
  }});

ana({ sec: "audit", ms: ["ALL"],
  t: ["آخر سنة جزئية: كام يوم اتغطى؟", "The last year is partial: how many days does it cover?"],
  s: ["عدد الأيام اللي غطتها آخر سنة في اللقطة، ونصيبها من السنة، ومقارنتها بالسنة اللي قبلها على نفس الأساس.", "How many days the snapshot's last year covers, its share of a year, and a like-for-like comparison with the year before."],
  ex: { what: ["بيحسب الأيام من أول السنة لتاريخ السحب، ويستخدم النسبة عشان يقارن آخر سنة بسنة كاملة.",
               "It counts the days from the start of the year to the harvest date, and uses that ratio to compare the last year with a full one."],
        ana: ["زي ما تقارن مبيعات 26 يوم بمبيعات سنة كاملة: لازم تعرف إن الشهر الأخير لسه ما خلصش.",
              "Like comparing 26 days of sales with a full year: you have to know the last month is not finished."],
        why: ["من غير التصحيح، آخر سنة بتبان أكبر أو أصغر من حقيقتها، وأي مقارنة بيها غلط. ده أهم تحذير في اللقطة.",
              "Without the correction, the last year looks bigger or smaller than it is, and any comparison with it is wrong. This is the snapshot's most important warning."] },
  run: function () {
    var y1 = META.span[1], y0 = y1 - 1;
    var d = new Date(META.retrieved_utc);
    var start = Date.UTC(y1, 0, 1), days = Math.floor((d.getTime() - start) / 86400000) + 1;
    var yearDays = ((y1 % 4 === 0 && y1 % 100 !== 0) || y1 % 400 === 0) ? 366 : 365;
    if (!(days > 0 && days <= yearDays)) days = yearDays;
    var a = val("ALL", "EGY", y1), b = val("ALL", "EGY", y0);
    if (a === null || b === null) return { html: note(t("لا توجد بيانات للسنتين.", "No data for both years.")) };
    var cov = days / yearDays, adj = b * cov;
    return {
      html: figs([[t("أيام مغطاة", "Days covered"), fmt(days, 0), t("يوم", "days"), t("من " + yearDays, "of " + yearDays)],
                  [t("نصيب السنة", "Share of the year"), pct(cov * 100, 1), "", t("حتى " + META.retrieved_utc.slice(0, 10), "to " + META.retrieved_utc.slice(0, 10))],
                  [t(y0 + " على نفس الأساس", y0 + " on the same basis"), fmt(adj, 0), t("سجل", "records"), t("مقابل " + fmt(a, 0) + " في " + y1, "against " + fmt(a, 0) + " in " + y1)],
                  [t("النمو على أساس متساوي", "Like-for-like growth"), pct(((a / adj) - 1) * 100, 1), "", t("سجل " + y1 + " ÷ أساس " + y0, y1 + " ÷ " + y0 + " basis")]]),
      f: "coverage = " + days + " / " + yearDays + " = " + (cov * 100).toFixed(1) + "%\nbase(" + y0 + ") = " + fmt(b, 0) + " × " + cov.toFixed(4) + " = " + fmt(adj, 0) + "\ngrowth = " + fmt(a, 0) + " / " + fmt(adj, 0) + " − 1 = " + (((a / adj) - 1) * 100).toFixed(1) + "%",
      as: t("الأساس المتساوي بيفترض إن التوزيع على أيام السنة ثابت، والواقع مش كده: النشر بيتجمّع في شهور معينة. الرقم ده تقريب للتوجيه مش قياس دقيق، وأي قراءة للسنة الأخيرة لازم تذكره.",
            "The like-for-like base assumes publication is spread evenly across the year, which it is not: deposits cluster in some months. This figure is an orientation, not a precise measurement, and any reading of the last year has to say so."),
      cn: t("آخر سنة في اللقطة بتغطي " + fmt(days, 0) + " يوم من " + yearDays + "، أي " + pct(cov * 100, 1) + " من السنة. مقارنة " + y1 + " بـ" + y0 + " على نفس الأساس بتدي نمو " + pct(((a / adj) - 1) * 100, 1) + " بدل " + pct(((a / b) - 1) * 100, 1) + " للمقارنة الخام. الفرق ده هو اللي بيخلي سنة جزئية تبان أكبر مما هي.",
            "The snapshot's last year covers " + fmt(days, 0) + " of " + yearDays + " days, " + pct(cov * 100, 1) + " of the year. Comparing " + y1 + " with " + y0 + " on the same basis gives growth of " + pct(((a / adj) - 1) * 100, 1) + " instead of the raw " + pct(((a / b) - 1) * 100, 1) + ". That gap is exactly what makes a partial year look bigger than it is.")
    };
  }});

ana({ sec: "audit", ms: ["ALL", "OPEN", "DATASET", "SOFTWARE", "PUBLICATION"],
  t: ["الفراغات جوه السلاسل", "Holes inside the series"],
  s: ["كل سنة ناقصة بين أول سنة وآخر سنة، لكل مقياس ولكل دولة.", "Every missing year between the first and the last, for each measure and country."],
  ex: { what: ["بيلف على كل سلسلة ويشوف هل فيه سنة مفقودة جوه الفترة اللي بتغطيها.",
               "It walks every series and checks for a missing year inside the period it covers."],
        ana: ["زي ما تلاقي شهر ناقص في كشف حساب: مش صفر، ده الشهر مش موجود أصلاً.",
              "Like a missing month in a bank statement: not zero, just not there."],
        why: ["الفرق بين صفر وناقص جوهري. الصفر حقيقة، والناقص غياب معلومة، والخلط بينهم بيفسد أي مجموع أو معدل.",
              "The difference between zero and missing is fundamental. Zero is a fact, missing is absent information, and mixing them corrupts any sum or rate."] },
  run: function () {
    var holes = [], cells = 0;
    ["ALL", "OPEN", "DATASET", "SOFTWARE", "PUBLICATION"].forEach(function (m) {
      CTC.forEach(function (c) {
        var ys = years(m, c);
        if (ys.length < 2) return;
        for (var y = ys[0]; y <= ys[ys.length - 1]; y++) { cells++; if (val(m, c, y) === null) holes.push({ m: m, c: c, y: y }); }
      });
    });
    return {
      html: figs([[t("خلايا مفحوصة", "Cells checked"), fmt(cells, 0), "", t("جوه فترات التغطية", "inside covered periods")],
                  [t("سنوات ناقصة", "Missing years"), fmt(holes.length, 0), "", holes.length ? t("فيه فراغات", "there are holes") : t("مفيش فراغ", "no holes")],
                  [t("نسبة الاكتمال", "Completeness"), pct(cells ? ((cells - holes.length) / cells) * 100 : 100, 2), "", t("من المفحوص", "of those checked")],
                  [t("أول فراغ", "First hole"), holes.length ? String(holes[0].y) : "—", "", holes.length ? mname(holes[0].m) + " · " + cname(holes[0].c) : "—"]]),
      f: "holes = #{(m, c, y) : years(m, c) " + t("تغطي", "cover") + " y, " + t("و", "and") + " " + t("القيمة", "value") + "(m, c, y) = " + t("ناقص", "missing") + "} = " + holes.length,
      as: t("الفحص جوه فترة كل سلسلة بس، فالسنة اللي قبل أول سنة أو بعد آخر سنة مش فراغ، هي خارج التغطية. المقاييس المشتقة (غير المفتوح، أخرى) بتتورّث فراغات مكوّناتها.",
            "The check runs inside each series' own period, so a year before the first or after the last is not a hole but outside coverage. Derived measures (closed, other) inherit the holes of their parts."),
      cn: t(holes.length === 0 ? "مفيش أي سنة ناقصة جوه " + fmt(cells, 0) + " خلية مفحوصة: كل سلسلة متصلة من أول سنة لآخرها، والصفر فيها صفر حقيقي." : "فيه " + fmt(holes.length, 0) + " سنة ناقصة جوه السلاسل، أولها " + holes[0].y + " في " + mname(holes[0].m) + " لـ" + cname(holes[0].c) + ". السنوات دي مش صفر، هي غياب معلومة، وأي مجموع بيتحسب من غيرها لازم يذكرها.",
            holes.length === 0 ? "No missing year inside " + fmt(cells, 0) + " checked cells: every series runs unbroken from its first year to its last, and a zero in it is a real zero." : fmt(holes.length, 0) + " missing years sit inside the series, the first in " + holes[0].y + " for " + mname(holes[0].m) + " in " + cname(holes[0].c) + ". Those years are not zero, they are absent information, and any total computed without them has to say so.")
    };
  }});

ana({ sec: "audit", ms: ["SAMPLE", "ALL"],
  t: ["العينة مقابل كل سجلات الدولة", "The sample against all of a country's records"],
  s: ["100 سجل كنسبة من إجمالي سجلات الدولة، وإيه اللي العينة بتقدر تقوله وإيه اللي لأ.", "100 records as a share of a country's total, and what the sample can and cannot say."],
  ex: { what: ["بيقسم حجم العينة (100) على إجمالي سجلات الدولة، ويطلع النسبة، ويقارنها بين الدول.",
               "It divides the sample size (100) by the country's total records, giving a share, and compares across countries."],
        ana: ["زي ما تاخد 100 عميل من متجر فيه 8000 وتعمم عليهم: النسبة بتقول قد إيه التعميم جسور.",
              "Like taking 100 customers from a shop with 8,000 and generalising: the share says how bold the generalisation is."],
        why: ["نسبة صغيرة معناها إن أرقام التحميلات والتراخيص بتوصف القمة بس. أي تعميم على كل السجلات لازم يتحفظ.",
              "A small share means the download and licence figures describe the top only. Any generalisation to all records has to be hedged."] },
  run: function () {
    var rows = [];
    CTC.forEach(function (c) {
      var t0 = TOT[c] && TOT[c].ALL;
      if (!t0) return;
      rows.push({ c: c, t: t0, s: (100 / t0) * 100 });
    });
    if (!rows.length) return { html: note(t("الإجماليات مش في اللقطة.", "The totals are not in the snapshot.")) };
    rows.sort(function (a, b) { return b.s - a.s; });
    var eg = null; rows.forEach(function (r) { if (r.c === "EGY") eg = r; });
    return {
      html: tbl([t("الدولة", "Country"), t("كل السجلات", "All records"), t("العينة", "Sample"), t("النسبة", "Share")],
        rows.map(function (r) { return ["<b>" + esc(cname(r.c)) + "</b>", fmt(r.t, 0), "100", { html: pct(r.s, 2), cls: "num" }]; })),
      f: "share = 100 / ALL(" + t("كل السنوات", "all years") + ") × 100" + (eg ? " = 100 / " + fmt(eg.t, 0) + " = " + eg.s.toFixed(2) + "%" : ""),
      as: t("العينة هي أعلى 100 تحميلاً، مش عينة عشوائية، فالنسبة دي بتقول حجم التغطية مش تمثيل إحصائي. الأرقام المبنية عليها (تراخيص، أحجام، مساهمين) بتوصف القمة.",
            "The sample is the top 100 by downloads, not a random draw, so this share measures coverage, not statistical representativeness. Figures built on it (licences, sizes, contributors) describe the top."),
      cn: t("العينة في مصر " + (eg ? pct(eg.s, 2) : "—") + " من كل سجلاتها، وأعلى نسبة في " + cname(rows[0].c) + " (" + pct(rows[0].s, 2) + ") وأقلها في " + cname(rows[rows.length - 1].c) + " (" + pct(rows[rows.length - 1].s, 2) + "). " + (eg && eg.s < 3 ? "التغطية صغيرة، فكل رقم من العينة بيخص القمة، ومينفعش يتعمم على كل السجلات." : "التغطية معقولة، لكن العينة لسه قمة مش عشوائية."),
            "Egypt's sample covers " + (eg ? pct(eg.s, 2) : "—") + " of all its records, with the widest coverage in " + cname(rows[0].c) + " (" + pct(rows[0].s, 2) + ") and the narrowest in " + cname(rows[rows.length - 1].c) + " (" + pct(rows[rows.length - 1].s, 2) + "). " + (eg && eg.s < 3 ? "Coverage is small, so every sample figure describes the top and cannot be generalised to all records." : "Coverage is reasonable, but the sample is still a top slice, not a random one."))
    };
  }});

sec("cross", "قراءات متقاطعة", "Cross-readings");

ana({ sec: "cross", ms: ["ALL"],
  t: ["مصر مقابل السعودية: الفجوة عبر السنين", "Egypt against Saudi Arabia: the gap over the years"],
  s: ["الفرق بعدد السجلات وبالنسبة، من 2013 لآخر سنة.", "The difference in records and as a ratio, from 2013 to the latest year."],
  ex: { what: ["بيحسب في كل سنة الفرق بين رقم مصر ورقم السعودية، مرة بعدد ومرة بنسبة.",
               "For each year it computes the difference between Egypt's and Saudi Arabia's numbers, once in records and once as a ratio."],
        ana: ["زي ما تتابع فجوة بين فريقين في الدوري عبر المواسم: الفرق بعدد النقط مش زي الفرق بالنسبة.",
              "Like following the gap between two teams across seasons: the point difference is not the same as the ratio."],
        why: ["الفجوة بعدد ممكن تكبر والنسبة تصغر في نفس الوقت. الاتنين لازم يتقروا مع بعض.",
              "The gap in records can widen while the ratio narrows at the same time. Both have to be read together."] },
  run: function () {
    var rows = [];
    for (var y = 2013; y <= META.span[1]; y++) {
      var a = val("ALL", "EGY", y), b = val("ALL", "SAU", y);
      if (a !== null && b !== null && b > 0) rows.push({ y: y, a: a, b: b, d: a - b, r: a / b });
    }
    if (rows.length < 3) return { html: note(t("لا توجد بيانات كافية.", "Not enough data.")) };
    var f0 = rows[0], fL = rows[rows.length - 1];
    return {
      html: tbl([t("السنة", "Year"), t("مصر", "Egypt"), t("السعودية", "Saudi Arabia"), t("الفرق", "Gap"), t("النسبة", "Ratio")],
        rows.map(function (r) { return [String(r.y), fmt(r.a, 0), fmt(r.b, 0), sgn(r.d, 0), fmt(r.r, 2) + "×"]; })),
      f: "gap(y) = EGY(y) − SAU(y)\nratio(y) = EGY(y) / SAU(y)\n" + f0.y + ": " + fmt(f0.a, 0) + " − " + fmt(f0.b, 0) + " = " + sgn(f0.d, 0) + " · " + fmt(f0.r, 2) + "×\n" + fL.y + ": " + fmt(fL.a, 0) + " − " + fmt(fL.b, 0) + " = " + sgn(fL.d, 0) + " · " + fmt(fL.r, 2) + "×",
      as: t("الدولتين مختارتين للمقارنة لأنهم أكبر سوقين عربيين في المجموعة. المقارنة بعدد السجلات مش بعدد السكان ولا حجم الاقتصاد، فمش معناها إنتاجية أعلى أو أقل.",
            "The two are compared as the group's two largest Arab markets. The comparison is in records, not per capita or per economy size, so it does not mean higher or lower productivity."),
      cn: t("الفجوة بين مصر والسعودية اتحركت من " + sgn(f0.d, 0) + " سجل (" + fmt(f0.r, 2) + "×) في " + f0.y + " لـ" + sgn(fL.d, 0) + " سجل (" + fmt(fL.r, 2) + "×) في " + fL.y + ". " + (fL.r < f0.r ? "السعودية بتكبر أسرع من مصر، والنسبة بتصغر حتى لو الفجوة بعددها بتتغير." : "مصر ماسكة نسبتها أو بتحسنها، والفجوة بعدد السجلات هي اللي بتتسع."),
            "The gap between Egypt and Saudi Arabia moved from " + sgn(f0.d, 0) + " records (" + fmt(f0.r, 2) + "×) in " + f0.y + " to " + sgn(fL.d, 0) + " records (" + fmt(fL.r, 2) + "×) in " + fL.y + ". " + (fL.r < f0.r ? "Saudi Arabia is growing faster than Egypt and the ratio is narrowing even where the record gap moves differently." : "Egypt is holding or improving its ratio, and it is the record gap that is widening."))
    };
  }});

ana({ sec: "cross", ms: ["ALL"],
  t: ["مصر مقابل المغرب: النسبة قبل وبعد", "Egypt against Morocco: the ratio then and now"],
  s: ["نسبة رقم مصر لرقم المغرب في 2015 وآخر سنة، وهل الموقع اتغير.", "The ratio of Egypt's number to Morocco's in 2015 and in the latest year, and whether the position changed."],
  ex: { what: ["بيقسم رقم مصر على رقم المغرب في سنتين ويقارن النسبتين.",
               "It divides Egypt's number by Morocco's in two years and compares the two ratios."],
        ana: ["زي ما تقارن طولك بطول صاحبك في سنتين: النسبة بتقول مين كبر أسرع مش مين أطول.",
              "Like comparing your height with a friend's in two years: the ratio says who grew faster, not who is taller."],
        why: ["المغرب دولة قريبة الحجم من مصر في هذه المجموعة، فالنسبة بينهم مؤشر على السرعة النسبية مش على الحجم.",
              "Morocco is a similar-sized country in this group, so the ratio between them is a sign of relative speed, not size."] },
  run: function () {
    var a0 = val("ALL", "EGY", 2015), b0 = val("ALL", "MAR", 2015);
    var L = latest("ALL", "EGY");
    if (!L || a0 === null || b0 === null) return { html: note(t("لا توجد بيانات كافية.", "Not enough data.")) };
    var a1 = val("ALL", "EGY", L.y), b1 = val("ALL", "MAR", L.y);
    if (a1 === null || b1 === null || !b0 || !b1) return { html: note(t("لا توجد بيانات للسنة الأخيرة للبلدين.", "No latest-year data for both countries.")) };
    var r0 = a0 / b0, r1 = a1 / b1;
    return {
      html: figs([[t("2015", "2015"), fmt(r0, 2) + "×", "", fmt(a0, 0) + " / " + fmt(b0, 0)],
                  [t(String(L.y), String(L.y)), fmt(r1, 2) + "×", "", fmt(a1, 0) + " / " + fmt(b1, 0)],
                  [t("التغير في النسبة", "Change in ratio"), fmt(((r1 / r0) - 1) * 100, 1) + "%", "", r1 > r0 ? t("اتسعت", "widened") : t("ضاقت", "narrowed")],
                  [t("نمو مصر مقابل نمو المغرب", "Egypt's growth vs Morocco's"), fmt((a1 / a0) / (b1 / b0), 2) + "×", "", t("مرة", "times")]]),
      f: "ratio(y) = EGY(y) / MAR(y)\n2015: " + fmt(a0, 0) + " / " + fmt(b0, 0) + " = " + r0.toFixed(2) + "\n" + L.y + ": " + fmt(a1, 0) + " / " + fmt(b1, 0) + " = " + r1.toFixed(2),
      as: t("المقارنة بين سنتين محددتين، مش اتجاه كامل. سنة " + L.y + " جزئية للبلدين، فالنسبة بتأثر لو سرعاتهم مختلفة في الشهور الأولى.",
            "The comparison is between two specific years, not a full trend. " + L.y + " is partial for both, so the ratio shifts if their speeds differ across the early months."),
      cn: t("نسبة مصر للمغرب كانت " + fmt(r0, 2) + "× في 2015 وبقت " + fmt(r1, 2) + "× في " + L.y + "، أي " + (r1 > r0 ? "اتسعت" : "ضاقت") + " " + pct(Math.abs(((r1 / r0) - 1) * 100), 1) + ". نمو مصر كان " + fmt((a1 / a0) / (b1 / b0), 2) + "× نمو المغرب في نفس الفترة.",
            "Egypt's ratio to Morocco was " + fmt(r0, 2) + "× in 2015 and " + fmt(r1, 2) + "× in " + L.y + ", " + (r1 > r0 ? "widening" : "narrowing") + " by " + pct(Math.abs(((r1 / r0) - 1) * 100), 1) + ". Egypt grew " + fmt((a1 / a0) / (b1 / b0), 2) + " times Morocco over the same period.")
    };
  }});

ana({ sec: "cross", ms: ["SOFTWARE", "ALL"],
  t: ["ترتيب مصر في البرمجيات", "Egypt's rank on software"],
  s: ["ترتيب مصر بين الثماني في نصيب البرمجيات، وفي عددها المطلق.", "Egypt's rank among the eight on software share and on its absolute count."],
  ex: { what: ["بيرتب الثماني بنصيب البرمجيات من السجلات، ومرة تانية بعدد سجلات البرمجيات، ويقارن ترتيب مصر في الاتنين.",
               "It ranks the eight by software share of records, then by the software count, and compares Egypt's rank in both."],
        ana: ["زي ما تشوف ترتيب فريق في نسبة التسديد وترتيبه في عدد الأهداف: الترتيبين بيقيسوا حاجتين مختلفتين.",
              "Like a team's rank on shooting percentage against its rank on goals scored: the two rank different things."],
        why: ["البرمجيات هي المادة اللي بتتحوّل لاستخدام عملي. ترتيب مصر فيها بيقول موقعها في الجزء التطبيقي مش في حجم النشر.",
              "Software is the material that turns into practical use. Egypt's rank there says where it stands in the applied part, not in publishing volume."] },
  run: function () {
    var rows = [];
    CTC.forEach(function (c) {
      var L = latest("ALL", c);
      if (!L) return;
      var s = val("SOFTWARE", c, L.y);
      if (s === null || !L.v) return;
      rows.push({ c: c, s: s, share: (s / L.v) * 100, y: L.y });
    });
    if (rows.length < 4) return { html: note(t("لا توجد بيانات كافية.", "Not enough data.")) };
    var byShare = rows.slice().sort(function (a, b) { return b.share - a.share; });
    var byCount = rows.slice().sort(function (a, b) { return b.s - a.s; });
    var rShare = 0, rCount = 0;
    byShare.forEach(function (r, i) { if (r.c === "EGY") rShare = i + 1; });
    byCount.forEach(function (r, i) { if (r.c === "EGY") rCount = i + 1; });
    var eg = null; rows.forEach(function (r) { if (r.c === "EGY") eg = r; });
    return {
      html: tbl([t("الدولة", "Country"), t("برمجيات", "Software"), t("كل السجلات", "All records"), t("النصيب", "Share")],
        byShare.map(function (r) { return ["<b>" + esc(cname(r.c)) + "</b>", fmt(r.s, 0), fmt(latest("ALL", r.c).v, 0), { html: pct(r.share, 2), cls: "num" }]; })),
      f: "share = SOFTWARE(" + t("آخر سنة", "latest") + ") / ALL(" + t("نفس السنة", "same year") + ") × 100\n" + t("ترتيب مصر بالنصيب", "Egypt's rank by share") + ": " + rShare + " / " + rows.length + "\n" + t("ترتيب مصر بالعدد", "Egypt's rank by count") + ": " + rCount + " / " + rows.length,
      as: t("كل دولة بآخر سنة عندها، والسنين مختلفة. عدد سجلات البرمجيات صغير في كل الدول، فأي رقم بيتأثر بسجلات قليلة.",
            "Each country is at its own latest year, and those years differ. Software counts are small everywhere, so any figure is moved by a few records."),
      cn: t("مصر " + rShare + " من " + rows.length + " في نصيب البرمجيات و" + rCount + " في العدد المطلق، ونصيبها " + (eg ? pct(eg.share, 2) : "—") + ". " + (rShare < rCount ? "موقع مصر أفضل بالنصيب من العدد: البرمجيات نسبة أكبر عندها لكن أعدادها أقل من دول أكبر." : "موقع مصر أفضل بالعدد من النصيب، أو متساوي، فالحجم هو اللي بيحدد الترتيب."),
            "Egypt ranks " + rShare + " of " + rows.length + " by software share and " + rCount + " by absolute count, with a share of " + (eg ? pct(eg.share, 2) : "—") + ". " + (rShare < rCount ? "Egypt does better by share than by count: software is a larger proportion there, though the counts are below bigger countries." : "Egypt does as well or better by count than by share, so size sets the ranking."))
    };
  }});

ana({ sec: "cross", ms: ["DATASET", "PUBLICATION", "ALL"],
  t: ["مجموعات البيانات مقابل المنشورات", "Datasets against publications"],
  s: ["نصيب كل نوع في كل دولة، وهل النوعين بيتحركوا في اتجاهين متعاكسين.", "Each type's share in every country, and whether the two move in opposite directions."],
  ex: { what: ["بيحسب نصيب مجموعات البيانات ونصيب المنشورات في كل دولة، ويقارن الاتنين بالترتيب.",
               "It computes each country's dataset share and publication share and compares the two across the countries."],
        ana: ["زي ما تقارن محل بيبيع أكل جاهز بمحل بيبيع مكوّنات: الأول بيخدم مباشرة والتاني بيدي المادة الخام.",
              "Like comparing a shop selling ready meals with one selling ingredients: the first serves directly, the second supplies the raw material."],
        why: ["اللي بيودع بيانات بيبني أساس للاستخدام، واللي بيودع منشورات بيوثّق نتائج. النسبة بينهم بتوصف دور الدولة في المستودع.",
              "Depositing data builds a base for reuse; depositing publications records results. The ratio describes the country's role in the repository."] },
  run: function () {
    var rows = [];
    CTC.forEach(function (c) {
      var L = latest("ALL", c);
      if (!L || !L.v) return;
      var d = val("DATASET", c, L.y), p = val("PUBLICATION", c, L.y);
      if (d === null || p === null) return;
      rows.push({ c: c, d: (d / L.v) * 100, p: (p / L.v) * 100, y: L.y });
    });
    if (rows.length < 4) return { html: note(t("لا توجد بيانات كافية.", "Not enough data.")) };
    rows.sort(function (a, b) { return b.d - a.d; });
    var corr = pearson(rows.map(function (r) { return [r.d, r.p]; }));
    return {
      html: tbl([t("الدولة", "Country"), t("مجموعات البيانات", "Datasets"), t("المنشورات", "Publications"), t("السنة", "Year")],
        rows.map(function (r) { return ["<b>" + esc(cname(r.c)) + "</b>", pct(r.d, 1), pct(r.p, 1), String(r.y)]; })),
      f: "dShare = DATASET(y) / ALL(y) × 100\npShare = PUBLICATION(y) / ALL(y) × 100\nr = " + (corr === null ? "—" : corr.toFixed(2)) + " (" + t("ارتباط بين النصيبين", "correlation between the two shares") + ")",
      as: t("الارتباط بين نصيبين مش سبب. النوعين جزء من نفس الإجمالي، فأي زيادة في واحد بتقلل نصيب التاني حسابياً حتى لو مش متعاكسين فعلياً.",
            "A correlation between two shares is not a cause. Both types are parts of the same total, so a rise in one mechanically lowers the other's share even where they are not actually opposed."),
      cn: t("نصيب مجموعات البيانات بيتراوح بين " + pct(rows[rows.length - 1].d, 1) + " و" + pct(rows[0].d, 1) + "، ونصيب المنشورات بين " + pct(Math.min.apply(null, rows.map(function (r) { return r.p; })), 1) + " و" + pct(Math.max.apply(null, rows.map(function (r) { return r.p; })), 1) + ". الارتباط " + (corr === null ? "—" : corr.toFixed(2)) + "، " + (corr !== null && corr < -0.4 ? "أي الدول اللي نصيب بياناتها أعلى نصيب منشوراتها أقل، وده بيوصف دور مختلف في المستودع." : "أي مفيش تعاكس واضح بين النوعين في هذه المجموعة."),
            "Dataset share ranges from " + pct(rows[rows.length - 1].d, 1) + " to " + pct(rows[0].d, 1) + " and publication share from " + pct(Math.min.apply(null, rows.map(function (r) { return r.p; })), 1) + " to " + pct(Math.max.apply(null, rows.map(function (r) { return r.p; })), 1) + ". The correlation is " + (corr === null ? "—" : corr.toFixed(2)) + ", " + (corr !== null && corr < -0.4 ? "so countries with a higher data share have a lower publication share, describing a different role in the repository." : "so there is no clear opposition between the two types in this group."))
    };
  }});

ana({ sec: "cross", ms: ["SAMPLE", "ALL"],
  t: ["هل الدولة الأكبر بتوصل أكتر؟", "Does the bigger country reach further?"],
  s: ["علاقة بين حجم الدولة ووسيط التحميلات في عينتها.", "The relation between a country's size and the median downloads in its sample."],
  ex: { what: ["بيجيب حجم كل دولة ووسيط التحميلات في عينتها، ويحسب معامل ارتباط بينهم.",
               "It takes each country's size and the median downloads in its sample and computes a correlation between them."],
        ana: ["زي ما تسأل هل المحل الأكبر بيبيع لكل عميل أكتر، ولا بس عنده عملا أكثر.",
              "Like asking whether the bigger shop sells more per customer or simply has more customers."],
        why: ["لو الارتباط ضعيف، فالحجم مش بيفسر الوصول، وده معناه إن العامل هو المحتوى مش العدد.",
              "If the correlation is weak, size does not explain reach, which means content drives it rather than volume."] },
  run: function () {
    var pairs = [], rows = [];
    CTC.forEach(function (c) {
      var L = latest("ALL", c), dl = dlOf(c, "dl");
      if (!L || !dl) return;
      var md = median(dl);
      pairs.push([L.v, md]);
      rows.push({ c: c, v: L.v, md: md });
    });
    if (pairs.length < 4) return { html: note(t("العينات مش في اللقطة.", "The samples are not in the snapshot.")) };
    var r = pearson(pairs);
    rows.sort(function (a, b) { return b.v - a.v; });
    return {
      html: tbl([t("الدولة", "Country"), t("كل السجلات", "All records"), t("وسيط التحميلات", "Median downloads")],
        rows.map(function (x) { return ["<b>" + esc(cname(x.c)) + "</b>", fmt(x.v, 0), fmt(x.md, 0)]; })) +
        figs([[t("معامل الارتباط", "Correlation"), fmt(r, 2), "", t("بيرسون", "Pearson")],
              [t("الدول", "Countries"), fmt(pairs.length, 0), "", t("نقاط", "points")],
              [t("أكبر دولة", "Largest country"), cname(rows[0].c), "", fmt(rows[0].v, 0) + " " + t("سجل", "records")],
              [t("أعلى وسيط", "Highest median"), cname(rows.slice().sort(function (a, b) { return b.md - a.md; })[0].c), "", fmt(rows.slice().sort(function (a, b) { return b.md - a.md; })[0].md, 0)]]),
      f: "r = " + (r === null ? "—" : r.toFixed(2)) + " " + t("بين", "between") + " ALL(" + t("آخر سنة", "latest") + ") " + t("ووسيط تحميلات العينة", "and the sample's median downloads") + "\nn = " + pairs.length,
      as: t("الارتباط على 8 نقاط بس، وقيمة واحدة شاذة ممكن تقلبه. العينة أعلى 100 تحميلاً، فوسيطها بيوصف القمة مش كل السجلات. الارتباط مش سبب.",
            "The correlation uses only eight points, where one outlier can flip it. The sample is the top 100 by downloads, so its median describes the top, not all records. Correlation is not cause."),
      cn: t("الارتباط " + (r === null ? "—" : fmt(r, 2)) + " بين حجم الدولة ووسيط التحميلات. " + (r !== null && r > 0.5 ? "فيه علاقة موجبة ملحوظة: الدول الأكبر بتميل لوسيط تحميلات أعلى، لكن ده على 8 نقاط ومش دليل سبب." : "العلاقة ضعيفة: حجم الدولة مش بيفسر وسيط التحميلات، والوصول بيتحدد بعوامل تانية زي المحتوى واللغة والمجال."),
            "The correlation is " + (r === null ? "—" : fmt(r, 2)) + " between country size and median downloads. " + (r !== null && r > 0.5 ? "There is a visible positive relation: bigger countries tend to a higher median, though this rests on eight points and is no proof of cause." : "The relation is weak: country size does not explain median downloads, and reach is set by other factors such as content, language and field."))
    };
  }});

ana({ sec: "cross", ms: ["OPEN", "SAMPLE"],
  t: ["الانفتاح والوصول: علاقة أم لا؟", "Openness and reach: a relation or not?"],
  s: ["علاقة بين نصيب السجلات المفتوحة في الدولة ووسيط التحميلات في عينتها.", "The relation between a country's open-access share and the median downloads in its sample."],
  ex: { what: ["بياخد نصيب المفتوح في آخر سنة لكل دولة، ووسيط التحميلات في عينتها، ويحسب الارتباط.",
               "It takes each country's open share in its latest year and its sample's median downloads, and computes the correlation."],
        ana: ["زي ما تسأل هل المكتبة اللي بابها مفتوح بيجيها قراء أكتر، ولا القراء بيروحوا للمحتوى مش للباب.",
              "Like asking whether a library with an open door gets more readers, or readers go for the content not the door."],
        why: ["لو العلاقة ضعيفة، ففتح الوصول لوحده مش بيجيب قراء. المحتوى هو اللي بيجيب.",
              "If the relation is weak, opening access alone does not bring readers. Content does."] },
  run: function () {
    var pairs = [], rows = [];
    CTC.forEach(function (c) {
      var L = latest("ALL", c), dl = dlOf(c, "dl");
      if (!L || !dl || !L.v) return;
      var o = val("OPEN", c, L.y);
      if (o === null) return;
      var s = (o / L.v) * 100, md = median(dl);
      pairs.push([s, md]);
      rows.push({ c: c, s: s, md: md });
    });
    if (pairs.length < 4) return { html: note(t("لا توجد بيانات كافية.", "Not enough data.")) };
    var r = pearson(pairs);
    rows.sort(function (a, b) { return b.s - a.s; });
    return {
      html: tbl([t("الدولة", "Country"), t("نصيب المفتوح", "Open share"), t("وسيط التحميلات", "Median downloads")],
        rows.map(function (x) { return ["<b>" + esc(cname(x.c)) + "</b>", pct(x.s, 1), fmt(x.md, 0)]; })) +
        figs([[t("معامل الارتباط", "Correlation"), fmt(r, 2), "", t("بيرسون", "Pearson")],
              [t("أعلى انفتاح", "Most open"), cname(rows[0].c), "", pct(rows[0].s, 1)],
              [t("أقل انفتاح", "Least open"), cname(rows[rows.length - 1].c), "", pct(rows[rows.length - 1].s, 1)],
              [t("الدول", "Countries"), fmt(pairs.length, 0), "", t("نقاط", "points")]]),
      f: "r = " + (r === null ? "—" : r.toFixed(2)) + " " + t("بين نصيب المفتوح ووسيط التحميلات", "between open share and median downloads") + "\nn = " + pairs.length,
      as: t("الانفتاح في زينودو عالي في كل الدول تقريباً، فالمدى اللي بيقيس عليه الارتباط ضيق، والنتيجة مش قوية. 8 نقاط بس، والارتباط مش سبب.",
            "Openness on Zenodo is high in almost every country, so the range the correlation measures is narrow and the result is weak. Only eight points, and correlation is not cause."),
      cn: t("الارتباط " + (r === null ? "—" : fmt(r, 2)) + " بين نصيب المفتوح ووسيط التحميلات، والانفتاح بيتراوح بين " + pct(rows[rows.length - 1].s, 1) + " و" + pct(rows[0].s, 1) + ". " + (r !== null && Math.abs(r) < 0.4 ? "العلاقة ضعيفة: الانفتاح شبه متساوٍ في المجموعة، فالفرق في الوصول بيرجع لمحتوى السجلات مش لحالة الوصول." : "فيه علاقة أوضح، لكن على 8 نقاط مش ممكن تُقرأ كسبب."),
            "The correlation is " + (r === null ? "—" : fmt(r, 2)) + " between open share and median downloads, and openness ranges from " + pct(rows[rows.length - 1].s, 1) + " to " + pct(rows[0].s, 1) + ". " + (r !== null && Math.abs(r) < 0.4 ? "The relation is weak: openness is nearly equal across the group, so differences in reach come from the content of records, not from access status." : "There is a clearer relation, but on eight points it cannot be read as a cause."))
    };
  }});

ana({ sec: "cross", ms: ["ALL", "OPEN", "DATASET", "SOFTWARE", "PUBLICATION"],
  t: ["على أنهي مقياس مصر أقوى؟", "Which measure is Egypt strongest on?"],
  s: ["ترتيب مصر بين الثماني في كل مقياس، والمقياس اللي فيه أفضل ترتيب.", "Egypt's rank among the eight on every measure, and the measure where that rank is best."],
  ex: { what: ["بيرتب الدول في كل مقياس، ويطلع ترتيب مصر في كل واحد، ويحدد أحسن ترتيب.",
               "It ranks the countries on each measure, takes Egypt's rank in each, and identifies the best."],
        ana: ["زي ما تشوف طالب ترتيبه الخامس في الرياضيات والأول في اللغة: المادة هي اللي بتحدد قوته.",
              "Like a student ranked fifth in maths and first in languages: the subject shows where the strength is."],
        why: ["الترتيب على مقياس واحد مضلل. الترتيب عبر سبعة مقاييس بيوضح نوع الحضور مش حجمه بس.",
              "A rank on one measure misleads. A rank across seven measures shows the kind of presence, not just its size."] },
  run: function () {
    var ms = ["ALL", "OPEN", "DATASET", "SOFTWARE", "PUBLICATION"], rows = [];
    ms.forEach(function (m) {
      var r = rankOf(m, "EGY", 9999);
      var all = rankAt(m, 9999);
      if (r) rows.push({ m: m, rank: r.rank, n: all.length, v: r.v, y: r.y });
    });
    if (rows.length < 3) return { html: note(t("لا توجد بيانات كافية.", "Not enough data.")) };
    var best = rows[0]; rows.forEach(function (x) { if (x.rank < best.rank) best = x; });
    return {
      html: tbl([t("المقياس", "Measure"), t("الرقم", "Value"), t("الترتيب", "Rank"), t("السنة", "Year")],
        rows.map(function (x) { return ["<b>" + esc(mname(x.m)) + "</b>", fmt(x.v, 0), x.rank + " / " + x.n, String(x.y)]; })),
      f: "rank(m) = " + t("موقع مصر بين الثماني على المقياس m", "Egypt's position among the eight on measure m") + "\n" + t("أفضل ترتيب", "best rank") + ": " + mname(best.m) + " = " + best.rank + " / " + best.n,
      as: t("الترتيب محسوب بآخر سنة متاحة لكل دولة، والسنين مختلفة بين المقاييس. المقاييس المشتقة (غير المفتوح، أخرى) مستبعدة لأنها حسابات على نفس الأرقام.",
            "Ranks use each country's latest available year, and those years differ across measures. Derived measures (closed, other) are left out because they are arithmetic on the same numbers."),
      cn: t("أفضل ترتيب لمصر هو " + mname(best.m) + " (" + best.rank + " من " + best.n + ")، وأضعف ترتيب " + mname(rows[rows.length - 1].m) + " (" + rows[rows.length - 1].rank + " من " + rows[rows.length - 1].n + "). الفرق بين الترتيبين بيقول إن حضور مصر في المستودع أقوى في نوع معين من المادة، مش في كل حاجة بالتساوي.",
            "Egypt's best rank is on " + mname(best.m) + " (" + best.rank + " of " + best.n + ") and its weakest on " + mname(rows[rows.length - 1].m) + " (" + rows[rows.length - 1].rank + " of " + rows[rows.length - 1].n + "). The gap says Egypt's presence in the repository is stronger in one kind of material, not equally across all.")
    };
  }});

ana({ sec: "cross", ms: ["ALL", "OPEN", "DATASET", "SOFTWARE", "PUBLICATION"],
  t: ["هل الترتيب ثابت بين المقاييس؟", "Is the ranking stable across measures?"],
  s: ["متوسط تحرك ترتيب كل دولة بين المقاييس المختلفة.", "The average movement of each country's rank across the different measures."],
  ex: { what: ["بيرتب الثماني في كل مقياس، ويقيس لكل دولة الفرق بين أعلى ترتيب وأدنى ترتيب لها، ومتوسط التحرك.",
               "It ranks the eight on each measure and measures, for each country, the gap between its best and worst rank and the average movement."],
        ana: ["زي ما تقارن ترتيب فريق في الدوري وترتيبه في الكأس: لو الفرق كبير، فقوته في نوع مسابقة معين.",
              "Like comparing a team's league rank with its cup rank: a big gap means its strength is in one kind of competition."],
        why: ["الترتيب الثابت معناه حضور عام. الترتيب المتحرك معناه تخصص، وده بيفيد في المقارنة والتخطيط.",
              "A stable rank means a general presence. A moving rank means specialisation, which matters for comparison and planning."] },
  run: function () {
    var ms = ["ALL", "OPEN", "DATASET", "SOFTWARE", "PUBLICATION"], ranks = {};
    ms.forEach(function (m) {
      var rows = rankAt(m, 9999);
      rows.forEach(function (r) { if (!ranks[r.cty]) ranks[r.cty] = []; ranks[r.cty].push(r.rank); });
    });
    var rows = [];
    CTC.forEach(function (c) {
      var a = ranks[c];
      if (!a || a.length < 3) return;
      rows.push({ c: c, best: Math.min.apply(null, a), worst: Math.max.apply(null, a), spread: Math.max.apply(null, a) - Math.min.apply(null, a), avg: mean(a) });
    });
    if (rows.length < 4) return { html: note(t("لا توجد بيانات كافية.", "Not enough data.")) };
    rows.sort(function (a, b) { return a.spread - b.spread; });
    return {
      html: tbl([t("الدولة", "Country"), t("أفضل ترتيب", "Best rank"), t("أسوأ ترتيب", "Worst rank"), t("المدى", "Spread"), t("متوسط الترتيب", "Mean rank")],
        rows.map(function (r) { return ["<b>" + esc(cname(r.c)) + "</b>", String(r.best), String(r.worst), String(r.spread), fmt(r.avg, 2)]; })),
      f: "spread = max(rank) − min(rank) " + t("عبر 5 مقاييس", "across 5 measures") + "\n" + t("أثبت دولة", "steadiest") + ": " + cname(rows[0].c) + " (" + rows[0].spread + ")\n" + t("أكثر تحركاً", "most mobile") + ": " + cname(rows[rows.length - 1].c) + " (" + rows[rows.length - 1].spread + ")",
      as: t("المقاييس الخمسة مختلفة الأحجام والأساس، فالترتيب مش مقارنة زي زي. المدى بيقيس استقرار الموقع النسبي مش التفوق.",
            "The five measures differ in size and basis, so the ranks are not like-for-like. The spread measures stability of relative position, not superiority."),
      cn: t("أثبت دولة في الترتيب هي " + cname(rows[0].c) + " بمدى " + rows[0].spread + " مراكز، وأكثرها تحركاً " + cname(rows[rows.length - 1].c) + " بمدى " + rows[rows.length - 1].spread + " مراكز. " + (rows[rows.length - 1].spread >= 3 ? "المدى الكبير معناه تخصص: الدولة قوية في نوع وضعيفة في نوع تاني." : "المدى صغير في المجموعة كلها، فالترتيب شبه ثابت والمقارنة العامة مشابهة في كل مقياس."),
            "The steadiest country by rank is " + cname(rows[0].c) + " with a spread of " + rows[0].spread + " places, the most mobile " + cname(rows[rows.length - 1].c) + " at " + rows[rows.length - 1].spread + ". " + (rows[rows.length - 1].spread >= 3 ? "A wide spread means specialisation: the country is strong in one type and weak in another." : "The spread is small across the group, so the ranking is nearly fixed and the general comparison holds on every measure."))
    };
  }});

ana({ sec: "cross", ms: ["ALL"],
  t: ["مجموع الثماني: معدله ووقت تضاعفه", "The eight's total: its rate and doubling time"],
  s: ["إجمالي سجلات الثماني سنة بسنة، والمعدل المركّب، ووقت التضاعف.", "The eight countries' combined records year by year, the compound rate, and the doubling time."],
  ex: { what: ["بيجمع الثماني في كل سنة، ويحسب المعدل المركّب للمجموع، ووقت التضاعف من المعدل.",
               "It sums the eight each year, computes the compound rate for the total, and derives the doubling time from that rate."],
        ana: ["زي ما تجمع مبيعات ثمانية فروع وتشوف السلسلة كلها بتكبر بأي سرعة.",
              "Like adding eight branches' sales and seeing how fast the whole chain grows."],
        why: ["المجموع بيمثل المنطقة، ومعدله هو اللي بيتقارن بيه أي دولة. من غيره، كل رقم دولة بيبقى بلا مرجع.",
              "The total represents the region and its rate is what a country gets compared with. Without it, any country figure has no reference."] },
  run: function () {
    var rows = [];
    for (var y = META.span[0]; y <= META.span[1]; y++) {
      var s = share8("ALL", y);
      if (s > 0) rows.push({ y: y, s: s });
    }
    if (rows.length < 4) return { html: note(t("لا توجد بيانات كافية.", "Not enough data.")) };
    var y0 = rows[0].y, y1 = rows[rows.length - 1].y;
    var a = rows[0].s, b = rows[rows.length - 1].s;
    var g = cagrAB(a, b, y1 - y0), dbl = doubling(g);
    return {
      html: figs([[t("المجموع " + y0, "Total " + y0), fmt(a, 0), t("سجل", "records"), t("الثماني", "the eight")],
                  [t("المجموع " + y1, "Total " + y1), fmt(b, 0), t("سجل", "records"), t("الثماني", "the eight")],
                  [t("المعدل المركّب", "Compound rate"), pct(g * 100, 1), t("في السنة", "per year"), "(" + y1 + "−" + y0 + ") = " + (y1 - y0) + " " + t("سنة", "years")],
                  [t("وقت التضاعف", "Doubling time"), dbl === null ? "—" : fmt(dbl, 1), t("سنة", "years"), t("بالمعدل الحالي", "at that rate")]]),
      f: "Σ₈(y) = " + t("مجموع الثماني", "sum of the eight") + "\nCAGR = (" + fmt(b, 0) + " / " + fmt(a, 0) + ")^(1/" + (y1 - y0) + ") − 1 = " + (g * 100).toFixed(2) + "%\ndoubling = ln 2 / ln(1 + g) = " + (dbl === null ? "—" : dbl.toFixed(1)),
      as: t("المجموع بيشمل الدول الثماني بس، ومش كل المنطقة ولا كل زينودو. سنة " + y1 + " جزئية، فالمعدل بيتأثر بيها لو ما اتصححش.",
            "The total covers the eight countries only, not the region or all of Zenodo. " + y1 + " is partial, so the rate is affected by it unless corrected."),
      cn: t("مجموع الثماني كبر من " + fmt(a, 0) + " لـ" + fmt(b, 0) + " سجل بين " + y0 + " و" + y1 + "، بمعدل " + pct(g * 100, 1) + " في السنة، أي تضاعف كل " + (dbl === null ? "—" : fmt(dbl, 1)) + " سنة لو استمر. ده المرجع اللي بيتقاس بيه نمو أي دولة في المجموعة.",
            "The eight's total grew from " + fmt(a, 0) + " to " + fmt(b, 0) + " records between " + y0 + " and " + y1 + ", " + pct(g * 100, 1) + " a year, doubling every " + (dbl === null ? "—" : fmt(dbl, 1)) + " years at that rate. This is the reference any country's growth is measured against.")
    };
  }});

ana({ sec: "cross", ms: ["ALL"],
  t: ["مصر في عشر سنين: 2016–2026", "Egypt in ten years: 2016 to 2026"],
  s: ["الفرق المطلق والمضاعف بين 2016 وآخر سنة في اللقطة.", "The absolute difference and the multiple between 2016 and the snapshot's last year."],
  ex: { what: ["بياخد رقم 2016 ورقم آخر سنة، ويطلع الفرق بعدد والمضاعف، والمعدل السنوي.",
               "It takes the 2016 figure and the last year's figure, and gives the difference in records, the multiple, and the annual rate."],
        ana: ["زي ما تقارن دخلك السنة دي بدخلك قبل عشر سنين: الفرق بالجنيه والمضاعف بيقولوا حاجات مختلفة.",
              "Like comparing this year's income with ten years ago: the cash difference and the multiple say different things."],
        why: ["العشر سنين فترة كافية لتحول في الحجم. المضاعف أسهل في النقل من الرقم السنوي، والفرق المطلق بيوضح الحجم.",
              "Ten years is long enough for a change of scale. The multiple is easier to carry than an annual rate, and the absolute difference shows size."] },
  run: function () {
    var y0 = 2016, L = latest("ALL", "EGY");
    if (!L) return { html: note(t("لا توجد بيانات.", "No data.")) };
    var a = val("ALL", "EGY", y0), b = val("ALL", "EGY", L.y);
    if (a === null || b === null) return { html: note(t("لا توجد بيانات للسنتين.", "No data for both years.")) };
    var n = L.y - y0, g = cagrAB(a, b, n);
    return {
      html: figs([[t("2016", "2016"), fmt(a, 0), t("سجل", "records"), "ALL · 2016"],
                  [t(String(L.y), String(L.y)), fmt(b, 0), t("سجل", "records"), "ALL · " + L.y],
                  [t("الفرق", "Difference"), sgn(b - a, 0), t("سجل", "records"), t("زيادة صافية", "net increase")],
                  [t("المضاعف", "Multiple"), fmt(b / a, 2) + "×", "", t("في " + n + " سنة", "in " + n + " years")]]),
      f: "multiple = ALL(" + L.y + ") / ALL(2016) = " + fmt(b, 0) + " / " + fmt(a, 0) + " = " + (b / a).toFixed(2) + "×\nCAGR = " + (g === null ? "—" : (g * 100).toFixed(2) + "%"),
      as: t("2016 كانت سنة هبوط في السلسلة المصرية، فالمقارنة بيها بتضخم النمو مقارنة بسنة عادية. سنة " + L.y + " جزئية، والمقارنة الخام بتقلل النمو الحقيقي لو الشهور الباقية بتضيف.",
            "2016 was a dip year in Egypt's series, so comparing with it inflates growth relative to an ordinary year. " + L.y + " is partial, and the raw comparison understates real growth if the remaining months add records."),
      cn: t("سجلات مصر كبرت من " + fmt(a, 0) + " في 2016 لـ" + fmt(b, 0) + " في " + L.y + "، أي " + fmt(b / a, 2) + " أضعاف وزيادة صافية " + sgn(b - a, 0) + " سجل. " + (b / a > 2 ? "أكتر من الضعف في عشر سنين: الحجم اتغير مش بس زاد." : "أقل من الضعف في عشر سنين: النمو موجود لكن الحجم لسه في نفس المرتبة."),
            "Egypt's records grew from " + fmt(a, 0) + " in 2016 to " + fmt(b, 0) + " in " + L.y + ", " + fmt(b / a, 2) + " times, a net increase of " + sgn(b - a, 0) + " records. " + (b / a > 2 ? "More than double in ten years: the scale changed, not just the number." : "Less than double in ten years: growth is real but the scale is still in the same order."))
    };
  }});
