/* ============================================================================
   Part 4b: analyses — section 2, what kind of material (10–18)
   ========================================================================== */
sec("kind", "نوع المادة", "What kind of material");

ana({ sec: "kind", ms: ["DATASET", "SOFTWARE", "PUBLICATION", "OTHER"],
  t: ["تكوين المادة في مصر", "Egypt's material mix"],
  s: ["عدد ونصيب كل نوع في آخر سنة كاملة في اللقطة.", "The count and share of each type in the last complete year of the snapshot."],
  ex: { what: ["بياخد آخر سنة فيها سجلات ويقسمها على أربعة أنواع: مجموعات بيانات، برمجيات، منشورات، وأنواع أخرى.",
               "It takes the latest year with records and splits it into four types: datasets, software, publications and other types."],
        ana: ["زي ما تفتح كرتونة وتشوف إيه جواها: كتب؟ عدد؟ ملفات؟ النسبة بتقول إيه نوع الشغل اللي بيتخزن.",
              "Like opening a box to see what is inside: books? tools? files? The proportions say what kind of work is stored."],
        why: ["«مفتوح» مش معناها «قابل لإعادة الاستخدام». الورقة بتتقرا، والبيانات والكود بيتستخدموا، والفرق مهم.",
              "“Open” does not mean “reusable”. A paper is read, data and code are used, and the difference matters."] },
  run: function () {
    var L = latest("ALL", "EGY");
    if (!L) return { html: note(t("لا توجد بيانات.", "No data.")) };
    var rows = ["PUBLICATION", "DATASET", "SOFTWARE", "OTHER"].map(function (m) {
      var v = val(m, "EGY", L.y);
      return { m: m, v: v === null ? 0 : v, sh: v === null ? null : (v / L.v) * 100 };
    }).sort(function (a, b) { return b.v - a.v; });
    return {
      html: figs(rows.map(function (r) { return [mname(r.m), fmt(r.v, 0), t("سجل", "records"), pct(r.sh, 1) + " " + t("من السجلات", "of records")]; })) +
        tbl([t("النوع", "Type"), t("السجلات", "Records"), t("النصيب", "Share")], rows.map(function (r) {
          return ["<b>" + esc(mname(r.m)) + "</b>", fmt(r.v, 0), pct(r.sh, 1)];
        })),
      f: "share(type) = count(type, " + L.y + ") / ALL(" + L.y + ") × 100\nALL(" + L.y + ") = " + fmt(L.v, 0),
      as: t("الأنواع الأربعة مش بتغطي 100% بالضرورة: فيه أنواع تانية (صور، ملصقات) داخلة في «أنواع أخرى» بالطرح، فأي فرق في المجموع سببه التقريب في التصنيف.",
            "The four types need not add to 100%: other types (images, posters) sit inside “other” by subtraction, so any difference in the total comes from how records are classified."),
      cn: t("أكبر نوع في " + L.y + " هو " + mname(rows[0].m) + " بـ" + fmt(rows[0].v, 0) + " سجلاً (" + pct(rows[0].sh, 1) + ")، وأصغر نوع " + mname(rows[3].m) + " بـ" + fmt(rows[3].v, 0) + " (" + pct(rows[3].sh, 1) + "). مجموعات البيانات والبرمجيات مع بعض بياخدوا " + pct((rows.filter(function (r) { return r.m === "DATASET" || r.m === "SOFTWARE"; }).reduce(function (s, r) { return s + r.sh; }, 0)), 1) + "، وده اللي بيحدد إذا كان المستودع بيتستخدم كمخزن بيانات ولا كأرشيف ورق.",
            "The largest type in " + L.y + " is " + mname(rows[0].m) + " with " + fmt(rows[0].v, 0) + " records (" + pct(rows[0].sh, 1) + ") and the smallest " + mname(rows[3].m) + " with " + fmt(rows[3].v, 0) + " (" + pct(rows[3].sh, 1) + "). Datasets and software together take " + pct((rows.filter(function (r) { return r.m === "DATASET" || r.m === "SOFTWARE"; }).reduce(function (s, r) { return s + r.sh; }, 0)), 1) + ", which is what decides whether the repository works as a data store or a paper archive.")
    };
  }});

ana({ sec: "kind", ms: ["PUBLICATION"],
  t: ["نصيب المنشورات: مصر مقابل الدول", "Publication share: Egypt against the rest"],
  s: ["نسبة المنشورات من كل سجلات كل دولة في آخر سنة عندها.", "Publications as a share of each country's records at its latest year."],
  ex: { what: ["بيحسب لكل دولة نسبة المنشورات من إجمالي سجلاتها في آخر سنة، ويرتبهم.",
               "For each country it computes publications as a share of that country's records in its latest year, then ranks them."],
        ana: ["زي ما تقارن مكتبتين: واحدة أغلبها كتب، والتانية أغلبها أرشيف وثائق. الاتنين مكتبات، لكن الاستخدام مختلف.",
              "Like comparing two libraries: one mostly books, one mostly an archive. Both are libraries, but their use differs."],
        why: ["النسبة العالية معناها إن المستودع بيتستخدم لنشر الورق مش لحفظ البيانات، وده يغيّر قراءة أي رقم تاني عن «الانفتاح».",
              "A high share means the repository is used to publish papers rather than keep data, which changes how any other “openness” figure should be read."] },
  run: function () {
    var rows = CTC.map(function (c) {
      var L = latest("ALL", c); if (!L) return null;
      var p = val("PUBLICATION", c, L.y);
      return p === null ? null : { c: c, sh: (p / L.v) * 100, v: p, tot: L.v, y: L.y };
    }).filter(Boolean).sort(function (a, b) { return b.sh - a.sh; });
    if (!rows.length) return { html: note(t("لا توجد بيانات.", "No data.")) };
    var eg = rows.filter(function (r) { return r.c === "EGY"; })[0];
    return {
      html: tbl([t("الدولة", "Country"), t("منشورات", "Publications"), t("كل السجلات", "All records"), t("النصيب", "Share"), t("السنة", "Year")],
        rows.map(function (r) { return ["<b>" + esc(cname(r.c)) + "</b>", fmt(r.v, 0), fmt(r.tot, 0), pct(r.sh, 1), String(r.y)]; })),
      f: "share(c) = PUBLICATION(c, latest) / ALL(c, latest) × 100",
      as: t("كل دولة بسنتها. النسبة بتتأثر بالتصنيف: سجل مصنف «تقرير» بيتعد منشور حتى لو جواه بيانات.",
            "Each country at its own year. The share depends on classification: a record typed as a report counts as a publication even if it carries data."),
      cn: t("أعلى نصيب للمنشورات عند " + cname(rows[0].c) + " (" + pct(rows[0].sh, 1) + ")، وأقل نصيب عند " + cname(rows[rows.length - 1].c) + " (" + pct(rows[rows.length - 1].sh, 1) + "). مصر عندها " + pct(eg.sh, 1) + "، وهي " + (eg.rank === undefined ? "" : "") + (eg.sh > median(rows.map(function (r) { return r.sh; })) ? "أعلى" : "أقل") + " من وسيط الثماني دول: " + (eg.sh > 70 ? "يعني المستودع بيتستخدم كأرشيف ورق أساساً." : "يعني فيه مساحة معتبرة لمواد غير ورقية."),
            "The highest publication share is " + cname(rows[0].c) + " (" + pct(rows[0].sh, 1) + ") and the lowest " + cname(rows[rows.length - 1].c) + " (" + pct(rows[rows.length - 1].sh, 1) + "). Egypt sits at " + pct(eg.sh, 1) + ", " + (eg.sh > median(rows.map(function (r) { return r.sh; })) ? "above" : "below") + " the eight-country median: " + (eg.sh > 70 ? "the repository is mainly a paper archive there." : "there is real room for non-paper material."))
    };
  }});

ana({ sec: "kind", ms: ["DATASET"],
  t: ["نصيب مجموعات البيانات", "The dataset share"],
  s: ["مجموعات البيانات كنسبة من سجلات كل دولة.", "Datasets as a share of each country's records."],
  ex: { what: ["بيحسب لكل دولة نسبة مجموعات البيانات من إجمالي سجلاتها، ومكان مصر بينهم.",
               "For each country it computes datasets as a share of its records, and Egypt's place among them."],
        ana: ["زي ما تقيس كام محل بيبيع مكوّنات خام وكام بيبيع أكل جاهز: الأول بيخدم ناس هتطبخ، والتاني بيخدم ناس هتاكل حالاً.",
              "Like measuring how many shops sell raw ingredients versus ready meals: the first serves people who will cook, the second people who will eat now."],
        why: ["مجموعات البيانات هي اللي بيتبني عليها شغل تاني. نسبتها الصغيرة في مصر بتقول إن الحضور مش حضوره في إعادة الاستخدام.",
              "Datasets are what other work is built on. Egypt's small share says its presence is not a reuse presence."] },
  run: function () {
    var rows = CTC.map(function (c) {
      var L = latest("ALL", c); if (!L) return null;
      var d = val("DATASET", c, L.y);
      return d === null ? null : { c: c, sh: (d / L.v) * 100, v: d, tot: L.v, y: L.y };
    }).filter(Boolean).sort(function (a, b) { return b.sh - a.sh; });
    if (!rows.length) return { html: note(t("لا توجد بيانات.", "No data.")) };
    var eg = rows.filter(function (r) { return r.c === "EGY"; })[0];
    var rank = 1; rows.forEach(function (r, i) { if (r.c === "EGY") rank = i + 1; });
    return {
      html: tbl([t("الدولة", "Country"), t("مجموعات بيانات", "Datasets"), t("كل السجلات", "All records"), t("النصيب", "Share")],
        rows.map(function (r) { return ["<b>" + esc(cname(r.c)) + "</b>", fmt(r.v, 0), fmt(r.tot, 0), pct(r.sh, 1)]; })),
      f: "share(c) = DATASET(c, latest) / ALL(c, latest) × 100\nEgypt: " + fmt(eg.v, 0) + " / " + fmt(eg.tot, 0) + " = " + eg.sh.toFixed(2) + "%",
      as: t("كل دولة بسنتها، والنصيب بيتأثر بالتصنيف: ملف بيانات مودع كـ«منشور» مش بيتعد هنا.",
            "Each country at its own year, and the share depends on classification: a data file deposited as a publication is not counted here."),
      cn: t("مصر في المرتبة " + rank + " من " + rows.length + " في نصيب مجموعات البيانات (" + pct(eg.sh, 1) + ")، مقابل أعلى نسبة عند " + cname(rows[0].c) + " (" + pct(rows[0].sh, 1) + "). يعني الحضور المصري في زينودو مش قايم على البيانات، وده الفرق الأهم في الملف ده كله.",
            "Egypt ranks " + rank + " of " + rows.length + " on the dataset share (" + pct(eg.sh, 1) + "), against the highest at " + cname(rows[0].c) + " (" + pct(rows[0].sh, 1) + "). Egypt's Zenodo presence does not rest on data, and that is the most important difference in this whole file.")
    };
  }});

ana({ sec: "kind", ms: ["SOFTWARE"],
  t: ["نصيب البرمجيات", "The software share"],
  s: ["البرمجيات كنسبة من سجلات كل دولة.", "Software as a share of each country's records."],
  ex: { what: ["بيحسب لكل دولة نسبة سجلات البرمجيات من إجمالي سجلاتها، ومكان مصر بينهم.",
               "For each country it computes software records as a share of its records, and Egypt's place."],
        ana: ["زي ما تعد العدد في ورشة: مش المنتج، لكن من غيره مفيش منتج.",
              "Like counting tools in a workshop: not the product, but without them there is no product."],
        why: ["البرمجيات هي اللي بتحوّل البحث لاستخدام متكرر عند ناس تانية، ووجودها بيرفع قيمة المستودع كله.",
              "Software is what turns research into repeated use by others, and its presence raises the value of the whole repository."] },
  run: function () {
    var rows = CTC.map(function (c) {
      var L = latest("ALL", c); if (!L) return null;
      var s = val("SOFTWARE", c, L.y);
      return s === null ? null : { c: c, sh: (s / L.v) * 100, v: s, tot: L.v, y: L.y };
    }).filter(Boolean).sort(function (a, b) { return b.sh - a.sh; });
    if (!rows.length) return { html: note(t("لا توجد بيانات.", "No data.")) };
    var eg = rows.filter(function (r) { return r.c === "EGY"; })[0];
    var rank = 1; rows.forEach(function (r, i) { if (r.c === "EGY") rank = i + 1; });
    return {
      html: tbl([t("الدولة", "Country"), t("برمجيات", "Software"), t("كل السجلات", "All records"), t("النصيب", "Share")],
        rows.map(function (r) { return ["<b>" + esc(cname(r.c)) + "</b>", fmt(r.v, 0), fmt(r.tot, 0), pct(r.sh, 1)]; })),
      f: "share(c) = SOFTWARE(c, latest) / ALL(c, latest) × 100\nEgypt: " + fmt(eg.v, 0) + " / " + fmt(eg.tot, 0) + " = " + eg.sh.toFixed(2) + "%",
      as: t("البرمجيات بتتعد بالسجل مش بالسطر: مستودع كود واحد = سجل واحد، مهما كان حجمه.",
            "Software counts by record, not by line: one code repository is one record, whatever its size."),
      cn: t("نصيب البرمجيات في مصر " + pct(eg.sh, 1) + " (" + fmt(eg.v, 0) + " سجل)، والمرتبة " + rank + " من " + rows.length + ". أعلى نصيب عند " + cname(rows[0].c) + " (" + pct(rows[0].sh, 1) + "). الفرق صغير في الأعداد الكبيرة، فالمقارنة بالنصيب أعدل من مقارنة الأعداد الخام.",
            "Egypt's software share is " + pct(eg.sh, 1) + " (" + fmt(eg.v, 0) + " records), rank " + rank + " of " + rows.length + ". The highest is " + cname(rows[0].c) + " at " + pct(rows[0].sh, 1) + ". The differences are small against large totals, so the share compares more fairly than raw counts.")
    };
  }});

ana({ sec: "kind", ms: ["DATASET", "SOFTWARE"],
  t: ["المواد القابلة لإعادة الاستخدام", "Reusable material"],
  s: ["مجموعات البيانات والبرمجيات مع بعض، كنسبة وكعدد.", "Datasets and software together, as a share and a count."],
  ex: { what: ["بيجمع نوعين — بيانات وبرمجيات — لأنهم النوعين اللي حد تاني بيستخدمهم مباشرة، ويقارن النسبة بين الدول.",
               "It adds two types — data and software — because those are what others use directly, and compares the share across countries."],
        ana: ["زي ما تفرّق بين هدية تتفرج عليها وهدية تستخدمها: الاتنين حلوين، لكن واحد بس بيفضل في الاستخدام.",
              "Like the difference between a gift you look at and a gift you use: both are fine, but only one stays in use."],
        why: ["لو عايز تقيس أثر المستودع مش حجمه، ده الرقم الأقرب: كام سجل حد يقدر يبني عليه.",
              "If you want to measure the repository's impact rather than its size, this is the closest figure: how many records someone can build on."] },
  run: function () {
    var rows = CTC.map(function (c) {
      var L = latest("ALL", c); if (!L) return null;
      var d = val("DATASET", c, L.y), s = val("SOFTWARE", c, L.y);
      if (d === null || s === null) return null;
      return { c: c, v: d + s, sh: ((d + s) / L.v) * 100, y: L.y, tot: L.v };
    }).filter(Boolean).sort(function (a, b) { return b.sh - a.sh; });
    if (!rows.length) return { html: note(t("لا توجد بيانات.", "No data.")) };
    var eg = rows.filter(function (r) { return r.c === "EGY"; })[0];
    return {
      html: tbl([t("الدولة", "Country"), t("بيانات + برمجيات", "Data + software"), t("كل السجلات", "All records"), t("النصيب", "Share")],
        rows.map(function (r) { return ["<b>" + esc(cname(r.c)) + "</b>", fmt(r.v, 0), fmt(r.tot, 0), pct(r.sh, 1)]; })),
      f: "reusable(c) = DATASET(c, latest) + SOFTWARE(c, latest)\nshare = reusable / ALL × 100\nEgypt: " + fmt(eg.v, 0) + " / " + fmt(eg.tot, 0) + " = " + eg.sh.toFixed(2) + "%",
      as: t("الجمع بيفترض إن التصنيفين متطابقين عبر الدول، والتصنيف بيحدده المودِع فممكن يختلف في الحالات الحدّية.",
            "The sum assumes the two categories mean the same across countries, but the depositor sets the type, so borderline cases can differ."),
      cn: t("المواد القابلة لإعادة الاستخدام في مصر " + fmt(eg.v, 0) + " سجل، أي " + pct(eg.sh, 1) + " من كل سجلاتها. أعلى دولة " + cname(rows[0].c) + " بـ" + pct(rows[0].sh, 1) + ". الفرق بين مصر وأعلى دولة هو الفرق بين مستودع بيحفظ ورق ومستودع بيحفظ شغل يقدر حد يبني عليه.",
            "Egypt's reusable material is " + fmt(eg.v, 0) + " records, " + pct(eg.sh, 1) + " of all its records. The highest country is " + cname(rows[0].c) + " at " + pct(rows[0].sh, 1) + ". The gap is the difference between a repository keeping paper and one keeping work others can build on.")
    };
  }});

ana({ sec: "kind", ms: ["DATASET", "SOFTWARE", "PUBLICATION"],
  t: ["التكوين اتغير من 2013؟", "Did the mix change since 2013?"],
  s: ["نصيب كل نوع في أول سنة وآخر سنة، والفرق بينهم.", "Each type's share in the first and last year, and the difference."],
  ex: { what: ["بيحسب نصيب كل نوع في 2013 وفي آخر سنة، ويطرح: الفرق بيقول هل التكوين اتحرك ناحية البيانات والكود ولا ناحية الورق.",
               "It computes each type's share in 2013 and in the latest year, then subtracts: the difference says whether the mix moved toward data and code or toward paper."],
        ana: ["زي ما تقارن محتوى الثلاجة النهاردة باللي كان فيها أول الشهر: مش بس كمية، لكن نوع.",
              "Like comparing the fridge today with the start of the month: not only quantity, but kind."],
        why: ["النمو في العدد مش معناه تحسّن في النوع. ممكن المستودع يكبر وهو بيخزن نفس نوع المادة.",
              "Growth in number does not mean improvement in kind. A repository can grow while storing the same type of material."] },
  run: function () {
    var L = latest("ALL", "EGY");
    var a = earliest("ALL", "EGY", 2013);
    if (!L || !a) return { html: note(t("لا توجد بيانات.", "Not enough data.")) };
    var rows = ["PUBLICATION", "DATASET", "SOFTWARE", "OTHER"].map(function (m) {
      var v0 = val(m, "EGY", a.y), v1 = val(m, "EGY", L.y);
      var s0 = v0 === null ? null : (v0 / a.v) * 100, s1 = v1 === null ? null : (v1 / L.v) * 100;
      return { m: m, s0: s0, s1: s1, d: (s0 === null || s1 === null) ? null : s1 - s0 };
    });
    return {
      html: tbl([t("النوع", "Type"), t("النصيب " + a.y, "Share " + a.y), t("النصيب " + L.y, "Share " + L.y), t("التغير", "Change")],
        rows.map(function (r) {
          return ["<b>" + esc(mname(r.m)) + "</b>", pct(r.s0, 1), pct(r.s1, 1),
                  { html: pctp(r.d, 1), cls: "num" }];
        })),
      f: "share(type, y) = count(type, y) / ALL(y) × 100\nchange = share(" + L.y + ") − share(" + a.y + ")",
      as: t("المقارنة بين سنتين فقط، ومش خط اتجاه. لو التصنيف اتغير في السنتين (سياسة جديدة مثلاً) الفرق يعكس التصنيف مش المحتوى.",
            "The comparison uses only two years and is not a trend line. If classification changed between them (a new policy, for example) the difference reflects the classification, not the content."),
      cn: t("بين " + a.y + " و" + L.y + " نصيب المنشورات " + (rows[0].d > 0 ? "زاد" : "قل") + " " + pct(Math.abs(rows[0].d), 1) + "، ونصيب البيانات " + (rows[1].d > 0 ? "زاد" : "قل") + " " + pct(Math.abs(rows[1].d), 1) + "، والبرمجيات " + (rows[2].d > 0 ? "زادت" : "قلت") + " " + pct(Math.abs(rows[2].d), 1) + ". التكوين " + (Math.abs(rows[1].d) + Math.abs(rows[2].d) < 2 ? "تقريباً ثابت: المستودع كبر في الحجم بنفس النوع." : "اتحرك، فالزيادة مش بس في الكم."),
            "Between " + a.y + " and " + L.y + " the publication share " + (rows[0].d > 0 ? "rose" : "fell") + " " + pct(Math.abs(rows[0].d), 1) + ", the dataset share " + (rows[1].d > 0 ? "rose" : "fell") + " " + pct(Math.abs(rows[1].d), 1) + ", and software " + (rows[2].d > 0 ? "rose" : "fell") + " " + pct(Math.abs(rows[2].d), 1) + ". The mix is " + (Math.abs(rows[1].d) + Math.abs(rows[2].d) < 2 ? "roughly unchanged: the repository grew in size with the same kind of material." : "moving, so the increase is not only in quantity."))
    };
  }});

ana({ sec: "kind", ms: ["DATASET", "SOFTWARE", "PUBLICATION"],
  t: ["أنهي نوع نما أسرع في مصر؟", "Which type grew fastest in Egypt?"],
  s: ["معدل نمو كل نوع من 2013 لآخر سنة.", "Each type's growth rate from 2013 to the latest year."],
  ex: { what: ["بيحسب معدل النمو السنوي المركّب لكل نوع على حدة، ويقارنهم.",
               "It computes each type's compound annual growth rate separately, then compares them."],
        ana: ["زي ما تقارن نمو أقسام محل: قسم الأكل نما 5% والقرطاسية 40% — المحل كله نما، لكن مركز الثقل اتغير.",
              "Like comparing a shop's departments: food grew 5% and stationery 40% — the shop grew, but its centre of gravity moved."],
        why: ["عشان تعرف إذا كانت الزيادة جاية من الورق ولا من البيانات. النوع اللي بينمو أسرع هو المستقبل.",
              "So you know whether the increase comes from paper or from data. The fastest-growing type is the future."] },
  run: function () {
    var rows = ["DATASET", "SOFTWARE", "PUBLICATION", "OTHER"].map(function (m) {
      var g = chg(m, "EGY", 2013, 9999);
      return { m: m, g: g };
    }).filter(function (r) { return r.g.ok && r.g.cagr !== null; }).sort(function (a, b) { return b.g.cagr - a.g.cagr; });
    if (!rows.length) return { html: note(t("لا توجد بيانات كافية.", "Not enough data.")) };
    return {
      html: tbl([t("النوع", "Type"), t("2013", "2013"), t("آخر سنة", "Latest"), t("النمو السنوي", "Annual growth")],
        rows.map(function (r) {
          return ["<b>" + esc(mname(r.m)) + "</b>", fmt(r.g.a, 0), fmt(r.g.b, 0) + " (" + r.g.y1 + ")", pct(r.g.cagr * 100, 1)];
        })),
      f: "CAGR(type) = (count(type, latest) / count(type, 2013))^(1/n) − 1",
      as: t("معدلات النمو على أعداد صغيرة بتكون متقلبة: نوع بدأ بـ10 سجلات ونزل لـ30 بيدّي معدل كبير، ومعناه محدود.",
            "Growth rates on small counts are volatile: a type moving from 10 records to 30 gives a large rate with limited meaning."),
      cn: t("أسرع نمو كان في " + mname(rows[0].m) + " (" + pct(rows[0].g.cagr * 100, 1) + " في السنة) وأبطأ في " + mname(rows[rows.length - 1].m) + " (" + pct(rows[rows.length - 1].g.cagr * 100, 1) + "). النوع اللي بينمو أسرع مش بالضرورة الأكبر، لكنه اللي هيغيّر التكوين بعد سنين.",
            "The fastest growth was " + mname(rows[0].m) + " (" + pct(rows[0].g.cagr * 100, 1) + " a year) and the slowest " + mname(rows[rows.length - 1].m) + " (" + pct(rows[rows.length - 1].g.cagr * 100, 1) + "). The fastest grower is not necessarily the largest, but it is the one that will change the mix in a few years.")
    };
  }});

ana({ sec: "kind", ms: ["DATASET"],
  t: ["مصر مقابل وسيط الثماني دول", "Egypt against the eight-country median"],
  s: ["نصيب البيانات والبرمجيات في مصر ناقص الوسيط، بالنقاط المئوية.", "Egypt's data-and-software share minus the median, in percentage points."],
  ex: { what: ["بيحسب وسيط نصيب المواد القابلة لإعادة الاستخدام في الثماني دول، ويطرح منه نصيب مصر.",
               "It computes the median reusable-material share across the eight countries and subtracts Egypt's share from it."],
        ana: ["زي ما تقارن درجتك بمتوسط الفصل: الفرق بيقول موقعك، مش مستواك المطلق.",
              "Like comparing your mark with the class average: the difference gives your position, not your absolute level."],
        why: ["الوسيط أقل تأثراً بالدول الكبيرة، فبيبقى مرجع أعدل من المتوسط لما الأحجام مختلفة جداً.",
              "The median is less affected by large countries, so it is a fairer reference than the mean when sizes differ widely."] },
  run: function () {
    var rows = CTC.map(function (c) {
      var L = latest("ALL", c); if (!L) return null;
      var d = val("DATASET", c, L.y), s = val("SOFTWARE", c, L.y);
      if (d === null || s === null) return null;
      return { c: c, sh: ((d + s) / L.v) * 100 };
    }).filter(Boolean);
    var eg = rows.filter(function (r) { return r.c === "EGY"; })[0];
    if (!eg) return { html: note(t("لا توجد بيانات.", "No data.")) };
    var med = median(rows.map(function (r) { return r.sh; }));
    return {
      html: figs([[t("مصر", "Egypt"), pct(eg.sh, 1), "", "DATASET+SOFTWARE"],
                  [t("وسيط الثماني", "Eight-country median"), pct(med, 1), "", rows.length + " " + t("دولة", "countries")],
                  [t("الفرق", "Difference"), pctp(eg.sh - med, 1), "", eg.sh > med ? t("فوق الوسيط", "above the median") : t("تحت الوسيط", "below the median")]]),
      f: "median = middle value of the eight shares\nEgypt " + eg.sh.toFixed(2) + "% − median " + med.toFixed(2) + "% = " + (eg.sh - med).toFixed(2) + " pp",
      as: t("الوسيط لثماني دول حساس: تغيير دولة واحدة بيفرق فيه. الرقم بيقول الموقع، ومش معناه إن مصر «أحسن» أو «أوحش».",
            "A median over eight countries is sensitive: one country moving changes it. The figure gives a position, not a verdict that Egypt is better or worse."),
      cn: t("نصيب المواد القابلة لإعادة الاستخدام في مصر " + pct(eg.sh, 1) + " مقابل وسيط " + pct(med, 1) + "، يعني " + pctp(eg.sh - med, 1) + ". " + (eg.sh < med ? "الفرق تحت الوسيط، وده متسق مع كون الحضور المصري أكثره منشورات." : "الفرق فوق الوسيط، وده معناه إن الحضور المصري فيه مواد قابلة لإعادة استخدام أكتر من المتوقع لحجمه."),
            "Egypt's reusable-material share is " + pct(eg.sh, 1) + " against a median of " + pct(med, 1) + ", a difference of " + pctp(eg.sh - med, 1) + ". " + (eg.sh < med ? "That is below the median, consistent with a presence that is mostly publications." : "That is above the median, meaning Egypt carries more reusable material than its size would suggest."))
    };
  }});

ana({ sec: "kind", ms: ["DATASET"],
  t: ["كام مجموعة بيانات ناقصة عشان نعدّي أعلى دولة؟", "How many datasets short of the top country?"],
  s: ["الفرق العددي في مجموعات البيانات بين مصر وأعلى دولة، وكم سنة محتاجة.", "The numeric gap in datasets to the top country, and the years needed."],
  ex: { what: ["بيحسب الفرق في عدد مجموعات البيانات بين مصر وأعلى دولة، ويقسمه على معدل نمو مصر عشان يطلع سنين اللحاق.",
               "It computes the dataset-count gap between Egypt and the top country, and divides it by Egypt's growth to get the years to catch up."],
        ana: ["زي ما تحسب كام خطوة ناقصة عشان توصل لحد بيمشي بنفس سرعتك: الفرق ÷ سرعتك = الوقت.",
              "Like working out how many steps behind you are from someone walking at your speed: gap ÷ your speed = time."],
        why: ["عشان تشوف إن الفرق في الأعداد ممكن يبقى كبير جداً حتى لو النسب قريبة، واللحاق بالسرعة الحالية مش عملي.",
              "So you see the gap in counts can be very large even when shares look close, and catching up at the current speed is not practical."] },
  run: function () {
    var rows = rankAt("DATASET", 9999);
    var eg = null; rows.forEach(function (r) { if (r.cty === "EGY") eg = r; });
    if (!eg || !rows.length) return { html: note(t("لا توجد بيانات.", "No data.")) };
    var top = rows[0];
    var g = chg("DATASET", "EGY", 2013, 9999);
    var perYear = g.ok ? (g.b - g.a) / g.n : null;
    var gap = top.v - eg.v;
    var yrs = perYear && perYear > 0 ? gap / perYear : null;
    return {
      html: figs([[t("مجموعات بيانات مصر", "Egypt's datasets"), fmt(eg.v, 0), t("سجل", "records"), "DATASET · " + eg.y],
                  [t("أعلى دولة", "Top country"), fmt(top.v, 0) + " (" + cname(top.cty) + ")", "", "DATASET · " + top.y],
                  [t("الفرق", "Gap"), fmt(gap, 0), t("سجل", "records"), "—"],
                  [t("سنين اللحاق", "Years to catch up"), yrs === null ? "—" : fmt(yrs, 0), t("سنة", "years"), t("بالسرعة الحالية", "at the current speed")]]),
      f: "gap = DATASET(" + cname(top.cty) + ") − DATASET(EGY) = " + fmt(top.v, 0) + " − " + fmt(eg.v, 0) + " = " + fmt(gap, 0) +
        "\nper year = (" + fmt(g.b, 0) + " − " + fmt(g.a, 0) + ") / " + g.n + " = " + (perYear === null ? "—" : fmt(perYear, 1)) +
        "\nyears = gap / per year = " + (yrs === null ? "—" : fmt(yrs, 0)),
      as: t("الحساب بيفترض إن أعلى دولة واقفة مكانها وإن مصر بتنمو بنفس المعدل الخطي، والاتنين مش هيحصلوا. الرقم بيقيس حجم الفرق، مش تنبؤ.",
            "The calculation assumes the top country stands still and Egypt grows at the same linear rate, neither of which will happen. It measures the size of the gap, not a forecast."),
      cn: t("الفرق " + fmt(gap, 0) + " مجموعة بيانات، وبمعدل النمو الحالي محتاجة " + (yrs === null ? "—" : fmt(yrs, 0)) + " سنة للحاق — بشرط إن أعلى دولة ماتنموش. الفرق في الأعداد أكبر بكتير من الفرق في النسب، وده اللي بيخلي مقارنة النسب مضللة لوحدها.",
            "The gap is " + fmt(gap, 0) + " datasets, and at the current growth it needs " + (yrs === null ? "—" : fmt(yrs, 0)) + " years to close — provided the top country does not grow. The gap in counts is far larger than the gap in shares, which is why shares alone mislead.")
    };
  }});
