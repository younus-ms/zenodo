/* ============================================================================
   Part 4d: analyses — section 4, institutions (28–33)
   ========================================================================== */
sec("inst", "المؤسسات", "Institutions");

function instList(c) { return (INST[c] || []).slice().sort(function (a, b) { return b.n - a.n; }); }
function instSum(c) { var s = 0; instList(c).forEach(function (x) { s += x.n; }); return s; }

ana({ sec: "inst", ms: ["ALL"],
  t: ["أكبر المؤسسات المصرية في زينودو", "Egypt's largest institutions on Zenodo"],
  s: ["عدد السجلات لكل مؤسسة من الست الكبار، ونصيبها من إجمالي مصر.", "Each of the six largest institutions' record counts, and their share of Egypt's total."],
  ex: { what: ["بيعد السجلات اللي فيها انتماء مكتوب باسم المؤسسة، ويقارنها بإجمالي سجلات مصر.",
               "It counts records whose written affiliation names the institution, and compares that with Egypt's total."],
        ana: ["زي ما تعد الأوراق اللي عليها ختم كل جامعة: الرقم بيقول مين بيودع أكتر، مش مين بيعمل بحث أحسن.",
              "Like counting papers stamped by each university: the number says who deposits most, not who does better research."],
        why: ["مؤسسة واحدة ممكن تكون نص الحضور، وده بيفرق في أي قراءة للرقم الكلي: المستودع مش بيتكلم عن البلد، بيتكلم عن مؤسسة.",
              "One institution can be half the presence, which changes how you read the country total: the repository is describing an institution, not a country."] },
  run: function () {
    var L = latest("ALL", "EGY"), list = instList("EGY");
    if (!L || !list.length) return { html: note(t("لا توجد بيانات.", "No data.")) };
    return {
      html: tbl([t("المؤسسة", "Institution"), t("السجلات", "Records"), t("من إجمالي مصر (كل السنوات)", "Of Egypt's total (all years)")],
        list.map(function (x) { return ["<b>" + esc(x.q) + "</b>", fmt(x.n, 0), pct((x.n / totAll("EGY")) * 100, 1)]; })) +
        figs([[t("إجمالي مصر", "Egypt total"), fmt(totAll("EGY"), 0), t("سجل", "records"), "ALL · " + META.span[0] + "–" + META.span[1]],
              [t("مجموع الست", "Six institutions"), fmt(instSum("EGY"), 0), t("سجل", "records"), t("مجموع الأعداد", "sum of counts")],
              [t("الأولى", "Largest"), fmt(list[0].n, 0), t("سجل", "records"), esc(list[0].q)]]),
      f: "count(inst) = records whose creator affiliation contains the institution name\nshare = count(inst) / ALL(EGY, " + L.y + ") × 100",
      as: t("السجل ممكن يكون فيه أكتر من مؤسسة مصرية، فالمجموع ممكن يعدّ نفس السجل مرتين. الأعداد أعداد مطابقات نصية، مش إسناد رسمي.",
            "A record can carry more than one Egyptian institution, so the sum may count the same record twice. These are text-match counts, not an official attribution."),
      cn: t("أكبر مؤسسة هي " + list[0].q + " بـ" + fmt(list[0].n, 0) + " سجلاً، أي " + pct((list[0].n / totAll("EGY")) * 100, 1) + " من إجمالي مصر. الست مؤسسات مع بعض بيغطوا " + fmt(instSum("EGY"), 0) + " سجلاً، وده " + pct((instSum("EGY") / totAll("EGY")) * 100, 1) + " — يعني جزء كبير من الحضور المصري مركّز في مؤسسات معروفة.",
            "The largest is " + list[0].q + " with " + fmt(list[0].n, 0) + " records, " + pct((list[0].n / totAll("EGY")) * 100, 1) + " of Egypt's total. The six institutions together account for " + fmt(instSum("EGY"), 0) + " records, " + pct((instSum("EGY") / totAll("EGY")) * 100, 1) + " — a large part of Egypt's presence sits in a few known institutions.")
    };
  }});

ana({ sec: "inst", ms: ["ALL"],
  t: ["تركيز الحضور في مؤسسة واحدة", "How concentrated is the presence?"],
  s: ["نصيب أكبر مؤسسة من إجمالي مصر، ومقارنته بالباقي.", "The largest institution's share of Egypt's total, against the rest."],
  ex: { what: ["بيحسب نسبة أكبر مؤسسة من الإجمالي، ويقارنها بمجموع المؤسسات التانية في القائمة.",
               "It computes the largest institution's share of the total and compares it with the sum of the other listed institutions."],
        ana: ["زي ما تلاقي محل واحد في السوق بيبيع نص البضاعة: ده بيغير معنى «السوق نشيط».",
              "Like finding one shop selling half the goods in a market: it changes what “an active market” means."],
        why: ["لو التركيز عالي، أي تغير في مؤسسة واحدة بيغيّر الرقم القومي كله، والقراءة لازم تبقى حذرة.",
              "If concentration is high, a change at one institution moves the national figure, so the reading must be careful."] },
  run: function () {
    var L = latest("ALL", "EGY"), list = instList("EGY");
    if (!L || list.length < 2) return { html: note(t("لا توجد بيانات.", "No data.")) };
    var top = list[0], rest = instSum("EGY") - top.n;
    return {
      html: figs([[t("الأولى", "Largest"), pct((top.n / totAll("EGY")) * 100, 1), "", esc(top.q)],
                  [t("باقي الخمسة", "Other five"), pct((rest / totAll("EGY")) * 100, 1), "", t("مجموعهم", "their sum")],
                  [t("غير مذكور بالاسم", "Not named"), pct(((totAll("EGY") - instSum("EGY")) / totAll("EGY")) * 100, 1), "", t("باقي السجلات", "remaining records")],
                  [t("النسبة بينهم", "Ratio"), fmt(top.n / (rest || 1), 2) + "×", "", t("الأولى ÷ الباقي", "largest ÷ rest")]]),
      f: "share(top) = " + top.n + " / " + totAll("EGY") + " = " + ((top.n / totAll("EGY")) * 100).toFixed(2) + "%\nshare(rest of six) = " + rest + " / " + totAll("EGY") + " = " + ((rest / totAll("EGY")) * 100).toFixed(2) + "%",
      as: t("القائمة ست مؤسسات مختارة، مش كل المؤسسات المصرية. «غير مذكور بالاسم» فيه مؤسسات تانية كتير وأفراد بدون انتماء.",
            "The list holds six chosen institutions, not every Egyptian institution. “Not named” includes many other institutions and individuals with no affiliation."),
      cn: t("أكبر مؤسسة لوحدها " + pct((top.n / totAll("EGY")) * 100, 1) + " من الحضور المصري، والخمسة اللي بعدها " + pct((rest / totAll("EGY")) * 100, 1) + ". الباقي " + pct(((totAll("EGY") - instSum("EGY")) / totAll("EGY")) * 100, 1) + " موزّع على مؤسسات تانية وأفراد. التركيز عالي، فأي قراءة للرقم القومي لازم تذكر ده.",
            "The largest institution alone is " + pct((top.n / totAll("EGY")) * 100, 1) + " of Egypt's presence and the next five are " + pct((rest / totAll("EGY")) * 100, 1) + ". The remaining " + pct(((totAll("EGY") - instSum("EGY")) / totAll("EGY")) * 100, 1) + " is spread over other institutions and individuals. Concentration is high, so any reading of the national figure has to say so.")
    };
  }});

ana({ sec: "inst", ms: ["ALL"],
  t: ["أكبر مؤسسة في كل دولة", "The largest institution in each country"],
  s: ["المؤسسة الأولى في كل دولة وعدد سجلاتها ونصيبها.", "Each country's top institution, its record count and its share."],
  ex: { what: ["بيلاقي أكبر مؤسسة في كل دولة من القائمة، ويحسب نصيبها من سجلات بلدها.",
               "It finds the largest listed institution in each country and computes its share of that country's records."],
        ana: ["زي ما تعرف أكبر لاعب في كل فريق: مش بيقول الفريق كله، لكنه بيقول مين بيمسك اللعب.",
              "Like identifying the biggest player on each team: it does not describe the team, but it says who holds the game."],
        why: ["بيخليك تقارن هيكل الحضور: دولة واحدة مؤسسة، ودولة حضورها موزّع.",
              "It lets you compare the shape of presence: one country is a single institution, another is spread out."] },
  run: function () {
    var rows = [];
    CTC.forEach(function (c) {
      var L = latest("ALL", c), list = instList(c);
      if (!L || !list.length) return;
      rows.push({ c: c, name: list[0].q, n: list[0].n, sh: (list[0].n / totAll(c)) * 100, y: L.y });
    });
    if (!rows.length) return { html: note(t("لا توجد بيانات.", "No data.")) };
    return {
      html: tbl([t("الدولة", "Country"), t("أكبر مؤسسة", "Largest institution"), t("السجلات", "Records"), t("نصيبها", "Its share")],
        rows.map(function (r) { return ["<b>" + esc(cname(r.c)) + "</b>", esc(r.name), fmt(r.n, 0), pct(r.sh, 1)]; })),
      f: "share = count(largest institution) / ALL(country, latest) × 100",
      as: t("القوائم مختارة يدوياً (ست مؤسسات لكل دولة)، والنصيب محسوب على إجمالي سجلات البلد في كل سنوات اللقطة. المؤسسة الأولى في القائمة مش بالضرورة الأولى في البلد فعلاً.",
            "The lists were chosen by hand (six institutions per country), and the share is against the country's records across all snapshot years. The top of the list is not necessarily the country's real leader."),
      cn: t("أكبر تركيز في " + cname(rows.sort(function (a, b) { return b.sh - a.sh; })[0].c) + "، وأقل تركيز في " + cname(rows[rows.length - 1].c) + ". الفرق بيقول إن شكل الحضور مختلف: مؤسسة مركزية في بلد، وشبكة موزّعة في بلد تاني.",
            "The highest concentration is in " + cname(rows.sort(function (a, b) { return b.sh - a.sh; })[0].c) + " and the lowest in " + cname(rows[rows.length - 1].c) + ". The difference shows the shape of presence varies: one central institution in one country, a spread network in another.")
    };
  }});

ana({ sec: "inst", ms: ["ALL"],
  t: ["الست مؤسسات مقابل باقي البلد", "The six institutions against the rest of the country"],
  s: ["نصيب المؤسسات الست من سجلات بلدها، لكل دولة.", "The six institutions' share of their country's records, for every country."],
  ex: { what: ["بيجمع سجلات المؤسسات الست في كل دولة ويقسمها على سجلات البلد.",
               "It adds the six institutions' records in each country and divides by the country's records."],
        ana: ["زي ما تقيس كام من تجارة المدينة بيمر من ست محلات معروفة.",
              "Like measuring how much of a city's trade passes through six known shops."],
        why: ["النسبة العالية معناها إن المستودع بيتقرا من خلال مؤسسات قليلة، والنسبة الصغيرة معناها إن الحضور موزّع وأصعب في القياس.",
              "A high share means the repository is read through a few institutions; a low share means presence is spread and harder to measure."] },
  run: function () {
    var rows = CTC.map(function (c) {
      var L = latest("ALL", c);
      if (!L) return null;
      var s = instSum(c);
      return { c: c, s: s, sh: (s / totAll(c)) * 100, tot: totAll(c), y: L.y };
    }).filter(Boolean).sort(function (a, b) { return b.sh - a.sh; });
    if (!rows.length) return { html: note(t("لا توجد بيانات.", "No data.")) };
    var eg = rows.filter(function (r) { return r.c === "EGY"; })[0];
    return {
      html: tbl([t("الدولة", "Country"), t("مجموع الست", "Six institutions"), t("كل السجلات", "All records"), t("النصيب", "Share")],
        rows.map(function (r) { return ["<b>" + esc(cname(r.c)) + "</b>", fmt(r.s, 0), fmt(r.tot, 0), pct(r.sh, 1)]; })),
      f: "share = Σ count(six institutions) / ALL(country, latest) × 100",
      as: t("المجموع ممكن يعدّ سجل واحد مرتين لو فيه مؤسستين من القائمة. النسبة فوق 100% مستحيلة في الواقع لكن ممكنة في الحساب ده لو التداخل كبير.",
            "The sum can count one record twice when it carries two listed institutions. A share above 100% is impossible in reality but possible in this arithmetic if overlap is large."),
      cn: t("أعلى تغطية عند " + cname(rows[0].c) + " (" + pct(rows[0].sh, 1) + ")، وأقل تغطية عند " + cname(rows[rows.length - 1].c) + " (" + pct(rows[rows.length - 1].sh, 1) + "). مصر عندها " + pct(eg.sh, 1) + "، يعني الست مؤسسات بتغطي جزء كبير من الحضور المصري، والباقي موزّع.",
            "The highest coverage is " + cname(rows[0].c) + " (" + pct(rows[0].sh, 1) + ") and the lowest " + cname(rows[rows.length - 1].c) + " (" + pct(rows[rows.length - 1].sh, 1) + "). Egypt sits at " + pct(eg.sh, 1) + ", so the six institutions cover much of Egypt's presence and the rest is spread out.")
    };
  }});

ana({ sec: "inst", ms: ["ALL"],
  t: ["مؤسسة مصرية مقابل مؤسسة من دولة تانية", "An Egyptian institution against one from another country"],
  s: ["مقارنة عدد سجلات أكبر مؤسسة في مصر بأكبر مؤسسة في كل دولة.", "Comparing Egypt's largest institution's record count with the largest in each other country."],
  ex: { what: ["بياخد أكبر مؤسسة من كل بلد ويقارن أعدادهم، عشان المقارنة تبقى بين مؤسسة ومؤسسة، مش بين بلد وبلد.",
               "It takes each country's largest institution and compares their counts, so the comparison is institution to institution, not country to country."],
        ana: ["زي ما تقارن أكبر شركة في كل بلد بدل ما تقارن الاقتصاد كله: أوضح، لكنه مش نفس السؤال.",
              "Like comparing the biggest company in each country instead of whole economies: clearer, but not the same question."],
        why: ["المقارنة بين المؤسسات بتشيل أثر عدد المؤسسات في البلد، وبتخليك تشوف إذا كانت القمة قوية ولا لأ.",
              "Comparing institutions removes the effect of how many institutions a country has, and shows whether its peak is strong."] },
  run: function () {
    var rows = CTC.map(function (c) {
      var list = instList(c);
      return list.length ? { c: c, name: list[0].q, n: list[0].n } : null;
    }).filter(Boolean).sort(function (a, b) { return b.n - a.n; });
    if (!rows.length) return { html: note(t("لا توجد بيانات.", "No data.")) };
    var eg = rows.filter(function (r) { return r.c === "EGY"; })[0];
    var rank = 1; rows.forEach(function (r, i) { if (r.c === "EGY") rank = i + 1; });
    return {
      html: tbl([t("الدولة", "Country"), t("المؤسسة", "Institution"), t("السجلات", "Records")],
        rows.map(function (r) { return ["<b>" + esc(cname(r.c)) + "</b>", esc(r.name), fmt(r.n, 0)]; })),
      f: "compare the largest listed institution per country\nEgypt: " + eg.name + " = " + eg.n,
      as: t("القوائم مختارة يدوياً، فأكبر مؤسسة في القائمة مش بالضرورة أكبر مؤسسة في البلد. الأعداد مطابقات نصية على خانة الانتماء.",
            "The lists were chosen by hand, so the top listed institution is not necessarily the country's largest. Counts are text matches on the affiliation field."),
      cn: t("أكبر مؤسسة مصرية (" + eg.name + " بـ" + fmt(eg.n, 0) + " سجل) في المرتبة " + rank + " من " + rows.length + ". الفرق عن الأولى (" + rows[0].name + " بـ" + fmt(rows[0].n, 0) + ") بيقول إن حجم المؤسسة نفسها بيفرق أكتر من حجم البلد.",
            "Egypt's largest institution (" + eg.name + " with " + fmt(eg.n, 0) + " records) ranks " + rank + " of " + rows.length + ". The gap to the top (" + rows[0].name + " with " + fmt(rows[0].n, 0) + ") says the size of the institution itself matters more than the size of the country.")
    };
  }});

ana({ sec: "inst", ms: ["ALL"],
  t: ["لو المؤسسات الست كبرت بنفس سرعة البلد", "If the six institutions grew at the country's speed"],
  s: ["مقارنة نمو المؤسسات الست بنمو إجمالي مصر، وحساب ما يعنيه الفرق.", "The six institutions' growth against Egypt's total growth, and what the difference implies."],
  ex: { what: ["بيقارن نمو المؤسسات الست (من الأعداد الحالية والسنوات) بنمو إجمالي مصر، ويشرح الفرق.",
               "It compares the six institutions' growth with Egypt's total growth and explains the difference."],
        ana: ["زي ما تلاحظ إن محل معين بينمو أسرع من السوق: معناه إنه بيكسب حصة، مش إن السوق كله بيكبر.",
              "Like noticing one shop growing faster than the market: it is gaining share, not that the whole market is growing."],
        why: ["لو المؤسسات بتبطأ والإجمالي بيكبر، فالنمو جاي من برة المؤسسات المعروفة — وده بيغير من ينتبه له.",
              "If the institutions slow while the total grows, growth is coming from outside the known institutions, which changes who to watch."] },
  run: function () {
    var L = latest("ALL", "EGY"), g = chg("ALL", "EGY", 2013, 9999);
    if (!L || !g.ok) return { html: note(t("لا توجد بيانات كافية.", "Not enough data.")) };
    var top = instList("EGY")[0];
    if (!top) return { html: note(t("لا توجد قائمة مؤسسات في اللقطة.", "No institution list in the snapshot.")) };
    var shareNow = (top.n / totAll("EGY")) * 100;
    var shareThen = (top.n / Math.pow(1 + (g.cagr || 0), g.y1 - g.y0)) / (g.a / Math.pow(1 + (g.cagr || 0), g.y1 - g.y0));
    return {
      html: figs([[t("نمو إجمالي مصر", "Egypt total growth"), g.cagr === null ? "—" : pct(g.cagr * 100, 1), t("في السنة", "per year"), g.y0 + "→" + g.y1],
                  [t("أكبر مؤسسة اليوم", "Largest institution today"), fmt(top.n, 0), t("سجل", "records"), esc(top.q)],
                  [t("نصيبها الآن", "Its share now"), pct(shareNow, 1), "", "ALL · " + L.y],
                  [t("لو النمو استمر", "At the same growth"), fmt(top.n * Math.pow(1 + (g.cagr || 0), 5), 0), t("سجل بعد 5 سنين", "records in 5 years"), t("إسقاط حسابي", "arithmetic projection")]]),
      f: "projection(5y) = " + top.n + " × (1 + " + (g.cagr === null ? 0 : g.cagr.toFixed(4)) + ")^5 = " + fmt(top.n * Math.pow(1 + (g.cagr || 0), 5), 0) + "\nshare now = " + top.n + " / " + totAll("EGY") + " = " + shareNow.toFixed(2) + "%",
      as: t("المؤسسة بتنمو بنفس سرعة البلد في الحساب ده لأن مفيش سلسلة سنوية للمؤسسات في اللقطة — الرقم بيبين الحجم المستقبلي لو حصل ده، مش تنبؤ.",
            "The institution grows at the country's rate in this arithmetic because the snapshot holds no yearly series per institution — the figure shows the future size if that happened, not a forecast."),
      cn: t("أكبر مؤسسة عندها " + fmt(top.n, 0) + " سجلاً اليوم، أي " + pct(shareNow, 1) + " من مصر. لو النمو استمر بنفس معدل البلد (" + (g.cagr === null ? "—" : pct(g.cagr * 100, 1)) + " في السنة)، هتوصل " + fmt(top.n * Math.pow(1 + (g.cagr || 0), 5), 0) + " سجلاً بعد خمس سنين — وده حساب حسابي مش قياس.",
            "The largest institution holds " + fmt(top.n, 0) + " records today, " + pct(shareNow, 1) + " of Egypt. At the country's growth rate (" + (g.cagr === null ? "—" : pct(g.cagr * 100, 1)) + " a year) it would reach " + fmt(top.n * Math.pow(1 + (g.cagr || 0), 5), 0) + " records in five years — arithmetic, not a measurement.")
    };
  }});
