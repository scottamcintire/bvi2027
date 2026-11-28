/* BVI 2027 · Andiamo Tutti — renders the page from data/trip.js (+ guest.js when present). */
(function () {
  "use strict";
  document.documentElement.classList.add("js");
  var T = window.TRIP, G = window.TRIP_GUEST || null, GEO = window.BVI_GEO;
  var SVGNS = "http://www.w3.org/2000/svg";
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- tiny DOM helpers ---------- */
  function h(tag, attrs, kids) {
    var el = document.createElement(tag);
    if (attrs) for (var k in attrs) {
      if (attrs[k] == null || attrs[k] === false) continue;
      if (k === "text") el.textContent = attrs[k];
      else if (k === "class") el.className = attrs[k];
      else el.setAttribute(k, attrs[k]);
    }
    (kids || []).forEach(function (c) { if (c != null) el.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return el;
  }
  function s(tag, attrs, kids) {
    var el = document.createElementNS(SVGNS, tag);
    if (attrs) for (var k in attrs) { if (k === "text") el.textContent = attrs[k]; else el.setAttribute(k, attrs[k]); }
    (kids || []).forEach(function (c) { if (c) el.appendChild(c); });
    return el;
  }
  function icon(id, cls) { return s("svg", { "aria-hidden": "true", "class": cls || "" }, [s("use", { href: "#" + id })]); }
  function $(sel) { return document.querySelector(sel); }
  function ov(key, fallback) { return (G && G.overrides && G.overrides[key]) || fallback; }
  function suggestBtn(cat, label) {
    var a = h("a", { "class": "suggest-btn", href: "#suggest", "data-suggest": cat }, [icon("i-plus"), label || "Suggest"]);
    a.setAttribute("aria-label", "Add a suggestion: " + cat);
    return a;
  }
  if (G) { $("#buildLabel").textContent = "Guest edition"; document.body.classList.add("guest"); }

  /* ---------- intro facts ---------- */
  var facts = $("#facts");
  [
    ["Charter", T.meta.datesShort, "Tue – Sun, 2027"],
    ["Aboard", T.meta.nights + " nights", T.meta.guests + " guests · " + T.yacht.cabins + " cabins"],
    ["The yacht", T.yacht.name, T.yacht.model + " catamaran"],
    ["All-inclusive", "Crew & chef", null, true]
  ].forEach(function (f) {
    var dd = h("dd", null, [f[1]]);
    if (f[2]) dd.appendChild(h("small", { text: f[2] }));
    if (f[3]) {
      var sm = h("small");
      var a = h("a", { href: T.yacht.galleryUrl, target: "_blank", rel: "noopener", text: "View the yacht gallery" });
      sm.appendChild(a); dd.appendChild(sm);
    }
    facts.appendChild(h("div", null, [h("dt", { text: f[0] }), dd]));
  });

  /* ---------- schematic route map ---------- */
  var mapApi = (function buildMap() {
    var B = GEO.bounds, W = 1000;
    var kx = Math.cos(18.42 * Math.PI / 180);
    var sx = W / ((B.east - B.west) * kx);
    var H = Math.round((B.north - B.south) * sx);
    function P(lon, lat) { return [((lon - B.west) * kx * sx), ((B.north - lat) * sx)]; }
    function poly(pts) {
      // smooth closed path through points (Catmull-Rom → Bezier)
      var p = pts.map(function (q) { return P(q[0], q[1]); }), n = p.length, d = "";
      for (var i = 0; i < n; i++) {
        var p0 = p[(i - 1 + n) % n], p1 = p[i], p2 = p[(i + 1) % n], p3 = p[(i + 2) % n];
        if (i === 0) d += "M" + p1[0].toFixed(1) + " " + p1[1].toFixed(1);
        var c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
        var c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
        d += "C" + c1[0].toFixed(1) + " " + c1[1].toFixed(1) + " " + c2[0].toFixed(1) + " " + c2[1].toFixed(1) + " " + p2[0].toFixed(1) + " " + p2[1].toFixed(1);
      }
      return d + "Z";
    }
    function line(pts) {
      var p = pts.map(function (q) { return P(q[0], q[1]); }), n = p.length, d = "M" + p[0][0].toFixed(1) + " " + p[0][1].toFixed(1);
      for (var i = 0; i < n - 1; i++) {
        var p0 = p[Math.max(i - 1, 0)], p1 = p[i], p2 = p[i + 1], p3 = p[Math.min(i + 2, n - 1)];
        var c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
        var c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
        d += "C" + c1[0].toFixed(1) + " " + c1[1].toFixed(1) + " " + c2[0].toFixed(1) + " " + c2[1].toFixed(1) + " " + p2[0].toFixed(1) + " " + p2[1].toFixed(1);
      }
      return d;
    }
    var svg = s("svg", { viewBox: "0 0 " + W + " " + H, role: "img", "aria-labelledby": "mapTitle mapDesc" });
    svg.appendChild(s("title", { id: "mapTitle", text: "Schematic map of the proposed sailing route" }));
    var desc = "Starting and ending at West End, Tortola: " + T.itinerary.map(function (d) { return "day " + d.day + ", " + d.place; }).join("; ") + ". Positions approximate, not for navigation.";
    svg.appendChild(s("desc", { id: "mapDesc", text: desc }));

    // graticule
    var g0 = s("g");
    for (var lo = -64.8; lo <= -64.3; lo += 0.1) { var a = P(lo, B.north), b = P(lo, B.south); g0.appendChild(s("line", { x1: a[0], y1: 0, x2: b[0], y2: H, "class": "m-grat" })); }
    for (var la = 18.3; la <= 18.53; la += 0.1) { var c = P(B.west, la); g0.appendChild(s("line", { x1: 0, y1: c[1], x2: W, y2: c[1], "class": "m-grat" })); }
    svg.appendChild(g0);

    var gi = s("g");
    GEO.islands.forEach(function (isl) {
      gi.appendChild(s("path", { d: poly(isl.pts), "class": "m-island" + (isl.muted ? " muted" : "") }));
    });
    svg.appendChild(gi);
    var gl = s("g", { "aria-hidden": "true" });
    GEO.islands.forEach(function (isl) {
      if (!isl.label) return; var q = P(isl.label[0], isl.label[1]);
      gl.appendChild(s("text", { x: q[0], y: q[1], "text-anchor": "middle", "class": "m-island-label" + (isl.muted ? " muted" : ""), text: isl.name }));
    });
    svg.appendChild(gl);

    // legs
    var legs = [];
    var gLeg = s("g", { "aria-hidden": "true" });
    GEO.legs.forEach(function (pts, i) {
      var d = line(pts);
      var glow = s("path", { d: d, "class": "m-leg-glow" });
      var p = s("path", { d: d, "class": "m-leg" });
      gLeg.appendChild(glow); gLeg.appendChild(p);
      legs.push([p, glow]);
    });
    svg.appendChild(gLeg);

    // optional stops
    var gOpt = s("g", { "class": "m-opt", "aria-hidden": "true" });
    T.mapPlaces.stops.forEach(function (o) {
      var q = P(o.lon, o.lat);
      gOpt.appendChild(s("circle", { cx: q[0], cy: q[1], r: 5 }));
      var dx = 10, dy = 4.5, anchor = "start";
      if (o.side === "w") { dx = -10; anchor = "end"; }
      if (o.side === "n") { dx = 0; dy = -11; anchor = "middle"; }
      if (o.side === "s") { dx = 0; dy = 20; anchor = "middle"; }
      gOpt.appendChild(s("text", { x: q[0] + dx, y: q[1] + dy, "text-anchor": anchor, text: o.name }));
    });
    svg.appendChild(gOpt);

    // start marker
    var st = P(T.mapPlaces.start.lon, T.mapPlaces.start.lat);
    var gs = s("g", { "class": "m-start", "aria-hidden": "true" });
    gs.appendChild(s("rect", { x: st[0] - 108, y: st[1] + 22, width: 216, height: 24, rx: 12 }));
    gs.appendChild(s("text", { x: st[0], y: st[1] + 38, "text-anchor": "middle", text: "Start & finish · West End" }));
    svg.appendChild(gs);

    // numbered stops (days 1-5 overnight; day 6 = West End return shares start point)
    var stops = [];
    var labelPos = { 1: [24, 8, "start"], 2: [24, 10, "start"], 3: [-24, 36, "end"], 4: [22, 4, "start"], 5: [0, -44, "middle"], 6: [-16, -16, "end"] };
    T.itinerary.forEach(function (d) {
      var q = P(d.lon, d.lat);
      var g = s("g", { "class": "m-stop", "data-day": d.day, "aria-hidden": "true" });
      g.appendChild(s("circle", { "class": "ring", cx: q[0], cy: q[1], r: 15 }));
      g.appendChild(s("text", { "class": "num", x: q[0], y: q[1] + 5.2, text: String(d.day) }));
      var lp = labelPos[d.day] || [16, 4, "start"];
      if (d.day !== 6) {
        g.appendChild(s("text", { "class": "lbl", x: q[0] + lp[0], y: q[1] + lp[1], "text-anchor": lp[2], text: d.place }));
        g.appendChild(s("text", { "class": "sub", x: q[0] + lp[0], y: q[1] + lp[1] + 16, "text-anchor": lp[2], text: d.anchorage.length > 22 ? "or nearby anchorage" : d.anchorage }));
      }
      g.addEventListener("click", function () { openDay(d.day, true); });
      svg.appendChild(g); stops.push(g);
    });

    // compass + scale
    var cx = W - 48, cy = H - 56;
    var gc = s("g", { "class": "m-compass", "aria-hidden": "true" });
    gc.appendChild(s("path", { d: "M" + cx + " " + (cy - 22) + " L" + (cx + 7) + " " + cy + " L" + cx + " " + (cy + 22) + " L" + (cx - 7) + " " + cy + "Z" }));
    gc.appendChild(s("path", { d: "M" + (cx - 22) + " " + cy + " H" + (cx + 22) }));
    gc.appendChild(s("text", { x: cx, y: cy - 28, "text-anchor": "middle", text: "N" }));
    svg.appendChild(gc);
    var nm5 = (5 / 60) * sx; // 5 nautical miles = 5' of latitude
    var x0 = 28, y0 = H - 26;
    var gsc = s("g", { "class": "m-scale", "aria-hidden": "true" });
    gsc.appendChild(s("line", { x1: x0, y1: y0, x2: x0 + nm5, y2: y0 }));
    gsc.appendChild(s("line", { x1: x0, y1: y0 - 4, x2: x0, y2: y0 + 4 }));
    gsc.appendChild(s("line", { x1: x0 + nm5, y1: y0 - 4, x2: x0 + nm5, y2: y0 + 4 }));
    gsc.appendChild(s("text", { x: x0, y: y0 - 9, text: "≈ 5 nautical miles" }));
    svg.appendChild(gsc);

    var frame = $("#mapFrame");
    frame.appendChild(svg);
    // On phones the map pans: start centred on the route.
    requestAnimationFrame(function () { if (frame.scrollWidth > frame.clientWidth) frame.scrollLeft = (frame.scrollWidth - frame.clientWidth) * 0.42; });

    // reveal-draw animation of route
    if (!reduceMotion && "IntersectionObserver" in window) {
      legs.forEach(function (l) { l[0].style.opacity = "0"; });
      var io = new IntersectionObserver(function (es) {
        if (!es[0].isIntersecting) return;
        legs.forEach(function (l, i) { setTimeout(function () { l[0].style.transition = "opacity .6s"; l[0].style.opacity = ""; }, 180 * i); });
        io.disconnect();
      }, { threshold: .3 });
      io.observe(svg);
    }

    return {
      focus: function (day) {
        var f = $("#mapFrame");
        if (!day) { f.classList.remove("focus"); stops.forEach(function (g) { g.classList.remove("on"); }); legs.forEach(function (l) { l[0].classList.remove("on"); l[1].classList.remove("on"); }); return; }
        f.classList.add("focus");
        stops.forEach(function (g) { g.classList.toggle("on", +g.getAttribute("data-day") === day); });
        legs.forEach(function (l, i) { var on = i === day - 1; l[0].classList.toggle("on", on); l[1].classList.toggle("on", on); });
      }
    };
  })();

  /* ---------- day cards ---------- */
  var daysEl = $("#days"), dayEls = {};
  T.itinerary.forEach(function (d) {
    var id = "day" + d.day;
    var btn = h("button", { "class": "day-btn", type: "button", "aria-expanded": "false", "aria-controls": id + "-body", id: id + "-btn" }, [
      h("span", { "class": "day-num", "aria-hidden": "true", text: "0" + d.day }),
      h("span", { "class": "day-date", text: "Day " + d.day + " · " + d.label }),
      h("span", { "class": "day-chev", "aria-hidden": "true" }, [icon("i-down")])
    ]);
    var place = h("span", { "class": "day-place" }, [d.place, h("span", { text: d.anchorage })]);
    btn.insertBefore(place, btn.children[2]);
    var meta = h("span", { "class": "day-meta" }, [h("span", { "class": "pill" }, [icon("i-clock"), d.underway + " underway"])]);
    btn.insertBefore(meta, btn.children[3]);

    var inner = h("div", { "class": "day-inner" }, [
      h("p", { "class": "day-lead", text: d.lead }),
      h("p", { "class": "day-h", text: "Highlights" }),
      h("ul", { "class": "day-list" }, d.highlights.map(function (x) { return h("li", { text: x }); }))
    ]);
    if (d.optional && d.optional.length) {
      inner.appendChild(h("p", { "class": "day-h", text: "Optional stops" }));
      inner.appendChild(h("ul", { "class": "day-list opt" }, d.optional.map(function (x) { return h("li", { text: x }); })));
    }
    if (d.note) inner.appendChild(h("p", { "class": "day-note", text: d.note }));
    var body = h("div", { "class": "day-body", id: id + "-body", role: "region", "aria-labelledby": id + "-btn" }, [h("div", null, [inner])]);
    var li = h("li", { "class": "day reveal", "data-day": d.day }, [btn, body]);
    btn.addEventListener("click", function () { toggleDay(d.day); });
    li.addEventListener("mouseenter", function () { mapApi.focus(d.day); });
    li.addEventListener("mouseleave", function () { var o = document.querySelector(".day.open"); mapApi.focus(o ? +o.getAttribute("data-day") : 0); });
    daysEl.appendChild(li); dayEls[d.day] = li;
  });
  function setOpen(n, open) {
    var li = dayEls[n]; if (!li) return;
    li.classList.toggle("open", open); li.classList.toggle("on", open);
    li.querySelector(".day-btn").setAttribute("aria-expanded", open ? "true" : "false");
  }
  function toggleDay(n) {
    var willOpen = !dayEls[n].classList.contains("open");
    Object.keys(dayEls).forEach(function (k) { if (+k !== n) setOpen(+k, false); });
    setOpen(n, willOpen); mapApi.focus(willOpen ? n : 0);
  }
  function openDay(n, scroll) {
    Object.keys(dayEls).forEach(function (k) { setOpen(+k, +k === n); });
    mapApi.focus(n);
    if (scroll && window.innerWidth < 980) dayEls[n].scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    dayEls[n].querySelector(".day-btn").focus({ preventScroll: true });
  }
  setOpen(1, true); mapApi.focus(1);
  var notes = $("#itinNotes"); T.itineraryNotes.forEach(function (n) { notes.appendChild(h("li", { text: n })); });

  /* ---------- food ---------- */
  var F = T.food;
  $("#foodIntro").textContent = F.intro;
  if (G && G.chefNote) {
    $("#chefNote").appendChild(h("aside", { "class": "chef-note", "aria-label": G.chefNote.title }, [
      icon("i-alert"),
      h("div", null, [
        h("h3", null, [G.chefNote.title, h("span", { "class": "guest-tag", text: "Guest edition" })]),
        h("p", { text: G.chefNote.text }),
        h("p", { text: G.chefNote.sub })
      ])
    ]));
  }
  var rh = $("#rhythm"), rhIcons = ["i-coffee", "i-sun", "i-lunch", "i-glass", "i-moon"];
  F.rhythm.forEach(function (r, i) {
    rh.appendChild(h("div", { "class": "rh" }, [
      h("div", { "class": "rh-ico", "aria-hidden": "true" }, [icon(rhIcons[i])]),
      h("p", { "class": "rh-time", text: r.time }),
      h("p", { "class": "rh-title", text: r.title }),
      h("p", { "class": "rh-text", text: r.text })
    ]));
  });
  rh.appendChild(h("p", { "class": "rhythm-note", text: F.rhythmNote }));

  var grid = $("#food-grid");
  function menuCard(cls, kicker, time, title, body, cat, foot) {
    var k = h("p", { "class": "menu-k" }, [h("span", { text: kicker }), time ? h("span", { "class": "t", text: time }) : null]);
    var card = h("article", { "class": "menu reveal " + (cls || "") }, [k, h("h3", { text: title })].concat(body));
    var f = h("div", { "class": "menu-foot" }, [foot ? h("p", { text: foot }) : h("span"), cat ? suggestBtn(cat) : null]);
    card.appendChild(f); return card;
  }
  // Breakfast
  grid.appendChild(menuCard("wide", "Breakfast", "~8:30 AM · coffee early", "Slow mornings on the aft deck", [
    h("div", { "class": "groups" }, F.breakfast.groups.map(function (g) {
      return h("div", { "class": "group" }, [h("h4", { text: g.name }), h("ul", { "class": "dots" }, g.items.map(function (x) { return h("li", { text: x }); }))]);
    }))
  ], "Breakfast", F.breakfast.also));
  // Lunch
  grid.appendChild(menuCard("", "Light lunch", "~12:30–1:00 PM", "Bright, light & easy", [
    h("ul", { "class": "dots" }, F.lunch.map(function (x, i) { return h("li", { text: ov("lunch." + i, x) }); }))
  ], "Lunch"));
  // Sunset
  grid.appendChild(menuCard("", "Sunset", "With cocktails", "Hors d'oeuvres", [
    h("p", { "class": "sub-k", text: "Every afternoon" }),
    h("ul", { "class": "flow sm" }, F.snacks.everyday.map(function (x) { return h("li", { text: x }); })),
    h("p", { "class": "sub-k", text: "At sunset" }),
    h("ul", { "class": "flow" }, F.snacks.sunset.map(function (x) { return h("li", { text: x }); }))
  ], "Snacks/Appetizers", F.snacks.note));
  // Dinner
  grid.appendChild(menuCard("dinner", "Five-night dinner inspiration", "~7:00–7:30 PM", "Dinner aboard", [
    h("ul", { "class": "nights" }, F.dinners.map(function (d) {
      return h("li", null, [h("span", { "class": "n-date", text: d.date }), h("span", { "class": "n-dish" }, [d.dish, h("span", { "class": "n-with", text: ov("dinner." + d.key + ".with", d.with) })])]);
    }))
  ], "Dinner", "Examples only — the chef's creativity is encouraged."));
  // Dessert
  grid.appendChild(menuCard("dessert", "Dessert", "With dinner", "Something sweet", [
    h("ul", { "class": "dots" }, F.desserts.map(function (x) { return h("li", { text: x }); }))
  ], "Dessert", F.dessertNote));
  // Market
  grid.appendChild(menuCard("wide", "From the market", "Lunch & dinner", "Proteins & sides we love", [
    h("p", { "class": "sub-k", text: "Proteins" }),
    h("ul", { "class": "flow" }, F.proteins.map(function (x) { return h("li", { text: x }); })),
    h("p", { "class": "sub-k", text: "Sides" }),
    h("ul", { "class": "flow" }, F.sides.map(function (x) { return h("li", { text: x }); }))
  ], "Dinner"));
  grid.appendChild(h("p", { "class": "diet-note" }, [icon("i-lock"), F.dietaryNote]));

  /* ---------- bar ---------- */
  var D = T.drinks, bar = $("#bar");
  $("#barIntro").textContent = D.intro;
  var sig = h("article", { "class": "signature reveal" }, [
    s("svg", { "class": "big", viewBox: "0 0 48 48", "aria-hidden": "true" }, [s("use", { href: "#g-tiki" })]),
    h("p", { "class": "kick", text: D.signature.kicker }),
    h("h3", { text: D.signature.name }),
    h("p", { text: D.signature.text })
  ]);
  var splitBar = h("div", { "class": "split-bar", role: "img", "aria-label": "Stocking preference: " + D.split.map(function (x) { return x.name + " " + x.pct + "%"; }).join(", ") });
  D.split.forEach(function (x, i) { splitBar.appendChild(h("span", { "class": "sw-" + i, style: "width:" + x.pct + "%" })); });
  var split = h("article", { "class": "split reveal" }, [
    h("h3", { text: "Provisioning split" }),
    h("p", { "class": "fine", text: D.splitNote }),
    splitBar,
    h("ul", { "class": "split-legend" }, D.split.map(function (x, i) { return h("li", null, [h("i", { "class": "sw-" + i }), h("span", { text: x.name }), h("b", { text: x.pct + "%" })]); }))
  ]);
  bar.appendChild(h("div", { "class": "bar-top" }, [sig, split]));

  var glyph = { "Painkiller": "g-tiki", "Mudslide": "g-frozen", "Bloody Mary": "g-high", "Margarita": "g-coupe", "Caribbean rum punch": "g-rocks", "Mojito": "g-high", "Aperol spritz": "g-wine", "Gin & tonic": "g-rocks", "Frosé": "g-frozen" };
  var ckl = h("ul", { "class": "cocktails", "aria-label": "Cocktails" });
  D.cocktails.forEach(function (c) {
    var li = h("li", { "class": "ck reveal" + (c.featured ? " feat" : "") + (c.maybe ? " maybe" : "") }, [
      s("svg", { viewBox: "0 0 48 48", "aria-hidden": "true" }, [s("use", { href: "#" + (glyph[c.name] || "g-coupe") })]),
      h("h4", { text: c.name }), h("p", { text: c.note })
    ]);
    if (c.featured) li.appendChild(h("span", { "class": "tag", text: "BVI classic" }));
    if (c.maybe) li.appendChild(h("span", { "class": "tag", text: "If possible" }));
    ckl.appendChild(li);
  });
  bar.appendChild(ckl);

  function stockCard(glyphId, title, small, items, extra, cat) {
    var kids = [h("header", null, [s("svg", { viewBox: "0 0 48 48", "aria-hidden": "true" }, [s("use", { href: "#" + glyphId })]), h("h3", null, [title, h("small", { text: small })])]),
      h("ul", null, items.map(function (x) { return typeof x === "string" ? h("li", { text: x }) : h("li", null, [x.name, h("span", { text: x.note })]); }))];
    (extra || []).forEach(function (e) { kids.push(e); });
    kids.push(suggestBtn(cat));
    return h("article", { "class": "stock-c reveal" }, kids);
  }
  bar.appendChild(h("div", { "class": "stock" }, [
    stockCard("g-beer", "Beer", "40% of the bar", D.beer, [], "Beer"),
    stockCard("g-rocks", "Spirits", "40% · for cocktails", D.spirits, [h("p", { "class": "fine", text: D.spiritsNote })], "Cocktails"),
    stockCard("g-flute", "Wine", "20% of the bar", D.wine, [h("p", { "class": "fine", text: D.wineRegions }), h("p", { "class": "no-red", text: D.wineNote })], "Wine")
  ]));
  bar.appendChild(h("article", { "class": "na reveal" }, [
    h("div", { "class": "na-head" }, [h("h3", { text: "Zero-proof & everyday" }), suggestBtn("Non-alcoholic")]),
    h("ul", { "class": "chips-static" }, D.nonAlcoholic.map(function (x) { return h("li", { text: x }); })),
    h("p", { "class": "fine", text: D.waterNote })
  ]));
  var bf = h("div", { "class": "bar-foot" }, [h("span", { text: D.barNote })]);
  var pb = h("button", { "class": "btn btn-text", type: "button", "data-print": "menu" }, [icon("i-print"), "Print menus & bar"]);
  bf.appendChild(pb); bar.appendChild(bf);

  /* ---------- travel ---------- */
  var tl = $("#timeline");
  var icoMap = { plane: "i-plane", boat: "i-boat", bed: "i-bed", anchor: "i-anchor" };
  if (G && G.travel) {
    $("#travelSub").textContent = G.travelSub || "Dated steps to the boat and back. Anything not yet confirmed is marked TBC.";
    G.travel.forEach(function (t) {
      var card = h("div", { "class": "tl-card" }, [h("p", { "class": "tl-date", text: t.date }), h("h3", { text: t.title })]);
      t.lines.forEach(function (l) { card.appendChild(h("p", { text: l })); });
      if (t.tbc && t.tbc.length) card.appendChild(h("div", { "class": "tbc" }, t.tbc.map(function (x) { return h("span", null, [h("b", { text: "TBC" }), x]); })));
      if (t.warn) card.appendChild(h("p", { "class": "tl-warn" }, [icon("i-alert"), t.warn]));
      tl.appendChild(h("li", { "class": "tl reveal" }, [h("span", { "class": "tl-ico", "aria-hidden": "true" }, [icon(icoMap[t.icon] || "i-anchor")]), card]));
    });
    $("#travelNote").textContent = G.travelNote;
  } else {
    $("#travelSub").textContent = "The shape of the week, end to end.";
    var pIcons = ["i-plane", "i-anchor", "i-boat"];
    T.travelPublic.forEach(function (t, i) {
      tl.appendChild(h("li", { "class": "tl reveal" }, [h("span", { "class": "tl-ico", "aria-hidden": "true" }, [icon(pIcons[i] || "i-anchor")]),
        h("div", { "class": "tl-card" }, [h("p", { "class": "tl-date", text: t.date }), h("h3", { text: t.title }), h("p", { text: t.text })])]));
    });
    var note = h("p", { "class": "tl-private" }, [icon("i-lock"), T.travelPublicNote]);
    tl.parentNode.insertBefore(note, $("#travelNote"));
  }

  /* ---------- suggestions ---------- */
  var S = T.suggestions, chipsEl = $("#catChips"), shell = $("#formShell");
  var connected = !!(S.formId && S.categoryEntry);
  var currentCat = "Other", formLoaded = false;
  S.categories.forEach(function (c, i) {
    var id = "cat-" + i;
    var inp = h("input", { type: "radio", name: "cat", id: id, value: c });
    if (c === currentCat) inp.checked = true;
    inp.addEventListener("change", function () { setCat(c, true); });
    chipsEl.appendChild(h("label", { "class": "chip", "for": id }, [inp, h("span", { text: c })]));
  });
  function formUrl(cat, embedded) {
    var u = "https://docs.google.com/forms/d/e/" + encodeURIComponent(S.formId) + "/viewform?usp=pp_url";
    if (embedded) u += "&embedded=true";
    if (cat) u += "&" + encodeURIComponent(S.categoryEntry) + "=" + encodeURIComponent(cat);
    return u;
  }
  function renderShell() {
    shell.innerHTML = "";
    if (!connected) {
      shell.appendChild(h("div", { "class": "not-connected" }, [
        h("p", { "class": "badge", text: "Not connected yet" }),
        h("h3", { text: "The suggestion form is being set up" }),
        h("p", { text: "Nothing can be submitted from this page yet, so nothing will be lost — check back soon." }),
        h("p", { "class": "fine", text: "The organizer will share the form once it is connected." })
      ]));
      return;
    }
    var top = h("div", { "class": "form-top" }, [
      h("span", null, ["Category: ", h("b", { text: currentCat })]),
      h("a", { href: formUrl(currentCat, false), target: "_blank", rel: "noopener" }, ["Open in a new tab", icon("i-ext")])
    ]);
    shell.appendChild(top);
    var fr = h("iframe", { title: "Suggestion form (Google Forms)", src: formUrl(currentCat, true), loading: "lazy", referrerpolicy: "strict-origin-when-cross-origin" });
    shell.appendChild(fr);
    formLoaded = true;
  }
  function setCat(cat, userPicked) {
    if (S.categories.indexOf(cat) < 0) cat = "Other";
    currentCat = cat;
    var r = chipsEl.querySelector('input[value="' + cat.replace(/"/g, '\\"') + '"]'); if (r) r.checked = true;
    if (connected && (formLoaded || userPicked)) renderShell();
  }
  if (!connected) renderShell();
  else if ("IntersectionObserver" in window) {
    // Load the third-party form only when the visitor gets near it.
    var fo = new IntersectionObserver(function (es) { if (es[0].isIntersecting && !formLoaded) { renderShell(); fo.disconnect(); } }, { rootMargin: "400px" });
    fo.observe(shell);
  } else renderShell();
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("[data-suggest]");
    if (!a) return;
    setCat(a.getAttribute("data-suggest"), true);
  });

  /* ---------- printing ---------- */
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-print]");
    if (!b) return;
    var mode = b.getAttribute("data-print");
    document.body.classList.add("print-" + mode);
    var openBefore = Object.keys(dayEls).filter(function (k) { return dayEls[k].classList.contains("open"); });
    if (mode === "itinerary") Object.keys(dayEls).forEach(function (k) { setOpen(+k, true); });
    var done = function () {
      document.body.classList.remove("print-" + mode);
      if (mode === "itinerary") Object.keys(dayEls).forEach(function (k) { setOpen(+k, openBefore.indexOf(k) >= 0); });
      window.removeEventListener("afterprint", done);
    };
    window.addEventListener("afterprint", done);
    window.print();
  });

  /* ---------- nav: solid bar + active section ---------- */
  var navLinks = document.querySelectorAll("[data-nav]");
  if ("IntersectionObserver" in window) {
    var secIO = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        var id = en.target.id;
        navLinks.forEach(function (a) { var on = a.getAttribute("data-nav") === id; a.classList.toggle("active", on); if (on) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    ["home", "itinerary", "food", "drinks", "travel", "suggest"].forEach(function (id) { var el = document.getElementById(id); if (el) secIO.observe(el); });

    /* reveal on scroll */
    var rv = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); rv.unobserve(en.target); } }); }, { rootMargin: "0px 0px -8% 0px", threshold: .05 });
    document.querySelectorAll(".reveal").forEach(function (el) { rv.observe(el); });
  } else {
    document.querySelectorAll(".reveal").forEach(function (el) { el.classList.add("in"); });
  }
})();
