/* ============================================================================
   Part 5: analysis rendering, the sources screen, CSV, wiring, self-test
   ========================================================================== */
function provInline(ms) {
  var out = [];
  (ms || []).forEach(function (m) {
    if (!MS[m]) return;
    var L = latest(m, "EGY");
    out.push(nd(m) + " (" + esc(mname(m)) + (L ? ", " + t("آخر سنة ", "latest ") + L.y : "") + ")");
  });
  return out.join(" · ") + " · " + esc(t("مستودع زينودو", "Zenodo repository"));
}
function anaBody(a) {
  var r = a.run();
  var h = r.html || "";
  if (r.f) h += formula(r.f);
  if (r.as) h += cap("<b>" + t("الافتراض", "Assumption") + ":</b> " + r.as);
  if (r.cn) h += concl(r.cn);
  return h;
}
function anaExplain(a) {
  var e = a.ex;
  if (!e) return "";
  return '<details class="explain"><summary>' + t("شرح مبسط", "Plain explanation") + '</summary><div class="ex-body">' +
    '<p><span class="ex-l">' + t("ما الذي يقيسه", "What it measures") + "</span>" + t(e.what[0], e.what[1]) + "</p>" +
    '<p><span class="ex-l">' + t("مثال من الحياة", "An everyday analogy") + "</span>" + t(e.ana[0], e.ana[1]) + "</p>" +
    '<p><span class="ex-l">' + t("من أين تأتي الأرقام", "Where the numbers come from") + "</span>" +
      (e.where ? t(e.where[0], e.where[1]) : provInline(a.ms)) + "</p>" +
    '<p><span class="ex-l">' + t("لماذا يهم", "Why it matters") + "</span>" + t(e.why[0], e.why[1]) + "</p>" +
    "</div></details>";
}
function anaCard(a) {
  var lbl = t("نسخ رابط التحليل ", "Copy link to analysis ");
  return '<section class="ana" id="a' + a.n + '" data-n="' + a.n + '" data-sec="' + a.sec + '">' +
    '<div class="ana-h"><span class="ana-n" aria-hidden="true">' + a.n + "</span>" +
    '<div><h4 class="ana-t">' + esc(t(a.t[0], a.t[1])) + "</h4>" +
    '<div class="ana-s">' + esc(t(a.s[0], a.s[1])) + "</div></div>" +
    '<button type="button" class="ana-link" data-copy="' + a.n + '" title="' + esc(lbl + a.n) + '" aria-label="' + esc(lbl + a.n) + '">' +
    t("رابط", "Link") + "</button></div>" +
    '<div class="ana-b">' + anaBody(a) + "</div>" + anaExplain(a) + "</section>";
}
function normQ(s) {
  return String(s || "").toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه")
    .replace(/\s+/g, " ").trim();
}
function viewAnalyses() {
  var h = "<h2>" + t("التحليلات المرقّمة", "Numbered analyses") + "</h2>" +
    '<p class="lede">' + t("كل تحليل بيحسب أرقامه من اللقطة المخزّنة، وبيعرض المعادلة والافتراض والخلاصة. مفيش استنتاج عن الأسباب.",
      "Each analysis computes its figures from the stored snapshot and shows the formula, the assumption and the conclusion. None of them infers causes.") + "</p>" + ex("screen:analyses");
  h += '<div class="card"><div class="controls"><div class="ctl-row"><div class="fld" style="flex:1 1 320px">' +
    '<label for="anaQ">' + t("ابحث في التحليلات", "Search the analyses") + '</label>' +
    '<input id="anaQ" type="search" value="' + esc(state.anaQ) + '" placeholder="' +
    esc(t("مثال: انفتاح، مؤسسة، تحميل، 12", "e.g. open, institution, downloads, 12")) + '" style="width:100%"></div></div>' +
    '<div class="ctl-notes">' + ex("ctl:export") + "</div></div>";
  h += '<div class="toc">';
  SECS.forEach(function (s) {
    var list = ANA.filter(function (a) { return a.sec === s.id; });
    if (!list.length) return;
    h += '<div class="toc-s"><div class="toc-h">' + esc(t(s.ar, s.en)) + " · " + list.length + "</div><div class=\"toc-l\">" +
      list.map(function (a) { return '<a href="#a' + a.n + '" data-goto="' + a.n + '"><span class="toc-n">' + a.n + "</span>" + esc(t(a.t[0], a.t[1])) + "</a>"; }).join("") +
      "</div></div>";
  });
  h += "</div></div>";
  SECS.forEach(function (s) {
    var list = ANA.filter(function (a) { return a.sec === s.id; });
    if (!list.length) return;
    h += '<div class="sec-h"><h3>' + esc(t(s.ar, s.en)) + "</h3><span><bdi>" + list[0].n + "–" + list[list.length - 1].n + "</bdi></span></div>";
    list.forEach(function (a) {
      a._q = normQ([a.n, a.t[0], a.t[1], a.s[0], a.s[1], (a.ms || []).join(" ")].join(" "));
      h += anaCard(a);
    });
  });
  return h;
}
function applyAnaFilter() {
  var q = normQ(state.anaQ);
  ANA.forEach(function (a) {
    var card = el("a" + a.n); if (!card) return;
    var show = !q || (a._q && a._q.indexOf(q) >= 0);
    card.style.display = show ? "" : "none";
  });
  document.querySelectorAll(".sec-h").forEach(function (sh) {
    var nx = sh.nextElementSibling, any = false;
    while (nx && nx.classList && nx.classList.contains("ana")) {
      if (nx.style.display !== "none") any = true;
      nx = nx.nextElementSibling;
    }
    sh.style.display = any ? "" : "none";
  });
}

/* ---------------- sources & method ---------------- */
function viewSources() {
  var vals = 0;
  MSC.forEach(function (m) { CTC.forEach(function (c) { vals += years(m, c).length; }); });
  var h = "<h2>" + t("المصادر والمنهج", "Sources and method") + "</h2>" +
    '<p class="lede">' + t("مين نشر البيانات، بأي ترخيص، إزاي اتسحبت، وإيه اللي هي مش بتقوله.",
      "Who published the data, under which licence, how it was downloaded, and what it does not say.") + "</p>" + ex("screen:sources");
  h += '<div class="card"><h3>' + t("المصدر", "The source") + "</h3>" +
    '<ul class="assump">' +
    '<li><span class="k">' + t("الناشر", "Publisher") + '</span><span class="val">' + esc(t(META.publisher_ar, META.publisher_en)) + "</span></li>" +
    '<li><span class="k">' + t("البوابة", "Portal") + '</span><span class="val"><a href="' + esc(META.portal) + '" target="_blank" rel="noopener">' + esc(META.portal) + "</a></span></li>" +
    '<li><span class="k">' + t("الواجهة البرمجية", "API") + '</span><span class="val">' + esc(META.api) + "</span></li>" +
    '<li><span class="k">' + t("ترخيص البيانات الوصفية", "Metadata licence") + '</span><span class="val">' + esc(t(META.licence_meta_ar, META.licence_meta_en)) + "</span></li>" +
    '<li><span class="k">' + t("ترخيص المحتوى", "Content licence") + '</span><span class="val">' + esc(t(META.licence_content_ar, META.licence_content_en)) + "</span></li>" +
    '<li><span class="k">' + t("شرط الاستخدام", "Access condition") + '</span><span class="val">' + esc(t(META.terms_ar, META.terms_en)) + "</span></li>" +
    '<li><span class="k">' + t("نسخة الشروط", "Terms version") + '</span><span class="val">' + esc(META.terms_ref) + "</span></li>" +
    '<li><span class="k">' + t("تاريخ سحب اللقطة", "Snapshot downloaded") + '</span><span class="val">' + esc(META.retrieved_utc) + "</span></li>" +
    '<li><span class="k">' + t("حجم اللقطة", "Snapshot size") + '</span><span class="val">' + MSC.length + " " + t("مقياساً · ", "measures · ") + CTC.length + " " + t("دول · ", "countries · ") + fmt(vals, 0) + " " + t("قيمة سنوية", "yearly values") + "</span></li>" +
    '<li><span class="k">' + t("عدد الاستعلامات", "Queries run") + '</span><span class="val">' + fmt(META.n_queries, 0) + " " + t("استعلام قراءة فقط", "read-only queries") + "</span></li>" +
    "</ul>" + ex("method:source") +
    note(t("<b>الترخيص باختصار:</b> البيانات الوصفية (العنوان، السنة، النوع، الترخيص، عدد التحميلات) لزينودو متاحة لإعادة الاستخدام تحت CC0. أما <b>محتوى كل سجل</b> فترخيصه اللي اختاره المودِع، وفيه رخص بتمنع الاستخدام التجاري. والوصول لكل زينودو مسموح لأغراض غير عسكرية فقط، والخدمة مقدمة «كما هي» بلا ضمان.",
           "<b>The licence in short:</b> Zenodo's metadata (title, year, type, licence, download counts) may be reused under CC0. The <b>content of each record</b> carries the licence its depositor chose, and some licences forbid commercial use. Access to all of Zenodo is for non-military purposes only, and the service is provided “as-is” without warranty.")) + "</div>";

  h += '<div class="card"><h3>' + t("المقاييس كما يحسبها البرنامج", "The measures, as this app counts them") + "</h3>" +
    '<div class="ind-list">' + MSC.map(function (m) {
      var cv = coverage(m, "EGY"), x = MS[m];
      return '<div class="ind-row"><div><b>' + esc(x.en) + '</b><div class="prov">' + nd(m) + " · " + esc(x.unit_en) +
        '</div><div class="prov">' + esc(x.ar) + "</div></div>" +
        '<div class="prov">' + t("السنوات", "Years") + ": " + (cv.y0 === null ? "—" : cv.y0 + "–" + cv.y1) + "<br>" +
        t("قيم لمصر", "Egypt values") + ": " + cv.n + "</div>" +
        '<div class="prov">' + esc(t(x.query_ar, x.query_en)) + "</div></div>";
    }).join("") + "</div>" +
    cap(t("كل مقياس مربوط بفلتر واحد مكتوب فوق. «مشتق» معناه حساب من مقياسين أو أكثر من نفس المصدر، ومفيش أي تقدير.",
          "Every measure is tied to one filter written above. “Derived” means arithmetic from two or more measures of the same source, with no estimation.")) + "</div>";

  h += '<div class="card"><h3>' + t("إزاي اتسحبت البيانات", "How the data were downloaded") + "</h3>" +
    "<p>" + t("كل رقم جه من استعلام واحد على واجهة زينودو العامة، والاستعلامات كلها قراءة فقط. مفيش أي طلب شبكة وقت التشغيل: البرنامج بيقرا من اللقطة المخزّنة جواه.",
      "Every figure came from a single query to Zenodo's public API, and every query is read-only. There is no network request at run time: the app reads the snapshot stored inside it.") + "</p>" +
    formula("GET " + META.api + "?q={query}&size=1\n\n" + t("مثال — كل سجلات مصر في 2024:", "Example — all Egyptian records in 2024:") + "\nq = " + META.example_q + "\n\n" + t("مثال — عيّنة أعلى 100 تحميلاً:", "Example — the top-100 sample:") + "\nGET " + META.api + "?q=" + META.example_sample_q + "&size=100&sort=mostdownloaded") +
    cap(t("الاستعلام بيرجّع عدد النتائج (hits.total) في حالة العدّ، والسجلات نفسها في حالة العيّنة. تاريخ السحب مكتوب فوق.",
          "The query returns the number of hits (hits.total) for a count, and the records themselves for a sample. The download date is written above.")) +
    note(t("<b>حد السرعة:</b> واجهة زينودو بتسمح بحوالي 30 طلباً في الدقيقة لكل جهة. البرنامج سحب اللقطة على دفعات بفاصل زمني، وكل الاستعلامات رجّعت 200 بدون أخطاء في آخر تشغيل. لو حبيت تعيد السحب، استخدم نفس الفاصل.",
           "<b>Rate limit:</b> Zenodo's API allows about 30 requests a minute per client. The snapshot was harvested in paced batches, and every query returned 200 with no errors in the last run. If you re-run the harvest, keep the same pacing.")) + "</div>";

  h += '<div class="card"><h3>' + t("طريقة عد الدولة", "How a country is counted") + "</h3>" +
    "<p>" + t("الدولة بتتحدد من نص الانتماء المؤسسي اللي كتبه المودِع بنفسه، بفلتر واحد لكل دولة:",
      "A country is determined from the affiliation text the depositor wrote, with one filter per country:") + "</p>" +
    '<ul class="assump">' + CTC.map(function (c) {
      return '<li><span class="k">' + esc(cname(c)) + '</span><span class="val">' + nd(c) + " · " + esc(C[c].query) + "</span></li>";
    }).join("") + "</ul>" + ex("method:affiliation") + "</div>";

  h += '<div class="card"><h3>' + t("حدود لازم تعرفها", "Limits you should know") + "</h3>" +
    '<ul class="plain">' +
    "<li>" + t("<b>العد بالانتماء المكتوب:</b> سجل مصري من غير انتماء مكتوب مش بيتعد، وسجل بمؤسسة أجنبية ومؤلف مصري بيتعد للأجنبية. الرقم بيقيس الإفصاح عن الانتماء، مش الجنسية.",
               "<b>Counting by written affiliation:</b> an Egyptian record with no written affiliation is not counted, and a record with a foreign institution and an Egyptian author counts for the foreign one. The figure measures declared affiliation, not nationality.") + "</li>" +
    "<li>" + t("<b>الاسم ممكن يتطابق بالغلط:</b> «Jordan» اسم دولة واسم عائلة، و«Turkey» كلمة إنجليزية شائعة. المطابقة على خانة الانتماء بس، لكن التطابق النصي مش مثالي.",
               "<b>Names can match by accident:</b> “Jordan” is a country and a surname, and “Turkey” is a common English word. Matching is on the affiliation field only, but text matching is not perfect.") + "</li>" +
    "<li>" + t("<b>«مفتوح» ≠ «مسموح تجارياً»:</b> الوصول المفتوح معناه إن الملف قابل للتحميل. الترخيص ممكن يمنع الاستخدام التجاري أو يطلب المشاركة بالمثل.",
               "<b>“Open” ≠ “commercially usable”:</b> open access means the file is downloadable. The licence may still forbid commercial use or require share-alike.") + "</li>" +
    "<li>" + t("<b>العيّنات 100 سجل:</b> التحميلات والتراخيص وحجم الملفات مقاسة على عيّنة محددة بالترتيب، مش على كل السجلات.",
               "<b>Samples of 100 records:</b> downloads, licences and file sizes are measured on a sample defined by sort order, not on all records.") + "</li>" +
    "<li>" + t("<b>التحميلات تراكمية:</b> عدد التحميلات بيكبر مع الوقت، فالسجل القديم عنده فرصة أكبر. المقارنة بين سجلات من سنين مختلفة مش عادلة.",
               "<b>Downloads accumulate:</b> download counts grow with time, so an older record has had more chance. Comparing records from different years is not fair.") + "</li>" +
    "<li>" + t("<b>سنة السحب نفسها:</b> سنة 2026 مقطوعة عند تاريخ السحب (26 ديسمبر)، فآخر أيام السنة مش محسوبة. الأرقام السنوية قبلها كاملة.",
               "<b>The snapshot year itself:</b> 2026 is cut at the snapshot date (26 December), so the last days of the year are not counted. The yearly figures before it are complete.") + "</li>" +
    "<li>" + t("<b>مفيش سبب:</b> البرنامج بيوصف وبيحسب، ومابيقولش إن حاجة سببت حاجة. ارتباط رقمين مش دليل إن واحد سبب التاني.",
               "<b>No causes:</b> the app describes and computes; it does not say one thing caused another. Two numbers moving together is not evidence of cause.") + "</li>" +
    "</ul>" + ex("method:limits") + "</div>";

  h += '<div class="card"><h3>' + t("تحقق بنفسك", "Check it yourself") + "</h3>" +
    "<p>" + t("أي رقم في البرنامج تقدر تتأكد منه في دقيقة: خد نص الاستعلام من الجدول فوق، حطه في الواجهة البرمجية، وشوف hits.total. العدد المفروض يطابق الرقم اللي في البرنامج في نفس السنة.",
      "Any number in the app can be checked in a minute: take the query text from the table above, put it in the API, and read hits.total. It should match the app's figure for the same year.") + "</p>" +
    '<div class="ctl-notes"><button type="button" class="dl" data-csv="sources">' + t("تنزيل كل البيانات CSV", "Download all data as CSV") + "</button></div></div>";
  return h;
}

/* ---------------- CSV builders ---------------- */
function csvRows(which) {
  var rows = [];
  if (which === "overview" || which === "sources") {
    if (which === "sources") {
      rows.push(["measure_code", "measure_ar", "measure_en", "country", "year", "value", "query"]);
      MSC.forEach(function (m) {
        CTC.forEach(function (c) {
          for (var y = META.span[0]; y <= META.span[1]; y++) {
            var v = val(m, c, y);
            if (v !== null) rows.push([m, MS[m].ar, MS[m].en, c, y, v, C[c].query + (MS[m].filter || "")]);
          }
        });
      });
      return rows;
    }
    rows.push(["measure_code", "measure_ar", "measure_en", "first_year", "last_year", "years_with_value", "total", "zero_years"]);
    MSC.forEach(function (m) {
      var cv = coverage(m, "EGY"), z = 0;
      for (var y = cv.y0 || 0; y <= (cv.y1 || 0); y++) if (val(m, "EGY", y) === 0) z++;
      rows.push([m, MS[m].ar, MS[m].en, cv.y0 === null ? "" : cv.y0, cv.y1 === null ? "" : cv.y1, cv.n, total(m, "EGY"), z]);
    });
    return rows;
  }
  if (which === "series") {
    var from = state.from || META.span[0];
    rows.push(["measure_code", "measure_en", "country", "year", "value"]);
    CTC.filter(function (c) { return state.sel[c]; }).forEach(function (c) {
      for (var y = from; y <= META.span[1]; y++) {
        var v = val(state.ind, c, y);
        if (v !== null) rows.push([state.ind, MS[state.ind].en, c, y, v]);
      }
    });
    return rows;
  }
  if (which === "compare") {
    rows.push(["measure_code", "measure_en", "country", "latest_year", "latest_value", "share_of_country_records"]);
    rankAt(state.ind, 9999).forEach(function (r) {
      rows.push([state.ind, MS[state.ind].en, r.cty, r.y, r.v, state.ind === "ALL" ? "" : share(state.ind, r.cty, r.y)]);
    });
    return rows;
  }
  if (which === "sim") {
    var m = state.sim.ind, c = state.sim.cty, L = latest(m, c);
    var rate = state.sim.rate === null || state.sim.rate === undefined ? 0 : state.sim.rate;
    var pr = project(m, c, state.sim.horizon, rate);
    rows.push(["measure_code", "measure_en", "country", "year", "measured", "projection", "rate_per_year"]);
    pr.pts.forEach(function (p) {
      var mv = val(m, c, p[0]);
      rows.push([m, MS[m].en, c, p[0], mv === null ? "" : mv, p[0] === L.y ? "" : p[1], (rate * 100).toFixed(4)]);
    });
    return rows;
  }
  return rows;
}
function view() {
  switch (state.screen) {
    case "series": return viewSeries();
    case "compare": return viewCompare();
    case "simulate": return viewSimulate();
    case "analyses": return viewAnalyses();
    case "sources": return viewSources();
    default: return viewOverview();
  }
}
var ERRORS = [];
window.addEventListener("error", function (e) { ERRORS.push(String(e.message || e.error || "error")); });

function render() {
  renderHead();
  renderTabs();
  var v = el("view");
  v.innerHTML = view();
  renderFoot();
  if (state.screen === "analyses") {
    applyAnaFilter();
    var q = el("anaQ");
    if (q) q.addEventListener("input", function () { state.anaQ = q.value; applyAnaFilter(); });
    if (state.jump) {
      var card = el("a" + state.jump);
      if (card) setTimeout(function () { card.scrollIntoView({ block: "start" }); }, 30);
      state.jump = null;
    }
  }
  setHash();
}

/* ---------------- events ---------------- */
document.addEventListener("click", function (ev) {
  var b = ev.target.closest ? ev.target.closest("[data-tab],[data-lang],[data-cty],[data-csv],[data-goto],[data-copy]") : null;
  if (!b) return;
  if (b.hasAttribute("data-tab")) { state.screen = b.getAttribute("data-tab"); render(); window.scrollTo(0, 0); return; }
  if (b.hasAttribute("data-lang")) { setLang(b.getAttribute("data-lang")); return; }
  if (b.hasAttribute("data-cty")) {
    var c = b.getAttribute("data-cty");
    if (c === "EGY") state.sel.EGY = true;
    else state.sel[c] = !state.sel[c];
    var any = CTC.some(function (k) { return k !== "EGY" && state.sel[k]; });
    if (!any) state.sel.EGY = true;
    render(); return;
  }
  if (b.hasAttribute("data-csv")) {
    var w = b.getAttribute("data-csv");
    var nm = "zenodo-" + w + "-" + new Date().toISOString().slice(0, 10) + ".csv";
    csvDownload(nm, csvRows(w));
    return;
  }
  if (b.hasAttribute("data-goto")) {
    var n = b.getAttribute("data-goto");
    var card2 = el("a" + n);
    if (card2) card2.scrollIntoView({ block: "start" });
    return;
  }
  if (b.hasAttribute("data-copy")) {
    var nn = b.getAttribute("data-copy");
    var url = location.href.split("#")[0] + "#a" + nn;
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(function () { toast(t("تم نسخ الرابط", "Link copied")); }, function () { toast(url); });
    else toast(url);
    return;
  }
});
document.addEventListener("change", function (ev) {
  var x = ev.target;
  if (x.id === "indSel") { state.ind = x.value; state.from = undefined; render(); return; }
  if (x.id === "indSelC") { state.ind = x.value; render(); return; }
  if (x.id === "fromSel") { state.from = Number(x.value); render(); return; }
  if (x.id === "simInd") { state.sim.ind = x.value; state.sim.rate = null; state.sim.target = null; render(); return; }
  if (x.id === "simCty") { state.sim.cty = x.value; state.sim.rate = null; state.sim.target = null; render(); return; }
  if (x.id === "simHz") { state.sim.horizon = Number(x.value); state.sim.target = null; render(); return; }
  if (x.id === "simRate") { state.sim.rate = Number(x.value) / 100; render(); return; }
  if (x.id === "simTarget") { state.sim.target = Number(x.value); render(); return; }
  if (x.hasAttribute("data-deflang")) { setDefLang(x.value); return; }
});
window.addEventListener("hashchange", function () { readHash(); render(); });

/* ---------------- boot ---------------- */
function boot() {
  var m = /[?&]lang=(ar|en)/.exec(location.search);
  if (m) { LANG = m[1]; lsSet("zen.lang", LANG); }
  var dl = document.querySelector("[data-deflang]");
  if (dl) dl.value = DEFLANG;
  document.querySelectorAll("[data-lang]").forEach(function (b) {
    b.addEventListener("click", function () { setLang(b.getAttribute("data-lang")); });
  });
  if (dl) dl.addEventListener("change", function () { setDefLang(dl.value); });
  var hb = document.getElementById("simHist");
  if (hb) hb.addEventListener("click", function () { state.sim.rate = null; render(); });
  readHash();
  render();
  if (/[?&]selftest=1/.test(location.search)) selfTest();
}
function selfTest() {
  var rep = { errors: [], steps: 0, langs: {} };
  var tabIds = TABS.map(function (x) { return x.id; });
  ["ar", "en"].forEach(function (lg) {
    LANG = lg; render();
    var r = { screens: {}, analyses: 0, details: 0, charts: 0, tables: 0, empty: [] };
    tabIds.forEach(function (id) {
      state.screen = id; render();
      var v = el("view");
      var txt = v.textContent || "";
      r.screens[id] = { chars: txt.length, charts: v.querySelectorAll("svg.chart").length, tables: v.querySelectorAll("table").length, expl: v.querySelectorAll("details.explain").length };
      if (txt.length < 500) r.empty.push(id);
      r.charts += v.querySelectorAll("svg.chart").length;
      r.tables += v.querySelectorAll("table").length;
      rep.steps++;
    });
    state.screen = "analyses"; render();
    ANA.forEach(function (a) {
      var card = el("a" + a.n);
      if (card && (card.textContent || "").length > 120) r.analyses++;
      var d = card ? card.querySelectorAll("details.explain").length : 0;
      r.details += d;
    });
    document.querySelectorAll("details.explain").forEach(function (x) { x.open = true; rep.steps++; });
    var q = el("anaQ"); if (q) { q.value = t("انفتاح", "open"); q.dispatchEvent(new Event("input", { bubbles: true })); rep.steps++; }
    state.screen = "series"; state.ind = "OPEN"; render();
    var s = el("indSel"); if (s) { s.value = "DATASET"; s.dispatchEvent(new Event("change", { bubbles: true })); rep.steps++; }
    var fs = el("fromSel"); if (fs) { fs.value = fs.options[Math.min(1, fs.options.length - 1)].value; fs.dispatchEvent(new Event("change", { bubbles: true })); rep.steps++; }
    var chip = document.querySelector('[data-cty="TUR"]'); if (chip) { chip.click(); rep.steps++; }
    state.screen = "compare"; state.ind = "SOFTWARE"; render(); rep.steps++;
    state.screen = "simulate"; render();
    ["simCty", "simHz", "simInd"].forEach(function (id) {
      var x = el(id);
      if (x) { x.value = x.options[x.options.length - 1].value; x.dispatchEvent(new Event("change", { bubbles: true })); rep.steps++; }
    });
    var rr = el("simRate");
    if (rr) { rr.value = "5"; rr.dispatchEvent(new Event("change", { bubbles: true })); rep.steps++; }
    var tg = el("simTarget");
    if (tg) { tg.value = "20000"; tg.dispatchEvent(new Event("change", { bubbles: true })); rep.steps++; }
    document.querySelectorAll("[data-sim]").forEach(function (x) {
      if (x.tagName === "SELECT") x.value = x.options[x.options.length - 1].value;
      else { var v0 = Number(x.value) || 1; x.value = String(Math.round(v0 * 1.4)); }
      x.dispatchEvent(new Event("change", { bubbles: true })); rep.steps++;
    });
    r.sims = document.querySelectorAll("#sim-catchup,#sim-open,#sim-downloads,#sim-share").length;
    state.screen = "sources"; render(); rep.steps++;
    rep.langs[lg] = r;
  });
  rep.errors = ERRORS.slice();
  rep.counts = { analyses: ANA.length, sections: SECS.length, measures: MSC.length, countries: CTC.length, sims: 5 };
  var pre = document.createElement("pre");
  pre.id = "selftest";
  pre.textContent = "SELFTEST " + JSON.stringify(rep);
  document.body.appendChild(pre);
  window.__SELFTEST__ = rep;
}
boot();
})();
</script>
</body>
</html>
