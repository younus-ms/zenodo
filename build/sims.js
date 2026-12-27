/* ============================================================================
   Part 10: four further simulations. Each prints its formula, keeps measured
   and projected values in separate columns, and runs its formula backwards
   where a target makes sense. Nothing here is a Zenodo figure.
   ========================================================================== */
state.sim2 = { catchYear: 2035, openTarget: 70, dlTarget: 6000000, shareTarget: 14 };

document.addEventListener("change", function (ev) {
  var x = ev.target;
  if (!x || !x.hasAttribute || !x.hasAttribute("data-sim")) return;
  var k = x.getAttribute("data-sim");
  state.sim2[k] = (x.tagName === "SELECT") ? x.value : Number(x.value);
  render();
});

EX["sim:catchup"] = {
  what: ["محاكاة لحاق: بتاخد آخر رقم لمصر وآخر رقم للسعودية، وتحسب امتى مصر توصل لمستوى السعودية الحالي لو كبرت بنفس معدلها، وبعدين بالعكس: إيه المعدل المطلوب للوصول في سنة تختارها.",
          "A catch-up simulation: it takes Egypt's latest number and Saudi Arabia's latest, works out when Egypt would reach Saudi Arabia's current level at its own rate, then runs it backwards for the rate needed to arrive in a year you choose."],
  ana: ["زي ما تحسب امتى تلحق صاحبك اللي سبقك 100 متر لو جريت بنفس سرعتك الحالية، وبعدين تسأل: لو عايز تلحق قبل نهاية السنة، لازم تجري بأي سرعة؟",
        "Like working out when you catch a friend 100 metres ahead at your current pace, then asking: to catch up before the year ends, how fast must you run?"],
  where: ["البداية رقمين منشورين من زينودو (مقياس السجلات، وآخر سنة لكل دولة). كل رقم بعده حساب البرنامج من المعدل، ومفيش أي رقم منهم منشور.",
          "The starting point is two published Zenodo numbers (the records measure, each country's latest year). Every later number is the app's arithmetic from the rate, and none of them is published."],
  why: ["الفرق بين الدول بيتقفل بمعدل، مش بأمنية. الرقم بيقول إيه المطلوب رياضياً، ومش بيقول إنه ممكن.",
        "The gap between countries closes at a rate, not by wishing. The figure says what is needed arithmetically; it does not say it is achievable."]
};
EX["sim:open"] = {
  what: ["محاكاة نصيب الوصول المفتوح: بتاخد نصيب مصر المفتوح سنة 2013 وآخر سنة، وتفترض إن التغير بالنقاط بيكمل بنفس المعدل، وتشوف النصيب في 2035، وبالعكس: السنادى اللي هيوصل فيه لنصيب مستهدف.",
          "An open-access simulation: it takes Egypt's open share in 2013 and in the latest year, assumes the change in points continues at the same pace, and shows the share in 2035, then in reverse: the year a target share is reached."],
  ana: ["زي ما تتابع نسبة في امتحان بتزيد نقطتين كل سنة وتقول: لو كملت كده، امتى توصل 90%؟",
        "Like watching a test score rise two points a year and asking: at that pace, when does it reach 90%?"],
  where: ["الأنصبة المقاسة محسوبة من رقمين منشورين (مفتوح ÷ كل السجلات) في نفس السنة. أي نصيب بعد آخر سنة هو حساب البرنامج.",
          "Measured shares come from two published numbers (open ÷ all records) in the same year. Any share after the latest year is the app's arithmetic."],
  why: ["الاتجاه بالنقاط بيقول هل الانفتاح بيتحسن ولا واقف، والرقم العكسي بيقول الهدف ده محتاج كام سنة.",
        "The drift in points says whether openness is improving or flat, and the reverse calculation says how many years a target needs."]
};
EX["sim:downloads"] = {
  what: ["محاكاة التحميلات: بتربط عدد السجلات المنشورة بمتوسط التحميلات للسجل المقاس في العينة، وتضرب الاتنين لسنين جاية، وبالعكس: التحميلات لكل سجل المطلوبة للوصول لهدف.",
          "A downloads simulation: it links the published record count with the mean downloads per record measured in the sample, multiplies them forward, and reverses to the downloads per record a target needs."],
  ana: ["زي ما تقدر إيراد محل من عدد الزباين × متوسط ما بيشتريه كل واحد، وتسأل: لو عايز إيراد معين، لازم كل زبون يشتري بكام؟",
        "Like estimating a shop's revenue from customers × average spend, then asking: for a given revenue, what must each customer spend?"],
  where: ["عدد السجلات منشور من زينودو. متوسط التحميلات لكل سجل مقاس على عينة أعلى 100 سجل تحميلاً لمصر، ومكتوب كده في كل مكان. حاصل الضرب حساب البرنامج مش رقم منشور.",
          "The record count is published by Zenodo. The mean downloads per record is measured on Egypt's top-100-by-downloads sample, and labelled as such everywhere. The product is the app's arithmetic, not a published figure."],
  why: ["الرقم بيوضح إن التحميلات بتتحدد بعدد السجلات وبعمق الوصول لكل سجل، والفرق بينهم هو اللي بيتحكم في النتيجة.",
        "The figure shows downloads are set by record count and by depth of reach per record, and which of the two is driving the result."]
};
EX["sim:share"] = {
  what: ["محاكاة الحصة: بتاخد حصة مصر من مجموع الثماني سنة 2013 وآخر سنة، وتفترض إن التغير في الحصة بيكمل، وتشوف الحصة في سنة تختارها، وبالعكس: كام سجل محتاجة مصر للوصول لحصة مستهدفة.",
          "A share simulation: it takes Egypt's share of the eight's total in 2013 and in the latest year, assumes the drift continues, shows the share in a year you choose, and reverses to how many records Egypt needs for a target share."],
  ana: ["زي ما تحسب نصيبك من شركة وهو بينزل شوية كل سنة، وتسأل: لو عايز ترجع لنصيب معين، محتاج كام من الأرباح؟",
        "Like watching your share of a firm slip a little each year and asking: to get back to a given share, how much profit do I need?"],
  where: ["الحصة محسوبة من أرقام منشورة (مصر ÷ مجموع الثماني) في نفس السنة. الحصة المستقبلية وحساب السجلات المطلوبة حساب البرنامج.",
          "The share comes from published numbers (Egypt ÷ the eight's total) in the same year. The future share and the record count needed are the app's arithmetic."],
  why: ["الحصة بتقيس الموقع النسبي، والرقم العكسي بيقول حجم الشغل المطلوب للوصول لموقع معين، مش مجرد إن النمو استمر.",
        "The share measures relative position, and the reverse calculation says how much work a target position needs, not merely that growth continued."]
};

function simSec(id, title, lede, exKey) {
  return '<div class="card simcard" id="' + id + '"><h3>' + title + "</h3>" +
    '<p class="lede">' + lede + "</p>" + ex(exKey);
}
function simNote(txt) { return note(txt, "proj"); }

function simCatchup() {
  var id = "sim-catchup", exKey = "sim:catchup";
  var title = t("لحاق بالسعودية: امتى ومعدل إيه؟", "Catching Saudi Arabia: when, and at what rate?");
  var lede = t("آخر رقم لمصر وآخر رقم للسعودية، ومعدل مصر التاريخي، والسنين المطلوبة للوصول. مش تنبؤ: حساب بمعادلة ظاهرة.",
    "Egypt's latest number, Saudi Arabia's latest, Egypt's historical rate, and the years needed to arrive. Not a forecast: arithmetic with the formula shown.");
  var h = simSec(id, title, lede, exKey);
  var Le = latest("ALL", "EGY"), Ls = latest("ALL", "SAU");
  if (!Le || !Ls) return h + simNote(t("لا توجد بيانات للبلدين.", "No data for both countries.")) + "</div>";
  var g = chg("ALL", "EGY", 2013, 9999);
  var r = (g.ok && g.cagr !== null) ? g.cagr : null;
  var target = Number(state.sim2.catchYear) || 2035;
  if (target <= Le.y) target = Le.y + 5;
  var ratio = Ls.v / Le.v;
  var years = (r !== null && r > 0 && ratio > 1) ? Math.log(ratio) / Math.log(1 + r) : null;
  var need = (ratio > 0) ? Math.pow(ratio, 1 / (target - Le.y)) - 1 : null;
  h += figs([[t("مصر " + Le.y, "Egypt " + Le.y), fmt(Le.v, 0), t("سجل", "records"), "ALL · " + Le.y],
             [t("السعودية " + Ls.y, "Saudi " + Ls.y), fmt(Ls.v, 0), t("سجل", "records"), "ALL · " + Ls.y],
             [t("الفجوة", "Gap"), fmt(Ls.v - Le.v, 0), t("سجل", "records"), t("السعودية − مصر", "Saudi − Egypt")],
             [t("سنين اللحاق", "Years to catch"), years === null ? "—" : fmt(years, 1), t("سنة", "years"), r === null ? "—" : t("بمعدل " + pct(r * 100, 1), "at " + pct(r * 100, 1))]]);
  if (Le.y === META.span[1]) h += simNote(t("سنة الأساس " + Le.y + " جزئية (لحد " + META.retrieved_utc.slice(0, 10) + ")، فالمعدل التاريخي المبني عليها بيتضخم، وسنين اللحاق بتبان أقل من الحقيقة.", "The base year " + Le.y + " is partial (to " + META.retrieved_utc.slice(0, 10) + "), so the historical rate built on it is inflated and the catch-up years look shorter than they are."));
  h += '<div class="controls"><div class="ctl-row"><div class="fld"><label for="s2Year">' + t("سنة الوصول المستهدفة", "Target arrival year") + '</label><select id="s2Year" data-sim="catchYear">' +
    [2030, 2035, 2040, 2045].filter(function (y) { return y > Le.y; }).map(function (y) { return '<option value="' + y + '"' + (y === target ? " selected" : "") + ">" + y + "</option>"; }).join("") + "</select></div></div></div>";
  var rows = [];
  for (var y = Le.y; y <= target; y += 2) {
    var m = val("ALL", "EGY", y);
    var pr = Le.v * Math.pow(1 + (r || 0), y - Le.y);
    rows.push([String(y), m === null ? { html: "—", cls: "miss" } : { html: fmt(m, 0), cls: "num" },
      y === Le.y ? { html: "—", cls: "miss" } : { html: fmt(pr, 0), cls: "num" },
      fmt(Ls.v, 0) + " (" + t("ثابت", "fixed") + ")"]);
  }
  h += tbl([t("السنة", "Year"), t("مصر مقاس", "Egypt measured"), t("مصر إسقاط", "Egypt projected"), t("هدف السعودية", "Saudi target")], rows) +
    cap(t("عمود «مقاس» فيه أرقام منشورة فقط. عمود «إسقاط» حساب البرنامج من المعدل التاريخي. هدف السعودية مثبّت عند آخر رقم لها، وده افتراض صريح: لو كبرت هي كمان، اللحاق يتأخر.",
      "The measured column holds published numbers only. The projected column is the app's arithmetic from the historical rate. Saudi Arabia's target is fixed at its latest number, an explicit assumption: if it also grows, catch-up is later."));
  h += formula("Egypt(t) = " + fmt(Le.v, 0) + " × (1 + " + (r === null ? "—" : (r * 100).toFixed(2) + "%") + ")^(t − " + Le.y + ")\n" +
    t("الوصول", "arrival") + ": Egypt(t) = " + fmt(Ls.v, 0) + " ⟹ t = " + Le.y + " + ln(" + fmt(ratio, 2) + ") / ln(1 + r) = " + (years === null ? "—" : (Le.y + years).toFixed(1)));
  h += '<h4>' + t("بالعكس: المعدل المطلوب للوصول سنة " + target, "In reverse: the rate needed to arrive in " + target) + "</h4>" +
    figs([[t("المطلوب", "Required rate"), need === null ? "—" : pct(need * 100, 1), t("في السنة", "per year"), target + " − " + Le.y + " = " + (target - Le.y) + " " + t("سنة", "years")],
          [t("المعدل التاريخي", "Historical rate"), r === null ? "—" : pct(r * 100, 1), t("في السنة", "per year"), "2013→" + Le.y],
          [t("الفرق", "Difference"), (need === null || r === null) ? "—" : pctp((need - r) * 100, 1), "", t("نقطة", "points")],
          [t("مضاعف المطلوب", "Required multiple"), (need === null || r === null || r <= 0) ? "—" : fmt(need / r, 2) + "×", "", t("مرة", "times")]]) +
    formula("need = (" + fmt(Ls.v, 0) + " / " + fmt(Le.v, 0) + ")^(1/" + (target - Le.y) + ") − 1 = " + (need === null ? "—" : (need * 100).toFixed(2) + "%")) +
    concl(t("لو الهدف الوصول لمستوى السعودية الحالي سنة " + target + "، فالمعدل المطلوب " + (need === null ? "—" : pct(need * 100, 1)) + " في السنة، مقابل " + (r === null ? "—" : pct(r * 100, 1)) + " تاريخياً. الرقم حساب رياضي، ومش معناه إن المعدل ده ممكن ولا إن السعودية هتستنى.",
      "To reach Saudi Arabia's current level in " + target + ", the rate needed is " + (need === null ? "—" : pct(need * 100, 1)) + " a year against " + (r === null ? "—" : pct(r * 100, 1)) + " historically. The figure is arithmetic; it does not mean that rate is achievable or that Saudi Arabia will stand still.")) +
    simNote(t("افتراضات: المعدل ثابت، وهدف السعودية ثابت عند " + fmt(Ls.v, 0) + "، ومفيش تغيير في طريقة العد. أي واحد يتغير، الرقم يتغير.",
      "Assumptions: the rate is constant, the Saudi target is fixed at " + fmt(Ls.v, 0) + ", and the counting rule does not change. If any of these change, the number changes."));
  return h + "</div>";
}

function simOpen() {
  var id = "sim-open", exKey = "sim:open";
  var h = simSec(id, t("نصيب الوصول المفتوح إلى 2035", "The open-access share to 2035"),
    t("النصيب المقاس سنة بسنة، والتغير بالنقاط في السنة، والنصيب المتوقع لو استمر. مش تنبؤ.",
      "The share measured year by year, the change in points per year, and the share if that continues. Not a forecast."), exKey);
  var L = latest("ALL", "EGY");
  if (!L) return h + simNote(t("لا توجد بيانات.", "No data.")) + "</div>";
  var a13 = val("ALL", "EGY", 2013), o13 = val("OPEN", "EGY", 2013);
  var aL = val("ALL", "EGY", L.y), oL = val("OPEN", "EGY", L.y);
  if (!a13 || !o13 || !aL || !oL) return h + simNote(t("البيانات مش كافية لحساب النصيب.", "Not enough data to compute the share.")) + "</div>";
  var s13 = (o13 / a13) * 100, sL = (oL / aL) * 100;
  var n = L.y - 2013;
  var slope = (sL - s13) / n;
  var hz = 2035;
  var proj = Math.max(0, Math.min(100, sL + slope * (hz - L.y)));
  var target = Number(state.sim2.openTarget) || 70;
  var firstHit = null;
  if (target <= sL) {
    for (var yy = 2013; yy <= L.y; yy++) {
      var aa = val("ALL", "EGY", yy), oo = val("OPEN", "EGY", yy);
      if (aa && oo !== null && (oo / aa) * 100 >= target) { firstHit = yy; break; }
    }
  }
  var reach = (target > sL && slope > 0) ? L.y + (target - sL) / slope : null;
  h += figs([[t("النصيب 2013", "Share 2013"), pct(s13, 1), "", fmt(o13, 0) + " / " + fmt(a13, 0)],
             [t("النصيب " + L.y, "Share " + L.y), pct(sL, 1), "", fmt(oL, 0) + " / " + fmt(aL, 0)],
             [t("التغير", "Change"), pctp(sL - s13, 1), "", t("في " + n + " سنة", "over " + n + " years")],
             [t("في السنة", "Per year"), pctp(slope, 2), "", t("نقطة", "points")]]);
  var rows = [];
  for (var y = 2013; y <= hz; y += 2) {
    var a = val("ALL", "EGY", y), o = val("OPEN", "EGY", y);
    var ms = (a && o !== null) ? (o / a) * 100 : null;
    var pv = Math.max(0, Math.min(100, sL + slope * (y - L.y)));
    rows.push([String(y), ms === null ? { html: "—", cls: "miss" } : { html: pct(ms, 1), cls: "num" },
      y <= L.y ? { html: "—", cls: "miss" } : { html: pct(pv, 1), cls: "num" }]);
  }
  h += tbl([t("السنة", "Year"), t("مقاس", "Measured"), t("إسقاط", "Projected")], rows) +
    cap(t("النصيب المقاس محسوب من رقمين منشورين في نفس السنة. النصيب المتوقع خط مستقيم من آخر نصيب، ومكتوب «—» عند السنين اللي ليها رقم مقاس.",
      "The measured share comes from two published numbers in the same year. The projected share is a straight line from the latest share, and shows a dash for years that have a measured value.")) +
    formula("share(y) = OPEN(y) / ALL(y) × 100\nslope = (" + sL.toFixed(1) + " − " + s13.toFixed(1) + ") / " + n + " = " + slope.toFixed(2) + " " + t("نقطة/سنة", "pp/year") + "\nshare(" + hz + ") = " + sL.toFixed(1) + " + " + slope.toFixed(2) + " × " + (hz - L.y) + " = " + proj.toFixed(1) + "%");
  h += '<div class="controls"><div class="ctl-row"><div class="fld"><label for="s3Target">' + t("النصيب المستهدف %", "Target share %") + '</label><input id="s3Target" data-sim="openTarget" type="number" step="1" min="1" max="100" value="' + target + '" style="width:110px"></div></div></div>';
  h += '<h4>' + t("بالعكس: امتى يوصل النصيب لـ" + pct(target, 0) + "؟", "In reverse: when does the share reach " + pct(target, 0) + "?") + "</h4>";
  if (target <= sL) {
    h += figs([[t("الهدف", "Target"), pct(target, 0), "", t("مستهدف", "target")],
               [t("النصيب الحالي", "Current share"), pct(sL, 1), "", String(L.y)],
               [t("الفرق", "Gap"), pctp(sL - target, 1), "", t("فوق الهدف", "above target")],
               [t("أول سنة وصل فيها", "First year at or above"), firstHit === null ? "—" : String(firstHit), "", t("من الأرقام المقاسة", "from measured years")]]) +
      formula(t("الهدف", "target") + " " + pct(target, 0) + " ≤ " + t("النصيب الحالي", "current share") + " " + pct(sL, 1) + " ⟹ " + t("الهدف متحقق بالفعل", "the target is already met"));
  } else if (reach === null) {
    h += simNote(t("التغير في النصيب مش موجب، فمفيش سنة وصول بافتراض استمرار نفس الاتجاه.", "The change in the share is not positive, so there is no arrival year under a continuation of the same direction."));
  } else {
    h += figs([[t("الهدف", "Target"), pct(target, 0), "", t("مستهدف", "target")],
               [t("السنة", "Year"), fmt(reach, 0), "", t("بمعدل " + pctp(slope, 2) + " في السنة", "at " + pctp(slope, 2) + " a year")],
               [t("السنين من آخر سنة", "Years from the latest"), fmt(reach - L.y, 1), t("سنة", "years"), String(L.y)],
               [t("النصيب " + hz, "Share " + hz), pct(proj, 1), "", t("إسقاط", "projection")]]) +
      formula("reach = " + L.y + " + (" + target + " − " + sL.toFixed(1) + ") / " + slope.toFixed(2) + " = " + reach.toFixed(1));
  }
  h += concl(t("نصيب مصر المفتوح " + pct(sL, 1) + " في " + L.y + "، وبيتحرك " + pctp(slope, 2) + " في السنة. لو الاتجاه ده استمر، النصيب " + pct(proj, 1) + " سنة " + hz + ". " + (target <= sL ? "الهدف المطلوب أقل من النصيب الحالي، فهو متحقق بالفعل، والسؤال الحقيقي هو كام يفضل للوصول لـ100%." : "الرقم ده امتداد خط مش تنبؤ."),
    "Egypt's open share is " + pct(sL, 1) + " in " + L.y + " and moves " + pctp(slope, 2) + " a year. If that holds, the share is " + pct(proj, 1) + " in " + hz + ". " + (target <= sL ? "The target asked for is below the current share, so it is already met, and the real question is the distance left to 100%." : "That figure is a line extended, not a forecast.")));
  return h + "</div>";
}

function simDownloads() {
  var id = "sim-downloads", exKey = "sim:downloads";
  var h = simSec(id, t("التحميلات: عدد السجلات × عمق الوصول", "Downloads: records × depth of reach"),
    t("عدد السجلات منشور، ومتوسط التحميلات لكل سجل مقاس على العينة، والحاصل حساب ظاهر. مش رقم منشور.",
      "The record count is published, the mean downloads per record is measured on the sample, and the product is visible arithmetic. Not a published figure."), exKey);
  var L = latest("ALL", "EGY"), dl = dlOf("EGY", "dl");
  if (!L || !dl) return h + simNote(t("السجلات أو العينة مش في اللقطة.", "The records or the sample are not in the snapshot.")) + "</div>";
  var md = mean(dl);
  var g = chg("ALL", "EGY", 2013, 9999);
  var r = (g.ok && g.cagr !== null) ? g.cagr : 0;
  var hz = 2035;
  var recNow = L.v, dlNow = recNow * md;
  var recHz = recNow * Math.pow(1 + r, hz - L.y);
  var dlHz = recHz * md;
  var target = Number(state.sim2.dlTarget) || 400000;
  var needPer = recHz > 0 ? target / recHz : null;
  h += figs([[t("السجلات " + L.y, "Records " + L.y), fmt(recNow, 0), t("سجل", "records"), t("منشور", "published")],
             [t("متوسط التحميلات", "Mean downloads"), fmt(md, 1), t("لكل سجل", "per record"), t("مقاس على العينة", "measured on the sample")],
             [t("تحميلات الآن", "Downloads now"), fmt(dlNow, 0), t("تحميل", "downloads"), t("حساب: سجلات × متوسط", "computed: records × mean")],
             [t("تحميلات " + hz, "Downloads " + hz), fmt(dlHz, 0), t("تحميل", "downloads"), t("إسقاط", "projection")]]);
  var rows = [];
  for (var y = L.y; y <= hz; y += 2) {
    var m = val("ALL", "EGY", y);
    var pr = recNow * Math.pow(1 + r, y - L.y);
    rows.push([String(y), m === null ? { html: "—", cls: "miss" } : { html: fmt(m, 0), cls: "num" },
      y === L.y ? { html: "—", cls: "miss" } : { html: fmt(pr, 0), cls: "num" },
      y === L.y ? { html: "—", cls: "miss" } : { html: fmt(pr * md, 0), cls: "num" }]);
  }
  h += tbl([t("السنة", "Year"), t("سجلات مقاسة", "Records measured"), t("سجلات إسقاط", "Records projected"), t("تحميلات إسقاط", "Downloads projected")], rows) +
    cap(t("السجلات المقاسة منشورة. السجلات المتوقعة حساب من معدل السجلات التاريخي. التحميلات المتوقعة = السجلات المتوقعة × متوسط التحميلات المقاس، وده حساب مش رقم منشور، والعينة بتغطي أعلى 100 سجل بس.",
      "Measured records are published. Projected records are arithmetic from the historical record rate. Projected downloads = projected records × the measured mean, which is arithmetic rather than a published figure, and the sample covers only the top 100 records.")) +
    formula("downloads(" + L.y + ") = " + fmt(recNow, 0) + " × " + md.toFixed(1) + " = " + fmt(dlNow, 0) + "\nrecords(" + hz + ") = " + fmt(recNow, 0) + " × (1 + " + (r * 100).toFixed(2) + "%)^" + (hz - L.y) + " = " + fmt(recHz, 0) + "\ndownloads(" + hz + ") = " + fmt(recHz, 0) + " × " + md.toFixed(1) + " = " + fmt(dlHz, 0));
  if (L.y === META.span[1]) h += simNote(t("سنة الأساس " + L.y + " جزئية، فالسجلات المتوقعة مبنية على رقم مش سنة كاملة والمعدل بيتضخم. شوف التحليل 92.", "The base year " + L.y + " is partial, so the projected records rest on a number that is not a full year and the rate is inflated. See analysis 92."));
  h += '<div class="controls"><div class="ctl-row"><div class="fld"><label for="s4Target">' + t("هدف التحميلات سنة " + hz, "Download target in " + hz) + '</label><input id="s4Target" data-sim="dlTarget" type="number" step="10000" min="1" value="' + Math.round(target) + '" style="width:150px"></div></div></div>';
  h += '<h4>' + t("بالعكس: كام تحميل لكل سجل؟", "In reverse: how many downloads per record?") + "</h4>" +
    (needPer === null ? simNote(t("الهدف لازم يكون أكبر من صفر.", "The target must be above zero.")) :
      figs([[t("الهدف", "Target"), fmt(target, 0), t("تحميل", "downloads"), String(hz)],
            [t("المطلوب لكل سجل", "Required per record"), fmt(needPer, 1), t("تحميل", "downloads"), t("محسوب", "computed")],
            [t("المقاس حالياً", "Measured now"), fmt(md, 1), t("تحميل", "downloads"), t("على العينة", "on the sample")],
            [t("النسبة", "Ratio"), fmt(needPer / md, 2) + "×", "", t("المطلوب ÷ المقاس", "required ÷ measured")]]) +
      formula("needPerRecord = " + fmt(target, 0) + " / " + fmt(recHz, 0) + " = " + needPer.toFixed(1)));
  h += concl(t("تحميلات مصر التقديرية " + fmt(dlNow, 0) + " في " + L.y + "، ولو السجلات كملت بنفس معدلها تبقى " + fmt(dlHz, 0) + " سنة " + hz + " بنفس عمق الوصول. الهدف " + fmt(target, 0) + " محتاج " + (needPer === null ? "—" : fmt(needPer, 1)) + " تحميل لكل سجل، أي " + (needPer === null ? "—" : fmt(needPer / md, 2) + "×") + " الوضع الحالي. الرقم بيوضح إن التحميلات بتتحدد بعدد السجلات وبعمق الوصول مع بعض.",
    "Egypt's estimated downloads are " + fmt(dlNow, 0) + " in " + L.y + ", and if records keep their rate they reach " + fmt(dlHz, 0) + " in " + hz + " at the same depth of reach. A target of " + fmt(target, 0) + " needs " + (needPer === null ? "—" : fmt(needPer, 1)) + " downloads per record, " + (needPer === null ? "—" : fmt(needPer / md, 2) + "×") + " the current level. The figure shows that downloads are set by record count and depth of reach together."));
  return h + "</div>";
}

function simShare() {
  var id = "sim-share", exKey = "sim:share";
  var h = simSec(id, t("الحصة من الثماني إلى الأمام", "The share of the eight, forward"),
    t("حصة مصر من مجموع الثماني سنة بسنة، وانحرافها في السنة، وحصتها في سنة تختارها. مش تنبؤ.",
      "Egypt's share of the eight year by year, its drift per year, and its share in a year you choose. Not a forecast."), exKey);
  var L = latest("ALL", "EGY");
  if (!L) return h + simNote(t("لا توجد بيانات.", "No data.")) + "</div>";
  var a13 = val("ALL", "EGY", 2013), t13 = share8("ALL", 2013), aL = L.v, tL = share8("ALL", L.y);
  if (!a13 || !t13 || !tL) return h + simNote(t("لا توجد بيانات كافية.", "Not enough data.")) + "</div>";
  var s13 = (a13 / t13) * 100, sL = (aL / tL) * 100, n = L.y - 2013, drift = (sL - s13) / n;
  var target = Number(state.sim2.shareTarget) || 10;
  var hz = 2035;
  var proj = Math.max(0, Math.min(100, sL + drift * (hz - L.y)));
  var gT = cagrAB(share8("ALL", 2013), tL, n);
  var totalHz = gT === null ? null : tL * Math.pow(1 + gT, hz - L.y);
  var needRec = totalHz === null ? null : (target / 100) * totalHz;
  h += figs([[t("الحصة 2013", "Share 2013"), pct(s13, 1), "", fmt(a13, 0) + " / " + fmt(t13, 0)],
             [t("الحصة " + L.y, "Share " + L.y), pct(sL, 1), "", fmt(aL, 0) + " / " + fmt(tL, 0)],
             [t("الانحراف", "Drift"), pctp(drift, 2), t("في السنة", "per year"), t("نقطة", "points")],
             [t("الحصة " + hz, "Share " + hz), pct(proj, 1), "", t("إسقاط", "projection")]]);
  var rows = [];
  for (var y = 2013; y <= hz; y += 2) {
    var a = val("ALL", "EGY", y), tt = share8("ALL", y);
    var ms = (a !== null && tt) ? (a / tt) * 100 : null;
    var pv = sL + drift * (y - L.y);
    rows.push([String(y), ms === null ? { html: "—", cls: "miss" } : { html: pct(ms, 1), cls: "num" },
      y <= L.y ? { html: "—", cls: "miss" } : { html: pct(pv, 1), cls: "num" }]);
  }
  h += tbl([t("السنة", "Year"), t("مقاس", "Measured"), t("إسقاط", "Projected")], rows) +
    cap(t("الحصة المقاسة = مصر ÷ مجموع الثماني في نفس السنة، والرقمين منشورين. الحصة المتوقعة امتداد خطي لآخر حصة.",
      "The measured share is Egypt over the eight's total in the same year, both published. The projected share is a straight-line extension of the latest share.")) +
    formula("share(y) = EGY(y) / Σ₈(y) × 100\ndrift = (" + sL.toFixed(2) + " − " + s13.toFixed(2) + ") / " + n + " = " + drift.toFixed(3) + " pp/year\nshare(" + hz + ") = " + sL.toFixed(2) + " + " + drift.toFixed(3) + " × " + (hz - L.y) + " = " + proj.toFixed(2) + "%");
  if (L.y === META.span[1]) h += simNote(t("سنة الأساس " + L.y + " جزئية للثماني كلهم، فانحراف الحصة محسوب على سنة مش كاملة. شوف التحليل 92.", "The base year " + L.y + " is partial for all eight, so the share drift is computed on a year that is not complete. See analysis 92."));
  h += '<div class="controls"><div class="ctl-row"><div class="fld"><label for="s5Target">' + t("الحصة المستهدفة %", "Target share %") + '</label><input id="s5Target" data-sim="shareTarget" type="number" step="0.5" min="0.1" max="100" value="' + target + '" style="width:110px"></div></div></div>';
  h += '<h4>' + t("بالعكس: كام سجل للوصول لحصة " + pct(target, 1) + " سنة " + hz + "؟", "In reverse: how many records reach a " + pct(target, 1) + " share in " + hz + "?") + "</h4>" +
    (needRec === null ? simNote(t("مجموع الثماني مش كافي للحساب.", "The eight's total is not enough to compute.")) :
      figs([[t("مجموع الثماني " + hz, "Eight total " + hz), fmt(totalHz, 0), t("سجل", "records"), t("إسقاط", "projection")],
            [t("السجلات المطلوبة", "Records needed"), fmt(needRec, 0), t("سجل", "records"), t("لحصة " + pct(target, 1), "for " + pct(target, 1))],
            [t("سجلات مصر المتوقعة", "Egypt's projected records"), fmt(aL * Math.pow(1 + ((cagrAB(a13, aL, n) || 0)), hz - L.y), 0), t("سجل", "records"), t("بمعدلها", "at its rate")],
            [t("الفجوة", "Gap"), fmt(needRec - aL * Math.pow(1 + ((cagrAB(a13, aL, n) || 0)), hz - L.y), 0), t("سجل", "records"), t("المطلوب − المتوقع", "needed − projected")]]) +
      formula("needed = " + target + "% × " + fmt(totalHz, 0) + " = " + fmt(needRec, 0) + "\n" + t("مقابل", "against") + " " + fmt(aL * Math.pow(1 + ((cagrAB(a13, aL, n) || 0)), hz - L.y), 0) + " " + t("متوقعة بمعدل مصر", "projected at Egypt's rate")));
  h += concl(t("حصة مصر من الثماني " + pct(sL, 1) + " في " + L.y + "، وبتتحرك " + pctp(drift, 2) + " في السنة. الوصول لحصة " + pct(target, 1) + " سنة " + hz + " محتاج " + (needRec === null ? "—" : fmt(needRec, 0)) + " سجل مقابل " + fmt(aL * Math.pow(1 + ((cagrAB(a13, aL, n) || 0)), hz - L.y), 0) + " متوقعة بمعدلها الحالي. الحصة بتتقاس على مجموع متغير، فالنمو لوحده مش كفاية لتحسينها.",
    "Egypt's share of the eight is " + pct(sL, 1) + " in " + L.y + " and moves " + pctp(drift, 2) + " a year. Reaching " + pct(target, 1) + " in " + hz + " needs " + (needRec === null ? "—" : fmt(needRec, 0)) + " records against " + fmt(aL * Math.pow(1 + ((cagrAB(a13, aL, n) || 0)), hz - L.y), 0) + " projected at its current rate. The share is measured against a moving total, so growth alone is not enough to improve it."));
  return h + "</div>";
}

function viewSims2() { return simCatchup() + simOpen() + simDownloads() + simShare(); }
