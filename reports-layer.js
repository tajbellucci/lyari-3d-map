// Lyari Open Map: community reports layer.
// Reads anonymous totals from the Apps Script web app and draws them as a
// separate layer, kept apart from the 12 researched issues.
(function () {
  var CFG = window.LYARI_OPEN_MAP || {};
  var AREAS = window.LYARI_MOHALLAS || [];
  var URL_ = (CFG.REPORTS_URL || "").trim();
  var COLORS = { water: "#38bdf8", sewerage: "#b45309", electricity: "#facc15", fixed: "#22c55e" };
  var LABELS = {
    en: { water: "No water", sewerage: "Sewerage", electricity: "No power", fixed: "Fixed" },
    ur: { water: "پانی نہیں", sewerage: "گٹر", electricity: "بجلی نہیں", fixed: "ٹھیک ہو گیا" }
  };
  // Small offsets so three issues in one area don't sit on top of each other.
  var OFFSET = { water: [-0.0009, 0], sewerage: [0, 0.0006], electricity: [0.0009, 0] };

  function isUr() { return document.documentElement.getAttribute("dir") === "rtl" || document.body.classList.contains("rtl"); }

  function strip() {
    var el = document.getElementById("lom-strip");
    if (el) return el;
    el = document.createElement("div");
    el.id = "lom-strip";
    el.style.cssText = "position:absolute;left:12px;bottom:34px;z-index:5;background:rgba(15,23,42,.92);color:#f8fafc;" +
      "border:1px solid #334155;border-radius:12px;padding:10px 12px;font:13px/1.5 system-ui,sans-serif;max-width:300px;box-shadow:0 6px 20px rgba(0,0,0,.35)";
    var mapEl = document.getElementById("map");
    (mapEl && mapEl.parentNode ? mapEl.parentNode : document.body).appendChild(el);
    return el;
  }

  function renderStrip(data) {
    var el = strip();
    var link = '<a href="report/" style="display:block;margin-top:8px;text-align:center;background:#f8fafc;color:#0f172a;' +
      'border-radius:8px;padding:6px 8px;font-weight:700;text-decoration:none">Report your street · اپنی گلی بتائیں</a>';
    if (!data) {
      el.innerHTML = "<b>Community reports</b><br>Street reports open soon." + link;
      return;
    }
    var t = data.totals || {};
    var total = (t.water || 0) + (t.sewerage || 0) + (t.electricity || 0);
    function row(k) {
      return '<div><span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:' + COLORS[k] +
        ';margin-right:6px"></span>' + LABELS.en[k] + ": <b>" + (t[k] || 0) + "</b></div>";
    }
    el.innerHTML = "<b>Community reports, last " + data.days + " days: " + total + "</b>" +
      row("water") + row("sewerage") + row("electricity") + row("fixed") +
      '<div style="color:#94a3b8;margin-top:4px">A street shows once ' + (CFG.MIN_REPORTS_PER_STREET || 3) + "+ people report it.</div>" + link;
    var wc = document.getElementById("welcome-community-count");
    if (wc) wc.textContent = String(total);
  }

  function toGeoJSON(data) {
    var feats = [];
    AREAS.forEach(function (a) {
      var c = data.areas && data.areas[a.id];
      if (!c || !a.point) return;
      ["water", "sewerage", "electricity"].forEach(function (k) {
        if (!c[k]) return;
        var streets = (data.streets || []).filter(function (s) { return s.area === a.id && s.issue === k; })
          .sort(function (x, y) { return y.reports - x.reports; }).slice(0, 5)
          .map(function (s) { return s.street + " (" + s.reports + ")"; });
        feats.push({ type: "Feature",
          geometry: { type: "Point", coordinates: [a.point[0] + OFFSET[k][0], a.point[1] + OFFSET[k][1]] },
          properties: { area: a.en, areaUr: a.ur, issue: k, count: c[k], fixed: c.fixed || 0,
                        color: COLORS[k], streets: streets.join(", "),
                        paid: k === "electricity" ? (c.electricityPaid || 0) : 0 } });
      });
    });
    return { type: "FeatureCollection", features: feats };
  }

  function addLayer(map, data) {
    var gj = toGeoJSON(data);
    if (map.getSource("lom-reports")) { map.getSource("lom-reports").setData(gj); return; }
    map.addSource("lom-reports", { type: "geojson", data: gj });
    map.addLayer({ id: "lom-reports-circles", type: "circle", source: "lom-reports",
      paint: {
        "circle-color": ["get", "color"],
        "circle-opacity": 0.75,
        "circle-stroke-color": "#0f172a", "circle-stroke-width": 1.5,
        "circle-radius": ["interpolate", ["linear"], ["get", "count"], 1, 7, 10, 12, 50, 20, 200, 30, 1000, 42]
      } });
    map.addLayer({ id: "lom-reports-labels", type: "symbol", source: "lom-reports",
      layout: { "text-field": ["to-string", ["get", "count"]], "text-size": 12, "text-allow-overlap": true },
      paint: { "text-color": "#0f172a" } });
    map.on("click", "lom-reports-circles", function (e) {
      var p = e.features[0].properties, ur = isUr(), L = ur ? LABELS.ur : LABELS.en;
      var html = "<b>" + (ur ? p.areaUr : p.area) + "</b><br>" + L[p.issue] + ": <b>" + p.count + "</b>" +
        (p.paid ? "<br>" + (ur ? "بل ادا تھا: " : "Bill paid: ") + p.paid : "") +
        (p.fixed ? "<br>" + L.fixed + ": " + p.fixed : "") +
        (p.streets ? "<br><small>" + p.streets + "</small>" : "");
      new maplibregl.Popup({ offset: 10 }).setLngLat(e.lngLat).setHTML(html).addTo(map);
    });
    map.on("mouseenter", "lom-reports-circles", function () { map.getCanvas().style.cursor = "pointer"; });
    map.on("mouseleave", "lom-reports-circles", function () { map.getCanvas().style.cursor = ""; });
  }

  function load() {
    if (!URL_) { renderStrip(null); return; }
    fetch(URL_ + (URL_.indexOf("?") < 0 ? "?" : "&") + "action=summary&days=" + (CFG.DEFAULT_DAYS || 30))
      .then(function (r) { return r.json(); })
      .then(function (data) {
        if (!data || !data.ok) throw new Error("bad data");
        renderStrip(data);
        var map = window.map;
        if (!map) return;
        if (map.loaded()) addLayer(map, data); else map.on("load", function () { addLayer(map, data); });
      })
      .catch(function () { renderStrip(null); });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", load); else load();
})();
