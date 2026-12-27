/* ============================================================================
   Part 4e: analyses — section 5, reach and the top of the pile (34–42)
   ========================================================================== */
sec("reach", "الصدارة والوصول", "Reach and the top of the pile");

function samp(c, kind) {
  var s = SAMP[c] && SAMP[c][kind];
  if (!s || !s.list) return null;
  return { total: s.total, list: s.list };
}
function sampDl(c) { var s = samp(c, "dl"); return s ? s.list.map(function (r) { return r.dl || 0; }) : []; }
function licName(l) { return l || t("غير محدد", "not stated"); }

ana({ sec: "reach", ms: ["SAMPLE"],
  t: ["أعلى 10 سجلات مصرية تحميلاً", "The ten most-downloaded Egyptian records"],
  s: ["أسماء وأرقام من عيّنة «الأكثر تحميلاً» لمصر.", "Titles and figures from Egypt's most-downloaded sample."],
  ex: { what: ["بيعرض أعلى عشرة سجلات في عيّنة «الأكثر تحميلاً» لمصر، بعدد تحميلات كل واحد وسنته ونوعه.",
               "It shows the top ten records in Egypt's most-downloaded sample, with each one's downloads, year and type."],
        ana: ["زي ما تعرض أكتر عشرة منتجات مبيعاً في محل: بتقول إيه اللي الناس بتاخده فعلاً، مش إيه اللي موجود.",
              "Like showing a shop's ten best sellers: it says what people actually take, not what is in stock."],
        why: ["ده أوضح دليل على إن الحضور المصري بيتستخدم: مش بس موجود، لكن فيه سجلات ناس بتاخدها بانتظام.",
              "This is the clearest evidence the Egyptian presence is used: not only present, but with records people take repeatedly."] },
  run: function () {
    var s = samp("EGY", "dl");
    if (!s) return { html: note(t("لا توجد عيّنة مخزّنة.", "No sample stored.")) };
    var top = s.list.slice(0, 10);
    return {
      html: tbl([t("السجل", "Record"), t("السنة", "Year"), t("النوع", "Type"), t("تحميلات", "Downloads")],
        top.map(function (r) {
          return ['<b style="font-weight:600">' + esc((r.t || "").slice(0, 90)) + (r.t && r.t.length > 90 ? "…" : "") + '</b><div class="prov">' + esc(r.doi || "") + "</div>",
                  esc((r.pd || "").slice(0, 4)), esc(r.ty || ""), fmt(r.dl, 0)];
        })) +
        figs([[t("العيّنة", "Sample"), fmt(s.list.length, 0), t("سجل", "records"), t("الأكثر تحميلاً", "most downloaded")],
              [t("إجمالي التحميلات", "Total downloads"), fmt(s.list.reduce(function (a, r) { return a + (r.dl || 0); }, 0), 0), t("تحميل", "downloads"), "—"],
              [t("أعلى سجل", "Top record"), fmt(top[0].dl, 0), t("تحميل", "downloads"), esc((top[0].pd || "").slice(0, 4))]]),
      f: "sample = first 100 records for EGY sorted by downloads (Zenodo sort=mostdownloaded)\nlist = top 10 of that sample",
      as: t("العيّنة محددة بالترتيب مش عشوائية: دي أعلى 100 سجل تحميلاً، فالمتوسط فيها أعلى من متوسط كل السجلات بحكم التعريف.",
            "The sample is defined by sort order, not random: these are the 100 most-downloaded records, so their average is above the average of all records by construction."),
      cn: t("أعلى سجل مصري في العيّنة عنده " + fmt(top[0].dl, 0) + " تحميلاً (" + (top[0].pd || "").slice(0, 4) + ")، وأعلى عشرة مع بعض عندهم " + fmt(top.slice(0, 10).reduce(function (a, r) { return a + (r.dl || 0); }, 0), 0) + " تحميلاً. دي السجلات اللي الحضور المصري بيتمثل بيها فعلاً عند اللي بيستخدموا المستودع.",
            "The top Egyptian record in the sample has " + fmt(top[0].dl, 0) + " downloads (" + (top[0].pd || "").slice(0, 4) + "), and the top ten together have " + fmt(top.slice(0, 10).reduce(function (a, r) { return a + (r.dl || 0); }, 0), 0) + ". These are the records through which Egypt's presence is actually encountered by people using the repository.")
    };
  }});

ana({ sec: "reach", ms: ["SAMPLE"],
  t: ["العيّنة: مجموع ومتوسط ووسيط التحميلات", "The sample: total, mean and median downloads"],
  s: ["ثلاثة أرقام تصف عيّنة أعلى 100 سجل تحميلاً.", "Three figures describing the top-100 sample."],
  ex: { what: ["بيحسب مجموع التحميلات في العيّنة، ومتوسطها، ووسيطها (الرقم اللي في نص الترتيب).",
               "It computes the sample's total downloads, its mean, and its median (the middle value)."],
        ana: ["زي ما تقول: مجموع الدرجات، متوسطها، ودرجة الطالب اللي في النص — التلاتة بيوصفوا الفصل بطرق مختلفة.",
              "Like giving a class's total marks, its average, and the middle student's mark — three ways to describe the same class."],
        why: ["المتوسط بيتأثر بسجل واحد عنده تحميلات ضخمة، والوسيط لأ. الفرق بينهم بيقول إذا كانت العيّنة متوازنة ولا فيها قمة.",
              "The mean is pulled by one record with huge downloads; the median is not. The gap between them says whether the sample is even or has a peak."] },
  run: function () {
    var s = samp("EGY", "dl");
    if (!s) return { html: note(t("لا توجد عيّنة مخزّنة.", "No sample stored.")) };
    var dl = s.list.map(function (r) { return r.dl || 0; });
    var tot = dl.reduce(function (a, b) { return a + b; }, 0);
    var me = mean(dl), md = median(dl), mx = Math.max.apply(null, dl);
    return {
      html: figs([[t("المجموع", "Total"), fmt(tot, 0), t("تحميل", "downloads"), s.list.length + " " + t("سجل", "records")],
                  [t("المتوسط", "Mean"), fmt(me, 1), t("تحميل", "downloads"), "—"],
                  [t("الوسيط", "Median"), fmt(md, 1), t("تحميل", "downloads"), "—"],
                  [t("الأعلى", "Maximum"), fmt(mx, 0), t("تحميل", "downloads"), "—"]]),
      f: "total = Σ downloads = " + fmt(tot, 0) + "\nmean = total / " + dl.length + " = " + fmt(me, 1) + "\nmedian = middle of sorted downloads = " + fmt(md, 1),
      as: t("العيّنة هي أعلى 100 سجل، فكل الأرقام دي بتوصف القمة مش القاعدة. أي جملة عن «السجل المصري النموذجي» مش ممكن تتقال من هنا.",
            "The sample is the top 100 records, so every figure here describes the peak, not the norm. No statement about “the typical Egyptian record” can come from this."),
      cn: t("المتوسط " + fmt(me, 1) + " تحميلاً والوسيط " + fmt(md, 1) + "، والفرق بينهم " + fmt(me - md, 1) + " بيقول إن القمة سجل أو سجلين عندهُم أرقام ضخمة بتشد المتوسط. المجموع " + fmt(tot, 0) + " تحميلاً في 100 سجل.",
            "The mean is " + fmt(me, 1) + " downloads and the median " + fmt(md, 1) + "; the gap of " + fmt(me - md, 1) + " says one or two records with huge numbers pull the mean. The total is " + fmt(tot, 0) + " downloads across 100 records.")
    };
  }});

ana({ sec: "reach", ms: ["SAMPLE"],
  t: ["الوصول: مصر مقابل الدول", "Reach: Egypt against the rest"],
  s: ["وسيط التحميلات في عيّنة أعلى 100 سجل لكل دولة.", "The median downloads in each country's top-100 sample."],
  ex: { what: ["بياخد وسيط التحميلات في عيّنة كل دولة، ويقارنهم. الوسيط أعدل من المتوسط لأنه مش بيتأثر بسجل واحد.",
               "It takes the median downloads in each country's sample and compares them. The median is fairer than the mean because one record cannot move it."],
        ana: ["زي ما تقارن شعبية أغاني دولة بأغاني دولة تانية بالرقم اللي في نص الترتيب، مش بالمشهور الوحيد.",
              "Like comparing a country's songs with another's by the middle of the chart, not by the one hit."],
        why: ["بيقول إذا كان الحضور المصري بيتاخد فعلاً ولا موجود بس: الوسيط هو المقياس اللي مايتلاعبش فيه سجل واحد.",
              "It says whether Egypt's presence is actually taken up: the median is the measure one record cannot game."] },
  run: function () {
    var rows = CTC.map(function (c) {
      var s = samp(c, "dl"); if (!s) return null;
      var dl = s.list.map(function (r) { return r.dl || 0; });
      return { c: c, md: median(dl), mx: Math.max.apply(null, dl), n: dl.length };
    }).filter(Boolean).sort(function (a, b) { return b.md - a.md; });
    if (!rows.length) return { html: note(t("لا توجد عيّنات مخزّنة.", "No samples stored.")) };
    var rank = 1; rows.forEach(function (r, i) { if (r.c === "EGY") rank = i + 1; });
    var eg = rows[rank - 1];
    return {
      html: tbl([t("الدولة", "Country"), t("وسيط التحميلات", "Median downloads"), t("أعلى سجل", "Top record"), t("حجم العيّنة", "Sample size")],
        rows.map(function (r) { return ["<b>" + esc(cname(r.c)) + "</b>", fmt(r.md, 1), fmt(r.mx, 0), String(r.n)]; })),
      f: "median of the 100 most-downloaded records per country\nEgypt: " + fmt(eg.md, 1),
      as: t("كل العيّنات بنفس الحجم (100) وبنفس الترتيب، فالمقارنة عادلة داخل هذا التعريف. لكن العيّنة مش عشوائية، فمش بتوصف كل السجلات.",
            "Every sample is the same size (100) and the same sort order, so the comparison is fair inside that definition. But the sample is not random, so it does not describe all records."),
      cn: t("وسيط تحميلات أعلى 100 سجل لمصر " + fmt(eg.md, 1) + "، والمرتبة " + rank + " من " + rows.length + ". أعلى وسيط عند " + cname(rows[0].c) + " (" + fmt(rows[0].md, 1) + "). الرقم بيقول كام الناس فعلاً بتوصل لسجلات البلد، مش كام سجل عنده.",
            "Egypt's median across its top 100 is " + fmt(eg.md, 1) + " downloads, rank " + rank + " of " + rows.length + ". The highest median is " + cname(rows[0].c) + " at " + fmt(rows[0].md, 1) + ". The figure says how far people actually reach a country's records, not how many it has.")
    };
  }});

ana({ sec: "reach", ms: ["SAMPLE"],
  t: ["تركيز التحميلات في العيّنة", "How concentrated downloads are inside the sample"],
  s: ["نصيب أعلى 10 سجلات من إجمالي تحميلات العيّنة.", "The top ten records' share of the sample's total downloads."],
  ex: { what: ["بيجمع تحميلات أعلى 10 سجلات ويقسمها على تحميلات العيّنة كلها.",
               "It adds the top ten records' downloads and divides by the whole sample's downloads."],
        ana: ["زي ما تلاقي عشرة كتب في مكتبة بياخدوا نص الاستعارات: المكتبة كبيرة، لكن الطلب مركّز.",
              "Like finding ten books taking half a library's loans: the library is big, but demand is concentrated."],
        why: ["لو التركيز عالي، فزيادة عدد السجلات مش هتزود الاستخدام بنفس النسبة — الجودة بتفرق أكتر من الكمية.",
              "If concentration is high, adding records will not add use proportionally: quality matters more than quantity."] },
  run: function () {
    var s = samp("EGY", "dl");
    if (!s) return { html: note(t("لا توجد عيّنة مخزّنة.", "No sample stored.")) };
    var dl = s.list.map(function (r) { return r.dl || 0; }).sort(function (a, b) { return b - a; });
    var tot = dl.reduce(function (a, b) { return a + b; }, 0);
    var top10 = dl.slice(0, 10).reduce(function (a, b) { return a + b; }, 0);
    return {
      html: figs([[t("أعلى 10", "Top ten"), fmt(top10, 0), t("تحميل", "downloads"), pct((top10 / tot) * 100, 1)],
                  [t("الباقي (90)", "The other 90"), fmt(tot - top10, 0), t("تحميل", "downloads"), pct(((tot - top10) / tot) * 100, 1)],
                  [t("نصيب كل سجل في القمة", "Share per top record"), pct((top10 / tot) * 100 / 10, 1), "", t("متوسط", "average")],
                  [t("نصيب كل سجل في الباقي", "Share per remaining record"), pct(((tot - top10) / tot) * 100 / 90, 2), "", t("متوسط", "average")]]),
      f: "share(top10) = Σ downloads(top 10) / Σ downloads(100) = " + fmt(top10, 0) + " / " + fmt(tot, 0) + " = " + ((top10 / tot) * 100).toFixed(1) + "%",
      as: t("العيّنة نفسها هي أعلى 100، فالتركيز هنا متوقع. الرقم بيقيس التركيز داخل القمة، مش داخل كل السجلات.",
            "The sample is itself the top 100, so concentration here is expected. The figure measures concentration inside the peak, not across all records."),
      cn: t("أعلى 10 سجلات بتاخد " + pct((top10 / tot) * 100, 1) + " من تحميلات العيّنة، والباقي 90 سجل بياخدوا " + pct(((tot - top10) / tot) * 100, 1) + ". السجل في القمة بياخد " + fmt((top10 / tot) * 100 / 10 / (((tot - top10) / tot) * 100 / 90), 1) + " ضعف السجل في الباقي تقريباً — الاستخدام بيركز على حاجات قليلة.",
            "The top ten records take " + pct((top10 / tot) * 100, 1) + " of the sample's downloads and the other 90 take " + pct(((tot - top10) / tot) * 100, 1) + ". A record at the top takes about " + fmt((top10 / tot) * 100 / 10 / (((tot - top10) / tot) * 100 / 90), 1) + " times what one in the rest takes — use concentrates on a few items.")
    };
  }});

ana({ sec: "reach", ms: ["SAMPLE", "DATASET", "PUBLICATION"],
  t: ["التحميلات حسب نوع المادة", "Downloads by material type"],
  s: ["وسيط التحميلات لكل نوع داخل عيّنة مصر.", "The median downloads per type inside Egypt's sample."],
  ex: { what: ["بيقسم عيّنة مصر حسب النوع ويحسب وسيط التحميلات لكل نوع.",
               "It splits Egypt's sample by type and computes each type's median downloads."],
        ana: ["زي ما تشوف الكتب العلمية بتتستعار أكتر من الروايات ولا العكس في مكتبة معينة.",
              "Like seeing whether science books are borrowed more than novels in a particular library."],
        why: ["لو البيانات والبرمجيات بتتحمل أكتر من المنشورات، فالنقاش عن «الحضور» لازم يتحول ناحية البيانات مش الورق.",
              "If data and software are downloaded more than publications, the discussion about presence should move toward data, not paper."] },
  run: function () {
    var s = samp("EGY", "dl");
    if (!s) return { html: note(t("لا توجد عيّنة مخزّنة.", "No sample stored.")) };
    var by = {};
    s.list.forEach(function (r) {
      var k = r.ty || "other";
      (by[k] = by[k] || []).push(r.dl || 0);
    });
    var rows = Object.keys(by).map(function (k) { return { k: k, n: by[k].length, md: median(by[k]), mx: Math.max.apply(null, by[k]) }; })
      .sort(function (a, b) { return b.md - a.md; });
    return {
      html: tbl([t("النوع", "Type"), t("عدد في العيّنة", "In the sample"), t("وسيط التحميلات", "Median downloads"), t("أعلى سجل", "Top record")],
        rows.map(function (r) { return ["<b>" + esc(r.k) + "</b>", String(r.n), fmt(r.md, 1), fmt(r.mx, 0)]; })),
      f: "for each type: median(downloads of records of that type in the top-100 sample)",
      as: t("الأعداد داخل العيّنة صغيرة لبعض الأنواع، فالوسيط بيتقلب بسهولة. النوع اللي عنده سجلين مش بيقارن بنوع عنده خمسين.",
            "The counts inside the sample are small for some types, so the median moves easily. A type with two records cannot be compared with one that has fifty."),
      cn: t("أعلى وسيط تحميلات في العيّنة لنوع «" + rows[0].k + "» (" + fmt(rows[0].md, 1) + " تحميلاً، " + rows[0].n + " سجل)، وأقل وسيط لنوع «" + rows[rows.length - 1].k + "» (" + fmt(rows[rows.length - 1].md, 1) + "، " + rows[rows.length - 1].n + " سجل). لازم تنتبه لعدد السجلات قبل ما تعمم.",
            "The highest median in the sample is “" + rows[0].k + "” (" + fmt(rows[0].md, 1) + " downloads, " + rows[0].n + " records) and the lowest “" + rows[rows.length - 1].k + "” (" + fmt(rows[rows.length - 1].md, 1) + ", " + rows[rows.length - 1].n + " records). Check the record counts before generalising.")
    };
  }});

ana({ sec: "reach", ms: ["SAMPLE"],
  t: ["السجل الأقدم بيتحمل أكتر؟", "Do older records get downloaded more?"],
  s: ["ارتباط بين سنة النشر وعدد التحميلات داخل العيّنة.", "The correlation between publication year and downloads inside the sample."],
  ex: { what: ["بيحسب ارتباط بين سنة نشر السجل وعدد تحميلاته في عيّنة أعلى 100.",
               "It computes the correlation between a record's publication year and its downloads in the top-100 sample."],
        ana: ["زي ما تسأل: الحاجات القديمة في المكتبة بتتستعار أكتر ولا الجديدة؟",
              "Like asking whether older items in a library are borrowed more than new ones."],
        why: ["لو الارتباط سالب، فالسجلات الأقدم بتتجمع تحميلات أكتر — وده معناه إن الوقت نفسه بيعمل قيمة.",
              "If the correlation is negative, older records accumulate more downloads, meaning time itself creates value."] },
  run: function () {
    var s = samp("EGY", "dl");
    if (!s) return { html: note(t("لا توجد عيّنة مخزّنة.", "No sample stored.")) };
    var pairs = [];
    s.list.forEach(function (r) {
      var y = Number((r.pd || "").slice(0, 4));
      if (y > 1990) pairs.push([y, r.dl || 0]);
    });
    var r = pearson(pairs);
    if (r === null) return { html: note(t("لا توجد نقاط كافية.", "Not enough points.")) };
    return {
      html: figs([[t("معامل الارتباط", "Correlation"), fmt(r, 3), "", "Pearson r"],
                  [t("النقاط", "Points"), String(pairs.length), t("سجل", "records"), "—"],
                  [t("المعنى", "Reading"), r < -0.1 ? t("الأقدم أكتر تحميلاً", "older gets more") : (r > 0.1 ? t("الأحدث أكتر تحميلاً", "newer gets more") : t("مفيش اتجاه واضح", "no clear direction")), "", "—"]]),
      f: "r = Pearson correlation of (publication year, downloads) over " + pairs.length + " records = " + r.toFixed(3),
      as: t("العيّنة هي أعلى 100 تحميلاً، فالسجلات الضعيفة مش موجودة أصلاً، وده بيقلل الارتباط. الارتباط مش سببية: الأقدم ممكن يكون أكتر تحميلاً لأنه أسهل في الوصول مش لأنه أقدم.",
            "The sample is the top 100 by downloads, so weak records are absent, which weakens the correlation. Correlation is not causation: an older record may be downloaded more because it is easier to find, not because it is older."),
      cn: t("الارتباط " + fmt(r, 2) + " على " + pairs.length + " سجل، يعني " + (Math.abs(r) < 0.2 ? "مفيش علاقة واضحة بين عمر السجل وتحميلاته في القمة." : (r < 0 ? "السجلات الأقدم بتميل لتحميلات أكتر." : "السجلات الأحدث بتميل لتحميلات أكتر.")) + " الرقم مش دليل على سبب.",
            "The correlation is " + fmt(r, 2) + " over " + pairs.length + " records, meaning " + (Math.abs(r) < 0.2 ? "no clear relation between a record's age and its downloads at the top." : (r < 0 ? "older records tend to have more downloads." : "newer records tend to have more downloads.")) + " The figure is not evidence of a cause.")
    };
  }});

ana({ sec: "reach", ms: ["SAMPLE", "OPEN"],
  t: ["تراخيص عيّنة مصر", "Licences in Egypt's sample"],
  s: ["توزيع التراخيص داخل عيّنة أعلى 100 سجل.", "The licence distribution inside the top-100 sample."],
  ex: { what: ["بيعد السجلات في العيّنة حسب الترخيص المسجل، ويطلع النسب.",
               "It counts the records in the sample by recorded licence and gives the shares."],
        ana: ["زي ما تعد لوحات السيارات في شارع: النوع الشائع بيقول حاجة عن الشارع، مش عن السواقين.",
              "Like counting number plates on a street: the common type says something about the street, not the drivers."],
        why: ["الترخيص هو اللي بيحدد إذا كان «مفتوح» معناه «تقدر تستخدمه تجارياً» ولا لأ. ده الفرق اللي بيوقع ناس في مشاكل قانونية.",
              "The licence decides whether “open” means “you may use it commercially”. That is the difference that gets people into legal trouble."] },
  run: function () {
    var s = samp("EGY", "dl");
    if (!s) return { html: note(t("لا توجد عيّنة مخزّنة.", "No sample stored.")) };
    var by = {};
    s.list.forEach(function (r) { var k = licName(r.lic); by[k] = (by[k] || 0) + 1; });
    var rows = Object.keys(by).map(function (k) { return { k: k, n: by[k] }; }).sort(function (a, b) { return b.n - a.n; });
    var nc = rows.filter(function (r) { return /nc/i.test(r.k); }).reduce(function (a, r) { return a + r.n; }, 0);
    return {
      html: tbl([t("الترخيص", "Licence"), t("سجلات", "Records"), t("النصيب", "Share")],
        rows.map(function (r) { return ["<b>" + esc(r.k) + "</b>", String(r.n), pct((r.n / s.list.length) * 100, 1)]; })) +
        figs([[t("تراخيص تمنع التجاري", "Non-commercial licences"), String(nc), t("سجل", "records"), pct((nc / s.list.length) * 100, 1)],
              [t("العيّنة", "Sample"), String(s.list.length), t("سجل", "records"), "—"]]),
      f: "count by licence field, top-100 sample\nnon-commercial = records whose licence id contains “nc” = " + nc,
      as: t("الترخيص اللي المودِع اختاره هو المرجع، ومش كل السجلات بتحط ترخيص. «غير محدد» معناه إن البيانات مافيهاش ترخيص مسجل، وده مش معناه إنه مفتوح.",
            "The licence the depositor chose is the reference, and not every record states one. “Not stated” means the metadata carries no licence, which does not mean it is open."),
      cn: t("أشهر ترخيص في العيّنة «" + rows[0].k + "» بـ" + rows[0].n + " سجلاً، وفيه " + nc + " سجلاً بترخيص يمنع الاستخدام التجاري (" + pct((nc / s.list.length) * 100, 1) + "). لو هتستخدم أي سجل، الترخيص بتاعه هو اللي يحكم، مش كلمة «مفتوح».",
            "The most common licence in the sample is “" + rows[0].k + "” with " + rows[0].n + " records, and " + nc + " records carry a non-commercial licence (" + pct((nc / s.list.length) * 100, 1) + "). Before using any record, its own licence governs, not the word “open”.")
    };
  }});

ana({ sec: "reach", ms: ["SAMPLE"],
  t: ["حجم الملفات في العيّنة", "File sizes in the sample"],
  s: ["إجمالي الحجم، ووسيط عدد الملفات، وأكبر سجل.", "Total size, median files per record, and the largest record."],
  ex: { what: ["بيجمع أحجام ملفات عيّنة مصر، ويحسب وسيط عدد الملفات لكل سجل، ويلاقي أكبر سجل.",
               "It adds the file sizes in Egypt's sample, computes the median number of files per record, and finds the largest record."],
        ana: ["زي ما توزن الشنط في مطار: المجموع بيقول الحمولة، والوسيط بيقول شنطة المسافر العادي.",
              "Like weighing bags at an airport: the total gives the load, the median gives the ordinary traveller's bag."],
        why: ["الحجم بيقول تكلفة الاستضافة والحفظ، وده اعتبار حقيقي لأي مستودع. الوسيط بيقول إذا كان في سجل واحد بياخد كل المساحة.",
              "Size gives the cost of storage, a real consideration for any repository. The median says whether one record takes all the space."] },
  run: function () {
    var s = samp("EGY", "dl");
    if (!s) return { html: note(t("لا توجد عيّنة مخزّنة.", "No sample stored.")) };
    var sz = s.list.map(function (r) { return r.sz || 0; });
    var nf = s.list.map(function (r) { return r.nf || 0; });
    var tot = sz.reduce(function (a, b) { return a + b; }, 0);
    var largest = s.list.slice().sort(function (a, b) { return (b.sz || 0) - (a.sz || 0); })[0];
    return {
      html: figs([[t("إجمالي الحجم", "Total size"), big(tot), "B", s.list.length + " " + t("سجل", "records")],
                  [t("وسيط عدد الملفات", "Median files"), fmt(median(nf), 0), t("ملف", "files"), t("لكل سجل", "per record")],
                  [t("أكبر سجل", "Largest record"), big(largest.sz || 0), "B", esc((largest.t || "").slice(0, 50))],
                  [t("نصيبه من العيّنة", "Its share"), pct(((largest.sz || 0) / tot) * 100, 1), "", "—"]]),
      f: "total = Σ file sizes = " + fmt(tot, 0) + " bytes\nmedian files = " + fmt(median(nf), 0) + "\nlargest = " + fmt(largest.sz || 0, 0) + " bytes",
      as: t("الحجم من بيانات الملفات في الواجهة البرمجية، وبيخص الملفات المتاحة. السجلات المقفولة ممكن يكون حجمها مش ظاهر، فالمجموع أقل من الحقيقي.",
            "Sizes come from the files listed in the API and cover available files. A closed record's size may not show, so the total understates reality."),
      cn: t("عيّنة مصر من أعلى 100 سجل حجمها " + big(tot) + " بايت، ووسيط عدد الملفات " + fmt(median(nf), 0) + " لكل سجل. أكبر سجل لوحده بياخد " + pct(((largest.sz || 0) / tot) * 100, 1) + " من الحجم — التخزين بيتحكم فيه عدد صغير من السجلات.",
            "Egypt's top-100 sample is " + big(tot) + " bytes in total, with a median of " + fmt(median(nf), 0) + " files per record. The largest record alone takes " + pct(((largest.sz || 0) / tot) * 100, 1) + " of the size — storage is dominated by a few records.")
    };
  }});

ana({ sec: "reach", ms: ["SAMPLE"],
  t: ["أحدث 100 سجل: بيتاخدوا بسرعة؟", "The newest 100 records: taken up quickly?"],
  s: ["وسيط التحميلات في عيّنة «الأحدث» مقابل عيّنة «الأكثر تحميلاً».", "Median downloads in the “most recent” sample against the “most downloaded” sample."],
  ex: { what: ["بيقارن وسيط التحميلات في عيّنة أحدث 100 سجل بوسيط عيّنة أعلى 100. الفرق بيقول حاجة عن سرعة الاستخدام.",
               "It compares the median downloads in the newest-100 sample with the top-100 sample. The difference says something about how fast records get used."],
        ana: ["زي ما تقارن مبيعات منتج نزل الشهر ده بمبيعات الأكثر مبيعاً في المحل: الأول بيقول الطلب الحالي، والتاني بيقول التراكم.",
              "Like comparing this month's new product with the shop's best sellers: the first shows current demand, the second shows accumulation."],
        why: ["العيّنة الأحدث بتقول إذا كان السجل الجديد بياخد انتباه فوراً ولا محتاج وقت — وده بيفرق في تقييم النمو.",
              "The newest sample says whether a new record draws attention immediately or needs time, which changes how growth should be read."] },
  run: function () {
    var a = samp("EGY", "dl"), b = samp("EGY", "new");
    if (!a || !b) return { html: note(t("لا توجد عيّنتان مخزّنتان.", "Both samples are not stored.")) };
    var ma = median(a.list.map(function (r) { return r.dl || 0; }));
    var mb = median(b.list.map(function (r) { return r.dl || 0; }));
    var years = {};
    b.list.forEach(function (r) { var y = (r.pd || "").slice(0, 4); if (y) years[y] = (years[y] || 0) + 1; });
    var topYear = Object.keys(years).sort(function (x, y) { return years[y] - years[x]; })[0];
    return {
      html: figs([[t("وسيط الأكثر تحميلاً", "Median, most downloaded"), fmt(ma, 1), t("تحميل", "downloads"), "100 " + t("سجل", "records")],
                  [t("وسيط الأحدث", "Median, most recent"), fmt(mb, 1), t("تحميل", "downloads"), "100 " + t("سجل", "records")],
                  [t("النسبة", "Ratio"), ma > 0 ? fmt(mb / ma, 2) + "×" : "—", "", t("الأحدث ÷ الأعلى", "recent ÷ top")],
                  [t("سنة الأحدث الغالبة", "Main year in the newest sample"), topYear || "—", "", String(years[topYear] || 0) + " " + t("سجل", "records")]]),
      f: "median(downloads of newest 100) = " + fmt(mb, 1) + "\nmedian(downloads of top 100) = " + fmt(ma, 1) + "\nratio = " + (ma > 0 ? (mb / ma).toFixed(2) : "—"),
      as: t("العيّنة الأحدث بتشمل سجلات عمرها شهور، فتحميلاتها أقل بطبيعتها. المقارنة بتقول حجم الفرق، ومش بتقول إن السجلات الجديدة أقل قيمة.",
            "The newest sample includes records months old, so their downloads are naturally lower. The comparison gives the size of the gap, not that new records are less valuable."),
      cn: t("وسيط تحميلات أحدث 100 سجل " + fmt(mb, 1) + " مقابل " + fmt(ma, 1) + " في الأعلى تحميلاً، أي " + (ma > 0 ? fmt(mb / ma, 2) + "×" : "—") + ". الفرق طبيعي لأن السجلات الجديدة لسه بتتجمع، والرقم بيقول إن الشهرة في المستودع ده بتحتاج وقت.",
            "The newest 100 records have a median of " + fmt(mb, 1) + " downloads against " + fmt(ma, 1) + " at the top, a ratio of " + (ma > 0 ? fmt(mb / ma, 2) + "×" : "—") + ". The gap is natural because new records are still accumulating, and it says reputation in this repository takes time.")
    };
  }});

ana({ sec: "reach", ms: ["SAMPLE"],
  t: ["مين اللي بيودع سجلات مصر؟", "Who deposits Egypt's records?"],
  s: ["عدد المؤلفين لكل سجل في عيّنة مصر، وتوزيعه.", "Creators per record in Egypt's sample, and its distribution."],
  ex: { what: ["بيعد عدد المؤلفين في كل سجل داخل العيّنة، ويطلع وسيط العدد وأكثره.",
               "It counts creators per record inside the sample and gives the median and the most common count."],
        ana: ["زي ما تعد كام اسم على كل ورقة في ملف: بيقول إذا كان الشغل فردي ولا جماعي.",
              "Like counting names on each paper in a file: it says whether the work is individual or collective."],
        why: ["الشغل الجماعي معناه إن السجل بيمثل شبكة مش شخص، وأي قراءة للحضور لازم تحسب ده.",
              "Collective work means a record represents a network rather than a person, and any reading of presence has to allow for that."] },
  run: function () {
    var s = samp("EGY", "dl");
    if (!s) return { html: note(t("لا توجد عيّنة مخزّنة.", "No sample stored.")) };
    var nc = s.list.map(function (r) { return r.nc || 0; });
    var solo = nc.filter(function (x) { return x <= 1; }).length;
    var big5 = nc.filter(function (x) { return x >= 5; }).length;
    return {
      html: figs([[t("وسيط المؤلفين", "Median creators"), fmt(median(nc), 0), t("مؤلف", "creators"), "—"],
                  [t("أقصى عدد", "Maximum"), fmt(Math.max.apply(null, nc), 0), t("مؤلف", "creators"), "—"],
                  [t("سجل بمؤلف واحد أو أقل", "Records with one creator or fewer"), String(solo), t("سجل", "records"), pct((solo / nc.length) * 100, 1)],
                  [t("سجل بخمسة أو أكثر", "Records with five or more"), String(big5), t("سجل", "records"), pct((big5 / nc.length) * 100, 1)]]),
      f: "creators per record from metadata\nmedian = " + fmt(median(nc), 0) + "\nsolo = " + solo + ", five or more = " + big5,
      as: t("عدد المؤلفين من بيانات السجل، وممكن يكون مختصر (زي «وفريق العمل»). العيّنة هي أعلى 100 تحميلاً، فمش بالضرورة تمثل كل الإيداعات.",
            "Creator counts come from record metadata and can be abbreviated (for example “and the team”). The sample is the top 100 by downloads, so it need not represent all deposits."),
      cn: t("وسيط عدد المؤلفين " + fmt(median(nc), 0) + " لكل سجل، و" + pct((solo / nc.length) * 100, 1) + " من العيّنة سجل بمؤلف واحد أو أقل، و" + pct((big5 / nc.length) * 100, 1) + " بخمسة مؤلفين أو أكثر. يعني الحضور المصري في القمة مزيج بين شغل فردي وفريقات كبيرة.",
            "The median is " + fmt(median(nc), 0) + " creators per record, with " + pct((solo / nc.length) * 100, 1) + " of the sample carrying one creator or fewer and " + pct((big5 / nc.length) * 100, 1) + " carrying five or more. Egypt's presence at the top mixes individual work with large teams.")
    };
  }});
