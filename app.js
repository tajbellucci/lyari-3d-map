// Lyari Open Map: map, community report counts and the 12 researched issues.
// Plain script, no build step. Works without the map too: if the map can't
// start (old phone, no WebGL, slow network), the panel and lists still work.
(function () {
  "use strict";
  var CFG = window.LYARI_OPEN_MAP || {};
  var AREAS = window.LYARI_MOHALLAS || [];
  // issues-data.js declares a global ISSUES list.
  var LIST = typeof ISSUES !== "undefined" ? ISSUES : [];
  var KINDS = ["water", "sewerage", "electricity"];
  var COLORS = { water: "#38bdf8", sewerage: "#b45309", electricity: "#facc15", fixed: "#22c55e" };
  // Small offsets so three problems in one area don't sit on top of each other.
  var OFFSET = { water: [-0.0009, 0], sewerage: [0, 0.0006], electricity: [0.0009, 0] };
  var CENTER = [66.9960, 24.8720];
  var params = new URLSearchParams(location.search);
  var DEMO = params.get("demo") === "1";
  var REF = (params.get("ref") || "").replace(/[^a-z0-9_-]/gi, "").slice(0, 20);

  // ---------- words ----------
  var T = {
    ur: {
      title: "لیاری اوپن میپ", tagline: "پانی، گٹر اور بجلی کے مسائل، علاقے کے حساب سے",
      cta: "اپنے علاقے کا مسئلہ بتائیں", water: "پانی", sewerage: "گٹر", electricity: "بجلی", fixed: "ٹھیک ہو گیا",
      soon: "رپورٹیں جلد شروع ہوں گی۔", tabAreas: "علاقے", tabIssues: "تحقیق شدہ مسائل (12)", share: "شیئر کریں",
      demo: "نمونہ ڈیٹا: یہ اصل رپورٹیں نہیں ہیں", mapFail: "نقشہ اس فون پر نہیں کھل سکا۔ نیچے علاقے اور مسائل کی فہرست دیکھیں۔",
      lastDays: function (d, n) { return "پچھلے " + d + " دن میں " + n + " رپورٹیں۔ کوئی گلی 3 رپورٹوں کے بعد دکھتی ہے۔"; },
      loadFail: "ابھی رپورٹیں نہیں کھل سکیں۔ تھوڑی دیر بعد دوبارہ کھولیں۔",
      noReports: "ابھی کوئی رپورٹ نہیں", noDot: "اس علاقے کا نشان ابھی نقشے پر نہیں، گنتی میں شامل ہے",
      streets: "گلیاں: ", bill: "بل ادا تھا: ", areasFoot: "علاقے پر ٹیپ کریں تو نقشہ وہاں جائے گا۔",
      issuesFoot: "یہ مسائل خبروں اور سرکاری اعلانات سے لیے گئے ہیں۔",
      summary: "خلاصہ", who: "کون ذمہ دار ہے", demand: "مطالبہ", facts: "حقائق (انگریزی میں)", sources: "ذرائع",
      level: { Local: "مقامی", Municipal: "شہری", Provincial: "صوبائی", Federal: "وفاقی", Utility: "ادارہ", Corporate: "کمپنی", Individual: "فرد" },
      shareText: "لیاری میں پانی، گٹر یا بجلی کا مسئلہ؟ اپنے علاقے کا مسئلہ تین ٹیپ میں بتائیں، نام اور فون نمبر نہیں چاہیے: ",
      copied: "لنک کاپی ہو گیا", other: "دوسرا علاقہ", lang: "English"
    },
    en: {
      title: "Lyari Open Map", tagline: "Water, sewerage and power problems, area by area",
      cta: "Report a problem in your area", water: "Water", sewerage: "Sewerage", electricity: "Power", fixed: "Fixed",
      soon: "Reports open soon.", tabAreas: "Areas", tabIssues: "Researched issues (12)", share: "Share",
      demo: "Sample data: these are not real reports", mapFail: "The map could not open on this phone. Use the area and issue lists below.",
      lastDays: function (d, n) { return n + " reports in the last " + d + " days. A street shows once 3 people report it."; },
      loadFail: "Reports could not load just now. Please try again later.",
      noReports: "No reports yet", noDot: "No dot on the map yet; counted in the totals",
      streets: "Streets: ", bill: "Bill paid: ", areasFoot: "Tap an area to move the map there.",
      issuesFoot: "These issues come from news reports and government announcements.",
      summary: "Summary", who: "Who is responsible", demand: "Demand", facts: "Facts", sources: "Sources",
      level: {},
      shareText: "Water, sewerage or power problem in Lyari? Report your area in three taps, no name or phone number: ",
      copied: "Link copied", other: "Other area", lang: "اردو"
    }
  };
  var lang = "ur";
  try { lang = params.get("lang") || localStorage.getItem("lom-lang") || "ur"; } catch (e) {}
  if (lang !== "en") lang = "ur";
  function t(k) { return T[lang][k]; }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function $(id) { return document.getElementById(id); }

  var summary = null;   // last data from the Sheet (or sample data)
  var map = null;
  var mapReady = false;
  var openTab = null;

  // ---------- language ----------
  function applyLang() {
    var root = document.documentElement;
    root.lang = lang; root.dir = lang === "ur" ? "rtl" : "ltr";
    document.querySelectorAll("[data-t]").forEach(function (el) {
      var v = t(el.getAttribute("data-t"));
      if (typeof v === "string") el.textContent = v;
    });
    $("lang").textContent = t("lang");
    renderCounts();
    if (openTab) renderList(openTab);
    if (map) setMapLabels();
    if (flat && summary) drawFlat();
    if (typeof showWhy === "function") showWhy();
  }
  $("lang").addEventListener("click", function () {
    lang = lang === "ur" ? "en" : "ur";
    try { localStorage.setItem("lom-lang", lang); } catch (e) {}
    applyLang();
  });

  // ---------- report link ----------
  var reportHref = "report/?ref=" + encodeURIComponent(REF || "map");
  $("report-link").setAttribute("href", reportHref);
  function reportUrl() { return new URL("report/", location.href).href.split("?")[0]; }

  // ---------- counts ----------
  function totalOf(x) { return (x.water || 0) + (x.sewerage || 0) + (x.electricity || 0); }
  function renderCounts() {
    var note = $("counts-note");
    if (!summary) {
      ["water", "sewerage", "electricity", "fixed"].forEach(function (k) { $("c-" + k).textContent = "0"; });
      note.textContent = summary === false ? t("loadFail") : t("soon");
      return;
    }
    var tt = summary.totals || {};
    ["water", "sewerage", "electricity", "fixed"].forEach(function (k) { $("c-" + k).textContent = String(tt[k] || 0); });
    note.textContent = t("lastDays")(summary.days || CFG.DEFAULT_DAYS || 30, totalOf(tt));
  }

  // ---------- lists ----------
  function areaName(a) { return lang === "ur" ? a.ur : a.en; }
  function renderList(tab) {
    var el = $("list");
    if (tab === "areas") {
      var data = (summary && summary.areas) || {};
      var rows = AREAS.map(function (a) {
        var c = data[a.id] || {};
        return { a: a, c: c, n: totalOf(c) };
      }).sort(function (x, y) { return y.n - x.n; });
      el.innerHTML = rows.map(function (r) {
        var bars = KINDS.filter(function (k) { return r.c[k]; }).map(function (k) {
          return '<span><i class="dot ' + k + '"></i>' + esc(t(k)) + " " + r.c[k] + "</span>";
        });
        if (r.c.fixed) bars.push('<span><i class="dot fixed"></i>' + esc(t("fixed")) + " " + r.c.fixed + "</span>");
        if (r.c.electricityPaid) bars.push("<span>" + esc(t("bill")) + r.c.electricityPaid + "</span>");
        var streets = ((summary && summary.streets) || []).filter(function (s) { return s.area === r.a.id; })
          .sort(function (x, y) { return y.reports - x.reports; }).slice(0, 5)
          .map(function (s) { return esc(s.street) + " (" + esc(t(s.issue)) + " " + s.reports + ")"; });
        return '<button type="button" class="row' + (r.n || r.c.fixed ? "" : " zero") + '" data-area="' + esc(r.a.id) + '">' +
          "<h3>" + esc(areaName(r.a)) + "</h3>" +
          '<div class="bars">' + (bars.length ? bars.join("") : '<span class="sub">' + esc(t("noReports")) + "</span>") + "</div>" +
          (streets.length ? '<div class="streets">' + esc(t("streets")) + streets.join("، ") + "</div>" : "") +
          (r.a.point ? "" : '<div class="sub">' + esc(t("noDot")) + "</div>") +
          "</button>";
      }).join("") + '<p class="foot">' + esc(t("areasFoot")) + "</p>";
    } else {
      el.innerHTML = LIST.map(function (x, i) {
        var title = lang === "ur" ? (x.titleUrdu || x.title) : x.title;
        return '<button type="button" class="row" data-issue="' + i + '"><h3><span class="num">' + (i + 1) + "</span>" +
          esc(title) + '</h3><div class="sub">' + esc(x.loc) + "</div></button>";
      }).join("") + '<p class="foot">' + esc(t("issuesFoot")) + "</p>";
    }
  }
  document.querySelectorAll(".tab[data-tab]").forEach(function (b) {
    b.addEventListener("click", function () {
      var tab = b.getAttribute("data-tab");
      var list = $("list");
      document.querySelectorAll(".tab[data-tab]").forEach(function (o) { o.classList.remove("on"); });
      if (openTab === tab) { openTab = null; list.hidden = true; return; }
      openTab = tab; b.classList.add("on"); list.hidden = false; renderList(tab); list.scrollTop = 0;
    });
  });
  $("list").addEventListener("click", function (e) {
    var row = e.target.closest(".row");
    if (!row) return;
    if (row.hasAttribute("data-issue")) openIssue(+row.getAttribute("data-issue"));
    else {
      var a = AREAS.filter(function (x) { return x.id === row.getAttribute("data-area"); })[0];
      if (a && a.point) mapFly(a.point);
    }
  });

  // ---------- detail sheet ----------
  function openSheet(html) {
    $("sheet-body").innerHTML = html;
    $("sheet").hidden = false;
    $("sheet").querySelector(".sheet-box").scrollTop = 0;
  }
  function closeSheet() { $("sheet").hidden = true; }
  $("sheet").addEventListener("click", function (e) {
    if (e.target === $("sheet") || e.target.closest("[data-close]")) closeSheet();
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeSheet(); });
  $("about-btn").addEventListener("click", function () {
    openSheet($("about-" + lang).innerHTML + '<a class="cta" href="' + esc(reportHref) + '">' + esc(t("cta")) + "</a>");
  });

  function openIssue(i) {
    var x = LIST[i];
    if (!x) return;
    var ur = lang === "ur";
    var acc = x.accountability || {};
    var chain = (acc.chain || []).map(function (c) {
      var lvl = ur ? (T.ur.level[c.level] || c.level) : c.level;
      return "<li><b>" + esc(c.name) + "</b> <span class=\"small\">(" + esc(lvl) + ')</span><br><span dir="ltr">' + esc(c.role) + "</span></li>";
    }).join("");
    var demand = ur ? (acc.demandUr || acc.demandEn) : acc.demandEn;
    var facts = (x.facts || []).map(function (f) { return "<li>" + esc(f) + "</li>"; }).join("");
    var sources = (x.sources || []).filter(function (s) { return /^https:\/\//.test(s.u); }).map(function (s) {
      return '<li><a href="' + esc(s.u) + '" target="_blank" rel="noopener noreferrer">' + esc(s.t) + "</a></li>";
    }).join("");
    openSheet(
      "<h2>" + (i + 1) + ". " + esc(ur ? (x.titleUrdu || x.title) : x.title) + "</h2>" +
      '<p class="where">' + esc(x.loc) + "</p>" +
      "<p>" + esc(ur ? (x.summaryUr || x.summaryEn) : (x.summaryEn || x.summary)) + "</p>" +
      (chain ? "<h3>" + esc(t("who")) + '</h3><ul class="chain">' + chain + "</ul>" : "") +
      (demand ? "<h3>" + esc(t("demand")) + '</h3><p class="demand">' + esc(demand) + "</p>" : "") +
      (facts ? "<h3>" + esc(t("facts")) + '</h3><ul dir="ltr">' + facts + "</ul>" : "") +
      (sources ? "<h3>" + esc(t("sources")) + '</h3><ul dir="ltr">' + sources + "</ul>" : "") +
      '<a class="cta" href="' + esc(reportHref) + '">' + esc(t("cta")) + "</a>"
    );
  }

  // ---------- share ----------
  $("share").addEventListener("click", function () {
    var url = reportUrl() + "?ref=share";
    var text = t("shareText");
    if (navigator.share) {
      navigator.share({ title: t("title"), text: text, url: url }).catch(function () {});
    } else {
      location.href = "https://wa.me/?text=" + encodeURIComponent(text + url);
    }
  });

  // ---------- map ----------
  function setMapLabels() {
    var style = map.getStyle && map.getStyle();
    if (!style) return;
    var field = lang === "ur"
      ? ["coalesce", ["get", "name:ur"], ["get", "name:en"], ["get", "name:latin"], ["get", "name"]]
      : ["coalesce", ["get", "name:en"], ["get", "name:latin"], ["get", "name"]];
    style.layers.forEach(function (l) {
      if (l.type === "symbol" && l.layout && l.layout["text-field"] && l.id.indexOf("lom-") !== 0) {
        try { map.setLayoutProperty(l.id, "text-field", field); } catch (e) {}
      }
    });
  }

  function reportsGeoJSON() {
    var feats = [];
    var data = (summary && summary.areas) || {};
    AREAS.forEach(function (a) {
      var c = data[a.id];
      if (!c || !a.point) return;
      KINDS.forEach(function (k) {
        if (!c[k]) return;
        feats.push({ type: "Feature",
          geometry: { type: "Point", coordinates: [a.point[0] + OFFSET[k][0], a.point[1] + OFFSET[k][1]] },
          properties: { id: a.id, issue: k, count: c[k], color: COLORS[k] } });
      });
    });
    return { type: "FeatureCollection", features: feats };
  }

  function popupHtml(id, issue, count) {
    var a = AREAS.filter(function (x) { return x.id === id; })[0];
    var c = ((summary && summary.areas) || {})[id] || {};
    return "<b>" + esc(a ? areaName(a) : "") + "</b><br>" + esc(t(issue)) + ": <b>" + count + "</b>" +
      (issue === "electricity" && c.electricityPaid ? "<br>" + esc(t("bill")) + c.electricityPaid : "") +
      (c.fixed ? "<br>" + esc(t("fixed")) + ": " + c.fixed : "");
  }
  function drawReports() {
    if (!map || !mapReady || !summary) return;
    var gj = reportsGeoJSON();
    if (map.getSource("lom-reports")) { map.getSource("lom-reports").setData(gj); return; }
    map.addSource("lom-reports", { type: "geojson", data: gj });
    map.addLayer({ id: "lom-reports-circles", type: "circle", source: "lom-reports", paint: {
      "circle-color": ["get", "color"], "circle-opacity": 0.85,
      "circle-stroke-color": "#0f172a", "circle-stroke-width": 1.5,
      "circle-radius": ["interpolate", ["linear"], ["get", "count"], 1, 9, 10, 13, 50, 20, 200, 30, 1000, 42]
    } });
    map.addLayer({ id: "lom-reports-labels", type: "symbol", source: "lom-reports", layout: {
      "text-field": ["to-string", ["get", "count"]], "text-size": 12, "text-allow-overlap": true,
      "text-font": ["Noto Sans Bold"]
    }, paint: { "text-color": "#0f172a" } });
    map.on("click", "lom-reports-circles", function (e) {
      var p = e.features[0].properties;
      new maplibregl.Popup({ offset: 10 }).setLngLat(e.lngLat).setHTML(popupHtml(p.id, p.issue, p.count)).addTo(map);
    });
    map.on("mouseenter", "lom-reports-circles", function () { map.getCanvas().style.cursor = "pointer"; });
    map.on("mouseleave", "lom-reports-circles", function () { map.getCanvas().style.cursor = ""; });
  }

  function startMap() {
    if (typeof maplibregl === "undefined") throw new Error("map library missing");
    var phone = window.innerWidth < 900;
    map = new maplibregl.Map({
      container: "map", style: "https://tiles.openfreemap.org/styles/liberty",
      center: CENTER, zoom: phone ? 13.6 : 14.3, pitch: 45, bearing: -10,
      attributionControl: { compact: true }
    });
    window.map = map;
    map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), "top-left");
    map.on("load", function () {
      mapReady = true;
      setMapLabels();
      var style = map.getStyle();
      var src = Object.keys(style.sources).filter(function (id) { return style.sources[id].type === "vector"; })[0];
      var firstSymbol = (style.layers.filter(function (l) { return l.type === "symbol"; })[0] || {}).id;
      if (src) {
        map.addLayer({ id: "lom-buildings", type: "fill-extrusion", source: src, "source-layer": "building", minzoom: 13,
          paint: {
            "fill-extrusion-color": "#cbd5e1",
            "fill-extrusion-height": ["interpolate", ["linear"], ["zoom"], 13, 0, 14.5, ["coalesce", ["get", "render_height"], 8]],
            "fill-extrusion-base": ["coalesce", ["get", "render_min_height"], 0],
            "fill-extrusion-opacity": 0.8
          } }, firstSymbol);
      }
      drawReports();
    });
    LIST.forEach(function (x, i) {
      var el = document.createElement("button");
      el.type = "button"; el.className = "marker-issue"; el.textContent = String(i + 1);
      el.setAttribute("aria-label", x.title);
      el.addEventListener("click", function (e) { e.stopPropagation(); openIssue(i); });
      new maplibregl.Marker({ element: el }).setLngLat(x.coords).addTo(map);
    });
  }
  // ---------- flat map (for phones and in-app browsers without 3D support) ----------
  var flat = null, flatLayer = null;
  function startFlat() {
    if (typeof L === "undefined") throw new Error("flat map library missing");
    flat = L.map("map", { zoomControl: true }).setView([CENTER[1], CENTER[0]], 15);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19, attribution: "&copy; OpenStreetMap"
    }).addTo(flat);
    LIST.forEach(function (x, i) {
      var icon = L.divIcon({ className: "lom-divicon", html: '<span class="marker-issue">' + (i + 1) + "</span>", iconSize: [30, 30], iconAnchor: [15, 15] });
      L.marker([x.coords[1], x.coords[0]], { icon: icon, title: x.title, keyboard: true })
        .on("click", function () { openIssue(i); }).addTo(flat);
    });
    $("map").classList.add("flat");
    drawFlat();
  }
  function drawFlat() {
    if (!flat || !summary) return;
    if (flatLayer) flatLayer.remove();
    flatLayer = L.layerGroup();
    reportsGeoJSON().features.forEach(function (f) {
      var p = f.properties, c = f.geometry.coordinates;
      L.circleMarker([c[1], c[0]], { radius: Math.min(26, 9 + Math.sqrt(p.count) * 2.5), color: "#0f172a", weight: 1.5, fillColor: p.color, fillOpacity: 0.85 })
        .bindTooltip(String(p.count), { permanent: true, direction: "center", className: "lom-count" })
        .bindPopup(popupHtml(p.id, p.issue, p.count)).addTo(flatLayer);
    });
    flatLayer.addTo(flat);
  }
  function mapFly(point) {
    if (!point) return;
    if (map) map.flyTo({ center: point, zoom: 16, duration: 1200 });
    else if (flat) flat.flyTo([point[1], point[0]], 17);
  }

  // ---------- choosing and loading the map ----------
  var ML_JS = ["https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.js", "https://cdn.jsdelivr.net/npm/maplibre-gl@4.7.1/dist/maplibre-gl.js"];
  var ML_CSS = "https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.css";
  var LF_JS = ["https://unpkg.com/leaflet@1.9.4/dist/leaflet.js", "https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js"];
  var LF_CSS = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
  var failWhy = "";
  function showWhy() {
    if (params.get("debug") && failWhy) { $("map-fail").hidden = false; $("map-fail").textContent = t("mapFail") + " [" + failWhy + "]"; }
  }
  function mapFailed(err) {
    $("map-fail").hidden = false;
    if (err) failWhy = String(err.message || err);
    showWhy();
  }
  function loadCss(href) {
    var l = document.createElement("link"); l.rel = "stylesheet"; l.href = href; document.head.appendChild(l);
  }
  function loadScript(urls, done) {
    var i = 0;
    (function next() {
      if (i >= urls.length) { done(false); return; }
      var s = document.createElement("script"), over = false;
      var timer = setTimeout(function () { if (!over) { over = true; i++; next(); } }, CFG.SCRIPT_TIMEOUT_MS || 12000);
      s.onload = function () { if (over) return; over = true; clearTimeout(timer); done(true); };
      s.onerror = function () { if (over) return; over = true; clearTimeout(timer); i++; next(); };
      s.src = urls[i];
      document.head.appendChild(s);
    })();
  }
  function webglOk() {
    try {
      var c = document.createElement("canvas");
      return !!(c.getContext("webgl2") || c.getContext("webgl") || c.getContext("experimental-webgl"));
    } catch (e) { return false; }
  }
  var switched = false;
  function goFlat(why) {
    if (switched) return;
    switched = true;
    if (why) failWhy = String(why.message || why);
    if (map) { try { map.remove(); } catch (e) {} map = null; mapReady = false; }
    $("map").innerHTML = "";
    function ready(ok) {
      if (!ok) { mapFailed(); return; }
      try { startFlat(); showWhy(); } catch (e) { mapFailed(e); }
    }
    if (typeof L !== "undefined") { ready(true); return; }
    loadCss(LF_CSS);
    loadScript(LF_JS, ready);
  }
  function go3D() {
    try { startMap(); } catch (e) { goFlat(e); return; }
    map.on("error", function (e) {
      if (params.get("debug")) console.log("map error", e && e.error);
      if (e && e.error && /webgl|context/i.test(String(e.error.message || e.error.type || ""))) goFlat(e.error);
    });
    // If the 3D map has drawn nothing after a while, switch to the flat map.
    setTimeout(function () { if (map && !mapReady) goFlat("3D map did not load in time"); }, CFG.MAP_TIMEOUT_MS || 25000);
  }
  if (params.get("flat") === "1") goFlat("flat map asked for");
  else if (typeof maplibregl !== "undefined") go3D();
  else if (webglOk()) {
    loadCss(ML_CSS);
    loadScript(ML_JS, function (ok) { if (ok) go3D(); else goFlat("3D map library did not load"); });
  } else goFlat("no 3D support on this phone");

  // ---------- data ----------
  function sampleData() {
    var areas = {};
    AREAS.forEach(function (a, i) {
      areas[a.id] = { water: (i * 7) % 9, sewerage: (i * 5) % 6, electricity: (i * 3) % 8, fixed: i % 3, electricityPaid: (i * 3) % 8 > 2 ? 2 : 0 };
    });
    var totals = { water: 0, sewerage: 0, electricity: 0, fixed: 0 };
    Object.keys(areas).forEach(function (k) { ["water", "sewerage", "electricity", "fixed"].forEach(function (j) { totals[j] += areas[k][j]; }); });
    return { ok: true, days: 30, totals: totals, areas: areas,
      streets: [{ area: "chakiwara", street: "Sample street", issue: "electricity", reports: 4 }] };
  }
  function setSummary(d) {
    summary = d; renderCounts(); if (openTab) renderList(openTab);
    if (map && d && mapReady) drawReports();
    if (flat && d) drawFlat();
  }
  window.LOM = { setSummary: setSummary, openIssue: openIssue };

  applyLang();
  if (DEMO) { $("demo-banner").hidden = false; setSummary(sampleData()); return; }
  if (CFG.SNAPSHOT_DATA) {
    // A frozen copy: totals come from a saved file and never change.
    var banner = $("demo-banner");
    banner.removeAttribute("data-t");
    banner.textContent = (lang === "en" ? "Frozen copy of the map, " : "نقشے کی محفوظ کاپی، ") + (CFG.SNAPSHOT_DATE || "");
    banner.hidden = false;
    var rl = $("report-link");
    if (rl && CFG.LIVE_URL) rl.href = CFG.LIVE_URL + "report/?ref=snapshot";
    fetch(CFG.SNAPSHOT_DATA)
      .then(function (r) { return r.json(); })
      .then(function (d) { if (!d || !d.ok) throw new Error("bad data"); setSummary(d); })
      .catch(function () { summary = false; renderCounts(); });
    return;
  }
  var url = (CFG.REPORTS_URL || "").trim();
  if (!url) return;
  fetch(url + (url.indexOf("?") < 0 ? "?" : "&") + "action=summary&days=" + (CFG.DEFAULT_DAYS || 30))
    .then(function (r) { return r.json(); })
    .then(function (d) { if (!d || !d.ok) throw new Error("bad data"); setSummary(d); })
    .catch(function () { summary = false; renderCounts(); });
})();
