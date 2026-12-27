/* ============================================================================
   Part 8: added analyses — the download long tail, and the shape of a deposit
   ========================================================================== */
sec("longtail", "الذيل الطويل في التحميلات", "The download long tail");

ana({ sec: "longtail", ms: ["SAMPLE"],
  t: ["جيني التحميلات جوه عينة مصر", "Gini of downloads inside Egypt's sample"],
  s: ["معامل جيني على تحميلات الـ100 سجل الأعلى تحميلاً لمصر.", "The Gini coefficient over the downloads of Egypt's top 100 records."],
  ex: { what: ["بيرتب الـ100 سجل حسب التحميلات ويحسب جيني، اللي بيقيس تركّز التحميلات.",
               "It sorts the 100 records by downloads and computes Gini, which measures how concentrated the downloads are."],
        ana: ["زي ما تقيس هل القرّاء كلهم بيقروا نفس عشر مقالات، ولا كل مقال له قارئه.",
              "Like asking whether all readers read the same ten articles or each article has its own readers."],
        why: ["تركّز عالي معناه إن الوصول بيعتمد على كام سجل. لو أهم سجل اتشال، رقم البلد كله ينزل.",
              "High concentration means reach depends on a few records. Remove the top one and the country's whole number falls."] },
  run: function () {
    var dl = dlOf("EGY", "dl");
    if (!dl || dl.length < 10) return { html: note(t("العينة مش في اللقطة.", "The sample is not in the snapshot.")) };
    var g = gini(dl), tot = sumA(dl), n = dl.length;
    var srt = dl.slice().sort(function (a, b) { return b - a; });
    return {
      html: figs([[t("جيني", "Gini"), fmt(g, 3), "", t("من 0 لـ1", "from 0 to 1")],
                  [t("السجلات", "Records"), fmt(n, 0), t("سجل", "records"), t("أعلى 100 تحميلاً", "top 100 by downloads")],
                  [t("إجمالي التحميلات", "Total downloads"), fmt(tot, 0), t("تحميل", "downloads"), t("في العينة", "in the sample")],
                  [t("الأعلى مقابل الوسيط", "Top vs median"), fmt(srt[0] / median(dl), 1) + "×", "", t("مرة", "times")]]),
      f: "G = Σ(2i − n − 1)·xᵢ / (n·Σxᵢ) = " + fmt(g, 3) + "\n" + t("الوسيط", "median") + " = " + fmt(median(dl), 1) + " · " + t("الأعلى", "max") + " = " + fmt(srt[0], 0),
      as: t("العينة هي أعلى 100 سجل تحميلاً، مش عينة عشوائية، فجيني جواها بيقيس تركّز القمة مش تركّز كل سجلات مصر. القيمة الحقيقية للبلد كله أعلى بكتير لأن باقي السجلات تحميلاتها أقل.",
            "The sample is the top 100 by downloads, not a random draw, so Gini inside it measures concentration at the top, not across all Egyptian records. The true value for the country is far higher because the remaining records have fewer downloads."),
      cn: t("جيني جوه أعلى 100 سجل " + fmt(g, 3) + "، وأعلى سجل عنده " + fmt(srt[0] / median(dl), 1) + " أضعاف الوسيط. حتى جوه القمة في تركّز: الوصول مش موزّع على الـ100 بالتساوي، وفيه كام سجل شايلين نص الوزن.",
            "Gini inside the top 100 is " + fmt(g, 3) + ", and the top record has " + fmt(srt[0] / median(dl), 1) + " times the median. Even at the top there is concentration: reach is not spread evenly across the 100, and a few records carry much of the weight.")
    };
  }});

ana({ sec: "longtail", ms: ["SAMPLE"],
  t: ["كام سجل بياخد نص التحميلات؟", "How many records take half the downloads?"],
  s: ["عدد السجلات اللي لازم تجمعها لحد ما توصل لنص إجمالي التحميلات في العينة.", "How many records you must add up to reach half the sample's total downloads."],
  ex: { what: ["بيرتب السجلات تنازلياً ويجمع لحد ما يوصل لنص الإجمالي، ويعد كام سجل احتاج.",
               "It sorts the records descending, adds them until it passes half the total, and counts how many it took."],
        ana: ["زي ما تلاقي كام عميل بيعملوا نص إيراد المحل: عدد صغير غالباً.",
              "Like finding how many customers produce half a shop's revenue: usually a small number."],
        why: ["العدد ده هو حجم القمة الحقيقية. لو 5 سجلات بتحمل النص، فأي تقييم للوصول لازم يبدأ بيهم.",
              "That count is the size of the real peak. If five records carry half, any assessment of reach has to start with them."] },
  run: function () {
    var dl = dlOf("EGY", "dl");
    if (!dl || dl.length < 10) return { html: note(t("العينة مش في اللقطة.", "The sample is not in the snapshot.")) };
    var srt = dl.slice().sort(function (a, b) { return b - a; }), tot = sumA(srt), half = tot / 2, acc = 0, k = 0;
    while (k < srt.length && acc < half) { acc += srt[k]; k++; }
    return {
      html: figs([[t("نص التحميلات", "Half the downloads"), fmt(half, 0), t("تحميل", "downloads"), t("من " + fmt(tot, 0), "of " + fmt(tot, 0))],
                  [t("السجلات المطلوبة", "Records needed"), fmt(k, 0), t("سجل", "records"), t("من 100", "of 100")],
                  [t("نصيبهم", "Their share"), pct((k / srt.length) * 100, 0), "", t("من السجلات", "of the records")],
                  [t("متوسطهم", "Their average"), fmt(acc / k, 0), t("تحميل", "downloads"), t("للسجل", "per record")]]),
      f: "Σ" + t(" من الأعلى", " from the top") + " ≥ " + fmt(half, 0) + " ⟹ k = " + k + " " + t("سجل", "records") + "\n" + t("نصيبهم", "their share") + " = " + pct((k / srt.length) * 100, 0) + " " + t("من السجلات", "of records"),
      as: t("الحساب جوه عينة أعلى 100 تحميلاً، فالنص هنا نص العينة مش نص مصر كلها. في البلد كله العدد المطلوب أصغر كنسبة لأن باقي السجلات تحميلاتها أقل.",
            "The calculation is inside the top-100 sample, so the half here is half the sample, not half of all Egypt. Across the whole country the number needed is a smaller proportion, because the remaining records have fewer downloads."),
      cn: t(fmt(k, 0) + " سجل بس من الـ100 بيمثلوا نص التحميلات، أي " + pct((k / srt.length) * 100, 0) + " من السجلات. القمة صغيرة وثقيلة، وأي قراءة للوصول لازم تعرف إنها بتتكلم عن كام سجل فعلاً.",
            "Just " + fmt(k, 0) + " of the 100 records hold half the downloads, " + pct((k / srt.length) * 100, 0) + " of the records. The peak is small and heavy, and any reading of reach has to say how few records it actually describes.")
    };
  }});

ana({ sec: "longtail", ms: ["SAMPLE"],
  t: ["أعلى سجل: نصيبه وبعده عن الوسيط", "The top record: its share and its distance from the median"],
  s: ["أعلى سجل تحميلاً في مصر، ونصيبه من العينة، والفرق بينه وبين السجل اللي بعده.", "Egypt's most-downloaded record, its share of the sample, and the gap to the record after it."],
  ex: { what: ["بيلاقي أعلى سجل، ويحسب نصيبه من إجمالي العينة، والفرق بينه وبين التاني، وعنوانه.",
               "It finds the top record, computes its share of the sample total, its gap to the second, and names it."],
        ana: ["زي ما تلاقي أشهر منتج في محل: نصيبه من المبيعات ومسافته عن اللي بعده.",
              "Like finding a shop's best-selling product: its share of sales and its lead over the next one."],
        why: ["سجل واحد بيشيل نصيب كبير معناه إن رقم البلد هش: بيتوقف على سجل مش على منظومة.",
              "One record carrying a big share means the country's number is fragile: it depends on a record, not on a system."] },
  run: function () {
    var l = smp("EGY", "dl");
    if (!l || l.length < 10) return { html: note(t("العينة مش في اللقطة.", "The sample is not in the snapshot.")) };
    var srt = l.slice().sort(function (a, b) { return (b.dl || 0) - (a.dl || 0); });
    var tot = sumA(srt.map(function (r) { return r.dl || 0; }));
    var t0 = srt[0], t1 = srt[1];
    return {
      html: figs([[t("أعلى سجل", "Top record"), fmt(t0.dl || 0, 0), t("تحميل", "downloads"), t0.pd || "—"],
                  [t("نصيبه", "Its share"), pct(((t0.dl || 0) / tot) * 100, 1), "", t("من العينة", "of the sample")],
                  [t("الفرق عن التاني", "Gap to second"), fmt((t0.dl || 0) - (t1.dl || 0), 0), t("تحميل", "downloads"), fmt(t1.dl || 0, 0) + " " + t("للتاني", "for the second")],
                  [t("أضعاف الوسيط", "Times the median"), fmt((t0.dl || 0) / median(srt.map(function (r) { return r.dl || 0; })), 1) + "×", "", t("مرة", "times")]]) +
        cap(t("عنوان أعلى سجل: ", "Title of the top record: ") + "<bdi>" + esc(String(t0.t || "").slice(0, 160)) + "</bdi>"),
      f: "share = " + fmt(t0.dl || 0, 0) + " / " + fmt(tot, 0) + " = " + (((t0.dl || 0) / tot) * 100).toFixed(1) + "%\ngap = " + fmt(t0.dl || 0, 0) + " − " + fmt(t1.dl || 0, 0) + " = " + fmt((t0.dl || 0) - (t1.dl || 0), 0),
      as: t("العينة مرتبة بالتحميلات أصلاً، فأعلى سجل فيها هو أعلى سجل في العينة وليس بالضرورة أعلى سجل في مصر كلها. التحميلات بتتراكم بالوقت، فالسجل القديم له وقت أطول.",
            "The sample is already sorted by downloads, so its top record is the top of the sample and not necessarily the top of all Egypt. Downloads accumulate over time, so an older record has had longer to gather them."),
      cn: t("أعلى سجل عنده " + fmt(t0.dl || 0, 0) + " تحميل، أي " + pct(((t0.dl || 0) / tot) * 100, 1) + " من تحميلات العينة، وبيفوق التاني بـ" + fmt((t0.dl || 0) - (t1.dl || 0), 0) + " تحميل. " + (((t0.dl || 0) / tot) > 0.15 ? "نصيب كبير لسجل واحد: رقم الوصول هنا بيتوقف على سجل واحد." : "النصيب مش ضخم، والوصول موزّع على أكتر من سجل."),
            "The top record has " + fmt(t0.dl || 0, 0) + " downloads, " + pct(((t0.dl || 0) / tot) * 100, 1) + " of the sample's downloads, and leads the second by " + fmt((t0.dl || 0) - (t1.dl || 0), 0) + ". " + (((t0.dl || 0) / tot) > 0.15 ? "That is a big share for one record: reach here depends on a single record." : "The share is not extreme, and reach is spread over more than one record."))
    };
  }});

ana({ sec: "longtail", ms: ["SAMPLE"],
  t: ["تحميل لكل ملف: الوصول بوحدة الملف", "Downloads per file: reach per unit of files"],
  s: ["إجمالي التحميلات مقسوماً على إجمالي عدد الملفات في العينة، ومقارنته بالدول الأخرى.", "Total downloads divided by total files in the sample, compared with the other countries."],
  ex: { what: ["بيجمع التحميلات ويقسمها على مجموع الملفات في العينة، فيطلع متوسط تحميل لكل ملف.",
               "It adds the downloads and divides by the total files in the sample, giving downloads per file."],
        ana: ["زي ما تحسب كام واحد قرأ كل صفحة من كتيّب، مش كام واحد خد الكتيّب بس.",
              "Like counting how many read each page of a booklet, not just how many took the booklet."],
        why: ["السجل اللي فيه 100 ملف مش زي سجل فيه ملف واحد. التحميل لكل ملف بيقيس عمق الوصول مش عدد السجلات.",
              "A record with 100 files is not the same as one with a single file. Downloads per file measures depth of reach, not record count."] },
  run: function () {
    var rows = [];
    CTC.forEach(function (c) {
      var l = smp(c, "dl");
      if (!l) return;
      var d = 0, f = 0;
      l.forEach(function (r) { d += r.dl || 0; f += r.nf || 0; });
      if (f > 0) rows.push({ c: c, d: d, f: f, r: d / f });
    });
    if (rows.length < 4) return { html: note(t("العينات مش في اللقطة.", "The samples are not in the snapshot.")) };
    rows.sort(function (a, b) { return b.r - a.r; });
    var eg = null; rows.forEach(function (r) { if (r.c === "EGY") eg = r; });
    return {
      html: tbl([t("الدولة", "Country"), t("تحميلات", "Downloads"), t("ملفات", "Files"), t("لكل ملف", "Per file")],
        rows.map(function (r) {
          return ["<b>" + esc(cname(r.c)) + "</b>", fmt(r.d, 0), fmt(r.f, 0), { html: fmt(r.r, 1), cls: "num" }];
        })),
      f: "perFile = Σ downloads / Σ files = " + (eg ? fmt(eg.d, 0) + " / " + fmt(eg.f, 0) + " = " + eg.r.toFixed(1) : "—") + "\n" + t("وسيط الثماني", "median of the eight") + " = " + fmt(median(rows.map(function (r) { return r.r; })), 1),
      as: t("العينة أعلى 100 سجل تحميلاً، فالمتوسط ده بيوصف القمة مش كل السجلات. عدد الملفات جاي من السجل نفسه وممكن يكون صفر لسجل بلا ملفات مرفوعة.",
            "The sample is the top 100 by downloads, so this average describes the top, not all records. The file count comes from each record and can be zero for a record with no uploaded files."),
      cn: t("مصر عندها " + (eg ? fmt(eg.r, 1) : "—") + " تحميل لكل ملف، مقابل وسيط " + fmt(median(rows.map(function (r) { return r.r; })), 1) + " للثماني. " + (eg && eg.r > median(rows.map(function (r) { return r.r; })) ? "الوصول لكل ملف أعلى من الوسيط، يعني التحميلات مش متضخمة بعدد ملفات كبير." : "الوصول لكل ملف أقل من الوسيط، يعني التحميلات جاية من عدد ملفات كبير مش من عمق قراءة."),
            "Egypt has " + (eg ? fmt(eg.r, 1) : "—") + " downloads per file against an eight-country median of " + fmt(median(rows.map(function (r) { return r.r; })), 1) + ". " + (eg && eg.r > median(rows.map(function (r) { return r.r; })) ? "Reach per file is above the median, so downloads are not inflated by a large file count." : "Reach per file is below the median, so downloads come from a large file count rather than depth of reading."))
    };
  }});

ana({ sec: "longtail", ms: ["SAMPLE"],
  t: ["تحميل لكل ميجابايت: الوصول مقابل الحجم", "Downloads per megabyte: reach against stored size"],
  s: ["التحميلات مقسومة على الحجم المخزّن في العينة، لكل دولة.", "Downloads divided by the stored size in the sample, for every country."],
  ex: { what: ["بيقسم إجمالي التحميلات في العينة على إجمالي حجم الملفات، فيطلع كام تحميل لكل ميجابايت.",
               "It divides the sample's total downloads by its total stored bytes, giving downloads per megabyte."],
        ana: ["زي ما تقارن ملعب صغير بملعب كبير: عدد الجمهور لوحده مش مقياس، لازم تعرف الجمهور على مساحة الملعب.",
              "Like comparing a small stadium with a large one: the crowd alone says little without the area it fills."],
        why: ["دولة عندها تحميلات كتير من ملفات ضخمة مش زي دولة بتوصل بنفس العدد من ملفات صغيرة. الرقم ده بيقارن الكفاءة مش الحجم.",
              "A country with many downloads from huge files is not the same as one reaching the same count from small files. This compares efficiency, not size."] },
  run: function () {
    var rows = [];
    CTC.forEach(function (c) {
      var l = smp(c, "dl");
      if (!l) return;
      var d = 0, b = 0;
      l.forEach(function (r) { d += r.dl || 0; b += r.sz || 0; });
      if (b > 0) rows.push({ c: c, d: d, b: b, r: d / (b / 1048576) });
    });
    if (rows.length < 4) return { html: note(t("العينات مش في اللقطة.", "The samples are not in the snapshot.")) };
    rows.sort(function (a, b) { return b.r - a.r; });
    var eg = null; rows.forEach(function (r) { if (r.c === "EGY") eg = r; });
    return {
      html: tbl([t("الدولة", "Country"), t("تحميلات", "Downloads"), t("الحجم", "Size"), t("لكل ميجابايت", "Per MB")],
        rows.map(function (r) {
          return ["<b>" + esc(cname(r.c)) + "</b>", fmt(r.d, 0), byteSz(r.b), { html: fmt(r.r, 2), cls: "num" }];
        })),
      f: "perMB = Σ downloads / (Σ bytes / 1,048,576) = " + (eg ? fmt(eg.d, 0) + " / " + fmt(eg.b / 1048576, 0) + " = " + eg.r.toFixed(2) : "—") + "\n" + t("وسيط الثماني", "median of the eight") + " = " + fmt(median(rows.map(function (r) { return r.r; })), 2),
      as: t("الحجم المسجّل هو حجم الملفات في السجل كما تعطيه الواجهة البرمجية، ومش حجم التحميل الفعلي. العينة أعلى 100 تحميلاً، فالرقم بيخص القمة.",
            "The stored size is the record's file size as the API reports it, not the bytes actually downloaded. The sample is the top 100 by downloads, so this covers the top of the pile."),
      cn: t("مصر عندها " + (eg ? fmt(eg.r, 2) : "—") + " تحميل لكل ميجابايت، مقابل وسيط " + fmt(median(rows.map(function (r) { return r.r; })), 2) + " للثماني، وأعلى دولة " + cname(rows[0].c) + " بـ" + fmt(rows[0].r, 2) + ". الفرق بيوضح إن الوصول مش دالة للحجم: فيه دول بتوصل بأقل حجم مخزّن.",
            "Egypt has " + (eg ? fmt(eg.r, 2) : "—") + " downloads per megabyte against an eight-country median of " + fmt(median(rows.map(function (r) { return r.r; })), 2) + ", with " + cname(rows[0].c) + " highest at " + fmt(rows[0].r, 2) + ". The spread shows reach is not a function of size: some countries reach further with less stored.")
    };
  }});

ana({ sec: "longtail", ms: ["SAMPLE"],
  t: ["الوسيط مقابل المتوسط: شكل التوزيع", "Median against mean: the shape of the distribution"],
  s: ["نسبة المتوسط للوسيط في تحميلات كل دولة، وعدد السجلات اللي بترفع المتوسط.", "The mean-to-median ratio in each country's downloads, and how many records lift the mean."],
  ex: { what: ["بيقسم متوسط التحميلات على وسيطها لكل دولة، ويطلع نسبة، وبيعد السجلات اللي فوق المتوسط.",
               "It divides the mean downloads by the median for each country, giving a ratio, and counts records above the mean."],
        ana: ["زي ما تعرف إن متوسط الدخل عالي بفضل قلة أصحاب الدخول الضخمة: الوسيط بيقول الوضع الحقيقي للناس العادية.",
              "Like knowing an average income is high because of a few huge earners: the median describes the ordinary case."],
        why: ["نسبة كبيرة معناها إن الصورة اللي بيشوفها أي حد من المتوسط مضللة. الوسيط أدق لما التوزيع مش متساوي.",
              "A large ratio means anyone reading the mean is misled. The median is truer when the distribution is uneven."] },
  run: function () {
    var rows = [];
    CTC.forEach(function (c) {
      var dl = dlOf(c, "dl");
      if (!dl || dl.length < 10) return;
      var m = mean(dl), md = median(dl), above = dl.filter(function (x) { return x > m; }).length;
      rows.push({ c: c, m: m, md: md, r: m / md, above: above });
    });
    if (rows.length < 4) return { html: note(t("العينات مش في اللقطة.", "The samples are not in the snapshot.")) };
    rows.sort(function (a, b) { return b.r - a.r; });
    var eg = null; rows.forEach(function (r) { if (r.c === "EGY") eg = r; });
    return {
      html: tbl([t("الدولة", "Country"), t("المتوسط", "Mean"), t("الوسيط", "Median"), t("النسبة", "Ratio"), t("فوق المتوسط", "Above the mean")],
        rows.map(function (r) {
          return ["<b>" + esc(cname(r.c)) + "</b>", fmt(r.m, 0), fmt(r.md, 0), { html: fmt(r.r, 2) + "×", cls: "num" }, fmt(r.above, 0) + " / 100"];
        })),
      f: "ratio = mean / median" + (eg ? " = " + fmt(eg.m, 0) + " / " + fmt(eg.md, 0) + " = " + eg.r.toFixed(2) + "×" : "") + "\n" + t("أعلى نسبة", "highest ratio") + ": " + cname(rows[0].c) + " = " + fmt(rows[0].r, 2) + "×",
      as: t("العينة 100 سجل بالظبط، فالنسبة بتتقارن بين الدول على نفس الحجم. لكن العينة هي الأعلى تحميلاً، فالوسيط جواها أعلى من وسيط كل سجلات البلد.",
            "Every sample holds exactly 100 records, so the ratio compares countries at the same size. But the sample is the most-downloaded, so its median is above the median of all of that country's records."),
      cn: t("نسبة المتوسط للوسيط في مصر " + (eg ? fmt(eg.r, 2) : "—") + "×، وفي " + cname(rows[0].c) + " " + fmt(rows[0].r, 2) + "×، و" + fmt(rows[rows.length - 1].above, 0) + " سجل بس فوق المتوسط في الدولة الأخيرة. النسبة الكبيرة معناها إن المتوسط بيتحكم فيه كام سجل، والوسيط هو اللي بيوصف السجل العادي.",
            "Egypt's mean-to-median ratio is " + (eg ? fmt(eg.r, 2) : "—") + "×, " + cname(rows[0].c) + "'s is " + fmt(rows[0].r, 2) + "×, and only " + fmt(rows[rows.length - 1].above, 0) + " records in the last country sit above its mean. A large ratio means a few records set the mean while the median describes the ordinary record.")
    };
  }});

ana({ sec: "longtail", ms: ["SAMPLE"],
  t: ["عمر السجلات اللي بتتحمّل أكتر", "The age of the most-downloaded records"],
  s: ["وسيط سنين السجلات الأعلى تحميلاً، ونصيب ما نُشر قبل 2020 منها.", "The median age of the top-downloaded records, and the share published before 2020."],
  ex: { what: ["بيحسب لكل سجل في العينة عدد السنين من نشره لآخر سنة في اللقطة، ويطلع الوسيط ونصيب القديم.",
               "For each record in the sample it computes the years from publication to the snapshot's last year, then takes the median and the share that are old."],
        ana: ["زي ما تلاقي أشهر فيديو على قناة غالباً من سنين، مش من الشهر اللي فات: الشهرة بتحتاج وقت.",
              "Like finding a channel's most-watched video is usually years old, not from last month: attention takes time."],
        why: ["لو القمة قديمة، فالسجلات الجديدة لسه ما خدتش فرصتها، ومقارنة الدول بالتحميلات بتعاقب اللي بيبدأ دلوقتي.",
              "If the top is old, newer records have not had their chance, and comparing countries by downloads punishes those starting now."] },
  run: function () {
    var l = smp("EGY", "dl");
    if (!l) return { html: note(t("العينة مش في اللقطة.", "The sample is not in the snapshot.")) };
    var yEnd = META.span[1], ages = [], old = 0, n = 0;
    l.forEach(function (r) {
      if (!r.pd) return;
      var y = parseInt(String(r.pd).slice(0, 4), 10);
      if (!y) return;
      ages.push(yEnd - y); n++;
      if (y < 2020) old++;
    });
    if (!n) return { html: note(t("لا توجد تواريخ نشر في العينة.", "No publication dates in the sample.")) };
    var md = median(ages);
    return {
      html: figs([[t("وسيط العمر", "Median age"), fmt(md, 1), t("سنة", "years"), t("من النشر", "since publication")],
                  [t("نُشر قبل 2020", "Published before 2020"), pct((old / n) * 100, 1), "", fmt(old, 0) + " / " + n],
                  [t("أقدم سجل", "Oldest"), fmt(Math.max.apply(null, ages), 0), t("سنة", "years"), t("عمره", "old")],
                  [t("أحدث سجل", "Newest"), fmt(Math.min.apply(null, ages), 0), t("سنة", "years"), t("عمره", "old")]]),
      f: "age = " + yEnd + " − year(pd)\n" + t("وسيط العمر", "median age") + " = " + fmt(md, 1) + " " + t("سنة", "years") + "\n" + t("نصيب قبل 2020", "share before 2020") + " = " + old + " / " + n + " = " + ((old / n) * 100).toFixed(1) + "%",
      as: t("العمر محسوب لآخر سنة في اللقطة (" + yEnd + ") وليس لتاريخ السحب بالظبط، فالسجل المنشور في ديسمبر " + yEnd + " عمره صفر هنا. التحميلات بتتراكم، فالقديم له وقت أطول بطبيعته.",
            "Age is measured to the snapshot's last year (" + yEnd + "), not to the exact download date, so a record published in December " + yEnd + " counts as zero years old. Downloads accumulate, so older records naturally had longer."),
      cn: t("وسيط عمر السجلات الأعلى تحميلاً " + fmt(md, 1) + " سنة، و" + pct((old / n) * 100, 1) + " منها نُشر قبل 2020. " + (md >= 3 ? "القمة قديمة فعلاً، فالسجلات الجديدة لسه في بداية عمرها ومقارنتها بالقديمة مش عادلة." : "القمة حديثة نسبياً، والتحميلات بتتجمع بسرعة أكبر من المتوقع."),
            "The median age of the top-downloaded records is " + fmt(md, 1) + " years and " + pct((old / n) * 100, 1) + " of them were published before 2020. " + (md >= 3 ? "The top really is old, so newer records are still early in their life and comparing them with old ones is not fair." : "The top is relatively recent, and downloads accumulate faster than expected."))
    };
  }});

ana({ sec: "longtail", ms: ["SAMPLE"],
  t: ["التقاطع بين أحدث 100 وأعلى 100", "The overlap between the newest 100 and the top 100"],
  s: ["كام سجل موجود في العينتين، والفرق في التحميلات بينهم.", "How many records appear in both samples, and the download gap between them."],
  ex: { what: ["بيقارن قائمة أحدث 100 سجل بقائمة أعلى 100 تحميلاً، ويطلع عدد السجلات المشتركة، والفرق في التحميلات.",
               "It compares the newest 100 records with the top 100 by downloads, counts the records in both, and measures the download gap."],
        ana: ["زي ما تشوف هل الجديد بيوصل بسرعة ولا محتاج وقت: لو مفيش تقاطع، فالجديد لسه ما وصلش.",
              "Like checking whether new arrivals reach fast or need time: no overlap means the new ones have not arrived yet."],
        why: ["التقاطع بيقيس سرعة الوصول. لو قريب من صفر، فالشهرة بتاخد سنين، وأي تقييم للسنة الحالية مبكر.",
              "The overlap measures how fast reach happens. Near zero means fame takes years and any judgement of the current year is early."] },
  run: function () {
    var a = smp("EGY", "dl"), b = smp("EGY", "new");
    if (!a || !b) return { html: note(t("العينتين مش في اللقطة.", "The samples are not in the snapshot.")) };
    var ids = {}; a.forEach(function (r) { ids[r.id] = r; });
    var both = b.filter(function (r) { return ids[r.id]; });
    var dlA = dlOf("EGY", "dl"), dlB = dlOf("EGY", "new");
    return {
      html: figs([[t("مشترك", "In both"), fmt(both.length, 0), t("سجل", "records"), t("من 100", "of 100")],
                  [t("وسيط تحميلات الأعلى", "Median of the top 100"), fmt(median(dlA), 0), t("تحميل", "downloads"), t("العينة الأولى", "first sample")],
                  [t("وسيط تحميلات الأحدث", "Median of the newest 100"), fmt(median(dlB), 0), t("تحميل", "downloads"), t("العينة التانية", "second sample")],
                  [t("النسبة", "Ratio"), fmt(median(dlA) / median(dlB), 1) + "×", "", t("الأعلى ÷ الأحدث", "top ÷ newest")]]),
      f: "overlap = |{new 100} ∩ {top 100}| = " + both.length + "\n" + t("وسيط التحميلات", "median downloads") + ": " + fmt(median(dlA), 0) + " (" + t("أعلى", "top") + ") vs " + fmt(median(dlB), 0) + " (" + t("أحدث", "newest") + ")",
      as: t("العينتان من نفس البلد ونفس القاعدة، والترتيب في كل واحدة مختلف. التقاطع بيقيس الاثنين في نفس اللحظة، فالتحميلات في العينتين اتقريت في نفس تاريخ السحب.",
            "Both samples are from the same country and the same index, sorted differently. The overlap compares them at one moment, so both download counts were read at the same harvest date."),
      cn: t("عدد السجلات الموجودة في العينتين " + fmt(both.length, 0) + " من 100، ووسيط تحميلات الأعلى " + fmt(median(dlA), 0) + " مقابل " + fmt(median(dlB), 0) + " للأحدث، أي " + fmt(median(dlA) / median(dlB), 1) + " أضعاف. " + (both.length <= 5 ? "التقاطع شبه معدوم: الوصول بياخد وقت، وأي حكم على سجلات السنة الحالية مبكر." : "فيه تقاطع ملحوظ: بعض السجلات الجديدة وصلت بسرعة، والوصول مش حكر على القديم."),
            "The number of records in both samples is " + fmt(both.length, 0) + " out of 100, and the median downloads are " + fmt(median(dlA), 0) + " for the top against " + fmt(median(dlB), 0) + " for the newest, " + fmt(median(dlA) / median(dlB), 1) + " times. " + (both.length <= 5 ? "The overlap is almost nil: reach takes time and judging this year's records now is early." : "There is a visible overlap: some new records arrived fast, so reach is not reserved for the old."))
    };
  }});

sec("deposit", "شكل الإيداع", "The shape of a deposit");

ana({ sec: "deposit", ms: ["SAMPLE"],
  t: ["ملفات لكل سجل", "Files per record"],
  s: ["متوسط عدد الملفات في السجل، لمصر مقابل وسيط الثماني.", "The average number of files per record, Egypt against the eight-country median."],
  ex: { what: ["بيقسم مجموع الملفات على عدد السجلات في العينة، لكل دولة.",
               "It divides the total files by the number of records in the sample, for every country."],
        ana: ["زي ما تقيس كام صفحة في الملف الواحد: سجل بملف واحد وسجل بعشرة ملفات حاجتين مختلفتين.",
              "Like measuring pages per document: a record with one file and one with ten are different things."],
        why: ["ملفات كتير لكل سجل معناها إيداع أعمق: بيانات + كود + وثائق. ملف واحد معناها إيداع بسيط.",
              "More files per record means a deeper deposit: data plus code plus documentation. One file means a simple deposit."] },
  run: function () {
    var rows = [];
    CTC.forEach(function (c) {
      var l = smp(c, "dl");
      if (!l) return;
      var f = 0; l.forEach(function (r) { f += r.nf || 0; });
      rows.push({ c: c, f: f / l.length });
    });
    if (rows.length < 4) return { html: note(t("العينات مش في اللقطة.", "The samples are not in the snapshot.")) };
    rows.sort(function (a, b) { return b.f - a.f; });
    var eg = null; rows.forEach(function (r) { if (r.c === "EGY") eg = r; });
    var med = median(rows.map(function (r) { return r.f; }));
    return {
      html: tbl([t("الدولة", "Country"), t("ملفات لكل سجل", "Files per record")],
        rows.map(function (r) { return ["<b>" + esc(cname(r.c)) + "</b>", fmt(r.f, 2)]; })),
      f: "filesPerRecord = Σ files / 100 = " + (eg ? eg.f.toFixed(2) : "—") + "\n" + t("وسيط الثماني", "median of the eight") + " = " + fmt(med, 2),
      as: t("العدد جاي من حقل عدد الملفات في كل سجل. العينة أعلى 100 تحميلاً، والسجل اللي فيه ملفات كتير مش بالضرورة أعمق في المحتوى، ممكن يكون نسخة مقسّمة.",
            "The count comes from each record's file field. The sample is the top 100 by downloads, and a record with many files is not necessarily deeper in content; it may simply be split into parts."),
      cn: t("مصر عندها " + (eg ? fmt(eg.f, 2) : "—") + " ملف لكل سجل مقابل وسيط " + fmt(med, 2) + " للثماني، وأعلى دولة " + cname(rows[0].c) + " بـ" + fmt(rows[0].f, 2) + ". " + (eg && eg.f > med ? "الإيداع المصري أعمق من الوسيط بعدد الملفات." : "الإيداع المصري أبسط من الوسيط بعدد الملفات، وده بيخص شكل الحزمة مش جودتها."),
            "Egypt has " + (eg ? fmt(eg.f, 2) : "—") + " files per record against an eight-country median of " + fmt(med, 2) + ", with " + cname(rows[0].c) + " highest at " + fmt(rows[0].f, 2) + ". " + (eg && eg.f > med ? "Egyptian deposits are deeper than the median by file count." : "Egyptian deposits are simpler than the median by file count, which says something about the package, not its quality."))
    };
  }});

ana({ sec: "deposit", ms: ["SAMPLE"],
  t: ["حجم السجل: الوسيط ونصيب الضخم", "Record size: the median and the share that is huge"],
  s: ["وسيط حجم السجل في العينة، ونصيب السجلات اللي فوق جيجابايت.", "The median record size in the sample, and the share of records above a gigabyte."],
  ex: { what: ["بيطلع وسيط حجم الملفات في العينة، ويعد كام سجل حجمه أكبر من جيجابايت.",
               "It takes the median record size in the sample and counts how many records exceed a gigabyte."],
        ana: ["زي ما تشوف وسيط حجم الشنط في مطار: أغلبها صغيرة، وقليل منها ضخم.",
              "Like the median size of suitcases at an airport: most are small, a few are huge."],
        why: ["الحجم بيفرق في التكلفة والاستخدام: بيانات ضخمة محتاجة تخزين ونقل، وده بيعكس نوع البحث.",
              "Size matters for cost and use: huge data needs storage and transfer, and it reflects the kind of research."] },
  run: function () {
    var l = smp("EGY", "dl");
    if (!l) return { html: note(t("العينة مش في اللقطة.", "The sample is not in the snapshot.")) };
    var sz = l.map(function (r) { return r.sz || 0; });
    var med = median(sz), big = sz.filter(function (x) { return x >= 1073741824; }).length;
    var tot = sumA(sz);
    return {
      html: figs([[t("وسيط الحجم", "Median size"), byteSz(med), "", t("للسجل", "per record")],
                  [t("الحجم الكلي", "Total size"), byteSz(tot), "", t("في العينة", "in the sample")],
                  [t("فوق جيجابايت", "Above 1 GB"), fmt(big, 0), t("سجل", "records"), pct((big / sz.length) * 100, 1)],
                  [t("أكبر سجل", "Largest"), byteSz(Math.max.apply(null, sz)), "", t("سجل واحد", "one record")]]),
      f: "median(sz) = " + byteSz(med) + "\nshare ≥ 1 GB = " + big + " / " + sz.length + " = " + ((big / sz.length) * 100).toFixed(1) + "%",
      as: t("الحجم كما تعطيه الواجهة البرمجية لحجم الملفات المسجّلة، ومش حجم التحميل. سجل واحد ضخم بيحرّك الحجم الكلي من غير ما يغيّر الوسيط.",
            "The size is the record's stored file size as the API reports it, not the download volume. One huge record moves the total without moving the median."),
      cn: t("وسيط حجم السجل " + byteSz(med) + "، و" + pct((big / sz.length) * 100, 1) + " من السجلات فوق جيجابايت. " + (big > 0 ? "الضخم موجود لكنه قليل، والوسيط هو اللي بيوصف السجل العادي." : "مفيش سجل فوق جيجابايت في العينة، فكل الإيداع في نطاق صغير."),
            "The median record size is " + byteSz(med) + " and " + pct((big / sz.length) * 100, 1) + " of records exceed a gigabyte. " + (big > 0 ? "The huge records exist but are few, and the median describes the ordinary record." : "No record in the sample exceeds a gigabyte, so the whole deposit sits in a small range."))
    };
  }});

ana({ sec: "deposit", ms: ["SAMPLE"],
  t: ["عدد المساهمين في السجل", "Contributors per record"],
  s: ["وسيط عدد المساهمين، ونصيب السجلات اللي بمساهم واحد.", "The median contributor count, and the share of single-contributor records."],
  ex: { what: ["بيطلع وسيط عدد المساهمين في العينة، ويعد السجلات اللي بمساهم واحد.",
               "It takes the median contributor count in the sample and counts single-contributor records."],
        ana: ["زي ما تعرف كام واحد شارك في إعداد تقرير: عمل فردي ولا جماعي.",
              "Like knowing how many people worked on a report: solo work or group work."],
        why: ["العمل الجماعي بيفسر استمرار الإيداع: مؤسسة كاملة بتضخ فيه، مش شخص واحد ممكن يبطّل.",
              "Group work explains continuity of deposits: an institution keeps adding, not one person who might stop."] },
  run: function () {
    var l = smp("EGY", "dl");
    if (!l) return { html: note(t("العينة مش في اللقطة.", "The sample is not in the snapshot.")) };
    var nc = l.map(function (r) { return r.nc || 0; });
    var med = median(nc), one = nc.filter(function (x) { return x <= 1; }).length, m = mean(nc);
    return {
      html: figs([[t("وسيط المساهمين", "Median contributors"), fmt(med, 1), t("شخص", "people"), t("في السجل", "per record")],
                  [t("المتوسط", "Mean"), fmt(m, 1), t("شخص", "people"), t("في السجل", "per record")],
                  [t("مساهم واحد", "One contributor"), pct((one / nc.length) * 100, 1), "", fmt(one, 0) + " / " + nc.length],
                  [t("أعلى عدد", "Most contributors"), fmt(Math.max.apply(null, nc), 0), t("شخص", "people"), t("سجل واحد", "one record")]]),
      f: "median(nc) = " + fmt(med, 1) + "\nshare with nc ≤ 1 = " + one + " / " + nc.length + " = " + ((one / nc.length) * 100).toFixed(1) + "%",
      as: t("العدد كما هو مسجّل في السجل. سجل بمساهم واحد ممكن يكون لفريق كبير مش مسجّل، فالنقص هنا نقص في التسجيل مش في العمل.",
            "The count is as recorded on the record. A single-contributor record may belong to a large unrecorded team, so a short count here is a gap in recording, not in the work."),
      cn: t("وسيط المساهمين " + fmt(med, 1) + " شخص، و" + pct((one / nc.length) * 100, 1) + " من السجلات بمساهم واحد أو أقل. " + (med >= 3 ? "الإيداع المصري في القمة جماعي غالباً، وده بيخلي استمراره مرجّح." : "نصيب كبير من العمل فردي، وده بيخلي الاستمرار معتمد على أفراد."),
            "The median is " + fmt(med, 1) + " contributors and " + pct((one / nc.length) * 100, 1) + " of records carry one contributor or fewer. " + (med >= 3 ? "Egyptian deposits at the top are mostly collective, which makes continuity likely." : "A large share of the work is individual, which makes continuity depend on individuals."))
    };
  }});

ana({ sec: "deposit", ms: ["SAMPLE", "OPEN"],
  t: ["تراخيص العينة: إيه اللي مسموح؟", "Sample licences: what is actually permitted?"],
  s: ["نصيب رخصة المشاع الإبداعي، ونصيب الرخص غير التجارية، ونصيب غير المحدد.", "The share of Creative Commons, the share that forbids commercial use, and the share left unspecified."],
  ex: { what: ["بيعد التراخيص في العينة ويطلع نصيب كل مجموعة: مشاع إبداعي، غير تجاري، وغير محدد.",
               "It counts the licences in the sample and gives each group's share: Creative Commons, non-commercial, and unspecified."],
        ana: ["زي ما تقرا لافتة على باب محل: مفتوح للجميع ولا بدخول ولا ممنوع البيع منه.",
              "Like reading the sign on a shop door: open to all, entry only, or not for resale."],
        why: ["«مفتوح الوصول» مش معناه «مسموح تجارياً». الترخيص هو اللي بيحدد، والرقم ده بيقول إيه المتاح فعلاً.",
              "\"Open access\" does not mean \"commercially allowed\". The licence decides, and this figure says what is actually available."] },
  run: function () {
    var l = smp("EGY", "dl");
    if (!l) return { html: note(t("العينة مش في اللقطة.", "The sample is not in the snapshot.")) };
    var cc = 0, ncLic = 0, none = 0, n = l.length;
    l.forEach(function (r) {
      var x = String(r.lic || "").toLowerCase();
      if (!x) none++;
      else if (x.indexOf("cc-") === 0) { cc++; if (x.indexOf("-nc") >= 0) ncLic++; }
    });
    return {
      html: figs([[t("مشاع إبداعي", "Creative Commons"), pct((cc / n) * 100, 1), "", fmt(cc, 0) + " / " + n],
                  [t("منها غير تجاري", "Of those, non-commercial"), pct((ncLic / n) * 100, 1), "", fmt(ncLic, 0) + " " + t("سجل", "records")],
                  [t("ترخيص غير محدد", "No licence stated"), pct((none / n) * 100, 1), "", fmt(none, 0) + " " + t("سجل", "records")],
                  [t("رخص أخرى", "Other licences"), pct(((n - cc - none) / n) * 100, 1), "", fmt(n - cc - none, 0) + " " + t("سجل", "records")]]),
      f: "CC share = " + cc + " / " + n + " = " + ((cc / n) * 100).toFixed(1) + "%\n" + t("غير تجاري", "non-commercial") + " = " + ncLic + " (" + ((ncLic / n) * 100).toFixed(1) + "%)\n" + t("غير محدد", "unspecified") + " = " + none + " (" + ((none / n) * 100).toFixed(1) + "%)",
      as: t("الترخيص كما هو مكتوب في السجل. «مفتوح الوصول» في زينودو معناه إن الملف متاح للتنزيل، ومش معناه إن الترخيص بيسمح بأي استخدام.",
            "The licence is as written on the record. \"Open access\" on Zenodo means the file is downloadable; it does not mean the licence permits any use."),
      cn: t(pct((cc / n) * 100, 1) + " من العينة برخصة مشاع إبداعي، منها " + pct((ncLic / n) * 100, 1) + " غير تجاري، و" + pct((none / n) * 100, 1) + " بلا ترخيص مذكور. " + (ncLic > 0 ? "وجود رخص غير تجاري معناه إن «مفتوح» مش «مسموح للاستخدام التجاري» لكل السجلات." : "مفيش رخص غير تجاري في العينة، فالاستخدام التجاري مسموح في حدود الرخصة المذكورة."),
            pct((cc / n) * 100, 1) + " of the sample carries a Creative Commons licence, " + pct((ncLic / n) * 100, 1) + " of it non-commercial, and " + pct((none / n) * 100, 1) + " states no licence. " + (ncLic > 0 ? "The presence of non-commercial licences means \"open\" is not \"commercially allowed\" for every record." : "There are no non-commercial licences in the sample, so commercial use is allowed within the stated licence."))
    };
  }});

ana({ sec: "deposit", ms: ["SAMPLE", "SOFTWARE"],
  t: ["البرمجيات داخلة على الخط", "Software is coming onto the line"],
  s: ["نصيب البرمجيات في أحدث 100 سجل مقابل نصيبها في أعلى 100 تحميلاً.", "Software's share of the newest 100 records against its share of the top 100 by downloads."],
  ex: { what: ["بيعد السجلات البرمجية في عينتين لنفس البلد: الأحدث والأعلى تحميلاً، ويقارن النصيبين.",
               "It counts software records in two samples of the same country, the newest and the most downloaded, and compares the shares."],
        ana: ["زي ما تشوف نوع منتج جديد بيظهر في أرفف المتجر قبل ما يظهر في قائمة الأكثر مبيعاً.",
              "Like a new product type showing up on the shelves before it appears on the bestseller list."],
        why: ["لو نصيب البرمجيات في الجديد أعلى بكتير، فالاتجاه بيتغير دلوقتي، والتحميلات هتلحق بعد سنين.",
              "If software's share of the new is much higher, the mix is changing now and downloads will follow in later years."] },
  run: function () {
    var a = smp("EGY", "dl"), b = smp("EGY", "new");
    if (!a || !b) return { html: note(t("العينتين مش في اللقطة.", "The samples are not in the snapshot.")) };
    function sw(l) { return l.filter(function (r) { return String(r.ty || "").toLowerCase().indexOf("software") >= 0; }).length; }
    var sa = sw(a), sb = sw(b);
    return {
      html: figs([[t("في أعلى 100 تحميلاً", "In the top 100"), fmt(sa, 0), t("سجل", "records"), pct(sa, 0) + " " + t("من العينة", "of the sample")],
                  [t("في أحدث 100", "In the newest 100"), fmt(sb, 0), t("سجل", "records"), pct(sb, 0) + " " + t("من العينة", "of the sample")],
                  [t("الفرق", "Difference"), sgn(sb - sa, 0), t("سجل", "records"), t("نفس الحجم", "same sample size")],
                  [t("النسبة", "Ratio"), sa > 0 ? fmt(sb / sa, 1) + "×" : "—", "", t("الأحدث ÷ الأعلى", "newest ÷ top")]]),
      f: "share(newest) = " + sb + " / " + b.length + " = " + ((sb / b.length) * 100).toFixed(1) + "%\nshare(top) = " + sa + " / " + a.length + " = " + ((sa / a.length) * 100).toFixed(1) + "%",
      as: t("العينتان بنفس الحجم (100 سجل) لنفس البلد، فالمقارنة مباشرة. لكن «أحدث» معناها آخر ما أُودِع، والتحميلات لسه ما اتراكمتش عليه.",
            "Both samples are the same size (100 records) for the same country, so the comparison is direct. But \"newest\" means the last deposited, and downloads have not accumulated on those yet."),
      cn: t("البرمجيات " + fmt(sa, 0) + " من أعلى 100 تحميلاً و" + fmt(sb, 0) + " من أحدث 100. " + (sb > sa * 2 ? "النوع الجديد بيدخل بقوة: نصيبه في الأحدث أضعاف نصيبه في الأعلى، والتحميلات هتلحق بعد سنين لو استمر." : "الفرق مش كبير، فالبرمجيات لسه مش بتغيّر شكل الإيداع."),
            "Software holds " + fmt(sa, 0) + " of the top 100 by downloads and " + fmt(sb, 0) + " of the newest 100. " + (sb > sa * 2 ? "The new type is arriving fast: its share of the newest is a multiple of its share of the top, and downloads should follow in later years if that holds." : "The difference is not large, so software is not yet reshaping the deposit."))
    };
  }});

ana({ sec: "deposit", ms: ["SAMPLE"],
  t: ["الإيداع المتأخر: سجلات جديدة بتاريخ قديم", "Back-filing: new deposits with old dates"],
  s: ["عدد السجلات في أحدث 100 اللي تاريخ نشرها قبل سنة اللقطة بخمس سنين أو أكثر.", "How many of the newest 100 carry a publication date five years or more before the snapshot year."],
  ex: { what: ["بيعد في أحدث 100 سجل اللي تاريخ نشرهم أقدم من سنة اللقطة بخمس سنين أو أكتر.",
               "It counts records among the newest 100 whose publication date is five or more years before the snapshot year."],
        ana: ["زي ما تسجّل عقد قديم في الأرشيف النهاردة: العمل قديم، لكن التسجيل جديد.",
              "Like filing an old contract in the archive today: the work is old, the filing is new."],
        why: ["الإيداع المتأخر بيفسر نمو الأرقام في سنة معينة من غير زيادة في الإنتاج. لازم يتفرق بين الاتنين.",
              "Back-filing explains a jump in one year's numbers without extra production. The two need separating."] },
  run: function () {
    var b = smp("EGY", "new");
    if (!b) return { html: note(t("العينة مش في اللقطة.", "The sample is not in the snapshot.")) };
    var yEnd = META.span[1], old = 0, n = 0, oldest = null;
    b.forEach(function (r) {
      if (!r.pd) return;
      var y = parseInt(String(r.pd).slice(0, 4), 10);
      if (!y) return;
      n++;
      if (yEnd - y >= 5) { old++; if (!oldest || y < oldest.y) oldest = { y: y, t: r.t }; }
    });
    if (!n) return { html: note(t("لا توجد تواريخ نشر في العينة.", "No publication dates in the sample.")) };
    return {
      html: figs([[t("قبل " + (yEnd - 5) + " أو أقدم", "Before " + (yEnd - 5) + " or older"), fmt(old, 0), t("سجل", "records"), t("من أحدث 100", "of the newest 100")],
                  [t("نصيبهم", "Their share"), pct((old / n) * 100, 1), "", t("من العينة", "of the sample")],
                  [t("أقدم تاريخ", "Oldest date"), oldest ? String(oldest.y) : "—", "", oldest ? t("بفارق " + (yEnd - oldest.y) + " سنة", (yEnd - oldest.y) + " years back") : "—"],
                  [t("سنة اللقطة", "Snapshot year"), String(yEnd), "", t("آخر سنة في اللقطة", "last year in the snapshot")]]),
      f: "old = #{r ∈ newest100 : " + yEnd + " − year(pd) ≥ 5} = " + old + " / " + n + " = " + ((old / n) * 100).toFixed(1) + "%",
      as: t("«أحدث 100» معناها آخر ما أُودِع في زمن الإيداع، وتاريخ النشر في السجل ممكن يكون أقدم بكثير. التحليل بيفرق بين تاريخ النشر وتاريخ الإيداع.",
            "\"Newest 100\" means the last deposited by deposit time, and a record's publication date can be much older. This analysis separates the publication date from the deposit date."),
      cn: t(fmt(old, 0) + " من أحدث 100 سجل عندهم تاريخ نشر قبل " + (yEnd - 5) + " أو أقدم، أي " + pct((old / n) * 100, 1) + " من العينة. " + (old > 0 ? "ده معناه إن جزء من نمو الأرقام في سنة معينة إيداع متأخر لأعمال قديمة، مش إنتاج جديد، ولازم يتفرق عن النمو الحقيقي." : "مفيش إيداع متأخر ملحوظ في العينة، فالأرقام الجديدة بتمثل أعمالاً حديثة."),
            fmt(old, 0) + " of the newest 100 carry a publication date before " + (yEnd - 5) + " or older, " + pct((old / n) * 100, 1) + " of the sample. " + (old > 0 ? "Part of one year's rise is therefore late filing of older work, not new production, and the two must be separated." : "There is no visible back-filing in the sample, so the new numbers represent recent work."))
    };
  }});

ana({ sec: "deposit", ms: ["SAMPLE"],
  t: ["نوع المادة في العينتين", "The material mix in the two samples"],
  s: ["جدول نصيب كل نوع في أحدث 100 وأعلى 100 تحميلاً.", "A table of each type's share in the newest 100 and the top 100 by downloads."],
  ex: { what: ["بيعد أنواع السجلات في العينتين ويعرض نصيب كل نوع جانب بعض.",
               "It counts record types in both samples and shows each type's share side by side."],
        ana: ["زي ما تقارن نوع الكتب اللي بتوصل المكتبة دلوقتي باللي بيستعيرها الناس أكتر.",
              "Like comparing the kinds of books arriving at a library now with the kinds people borrow most."],
        why: ["الفرق بين اللي بيتودع واللي بيتحمّل بيقول حاجة عن الطلب: ممكن الناس تحمّل نوع والبلد يودع نوع تاني.",
              "The difference between what is deposited and what is downloaded says something about demand: people may download one type while the country deposits another."] },
  run: function () {
    var a = smp("EGY", "dl"), b = smp("EGY", "new");
    if (!a || !b) return { html: note(t("العينتين مش في اللقطة.", "The samples are not in the snapshot.")) };
    var keys = {};
    a.concat(b).forEach(function (r) { var k = String(r.ty || "other").toLowerCase(); keys[k] = 1; });
    var rows = Object.keys(keys).map(function (k) {
      var ca = a.filter(function (r) { return String(r.ty || "other").toLowerCase() === k; }).length;
      var cb = b.filter(function (r) { return String(r.ty || "other").toLowerCase() === k; }).length;
      return { k: k, a: ca, b: cb };
    }).sort(function (x, y) { return y.a - x.a; });
    return {
      html: tbl([t("النوع", "Type"), t("أعلى 100 تحميلاً", "Top 100"), t("أحدث 100", "Newest 100"), t("الفرق", "Difference")],
        rows.map(function (r) { return ["<b>" + esc(r.k) + "</b>", pct(r.a, 0), pct(r.b, 0), { html: sgn(r.b - r.a, 0), cls: "num" }]; })),
      f: "share = count(type) / 100\n" + rows.slice(0, 3).map(function (r) { return r.k + ": " + r.a + " → " + r.b; }).join(" · "),
      as: t("الأنواع كما تكتبها الواجهة البرمجية في السجل. «أحدث» بزمن الإيداع، والعينتان 100 سجل لكل واحدة فالنسبة هي العدد.",
            "Types are as the API writes them on the record. \"Newest\" is by deposit time, and each sample holds 100 records so the percentage is the count."),
      cn: t("أكبر نوع في الأعلى تحميلاً هو " + rows[0].k + " بـ" + pct(rows[0].a, 0) + "، وفي الأحدث " + rows[0].b + " سجل. " + (rows.some(function (r) { return r.b - r.a >= 10; }) ? "فيه نوع دخل بقوة في الأحدث ولم يظهر بعد في الأعلى تحميلاً، وده بيقول إن التحميلات بتلحق الإيداع بسنين." : "توزيع الأنواع متقارب بين العينتين، فمفيش تحول كبير في شكل الإيداع."),
            "The largest type in the top 100 is " + rows[0].k + " at " + pct(rows[0].a, 0) + ", and " + rows[0].b + " records in the newest 100. " + (rows.some(function (r) { return r.b - r.a >= 10; }) ? "One type has entered the newest strongly and has not yet appeared at the top of downloads, which says downloads lag deposits by years." : "The type mix is close in both samples, so there is no large shift in the shape of the deposit."))
    };
  }});

ana({ sec: "deposit", ms: ["SAMPLE"],
  t: ["هل الجديد بيتحمّل زي القديم؟", "Does the new get downloaded like the old?"],
  s: ["متوسط تحميلات السجلات المنشورة في آخر 3 سنين مقابل الأقدم، جوه العينة نفسها.", "The mean downloads of records published in the last three years against older ones, inside the same sample."],
  ex: { what: ["بيقسم العينة لفئتين: منشور في آخر 3 سنين، وأقدم من كده، ويقارن متوسط التحميلات.",
               "It splits the sample into two: published in the last three years, and older, and compares their mean downloads."],
        ana: ["زي ما تقارن عدد قراء مقال الأسبوع ده بمقال من 2019: الوقت نفسه بيدي فرصة.",
              "Like comparing readers of this week's article with one from 2019: time itself grants the chance."],
        why: ["لو الجديد أقل بكتير، فالنمو في الإيداع مش هيظهر في التحميلات قريباً، وأي مقارنة دولية بالتحميلات بتعاقب الجديد.",
              "If the new is far behind, deposit growth will not show in downloads soon, and any international comparison by downloads penalises the new."] },
  run: function () {
    var l = smp("EGY", "dl");
    if (!l) return { html: note(t("العينة مش في اللقطة.", "The sample is not in the snapshot.")) };
    var yEnd = META.span[1], rec = [], old = [];
    l.forEach(function (r) {
      if (!r.pd) return;
      var y = parseInt(String(r.pd).slice(0, 4), 10);
      if (!y) return;
      (yEnd - y <= 2 ? rec : old).push(r.dl || 0);
    });
    if (!rec.length || !old.length) return { html: note(t("العينة مش متقسمة كفاية للمقارنة.", "The sample does not split enough to compare.")) };
    var mr = mean(rec), mo = mean(old);
    return {
      html: figs([[t("منشور في آخر 3 سنين", "Published in the last 3 years"), fmt(rec.length, 0), t("سجل", "records"), t("متوسط " + fmt(mr, 0) + " تحميل", "mean " + fmt(mr, 0) + " downloads")],
                  [t("أقدم من كده", "Older than that"), fmt(old.length, 0), t("سجل", "records"), t("متوسط " + fmt(mo, 0) + " تحميل", "mean " + fmt(mo, 0) + " downloads")],
                  [t("النسبة", "Ratio"), fmt(mo / mr, 2) + "×", "", t("القديم ÷ الجديد", "old ÷ new")],
                  [t("وسيط الجديد", "Median of the new"), fmt(median(rec), 0), t("تحميل", "downloads"), t("مقابل " + fmt(median(old), 0) + " للقديم", "against " + fmt(median(old), 0) + " old")]]),
      f: "mean(new) = " + fmt(mr, 1) + " (" + rec.length + " " + t("سجل", "records") + ")\nmean(old) = " + fmt(mo, 1) + " (" + old.length + " " + t("سجل", "records") + ")\nratio = " + (mo / mr).toFixed(2),
      as: t("المقارنة جوه عينة أعلى 100 تحميلاً، فالسجلات الجديدة هنا هي الجديدة اللي وصلت للقمة بسرعة، وده بيقلل الفرق. في كل السجلات الفرق أكبر.",
            "The comparison is inside the top-100 sample, so the new records here are the new ones that reached the top quickly, which shrinks the gap. Across all records the gap is larger."),
      cn: t("السجلات المنشورة في آخر 3 سنين متوسطها " + fmt(mr, 0) + " تحميل مقابل " + fmt(mo, 0) + " للأقدم، أي القديم " + fmt(mo / mr, 2) + " أضعاف. " + (mo / mr > 1.5 ? "الوصول بياخد وقت، فأي مقارنة بالتحميلات بتعاقب الإيداع الحديث." : "الفرق محدود، والوصول بيحصل بسرعة نسبياً في هذه العينة."),
            "Records published in the last three years average " + fmt(mr, 0) + " downloads against " + fmt(mo, 0) + " for older ones, so the old lead by " + fmt(mo / mr, 2) + " times. " + (mo / mr > 1.5 ? "Reach takes time, so any comparison by downloads penalises recent deposits." : "The gap is limited, and reach happens relatively fast inside this sample."))
    };
  }});
