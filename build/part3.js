/* ============================================================================
   Part 3: shell (tabs, header, language, routing) and the screens
   ========================================================================== */
var TABS = [
 { id: "overview", ar: "نظرة عامة", en: "Overview" },
 { id: "series", ar: "السلاسل الزمنية", en: "Series" },
 { id: "compare", ar: "مقارنة الدول", en: "Country comparison" },
 { id: "simulate", ar: "محاكاة", en: "Simulation" },
 { id: "analyses", ar: "التحليلات", en: "Analyses" },
 { id: "sources", ar: "المصادر والمنهج", en: "Sources & method" }
];
var state = {
 screen: "overview",
 ind: "ALL",
 sel: { EGY: true, SAU: true, MAR: true, JOR: true, TUR: true, ZAF: true, ARE: true, TUN: true },
 sim: { ind: "ALL", cty: "EGY", horizon: 2030, rate: null, target: null },
 anaQ: ""
};
function setHash() {
  var h = "#" + state.screen;
  if (state.screen === "series" || state.screen === "compare") h += "/" + state.ind;
  try { history.replaceState(null, "", h); } catch (e) {}
}
function readHash() {
  var h = (location.hash || "").replace(/^#/, "");
  if (!h) return;
  var parts = h.split("/");
  var s = parts[0];
  if (s === "a" && parts[1]) { state.screen = "analyses"; state.jump = Number(parts[1]); return; }
  for (var i = 0; i < TABS.length; i++) if (TABS[i].id === s) state.screen = s;
  if (parts[1] && MS[parts[1]]) state.ind = parts[1];
}
function renderTabs() {
  var box = el("tabs"); if (!box) return;
  box.innerHTML = TABS.map(function (x) {
    return '<button type="button" role="tab" id="tab-' + x.id + '" data-tab="' + x.id + '" aria-selected="' +
      (state.screen === x.id ? "true" : "false") + '">' + esc(t(x.ar, x.en)) + "</button>";
  }).join("");
}
function renderHead() {
  document.documentElement.lang = LANG;
  document.documentElement.dir = isAr() ? "rtl" : "ltr";
  document.title = t("مستودع زينودو — بيانات وأبحاث في أرقام", "Zenodo — research data and software in numbers");
  var ti = el("appTitle"); if (ti) ti.textContent = t("مستودع زينودو", "Zenodo");
  var sub = el("appSub");
  if (sub) sub.textContent = t("مستودع البيانات والبرمجيات البحثية (CERN) · لقطة " + META.retrieved_utc.slice(0, 10),
                              "Research data and software repository (CERN) · snapshot " + META.retrieved_utc.slice(0, 10));
  var lbl = el("lblDefault"); if (lbl) lbl.textContent = t("اللغة الافتراضية", "Default language");
  document.querySelectorAll("[data-lang]").forEach(function (b) {
    b.setAttribute("aria-pressed", b.getAttribute("data-lang") === LANG ? "true" : "false");
  });
  var dl = document.querySelector("[data-deflang]");
  if (dl) dl.value = DEFLANG;
}
function setLang(l) {
  LANG = l === "en" ? "en" : "ar";
  lsSet("zen.lang", LANG);
  render();
}
function setDefLang(l) {
  DEFLANG = l === "en" ? "en" : "ar";
  lsSet("zen.deflang", DEFLANG);
  setLang(DEFLANG);
}
function renderFoot() {
  var f = el("foot"); if (!f) return;
  f.innerHTML = '<div class="foot-in">' + t(
    "المصدر: مستودع زينودو (CERN)، واجهة REST العامة. البيانات الوصفية لكل سجل تحت ترخيص المودِع نفسه، وبيانات المستودع المجمّعة متاحة للاستخدام مع ذكر المصدر. اللقطة: " + META.retrieved_utc.slice(0, 10) +
    ". البرنامج يعمل بالكامل بدون إنترنت من بيانات مخزّنة داخله، وكل رقم فيه يحمل اسم مقياسه وسنته.",
    "Source: Zenodo (CERN), public REST API. Each record's metadata carries its depositor's own licence, and the repository's aggregate data are available with attribution. Snapshot: " + META.retrieved_utc.slice(0, 10) +
    ". The app runs fully offline from data stored inside it, and every figure names its measure and year.") + "</div>";
}

/* ---------------- overview ---------------- */
var KPI = ["ALL", "OPEN", "DATASET", "SOFTWARE", "PUBLICATION", "OTHER"];
function kpiCard(m) {
  var L = latest(m, "EGY");
  var shr = L ? share(m, "EGY", L.y) : null;
  var isShare = m !== "ALL";
  return '<div class="card kpi">' +
    '<div class="n">' + esc(mname(m)) + "</div>" +
    '<div class="v">' + (L ? fmt(L.v, 0) : "—") + '<span class="u">' + esc(munit(m)) + "</span></div>" +
    (isShare && shr !== null ? '<div class="prov">' + t("نصيب من كل السجلات: ", "share of all records: ") + pct(shr, 1) + "</div>" : "") +
    prov(m, L ? L.y : null, t("مصر", "Egypt")) +
    '<div class="explain">' + mEx(m) + "</div>" +
    "</div>";
}
function overviewFacts() {
  var items = [];
  var L = latest("ALL", "EGY");
  if (!L) return items;
  var tot = total("ALL", "EGY");
  var g = chg("ALL", "EGY", 2013, 9999);
  var rows = rankAt("ALL", 9999);
  var eg = null; rows.forEach(function (r) { if (r.cty === "EGY") eg = r; });
  var top = rows[0];
  var eight = 0; rows.forEach(function (r) { eight += r.v; });
  var op = latest("OPEN", "EGY");
  var opsh = op ? share("OPEN", "EGY", op.y) : null;
  var orows = rankAt("OPEN", 9999);
  var oeg = null; orows.forEach(function (r) { if (r.cty === "EGY") oeg = r; });
  var oegShare = oeg ? share("OPEN", "EGY", oeg.y) : null;
  var pub = latest("PUBLICATION", "EGY"), ds = latest("DATASET", "EGY"), sw = latest("SOFTWARE", "EGY");
  items.push(t(
    "مصر عندها " + fmt(L.v, 0) + " سجلاً منشوراً في " + L.y + "، وإجمالي سجلاتها في اللقطة من " + META.span[0] + " لـ" + META.span[1] + " هو " + fmt(tot, 0) + " سجلاً.",
    "Egypt has " + fmt(L.v, 0) + " records published in " + L.y + ", and " + fmt(tot, 0) + " records in total across the snapshot years " + META.span[0] + "–" + META.span[1] + "."));
  if (g.ok && g.cagr !== null) items.push(t(
    "من " + g.y0 + " لـ" + g.y1 + " كان النمو " + pct(g.cagr * 100, 1) + " في السنة، يعني السجلات بتتضاعف كل " + fmt(doubling(g.cagr), 1) + " سنة لو استمر نفس المعدل.",
    "From " + g.y0 + " to " + g.y1 + " growth was " + pct(g.cagr * 100, 1) + " a year, which doubles the count every " + fmt(doubling(g.cagr), 1) + " years if that rate holds."));
  if (eg && top) items.push(t(
    "مصر في المرتبة " + eg.rank + " من " + rows.length + " دولة في آخر سنة، بـ" + pct((L.v / eight) * 100, 1) + " من سجلات الثماني دول. الأعلى " + cname(top.cty) + " بـ" + fmt(top.v, 0) + " سجلاً (" + top.y + ").",
    "Egypt ranks " + eg.rank + " of " + rows.length + " countries in the latest year, with " + pct((L.v / eight) * 100, 1) + " of the eight countries' records. The highest is " + cname(top.cty) + " at " + fmt(top.v, 0) + " records (" + top.y + ")."));
  if (op && opsh !== null) items.push(t(
    "الوصول المفتوح: " + fmt(op.v, 0) + " سجلاً مفتوحاً من " + fmt(L.v, 0) + " في " + op.y + " (" + pct(opsh, 1) + ")، ومصر في المرتبة " + (oeg ? oeg.rank : "—") + " من " + orows.length + " في نسبة الوصول المفتوح.",
    "Open access: " + fmt(op.v, 0) + " open records out of " + fmt(L.v, 0) + " in " + op.y + " (" + pct(opsh, 1) + "), and Egypt ranks " + (oeg ? oeg.rank : "—") + " of " + orows.length + " on the open share."));
  if (pub && ds && sw) items.push(t(
    "تكوين المادة في " + pub.y + ": " + fmt(pub.v, 0) + " منشور، " + fmt(ds.v, 0) + " مجموعة بيانات، " + fmt(sw.v, 0) + " برنامج — يعني الغالبية منشورات، مش بيانات أو أدوات.",
    "The material mix in " + pub.y + ": " + fmt(pub.v, 0) + " publications, " + fmt(ds.v, 0) + " datasets and " + fmt(sw.v, 0) + " software records — mostly publications, not data or tools."));
  return items;
}
function viewOverview() {
  var h = "<h2>" + t("حضور مصر في زينودو", "Egypt's presence on Zenodo") + "</h2>" +
    '<p class="lede">' + t("آخر رقم في كل مقياس، مع اسم المقياس وسنته تحت كل رقم. اضغط «شرح مبسط» تحت أي رقم لو عايز تعرف هو بيقيس إيه بالظبط.",
      "The latest figure for each measure, with the measure name and year under every number. Open “Plain explanation” under any figure to see exactly what it measures.") + "</p>" +
    ex("screen:overview");
  h += '<div class="grid g4">' + KPI.map(kpiCard).join("") + "</div>";

  var items = overviewFacts();
  if (items.length) {
    h += '<div class="card"><h3>' + t("خمس جمل محسوبة من الأرقام فوق", "Five sentences computed from the numbers above") + "</h3><ul class=\"plain\">" +
      items.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul>" +
      cap(t("كل جملة محسوبة من اللقطة المخزّنة؛ مفيش استنتاج عن الأسباب، ومفيش مقارنة بين مقياسين مختلفين.",
            "Each sentence is computed from the stored snapshot; none of them infers a cause, and none compares two different measures.")) + "</div>";
  }

  var y0 = META.span[0], y1 = META.span[1], pts = [];
  for (var y = y0; y <= y1; y++) pts.push([y, val("ALL", "EGY", y)]);
  h += '<div class="card"><h3>' + t("السجلات المنشورة لمصر، سنة بسنة", "Egypt's records published, year by year") + "</h3>" +
    svgLine([{ label: t("مصر", "Egypt"), color: COLORS[0], pts: pts }], { y0: y0, y1: y1, dec: 0, aria: t("السجلات المنشورة", "Records published") }) +
    cap(t("مقياس «كل السجلات» لمصر، " + y0 + "–" + y1 + ". النقط هي السنوات المنشورة فقط؛ السنة اللي فيها صفر مرسومة عند الصفر. سنة " + y1 + " بتغطي 1 يناير لحد تاريخ السحب (26 ديسمبر)، يعني آخر أيام السنة مش داخلة.",
          "The “all records” measure for Egypt, " + y0 + "–" + y1 + ". Dots are the published years; a zero year sits on the zero line. The " + y1 + " point covers 1 January to the snapshot date (26 December), so the last days of the year are not in it.")) +
    ex("chart:overview-trend") + "</div>";

  var L2 = latest("ALL", "EGY");
  var typeRows = ["DATASET", "SOFTWARE", "PUBLICATION", "OTHER"].map(function (m) {
    var v = L2 ? val(m, "EGY", L2.y) : null;
    return { label: mname(m), v: v === null ? 0 : v, year: L2 ? L2.y : "", color: ctyColor("EGY") };
  });
  h += '<div class="card"><h3>' + t("تكوين المادة في " + (L2 ? L2.y : "—"), "The material mix in " + (L2 ? L2.y : "—")) + "</h3>" +
    svgBars(typeRows, { dec: 0, aria: t("تكوين المادة", "Material mix") }) +
    cap(t("أربعة أنواع في نفس السنة لنفس مجموعة السجلات. مجموع الأعمدة يساوي مقياس «كل السجلات» في نفس السنة، وأي فرق بسيط سببه سجلات من نوع «أخرى» غير المصنفة.",
          "Four types in the same year over the same set of records. The bars sum to the “all records” measure for that year, and any small difference comes from records typed as “other”.")) +
    ex("chart:types") + "</div>";

  var rows = MSC.map(function (m) {
    var cv = coverage(m, "EGY"), tot = total(m, "EGY");
    var zeros = 0;
    for (var yy = cv.y0 || 0; yy <= (cv.y1 || 0); yy++) if (val(m, "EGY", yy) === 0) zeros++;
    return [esc(mname(m)) + '<div class="prov">' + nd(m) + "</div>", cv.y0 === null ? "—" : String(cv.y0),
      cv.y1 === null ? "—" : String(cv.y1), String(cv.n), fmt(tot, 0), String(zeros)];
  });
  h += '<div class="card"><h3>' + t("تغطية البيانات لمصر", "Data coverage for Egypt") + "</h3>" +
    tbl([t("المقياس", "Measure"), t("أول سنة", "First year"), t("آخر سنة", "Last year"), t("سنوات فيها رقم", "Years with a value"),
         t("مجموع السجلات", "Records in total"), t("سنوات بصفر", "Years at zero")], rows) +
    cap(t("محسوب من اللقطة المخزّنة. «سنوات بصفر» هي سنوات داخل المدى وفيها صفر سجل مطابق — صفر حقيقي، مش رقم ناقص.",
          "Computed from the stored snapshot. “Years at zero” are years inside the range with zero matching records — a real zero, not a missing number.")) +
    ex("table:coverage") +
    '<div class="ctl-notes">' + ex("ctl:export") + '<button type="button" class="dl" data-csv="overview">' +
    t("تنزيل جدول التغطية CSV", "Download coverage CSV") + "</button></div></div>";
  return h;
}

/* ---------------- series ---------------- */
function viewSeries() {
  var m = state.ind, R = META.span;
  var from = state.from !== undefined && state.from >= R[0] ? state.from : R[0];
  var sel = CTC.filter(function (c) { return state.sel[c]; });
  var lines = sel.map(function (c) {
    var pts = [];
    for (var y = from; y <= R[1]; y++) pts.push([y, val(m, c, y)]);
    return { label: cname(c), color: ctyColor(c), pts: pts };
  });
  var h = "<h2>" + t("السلاسل الزمنية", "Time series") + "</h2>" +
    '<p class="lede">' + t("اختر مقياساً ودولاً، وشوف كل سنة برقمها.",
      "Pick a measure and countries, and see every year with its number.") + "</p>" + ex("screen:series");
  var startOpts = [R[0]].concat([2008, 2010, 2013, 2016, 2020].filter(function (y) { return y > R[0] && y < R[1]; }));
  h += '<div class="card"><div class="controls">' +
    '<div class="ctl-h"><span class="ctl-i">▦</span>' + t("اختيارات هذا الرسم", "This chart's settings") + "</div>" +
    '<div class="ctl-row"><div class="fld"><label for="indSel">' + t("المقياس", "Measure") + "</label><select id=\"indSel\">" +
    MSC.map(function (x) { return '<option value="' + x + '"' + (x === m ? " selected" : "") + ">" + esc(mname(x)) + "</option>"; }).join("") +
    "</select></div>" +
    '<div class="fld"><label for="fromSel">' + t("من سنة", "From year") + "</label><select id=\"fromSel\">" +
    startOpts.map(function (y) { return '<option value="' + y + '"' + (y === from ? " selected" : "") + ">" + y + "</option>"; }).join("") + "</select></div>" +
    '<div class="fld"><label>' + t("الدول", "Countries") + '</label><div class="chips" id="ctyChips">' +
    CTC.map(function (c) { return '<button type="button" class="chip" data-cty="' + c + '" aria-pressed="' + (state.sel[c] ? "true" : "false") + '">' + esc(cname(c)) + "</button>"; }).join("") +
    "</div></div></div>" +
    '<div class="ctl-notes">' + ex("ctl:measure") + ex("ctl:countries") + ex("ctl:export") + "</div></div>" +
    '<div class="metric-pick"><span class="prov">' + nd(m) + " · " + esc(t(MS[m].query_ar, MS[m].query_en)) + "</span></div>" +
    legend(lines) + svgLine(lines, { y0: from, y1: R[1], dec: 0, aria: mname(m) }) +
    cap(t("مقياس «" + esc(mname(m)) + "»، " + from + "–" + R[1] + "، من زينودو. النقط هي السنوات المنشورة فقط، والصفر مرسوم عند الصفر.",
          "The “" + esc(mname(m)) + "” measure, " + from + "–" + R[1] + ", from Zenodo. Dots are the published years, and a zero is plotted at zero.")) +
    ex("chart:series") + "</div>";

  var head = [t("السنة", "Year")].concat(sel.map(function (c) { return esc(cname(c)); }));
  var rows = [];
  for (var y = from; y <= R[1]; y++) {
    var r = [String(y)];
    sel.forEach(function (c) {
      var v = val(m, c, y);
      r.push(v === null ? { html: "—", cls: "miss" } : { html: fmt(v, 0), cls: "num" });
    });
    rows.push(r);
  }
  h += '<div class="card"><h3>' + t("نفس الأرقام في جدول", "The same numbers in a table") + "</h3>" + tbl(head, rows) + ex("table:series");
  var zeroNotes = sel.map(function (c) {
    var zs = [];
    for (var yy = from; yy <= R[1]; yy++) if (val(m, c, yy) === 0) zs.push(yy);
    if (!zs.length) return null;
    return "<li><b>" + esc(cname(c)) + "</b>: " + zs.length + " " + t("سنة بصفر — ", "years at zero — ") + zs.join(", ") + "</li>";
  }).filter(Boolean);
  if (zeroNotes.length) h += note(t("سنوات بصفر سجل مطابق (مش رقم ناقص، ومش صفر بين رقمين مرتفعين في سلسلة مش ممكن تكون صفر):", "Years with zero matching records (not a missing number, and not a zero between two positive values in a series that cannot be zero):") + '<ul class="plain">' + zeroNotes.join("") + "</ul>");
  h += '<div class="ctl-notes"><button type="button" class="dl" data-csv="series">' + t("تنزيل هذه السلسلة CSV", "Download this series CSV") + "</button></div></div>";
  return h;
}

/* ---------------- compare ---------------- */
function viewCompare() {
  var m = state.ind;
  var rows = rankAt(m, 9999);
  var top = rows[0], bot = rows[rows.length - 1];
  var h = "<h2>" + t("مقارنة الدول", "Country comparison") + "</h2>" +
    '<p class="lede">' + t("نفس المقياس في الدول الثماني، كل دولة بآخر سنة عندها. سنة كل رقم مكتوبة جنبه.",
      "The same measure for the eight countries, each at its own latest year. Every number carries its year.") + "</p>" + ex("screen:compare");
  h += '<div class="card"><div class="controls"><div class="ctl-h"><span class="ctl-i">▦</span>' +
    t("اختيار المقياس", "Measure choice") + '</div><div class="ctl-row"><div class="fld"><label for="indSelC">' +
    t("المقياس", "Measure") + '</label><select id="indSelC">' +
    MSC.map(function (x) { return '<option value="' + x + '"' + (x === m ? " selected" : "") + ">" + esc(mname(x)) + "</option>"; }).join("") +
    "</select></div></div><div class=\"ctl-notes\">" + ex("ctl:measure") + ex("ctl:export") + "</div></div>" +
    '<div class="metric-pick"><span class="prov">' + nd(m) + " · " + esc(t(MS[m].query_ar, MS[m].query_en)) + "</span></div>" +
    svgBars(rows.map(function (r) { return { label: cname(r.cty), v: r.v, year: r.y, color: ctyColor(r.cty) }; }), { dec: 0, aria: mname(m) }) +
    cap(t("آخر سنة متاحة لكل دولة على حدة، مقياس «" + esc(mname(m)) + "». الأعمدة مش كلها من نفس السنة، والمحور يبدأ من صفر.",
          "Each country's own latest available year, measure “" + esc(mname(m)) + "”. The bars are not all from the same year, and the axis starts at zero.")) +
    ex("chart:compare") + "</div>";

  var trows = rows.map(function (r) {
    var sh = m === "ALL" ? null : share(m, r.cty, r.y);
    return ["<b>" + esc(cname(r.cty)) + "</b>", fmt(r.v, 0) + ' <span class="prov">' + esc(munit(m)) + "</span>", String(r.y),
      sh === null ? "—" : pct(sh, 1), fmt(r.v - bot.v, 0), fmt(top.v - r.v, 0)];
  });
  h += '<div class="card"><h3>' + t("الأرقام والفرق", "The numbers and the gaps") + "</h3>" +
    tbl([t("الدولة", "Country"), t("القيمة", "Value"), t("السنة", "Year"), t("نصيبها من سجلاتها", "Share of its own records"),
         t("الفرق عن الأقل", "Gap to lowest"), t("الفرق عن الأعلى", "Gap to highest")], trows) +
    cap(t("الفرق محسوب من القيم المعروضة في نفس الجدول، مش من سنة واحدة موحدة. عمود النصيب بيحسب المقياس على مقياس «كل السجلات» لنفس الدولة ونفس السنة، فمقارنة النسب أعدل من مقارنة الأعداد.",
          "Gaps are computed from the values shown in this table, not from one common year. The share column divides the measure by “all records” for the same country and year, so comparing shares is fairer than comparing counts.")) +
    ex("table:compare") + '<div class="ctl-notes"><button type="button" class="dl" data-csv="compare">' +
    t("تنزيل المقارنة CSV", "Download comparison CSV") + "</button></div></div>";
  return h;
}

/* ---------------- simulate ---------------- */
var SIM_INDS = ["ALL", "OPEN", "DATASET", "SOFTWARE", "PUBLICATION", "OTHER"];
function histRate(m, c) {
  var g = chg(m, c, 2013, 9999);
  if (!g.ok || g.cagr === null) return null;
  return { mode: "mul", r: g.cagr, c: g };
}
function project(m, c, horizon, rate) {
  var L = latest(m, c);
  if (!L) return null;
  var base = L.v, t0 = L.y, out = [];
  for (var y = t0; y <= horizon; y++) {
    var v = base * Math.pow(1 + rate, y - t0);
    if (v < 0) v = 0;
    out.push([y, Math.round(v * 1000) / 1000]);
  }
  return { base: base, t0: t0, pts: out };
}
function viewSimulate() {
  var m = state.sim.ind, cty = state.sim.cty, horizon = state.sim.horizon;
  var L = latest(m, cty);
  var hr = histRate(m, cty);
  if (state.sim.rate === null || state.sim.rate === undefined) state.sim.rate = hr ? hr.r : 0;
  var rate = state.sim.rate;
  var pr = project(m, cty, horizon, rate);
  var h = "<h2>" + t("محاكاة", "Simulation") + "</h2>" +
    '<p class="lede">' + t("مش تنبؤ. ده حساب: آخر رقم مقاس، ومعدل نمو تختاره أنت، والنتيجة معادلة ظاهرة — مش رقم منشور من زينودو.",
      "Not a forecast. It is arithmetic: the latest measured value, a growth rate you choose, and the result is a visible formula — not a number Zenodo published.") + "</p>" + ex("screen:simulate");
  if (!L) return h + note(t("لا توجد بيانات لهذا المقياس في هذه الدولة.", "No data for this measure in this country."));

  h += '<div class="card"><div class="controls">' +
    '<div class="ctl-h"><span class="ctl-i">▦</span>' + t("إعدادات المحاكاة", "Simulation settings") + "</div>" +
    '<div class="ctl-row">' +
    '<div class="fld"><label for="simInd">' + t("المقياس", "Measure") + '</label><select id="simInd">' +
    SIM_INDS.map(function (x) { return '<option value="' + x + '"' + (x === m ? " selected" : "") + ">" + esc(mname(x)) + "</option>"; }).join("") + "</select></div>" +
    '<div class="fld"><label for="simCty">' + t("الدولة", "Country") + '</label><select id="simCty">' +
    CTC.map(function (c) { return '<option value="' + c + '"' + (c === cty ? " selected" : "") + ">" + esc(cname(c)) + "</option>"; }).join("") + "</select></div>" +
    '<div class="fld"><label for="simRate">' + t("معدل النمو السنوي %", "Annual growth %") + '</label><input id="simRate" type="number" step="0.1" value="' + (rate * 100).toFixed(2) + '" style="width:120px"></div>' +
    '<div class="fld"><label for="simHz">' + t("لسنة", "Until") + '</label><select id="simHz">' +
    [2030, 2035, 2040, 2045, 2050].filter(function (y) { return y > L.y; }).map(function (y) { return '<option value="' + y + '"' + (y === horizon ? " selected" : "") + ">" + y + "</option>"; }).join("") + "</select></div>" +
    (hr ? '<div class="fld"><label>&nbsp;</label><button type="button" class="chip" id="simHist">' + t("استخدم المعدل التاريخي (" + (hr.r * 100).toFixed(1) + "%)", "Use the historical rate (" + (hr.r * 100).toFixed(1) + "%)") + "</button></div>" : "") +
    "</div>" +
    '<div class="ctl-notes">' + ex("ctl:measure") + ex("ctl:export") + "</div></div>" +
    '<div class="metric-pick"><span class="prov">' + nd(m) + " · " + esc(t(MS[m].query_ar, MS[m].query_en)) + " · " +
    esc(t("أساس الإسقاط: ", "projection base: ")) + nd(String(L.y)) + "</span></div>";

  var hist = [];
  for (var y = META.span[0]; y <= L.y; y++) hist.push([y, val(m, cty, y)]);
  var proj = pr.pts.filter(function (p) { return p[0] >= L.y; });
  var lines = [
    { label: t("مقاس", "Measured") + " · " + cname(cty), color: COLORS[0], pts: hist },
    { label: t("إسقاط", "Projection") + " · " + cname(cty), color: COLORS[1], pts: proj, dash: true }
  ];
  h += legend(lines) + svgLine(lines, { y0: META.span[0], y1: horizon, dec: 0, aria: t("إسقاط", "Projection") }) +
    cap(t("الخط المتصل بيانات منشورة؛ المتقطع حساب من المعدل اللي في الخانة. سنة الأساس " + L.y + " هي آخر رقم مقاس.",
          "The solid line is published data; the dashed line is arithmetic from the rate in the box. The base year " + L.y + " is the last measured value.")) +
    ex("chart:sim") + "</div>";

  var end = pr.pts[pr.pts.length - 1];
  var formulaTxt = "value(t) = value(" + L.y + ") × (1 + r)^(t − " + L.y + ")\nvalue(" + L.y + ") = " + fmt(L.v, 0) + "   r = " + (rate * 100).toFixed(2) + "% per year\nvalue(" + horizon + ") = " + fmt(end[1], 0);
  h += '<div class="card"><h3>' + t("المعادلة والافتراضات", "The formula and the assumptions") + "</h3>" +
    formula(formulaTxt) +
    '<ul class="assump">' +
    '<li><span class="k">' + t("نقطة البداية", "Starting point") + '</span><span class="val">' + fmt(L.v, 0) + " " + esc(munit(m)) + " · " + esc(t("مقياس ", "measure ") + m) + " · " + L.y + "</span></li>" +
    '<li><span class="k">' + t("المعدل المستخدم", "Rate used") + '</span><span class="val">' + (rate * 100).toFixed(2) + t("% في السنة", "% per year") + "</span></li>" +
    '<li><span class="k">' + t("الأفق", "Horizon") + '</span><span class="val">' + horizon + " (" + (horizon - L.y) + " " + t("سنة", "years") + ")</span></li>" +
    '<li><span class="k">' + t("القيمة عند الأفق", "Value at the horizon") + '</span><span class="val">' + fmt(end[1], 0) + " " + esc(munit(m)) + "</span></li>" +
    '<li><span class="k">' + t("الفرق عن الأساس", "Change from the base") + '</span><span class="val">' + sgn(end[1] - L.v, 0) + "</span></li>" +
    "</ul>" +
    note(t("<b>افتراضات صريحة:</b> المعدل ثابت طول المدة، ومفيش تغيير في سياسة الإيداع ولا في طريقة العد ولا في تعريف المقياس، ومفيش حدث كبير (وباء، أزمة تمويل، إغلاق مؤسسة). أي واحد من دول يتغير، الرقم يتغير. ده مش إسقاط من زينودو ومش تنبؤ إحصائي.",
           "<b>Explicit assumptions:</b> the rate stays constant for the whole period; there is no change in deposit policy, counting method or the measure's definition; and no large event (a pandemic, a funding crisis, an institution closing). If any of those change, the number changes. This is not a Zenodo projection and not a statistical forecast."), "proj") +
    ex("method:formula") + "</div>";

  var trows = pr.pts.filter(function (p) { return (p[0] - L.y) % 2 === 0 || p[0] === L.y; }).map(function (p) {
    var measured = val(m, cty, p[0]);
    return [String(p[0]), measured === null ? { html: "—", cls: "miss" } : { html: fmt(measured, 0), cls: "num" },
      p[0] === L.y ? { html: "—", cls: "miss" } : { html: fmt(p[1], 0), cls: "num" },
      p[0] === L.y ? "—" : sgn(p[1] - L.v, 0)];
  });
  h += '<div class="card"><h3>' + t("القيم كل سنتين", "Values every two years") + "</h3>" +
    tbl([t("السنة", "Year"), t("مقاس", "Measured"), t("إسقاط", "Projection"), t("الفرق عن الأساس", "Change from base")], trows) +
    cap(t("عمود «مقاس» فيه رقم منشور فقط. عمود «إسقاط» حساب البرنامج، ومكتوب «—» عند سنة الأساس لأنها مش إسقاط.",
          "The “measured” column holds published numbers only. The “projection” column is the app's arithmetic, and shows a dash at the base year because that year is not a projection.")) +
    '<div class="ctl-notes"><button type="button" class="dl" data-csv="sim">' + t("تنزيل الإسقاط CSV", "Download projection CSV") + "</button></div></div>";

  var target = state.sim.target;
  if (target === null || target === undefined) target = Math.round(L.v * Math.pow(1.15, horizon - L.y));
  var need = (L.v > 0 && target > 0) ? Math.pow(target / L.v, 1 / (horizon - L.y)) - 1 : null;
  h += '<div class="card"><h3>' + t("بالعكس: إيه المعدل المطلوب للوصول لهدف؟", "In reverse: what rate reaches a target?") + "</h3>" +
    '<div class="controls"><div class="ctl-row"><div class="fld"><label for="simTarget">' +
    t("الهدف سنة " + horizon, "Target in " + horizon) + " (" + esc(munit(m)) + ')</label><input id="simTarget" type="number" step="1" value="' + Math.round(target) + '" style="width:140px"></div></div></div>' +
    (need === null ? note(t("الهدف لازم يكون أكبر من صفر لهذا المقياس.", "The target must be above zero for this measure.")) :
      figs([[t("الهدف", "Target"), fmt(target, 0), munit(m), horizon + ""],
            [t("المعدل المطلوب", "Required rate"), (need * 100).toFixed(2) + "%", t("في السنة", "per year"), t("محسوب", "computed")],
            [t("المعدل الحالي في الخانة", "Rate in the box"), (rate * 100).toFixed(2) + "%", t("في السنة", "per year"), t("اختيارك", "your choice")]]) +
      concl(t("لو الهدف " + fmt(target, 0) + " " + munit(m) + " سنة " + horizon + "، فالمعدل المطلوب " + (need * 100).toFixed(2) + "% في السنة، مقابل " + (rate * 100).toFixed(2) + "% في الخانة. الرقم محسوب من نفس المعادلة بالعكس، ومش معناه إن المعدل ده ممكن أو مستدام — ده حساب رياضي فقط.",
        "If the target is " + fmt(target, 0) + " " + munit(m) + " in " + horizon + ", the required rate is " + (need * 100).toFixed(2) + "% a year, against " + (rate * 100).toFixed(2) + "% in the box. The number comes from the same formula run backwards; it does not mean that rate is achievable or sustainable — it is arithmetic only.")));
  if (L.y === META.span[1]) h += note(t("سنة الأساس " + L.y + " جزئية: اللقطة اتسحبت في " + META.retrieved_utc.slice(0, 10) + "، فالرقم فيها مش سنة كاملة، والمعدل المبني عليه بيتضخم. شوف التحليل 92.", "The base year " + L.y + " is partial: the snapshot was taken on " + META.retrieved_utc.slice(0, 10) + ", so that number is not a full year and the rate built on it is inflated. See analysis 92."), "proj");
  h += "</div>";
  h += viewSims2();
  return h;
}
