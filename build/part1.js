<script>/* ============================================================================
   مستودع زينودو — Zenodo: research data and software, in numbers
   Single-file offline app built from a Zenodo API snapshot.
   Part 1: data access, language, formatting, series maths, charts.
   ========================================================================== */
(function () {
"use strict";

var D = JSON.parse(document.getElementById("zen-data").textContent);
var META = D.meta, SER = D.series || {}, GLOB = D.glob || {}, TOT = D.totals || {},
    INST = D.inst || {}, SAMP = D.samples || {};
var C = {}, CTC = [];
META.countries.forEach(function (c) { C[c.code] = c; CTC.push(c.code); });
var MS = {}, MSC = [];
META.measures.forEach(function (m) { MS[m.code] = m; MSC.push(m.code); });

/* ---------- language ---------- */
var LS = window.localStorage;
function lsGet(k, d) { try { var v = LS.getItem(k); return v === null ? d : v; } catch (e) { return d; } }
function lsSet(k, v) { try { LS.setItem(k, v); } catch (e) {} }
var DEFLANG = lsGet("zen.deflang", "ar") === "en" ? "en" : "ar";
var LANG = lsGet("zen.lang", DEFLANG) === "en" ? "en" : "ar";
function isAr() { return LANG === "ar"; }
function t(a, b) { return LANG === "ar" ? a : b; }
function cname(c) { return LANG === "ar" ? C[c].ar : C[c].en; }
function mname(m) { var x = MS[m]; return LANG === "ar" ? x.ar : x.en; }
function munit(m) { var x = MS[m]; return LANG === "ar" ? x.unit_ar : x.unit_en; }

/* ---------- DOM ---------- */
function el(id) { return document.getElementById(id); }
function esc(s) {
  return String(s === null || s === undefined ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
function nd(s) { return '<bdi class="nd">' + s + "</bdi>"; }

/* ---------- numbers ---------- */
function fmt(v, dec) {
  if (v === null || v === undefined || (typeof v === "number" && !isFinite(v))) return "—";
  var d = dec === undefined ? 0 : dec;
  var x = Number(v);
  if (Math.abs(x) >= 1000 && d === 0) d = 0;
  return x.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
}
function sgn(v, dec) {
  if (v === null || v === undefined || !isFinite(v)) return "—";
  return (v > 0 ? "+" : v < 0 ? "−" : "") + fmt(Math.abs(v), dec);
}
function pct(v, dec) { return v === null || v === undefined || !isFinite(v) ? "—" : fmt(v, dec === undefined ? 1 : dec) + "%"; }
function pctp(v, dec) { return v === null || v === undefined || !isFinite(v) ? "—" : sgn(v, dec === undefined ? 1 : dec) + " " + t("نقطة", "pp"); }
function big(n) {
  if (n === null || n === undefined) return "—";
  if (n >= 1e9) return fmt(n / 1e9, 2) + t(" مليار", "bn");
  if (n >= 1e6) return fmt(n / 1e6, 2) + t(" مليون", "m");
  if (n >= 1e3) return fmt(n / 1e3, 1) + t(" ألف", "k");
  return fmt(n, 0);
}

/* ---------- series access (a year with no record is a real zero here, not a gap) ---------- */
function raw(m, c, y) {
  var o = SER[m] && SER[m][c];
  if (!o) return null;
  var v = o[y];
  return v === undefined ? null : v;
}
function val(m, c, y) {
  if (m === "CLOSED" || m === "OTHER") {
    var a = raw("ALL", c, y); if (a === null) return null;
    if (m === "CLOSED") { var o = raw("OPEN", c, y); return o === null ? null : a - o; }
    var ds = raw("DATASET", c, y), sw = raw("SOFTWARE", c, y), pb = raw("PUBLICATION", c, y);
    if (ds === null || sw === null || pb === null) return null;
    return a - ds - sw - pb;
  }
  return raw(m, c, y);
}
function years(m, c) {
  var out = [];
  for (var y = META.span[0]; y <= META.span[1]; y++) if (val(m, c, y) !== null) out.push(y);
  return out;
}
function latest(m, c, yMax) {
  var ys = years(m, c);
  if (yMax !== undefined) ys = ys.filter(function (y) { return y <= yMax; });
  if (!ys.length) return null;
  var y = ys[ys.length - 1];
  return { y: y, v: val(m, c, y) };
}
function earliest(m, c, yMin) {
  var ys = years(m, c);
  if (yMin !== undefined) ys = ys.filter(function (y) { return y >= yMin; });
  if (!ys.length) return null;
  var y = ys[0];
  return { y: y, v: val(m, c, y) };
}
function totAll(c) { return total("ALL", c); }
function total(m, c) {
  var ys = years(m, c), s = 0;
  ys.forEach(function (y) { s += val(m, c, y); });
  return s;
}
function coverage(m, c) {
  var ys = years(m, c);
  if (!ys.length) return { n: 0, y0: null, y1: null, missing: [] };
  var y0 = ys[0], y1 = ys[ys.length - 1], miss = [];
  for (var y = y0; y <= y1; y++) if (val(m, c, y) === null) miss.push(y);
  return { n: ys.length, y0: y0, y1: y1, missing: miss };
}
/* change between two years; years with no record count as zero only when asked to */
function chg(m, c, y0, y1, zeroIsValue) {
  var a = earliest(m, c, y0), b = latest(m, c, y1);
  if (!a || !b || a.y === b.y) return { ok: false };
  var n = b.y - a.y;
  var r = { ok: true, a: a.v, b: b.v, y0: a.y, y1: b.y, n: n, d: b.v - a.v,
    pct: a.v !== 0 ? ((b.v - a.v) / Math.abs(a.v)) * 100 : null,
    cagr: a.v > 0 && b.v > 0 ? Math.pow(b.v / a.v, 1 / n) - 1 : null };
  return r;
}
function sumRange(m, c, y0, y1) {
  var s = 0;
  for (var y = y0; y <= y1; y++) { var v = val(m, c, y); if (v !== null) s += v; }
  return s;
}
function rankAt(m, yMax, dir) {
  var rows = [];
  CTC.forEach(function (c) {
    var L = latest(m, c, yMax);
    if (L && L.v !== null) rows.push({ cty: c, y: L.y, v: L.v });
  });
  rows.sort(function (a, b) { return dir === "asc" ? a.v - b.v : b.v - a.v; });
  rows.forEach(function (r, i) { r.rank = i + 1; });
  return rows;
}
function rankOf(m, c, yMax, dir) {
  var rows = rankAt(m, yMax, dir);
  for (var i = 0; i < rows.length; i++) if (rows[i].cty === c) return rows[i];
  return null;
}
function share(m, c, y) {
  var a = val(m, c, y), b = val("ALL", c, y);
  if (a === null || !b) return null;
  return (a / b) * 100;
}
function pearson(pairs) {
  var n = pairs.length; if (n < 3) return null;
  var sx = 0, sy = 0, sxx = 0, syy = 0, sxy = 0;
  pairs.forEach(function (p) { sx += p[0]; sy += p[1]; sxx += p[0] * p[0]; syy += p[1] * p[1]; sxy += p[0] * p[1]; });
  var num = n * sxy - sx * sy;
  var den = Math.sqrt((n * sxx - sx * sx) * (n * syy - sy * sy));
  return den === 0 ? null : num / den;
}
function median(arr) {
  var a = arr.slice().sort(function (x, y) { return x - y; });
  if (!a.length) return null;
  var m = Math.floor(a.length / 2);
  return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2;
}
function mean(arr) { if (!arr.length) return null; var s = 0; arr.forEach(function (x) { s += x; }); return s / arr.length; }
function sd(arr) {
  if (arr.length < 2) return null;
  var m = mean(arr), s = 0;
  arr.forEach(function (x) { s += (x - m) * (x - m); });
  return Math.sqrt(s / (arr.length - 1));
}
function doubling(cagr) { return cagr === null || cagr <= 0 ? null : Math.log(2) / Math.log(1 + cagr); }

/* ---------- fragments ---------- */
function prov(m, y, extra) {
  var x = MS[m];
  var s = nd(t(x.ar, x.en)) + " · " + (y ? nd(String(y)) : t("كل السنوات", "all years")) +
    " · " + esc(t("زينودو (واجهة API)", "Zenodo (API)"));
  if (extra) s += " · " + extra;
  return '<div class="prov">' + s + "</div>";
}
function figs(items) {
  var h = '<div class="figs">';
  items.forEach(function (f) {
    h += '<div class="fig"><div class="fl">' + f[0] + '</div><div class="fv">' + f[1] +
      (f[2] ? '<span class="fu">' + f[2] + "</span>" : "") + "</div>" +
      (f[3] ? '<div class="fn">' + f[3] + "</div>" : "") + "</div>";
  });
  return h + "</div>";
}
function formula(txt) { return '<div class="formula">' + esc(txt) + "</div>"; }
function note(txt, cls) { return '<div class="note' + (cls ? " " + cls : "") + '">' + txt + "</div>"; }
function concl(txt) { return '<div class="concl"><span class="cl">' + t("الخلاصة", "Conclusion") + "</span>" + txt + "</div>"; }
function cap(txt) { return '<div class="cap">' + txt + "</div>"; }
function tbl(headers, rows, cls) {
  var h = '<div class="scroll"><table' + (cls ? ' class="' + cls + '"' : "") + "><thead><tr>";
  headers.forEach(function (x) { h += "<th>" + x + "</th>"; });
  h += "</tr></thead><tbody>";
  rows.forEach(function (r) {
    h += "<tr>";
    r.forEach(function (cell, i) {
      if (cell && typeof cell === "object" && cell.html !== undefined) h += "<td" + (cell.cls ? ' class="' + cell.cls + '"' : "") + ">" + cell.html + "</td>";
      else h += "<td" + (i > 0 ? ' class="num"' : "") + ">" + cell + "</td>";
    });
    h += "</tr>";
  });
  return h + "</tbody></table></div>";
}
function toast(msg) {
  var box = el("toast"); if (!box) return;
  box.textContent = msg; box.classList.add("on");
  clearTimeout(toast._t);
  toast._t = setTimeout(function () { box.classList.remove("on"); }, 2600);
}
function csvDownload(name, rows) {
  var out = rows.map(function (r) {
    return r.map(function (c) {
      var s = c === null || c === undefined ? "" : String(c);
      return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
    }).join(",");
  }).join("\r\n");
  var blob = new Blob(["\ufeff" + out], { type: "text/csv;charset=utf-8" });
  var a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  toast(t("تم تنزيل الملف: ", "File downloaded: ") + name);
}

/* ============================================================================
   Charts (inline SVG, no libraries)
   ========================================================================== */
function niceTicks(min, max, count) {
  var span = max - min;
  if (span <= 0) span = Math.abs(max) || 1;
  var step = Math.pow(10, Math.floor(Math.log(span / count) / Math.LN10));
  var err = (span / count) / step;
  if (err >= 7.5) step *= 10; else if (err >= 3.5) step *= 5; else if (err >= 1.5) step *= 2;
  var out = [], v = Math.ceil(min / step) * step;
  for (; v <= max + step * 0.001; v += step) out.push(Math.round(v * 1e6) / 1e6);
  return out;
}
function svgLine(lines, opts) {
  opts = opts || {};
  var W = 940, H = opts.height || 330, ml = 58, mr = 16, mt = 14, mb = 34;
  var y0 = opts.y0, y1 = opts.y1, dec = opts.dec === undefined ? 0 : opts.dec;
  var all = [];
  lines.forEach(function (L) { L.pts.forEach(function (p) { if (p[1] !== null) all.push(p[1]); }); });
  if (!all.length) return '<div class="note">' + t("لا توجد بيانات للرسم.", "No data to plot.") + "</div>";
  var lo = Math.min.apply(null, all), hi = Math.max.apply(null, all);
  var pad = (hi - lo) * 0.08 || Math.abs(hi) * 0.08 || 1;
  lo = Math.max(0, lo - pad); hi = hi + pad;
  var ticks = niceTicks(lo, hi, 5);
  lo = Math.min(lo, ticks[0]); hi = Math.max(hi, ticks[ticks.length - 1]);
  function X(y) { return ml + ((y - y0) / (y1 - y0)) * (W - ml - mr); }
  function Y(v) { return mt + (1 - (v - lo) / (hi - lo)) * (H - mt - mb); }
  var s = '<svg class="chart" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + esc(opts.aria || "") + '">';
  ticks.forEach(function (v) {
    s += '<line x1="' + ml + '" x2="' + (W - mr) + '" y1="' + Y(v).toFixed(1) + '" y2="' + Y(v).toFixed(1) + '" stroke="#e4e9ec" stroke-width="1"/>';
    s += '<text x="' + (ml - 8) + '" y="' + (Y(v) + 4).toFixed(1) + '" text-anchor="end" font-size="11" fill="#5a6a76">' + big(v) + "</text>";
  });
  var steps = [1, 2, 5, 10], step = 10;
  for (var si = 0; si < steps.length; si++) { if ((y1 - y0) / steps[si] <= 9) { step = steps[si]; break; } }
  for (var yy = y0; yy <= y1; yy += step) {
    s += '<text x="' + X(yy).toFixed(1) + '" y="' + (H - mb + 18) + '" text-anchor="middle" font-size="11" fill="#5a6a76">' + yy + "</text>";
  }
  lines.forEach(function (L) {
    var d = "", open = false;
    L.pts.forEach(function (p) {
      if (p[1] === null) { open = false; return; }
      d += (open ? "L" : "M") + X(p[0]).toFixed(1) + " " + Y(p[1]).toFixed(1) + " ";
      open = true;
    });
    s += '<path d="' + d + '" fill="none" stroke="' + L.color + '" stroke-width="' + (L.width || 2.2) + '"' +
      (L.dash ? ' stroke-dasharray="6 5"' : "") + ' stroke-linejoin="round" stroke-linecap="round"/>';
    L.pts.forEach(function (p) {
      if (p[1] === null) return;
      s += '<circle cx="' + X(p[0]).toFixed(1) + '" cy="' + Y(p[1]).toFixed(1) + '" r="' + (L.dot === false ? 0 : 2.4) + '" fill="' + L.color + '">' +
        "<title>" + esc(L.label + " · " + p[0] + ": " + fmt(p[1], dec)) + "</title></circle>";
    });
  });
  s += '<line x1="' + ml + '" x2="' + (W - mr) + '" y1="' + (H - mb) + '" y2="' + (H - mb) + '" stroke="#d5dde2"/>';
  return s + "</svg>";
}
function legend(lines) {
  var h = '<div class="legend">';
  lines.forEach(function (L) {
    h += '<span><i style="background:' + L.color + (L.dash ? ";background:repeating-linear-gradient(90deg," + L.color + " 0 5px,transparent 5px 9px)" : "") + '"></i>' + esc(L.label) + "</span>";
  });
  return h + "</div>";
}
var COLORS = ["#175d9c", "#a9551a", "#0d6b62", "#6b4c9a", "#2b7a3d", "#8c2f39", "#1f4e79", "#b8860b"];
function ctyColor(c) { var i = CTC.indexOf(c); return COLORS[i < 0 ? 0 : i % COLORS.length]; }
function svgBars(items, opts) {
  opts = opts || {};
  var dec = opts.dec === undefined ? 0 : opts.dec;
  var W = 940, rowH = 34, ml = opts.ml || 150, mr = 110, mt = 8, mb = 26;
  var H = mt + items.length * rowH + mb;
  var hi = Math.max.apply(null, items.map(function (x) { return x.v; }));
  var lo = 0;   /* bars always start at zero: a truncated bar axis exaggerates gaps */
  var span = hi - lo || 1;
  var s = '<svg class="chart" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + esc(opts.aria || "") + '">';
  items.forEach(function (it, i) {
    var y = mt + i * rowH + 8, w = Math.max(1, ((it.v - lo) / span) * (W - ml - mr));
    s += '<text x="' + (ml - 10) + '" y="' + (y + 15) + '" text-anchor="end" font-size="12" fill="#0f1d26">' + esc(it.label) + "</text>";
    s += '<rect x="' + ml + '" y="' + y + '" width="' + w.toFixed(1) + '" height="20" rx="3" fill="' + it.color + '"><title>' +
      esc(it.label + " · " + (it.year || "") + ": " + fmt(it.v, dec)) + "</title></rect>";
    s += '<text x="' + (ml + w + 8).toFixed(1) + '" y="' + (y + 15) + '" font-size="12" fill="#2f404b">' + fmt(it.v, dec) +
      (it.year ? ' <tspan fill="#5a6a76" font-size="10.5">' + esc(String(it.year)) + "</tspan>" : "") + "</text>";
  });
  s += '<line x1="' + ml + '" x2="' + ml + '" y1="' + mt + '" y2="' + (H - mb) + '" stroke="#d5dde2"/>';
  return s + "</svg>";
}
function explainHtml(e) {
  if (!e) return "";
  return '<details class="explain"><summary>' + t("شرح مبسط", "Plain explanation") + '</summary><div class="ex-body">' +
    '<p><span class="ex-l">' + t("ما الذي يقيسه", "What it measures") + "</span>" + t(e.what[0], e.what[1]) + "</p>" +
    '<p><span class="ex-l">' + t("مثال من الحياة", "An everyday analogy") + "</span>" + t(e.ana[0], e.ana[1]) + "</p>" +
    '<p><span class="ex-l">' + t("من أين تأتي الأرقام", "Where the numbers come from") + "</span>" + t(e.where[0], e.where[1]) + "</p>" +
    '<p><span class="ex-l">' + t("لماذا يهم", "Why it matters") + "</span>" + t(e.why[0], e.why[1]) + "</p>" +
    "</div></details>";
}
function ex(key) { return explainHtml(EX[key]); }
function mEx(code) { return explainHtml(INDEX[code]); }
