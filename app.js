/* MyCresta portfolio. No libraries, no build step.
   Everything that moves is a CSS animation on a pre-drawn layer, so the
   browser does the work on the compositor and the main thread stays idle. */
(function () {
  "use strict";

  var doc = document, root = doc.documentElement;
  var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (id) { return doc.getElementById(id); };

  /* ---------- Seeded randomness ---------- */
  function hash(str) {
    var h = 2166136261 >>> 0;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function pick(r, list) { return list[Math.floor(r() * list.length)]; }
  function between(r, a, b) { return a + r() * (b - a); }

  var urlSky = parseInt(new URLSearchParams(location.search).get("sky"), 10);
  var skySeed = urlSky > 0 ? urlSky : 1 + Math.floor(Math.random() * 99999);

  /* ---------- Themes ---------- */
  var THEMES = {
    nebula: { label: "Nebula",     ink: "#16112b", a1: "#ff7a6b", a2: "#c9b6ff" },
    aurora: { label: "Aurora",     ink: "#0a1729", a1: "#6ff7c1", a2: "#3fd8ff" },
    comet:  { label: "Comet",      ink: "#1b1426", a1: "#ffb547", a2: "#ffd9c2" },
    candy:  { label: "Candy void", ink: "#190e2c", a1: "#ff4fa3", a2: "#fff36b" }
  };
  var theme = root.getAttribute("data-theme");
  if (!THEMES[theme]) theme = "nebula";

  /* ---------- Constellation lettering ----------
     Each letter is a few polylines on a 4 x 6 grid. Vertices become stars. */
  var L = {
    A: [[0,6,0,2,2,0,4,2,4,6],[0,4,4,4]],
    B: [[0,0,0,6,3,6,4,5,4,4,3,3,0,3],[0,0,3,0,4,1,4,2,3,3]],
    C: [[4,0,1,0,0,1,0,5,1,6,4,6]],
    D: [[0,0,0,6,2,6,4,4,4,2,2,0,0,0]],
    E: [[4,0,0,0,0,6,4,6],[0,3,3,3]],
    F: [[4,0,0,0,0,6],[0,3,3,3]],
    G: [[4,1,3,0,1,0,0,1,0,5,1,6,3,6,4,5,4,3,2,3]],
    H: [[0,0,0,6],[4,0,4,6],[0,3,4,3]],
    I: [[1,0,3,0],[2,0,2,6],[1,6,3,6]],
    J: [[4,0,4,5,3,6,1,6,0,5]],
    K: [[0,0,0,6],[4,0,0,4],[1,3,4,6]],
    L: [[0,0,0,6,4,6]],
    M: [[0,6,0,0,2,3,4,0,4,6]],
    N: [[0,6,0,0,4,6,4,0]],
    O: [[1,0,3,0,4,1,4,5,3,6,1,6,0,5,0,1,1,0]],
    P: [[0,6,0,0,3,0,4,1,4,2,3,3,0,3]],
    Q: [[1,0,3,0,4,1,4,5,3,6,1,6,0,5,0,1,1,0],[2,4,4,6]],
    R: [[0,6,0,0,3,0,4,1,4,2,3,3,0,3],[2,3,4,6]],
    S: [[4,1,3,0,1,0,0,1,0,2,1,3,3,3,4,4,4,5,3,6,1,6,0,5]],
    T: [[0,0,4,0],[2,0,2,6]],
    U: [[0,0,0,5,1,6,3,6,4,5,4,0]],
    V: [[0,0,2,6,4,0]],
    W: [[0,0,1,6,2,3,3,6,4,0]],
    X: [[0,0,4,6],[4,0,0,6]],
    Y: [[0,0,2,3,4,0],[2,3,2,6]],
    Z: [[0,0,4,0,0,6,4,6]],
    "0": [[1,0,3,0,4,1,4,5,3,6,1,6,0,5,0,1,1,0],[4,1,0,5]],
    "1": [[1,1,2,0,2,6],[1,6,3,6]],
    "2": [[0,1,1,0,3,0,4,1,4,2,0,6,4,6]],
    "3": [[0,0,4,0,2,2,3,2,4,3,4,5,3,6,1,6,0,5]],
    "4": [[3,6,3,0,0,4,4,4]],
    "5": [[4,0,0,0,0,3,3,3,4,4,4,5,3,6,0,6]],
    "6": [[3,0,1,0,0,1,0,5,1,6,3,6,4,5,4,4,3,3,0,3]],
    "7": [[0,0,4,0,1,6]],
    "8": [[1,3,0,2,0,1,1,0,3,0,4,1,4,2,3,3,1,3,0,4,0,5,1,6,3,6,4,5,4,4,3,3]],
    "9": [[4,3,1,3,0,2,0,1,1,0,3,0,4,1,4,5,3,6,1,6]],
    "-": [[1,3,3,3]],
    ".": [[2,6]],
    ",": [[2,5.6,1.3,7.2]],
    "'": [[2,0,2,1.4]],
    "!": [[2,0,2,4],[2,6]],
    "?": [[0,1,1,0,3,0,4,1,4,2,2,3,2,4],[2,6]],
    "&": [[4,6,1,2,1,1,2,0,3,1,3,2,0,4,0,5,1,6,2,6,4,4]]
  };
  var MARKS = {
    "̈": [[1,-1.4],[3,-1.4]],                       // diaeresis
    "̊": [[2,-2.4,2.8,-1.6,2,-0.8,1.2,-1.6,2,-2.4]],  // ring
    "́": [[1.6,-0.8,2.8,-2]],                        // acute
    "̀": [[1.2,-2,2.4,-0.8]],                        // grave
    "̂": [[1,-0.8,2,-2,3,-0.8]],                     // circumflex
    "̃": [[0.8,-1,1.6,-1.8,2.4,-1,3.2,-1.8]]         // tilde
  };

  function wrapWords(text, max) {
    var words = text.split(/\s+/), lines = [], cur = "";
    words.forEach(function (w) {
      if (cur && (cur + " " + w).length > max) { lines.push(cur); cur = w; }
      else cur = cur ? cur + " " + w : w;
    });
    if (cur) lines.push(cur);
    return lines;
  }

  /* Returns an SVG string. opts: seed, jitter, maxChars, animate */
  function lettering(text, opts) {
    var r = rng(opts.seed), jit = opts.jitter || 0;
    var lines = opts.maxChars ? wrapWords(text, opts.maxChars) : [text];
    var paths = [], stars = [], seen = {}, width = 0, ci = 0;
    var top = 2.6, lineH = 9.4;

    lines.forEach(function (line, li) {
      var chars = line.toUpperCase().normalize("NFD").split("");
      var x = 0, lastX = 0, oy = top + li * lineH;
      chars.forEach(function (ch) {
        var strokes, base = true;
        if (ch === " ") { x += 3.5; return; }
        if (MARKS[ch]) { strokes = MARKS[ch]; base = false; }
        else strokes = L[ch] || [[2,3]];
        var ox = base ? x : lastX, d = (ci * 0.055).toFixed(3);
        strokes.forEach(function (s) {
          var pts = [];
          for (var i = 0; i < s.length; i += 2) {
            var key = ci + ":" + s[i] + "," + s[i + 1];
            var j = seen[key] || (seen[key] = [between(r, -jit, jit), between(r, -jit, jit)]);
            var px = +(ox + s[i] + j[0]).toFixed(2), py = +(oy + s[i + 1] + j[1]).toFixed(2);
            pts.push(px + "," + py);
            if (!seen["s" + key]) {
              seen["s" + key] = 1;
              stars.push('<circle class="cl-star' + (r() < 0.14 ? " hot" : "") + '" cx="' + px + '" cy="' + py +
                '" r="' + between(r, 0.2, s.length === 2 ? 0.5 : 0.42).toFixed(2) + '" style="--d:' + (+d + 0.25 + r() * 0.5).toFixed(2) + 's"/>');
            }
          }
          if (pts.length > 1) paths.push('<polyline class="cl-line" pathLength="1" points="' + pts.join(" ") + '" style="--d:' + d + 's"/>');
        });
        if (base) { lastX = x; x += 6; ci++; }
      });
      width = Math.max(width, x - 2);
    });
    var h = top + lines.length * lineH - 2.4;
    var size = opts.unit ? ' width="' + ((width + 2) * opts.unit).toFixed(0) + '" height="' + (h * opts.unit).toFixed(0) + '"' : "";
    return '<svg viewBox="-1 0 ' + (width + 2).toFixed(1) + " " + h.toFixed(1) + '"' + size + ' preserveAspectRatio="xMinYMid meet">' + paths.join("") + stars.join("") + "</svg>";
  }

  /* ---------- Project emblems ----------
     A little planet system grown from the project's name. Same name, same emblem. */
  function sparkPath(x, y, s) {
    x = +(+x).toFixed(1); y = +(+y).toFixed(1); s = +(+s).toFixed(1);
    return "M" + x + "," + (y - s) + "Q" + x + "," + y + " " + (x + s) + "," + y + "Q" + x + "," + y + " " + x + "," + (y + s) +
      "Q" + x + "," + y + " " + (x - s) + "," + y + "Q" + x + "," + y + " " + x + "," + (y - s) + "Z";
  }
  function emblem(name) {
    var h = hash(name), r = rng(h), id = "e" + h.toString(36);
    var R = between(r, 12, 21), tilt = between(r, -38, 38).toFixed(1);
    var out = [], body = [];

    body.push('<circle class="em-planet" cx="50" cy="50" r="' + R.toFixed(1) + '"/>');
    var bands = Math.floor(r() * 4);
    for (var b = 0; b < bands; b++) {
      var by = between(r, 50 - R, 50 + R * 0.6), bh = between(r, 1.5, R * 0.35);
      body.push('<rect class="em-band" x="20" y="' + by.toFixed(1) + '" width="60" height="' + bh.toFixed(1) + '"/>');
    }
    if (r() < 0.35) {
      body.push('<circle class="em-band" cx="' + (50 + between(r, -R / 2, R / 2)).toFixed(1) + '" cy="' + (50 + between(r, -R / 2, R / 3)).toFixed(1) + '" r="' + between(r, 2, R / 3).toFixed(1) + '"/>');
    }
    body.push('<circle class="em-shade" cx="' + (50 + R * 0.5).toFixed(1) + '" cy="' + (50 + R * 0.4).toFixed(1) + '" r="' + R.toFixed(1) + '"/>');
    var planet = '<g clip-path="url(#' + id + 'c)" transform="rotate(' + tilt + ' 50 50)">' + body.join("") + "</g>";

    out.push('<defs><clipPath id="' + id + 'c"><circle cx="50" cy="50" r="' + R.toFixed(1) + '"/></clipPath>' +
      '<clipPath id="' + id + 'f"><rect x="0" y="0" width="100" height="50"/></clipPath></defs>');

    var orbits = 1 + Math.floor(r() * 3), rr = R + between(r, 7, 11);
    for (var o = 0; o < orbits && rr < 48; o++) {
      var a = between(r, 0, 360).toFixed(0), s = between(r, 14, 40).toFixed(0);
      out.push('<g class="em-spin" style="--s:' + s + "s;" + (r() < 0.5 ? "animation-direction:reverse;" : "") + '"><g transform="rotate(' + a + ' 50 50)">' +
        '<circle class="em-orbit" cx="50" cy="50" r="' + rr.toFixed(1) + '"/>' +
        '<circle class="em-moon' + (r() < 0.4 ? " alt" : "") + '" cx="' + (50 + rr).toFixed(1) + '" cy="50" r="' + between(r, 1.6, 3.4).toFixed(1) + '"/></g></g>');
      rr += between(r, 6, 10);
    }

    var hasRing = r() < 0.55, ring = "";
    if (hasRing) {
      var rx = R * between(r, 1.6, 2.1), ry = R * between(r, 0.28, 0.5);
      ring = '<ellipse class="em-ring" cx="50" cy="50" rx="' + rx.toFixed(1) + '" ry="' + ry.toFixed(1) + '"/>';
      var rt = between(r, -30, 30).toFixed(1);
      out.push('<g transform="rotate(' + rt + ' 50 50)">' + ring + '<g clip-path="url(#' + id + 'f)"><g transform="rotate(' + (-rt) + ' 50 50)">' + planet + "</g></g></g>");
      // The ring's back half hides behind the planet: draw planet, ring, then the planet's top half again.
      out.splice(out.length - 1, 0, planet);
    } else {
      out.push(planet);
    }

    var sparks = 2 + Math.floor(r() * 4);
    for (var k = 0; k < sparks; k++) {
      var ang = r() * Math.PI * 2, dist = between(r, R + 6, 47);
      out.push('<path class="em-spark" d="' + sparkPath((50 + Math.cos(ang) * dist).toFixed(1), (50 + Math.sin(ang) * dist).toFixed(1), between(r, 1.5, 3.6).toFixed(1)) + '"/>');
    }
    return '<svg viewBox="0 0 100 100" aria-hidden="true">' + out.join("") + "</svg>";
  }

  /* ---------- Sky: star tiles (drawn once, scrolled by CSS) ---------- */
  var TILE = 512, dpr = Math.min(window.devicePixelRatio || 1, 2);
  var STAR_TINTS = ["255,255,255", "255,255,255", "214,226,255", "255,232,214", "235,220,255"];

  function starTile(seed, count, rMin, rMax, glow) {
    var c = doc.createElement("canvas");
    c.width = c.height = TILE * dpr;
    var g = c.getContext("2d"), r = rng(seed);
    g.scale(dpr, dpr);
    for (var i = 0; i < count; i++) {
      var x = r() * TILE, y = r() * TILE, rad = between(r, rMin, rMax), al = between(r, 0.35, 1), tint = pick(r, STAR_TINTS);
      var big = glow && r() < 0.12;
      for (var dx = -1; dx <= 1; dx++) for (var dy = -1; dy <= 1; dy++) {
        var px = x + dx * TILE, py = y + dy * TILE;
        if (px < -12 || py < -12 || px > TILE + 12 || py > TILE + 12) continue;
        if (big) {
          var grd = g.createRadialGradient(px, py, 0, px, py, rad * 5);
          grd.addColorStop(0, "rgba(" + tint + "," + (al * 0.5) + ")");
          grd.addColorStop(1, "rgba(" + tint + ",0)");
          g.fillStyle = grd;
          g.fillRect(px - rad * 5, py - rad * 5, rad * 10, rad * 10);
        }
        g.fillStyle = "rgba(" + tint + "," + al + ")";
        g.beginPath(); g.arc(px, py, rad, 0, 6.2832); g.fill();
      }
    }
    return c;
  }
  function paintStars(el, canvas) {
    canvas.toBlob(function (blob) {
      if (!blob) return;
      var url = URL.createObjectURL(blob), old = el.dataset.url;
      el.style.backgroundImage = "url(" + url + ")";
      el.style.backgroundSize = TILE + "px " + TILE + "px";
      el.dataset.url = url;
      if (old) setTimeout(function () { URL.revokeObjectURL(old); }, 2000);
    });
  }

  /* ---------- Sky: nebula (drawn at quarter size, the upscale is the blur) ---------- */
  var neb = $("neb"), nebNext = $("nebNext");
  function hexRgb(hex) { var n = parseInt(hex.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function drawNebula(canvas, t) {
    var w = Math.max(64, Math.ceil(innerWidth / 4)), h = Math.max(64, Math.ceil(innerHeight / 4));
    canvas.width = w; canvas.height = h;
    var g = canvas.getContext("2d"), r = rng(skySeed * 7 + 13), m = Math.max(w, h);
    var c1 = hexRgb(t.a1).join(","), c2 = hexRgb(t.a2).join(",");
    g.fillStyle = t.ink; g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = "screen";
    function blob(x, y, rad, col, a) {
      var grd = g.createRadialGradient(x, y, 0, x, y, rad);
      grd.addColorStop(0, "rgba(" + col + "," + a + ")");
      grd.addColorStop(0.55, "rgba(" + col + "," + (a * 0.35) + ")");
      grd.addColorStop(1, "rgba(" + col + ",0)");
      g.fillStyle = grd; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
    // A faint galactic band across the sky
    var ax = between(r, -0.2, 0.3) * w, ay = between(r, 0.5, 1.1) * h, bx = between(r, 0.7, 1.2) * w, by = between(r, -0.1, 0.4) * h;
    for (var i = 0; i < 9; i++) {
      var f = i / 8;
      blob(ax + (bx - ax) * f + between(r, -0.05, 0.05) * m, ay + (by - ay) * f + between(r, -0.05, 0.05) * m, between(r, 0.12, 0.22) * m, r() < 0.5 ? c1 : c2, between(r, 0.05, 0.1));
    }
    // A couple of brighter clouds
    for (var k = 0; k < 4; k++) blob(r() * w, r() * h, between(r, 0.18, 0.42) * m, k % 2 ? c1 : c2, between(r, 0.06, 0.13));
    g.globalCompositeOperation = "source-over";
    var v = g.createRadialGradient(w / 2, h / 2, m * 0.2, w / 2, h / 2, m * 0.8);
    v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,0.35)");
    g.fillStyle = v; g.fillRect(0, 0, w, h);
  }

  function twinkles(seed) {
    var box = $("twinkles"), r = rng(seed + 99), html = "";
    var n = innerWidth < 600 ? 8 : 16;
    for (var i = 0; i < n; i++) {
      html += '<i style="left:' + (r() * 100).toFixed(2) + "%;top:" + (r() * 100).toFixed(2) + "%;--t:" + between(r, 2.5, 7).toFixed(1) +
        "s;--d:-" + between(r, 0, 7).toFixed(1) + 's"></i>';
    }
    box.innerHTML = html;
  }

  function drawSky() {
    $("skyNum").textContent = skySeed;
    paintStars($("starsFar"), starTile(skySeed, 240, 0.35, 0.9, false));
    paintStars($("starsNear"), starTile(skySeed + 1, 48, 0.7, 1.6, true));
    drawNebula(neb, THEMES[theme]);
    twinkles(skySeed);
  }

  /* ---------- Theme switching ---------- */
  var switcher = $("switcher"), cursor = $("switcherCursor"), nameEl = $("switcherName");
  var picks = [].slice.call(switcher.querySelectorAll("[data-theme-pick]"));
  var wipe = null;

  function markSwitcher() {
    picks.forEach(function (b, i) {
      var on = b.getAttribute("data-theme-pick") === theme;
      b.setAttribute("aria-checked", on ? "true" : "false");
      b.tabIndex = on ? 0 : -1;
      if (on) cursor.style.setProperty("--x", b.offsetLeft - 8 + "px");
    });
    nameEl.innerHTML = "<b>" + THEMES[theme].label + "</b>";
    var meta = doc.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", THEMES[theme].ink);
  }

  function ripple(x, y) {
    if (reduced) return;
    ["", " r2"].forEach(function (c) {
      var d = doc.createElement("span");
      d.className = "ripple" + c;
      d.style.left = x + "px"; d.style.top = y + "px";
      doc.body.appendChild(d);
      setTimeout(function () { d.remove(); }, 1300);
    });
  }

  // Sweep the newly drawn sky in as a growing circle from (x, y).
  function sweepSky(x, y) {
    drawNebula(nebNext, THEMES[theme]);
    if (reduced || !nebNext.animate) { drawNebula(neb, THEMES[theme]); return; }
    if (wipe) wipe.cancel();
    var R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 20;
    nebNext.style.visibility = "visible";
    wipe = nebNext.animate(
      [{ clipPath: "circle(0px at " + x + "px " + y + "px)" }, { clipPath: "circle(" + R + "px at " + x + "px " + y + "px)" }],
      { duration: 1100, easing: "cubic-bezier(.6,0,.2,1)", fill: "forwards" }
    );
    wipe.onfinish = function () {
      neb.width = nebNext.width; neb.height = nebNext.height;
      neb.getContext("2d").drawImage(nebNext, 0, 0);
      nebNext.style.visibility = "hidden";
      wipe.cancel(); wipe = null;
    };
    var sky = doc.querySelector(".sky");
    sky.classList.add("flash");
    setTimeout(function () { sky.classList.remove("flash"); }, 260);
  }

  function setTheme(next, x, y) {
    if (!THEMES[next] || next === theme) return;
    theme = next;
    root.setAttribute("data-theme", theme);
    try { localStorage.setItem("crest-theme", theme); } catch (e) {}
    markSwitcher();
    ripple(x, y);
    sweepSky(x, y);
  }

  picks.forEach(function (b) {
    b.addEventListener("click", function () {
      var rc = b.getBoundingClientRect();
      setTheme(b.getAttribute("data-theme-pick"), rc.left + rc.width / 2, rc.top + rc.height / 2);
    });
  });
  switcher.addEventListener("keydown", function (e) {
    var step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    var i = picks.findIndex(function (b) { return b.getAttribute("data-theme-pick") === theme; });
    var b = picks[(i + step + picks.length) % picks.length];
    b.focus(); b.click();
  });

  /* ---------- Projects ---------- */
  var ICON_GO = '<svg viewBox="0 0 20 20" aria-hidden="true"><path class="tail" d="M2 15 L10 8"/><circle cx="14" cy="6" r="4" fill="currentColor"/></svg>';
  var ICON_SRC = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6 4 Q2 10 6 16"/><path d="M14 4 Q18 10 14 16"/><circle cx="10" cy="10" r="1.6" fill="currentColor" stroke="none"/></svg>';

  function slug(s) {
    return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  }
  function shotUrl(p) {
    if (p.shot === false) return "";
    return p.shot || "assets/shots/" + slug(p.name) + ".webp";
  }

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }

  var projects = (window.PROJECTS || []).filter(function (p) { return p && p.name && p.play && !p.hidden; });
  var grid = $("grid");

  function renderProjects() {
    grid.innerHTML = projects.map(function (p, i) {
      var tags = (p.tags || []);
      return '<li class="card" data-tags="' + esc(tags.join("|")) + '" style="--d:' + (0.15 + i * 0.06).toFixed(2) + 's">' +
        '<div class="card-top"><div class="emblem">' + emblem(p.name) + "</div>" +
        '<h2 class="card-name"><span class="sr">' + esc(p.name) + "</span>" +
        '<span aria-hidden="true">' + lettering(p.name, { seed: hash(p.name) + 1, jitter: 0.12, maxChars: 9, unit: 3 }) + "</span></h2></div>" +
        (shotUrl(p) ? '<a class="shot" href="' + esc(p.play) + '" tabindex="-1" aria-hidden="true"><img src="' + esc(shotUrl(p)) +
          '" alt="" width="640" height="400" loading="lazy" decoding="async"></a>' : "") +
        '<p class="desc">' + esc(p.description || "") + "</p>" +
        (p.note ? '<p class="note">' + esc(p.note) + "</p>" : "") +
        (tags.length ? '<ul class="tags">' + tags.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>" : "") +
        '<div class="actions"><a class="go" href="' + esc(p.play) + '">' + ICON_GO + (p.kind === "play" ? "Play" : "Try it") + "</a>" +
        (p.repo ? '<a class="src" href="' + esc(p.repo) + '">' + ICON_SRC + "Source</a>" : "") + "</div></li>";
    }).join("");
    // Screenshots fade in once loaded; a missing one quietly removes its frame.
    grid.addEventListener("load", function (e) {
      if (e.target.tagName === "IMG") e.target.parentNode.classList.add("ready");
    }, true);
    grid.addEventListener("error", function (e) {
      if (e.target.tagName === "IMG") e.target.parentNode.remove();
    }, true);
    grid.addEventListener("animationend", function (e) {
      if (e.target.classList && e.target.classList.contains("card") && e.animationName === "rise") e.target.classList.add("on");
    });
  }

  function renderFilters() {
    var counts = {};
    projects.forEach(function (p) { (p.tags || []).forEach(function (t) { counts[t] = (counts[t] || 0) + 1; }); });
    var tags = Object.keys(counts).filter(function (t) { return counts[t] > 1; })
      .sort(function (a, b) { return counts[b] - counts[a] || a.localeCompare(b); });
    var nav = $("filters");
    if (!tags.length) { nav.remove(); return; }
    nav.innerHTML = ['<button type="button" class="chip" aria-pressed="true" data-tag="">everything</button>']
      .concat(tags.map(function (t) { return '<button type="button" class="chip" aria-pressed="false" data-tag="' + esc(t) + '">' + esc(t) + "</button>"; }))
      .join("");
    nav.addEventListener("click", function (e) {
      var b = e.target.closest(".chip");
      if (!b) return;
      var tag = b.getAttribute("data-tag");
      [].forEach.call(nav.children, function (c) { c.setAttribute("aria-pressed", c === b ? "true" : "false"); });
      var n = 0;
      [].forEach.call(grid.children, function (card) {
        var show = !tag || card.getAttribute("data-tags").split("|").indexOf(tag) >= 0;
        var was = !card.hidden;
        card.hidden = !show;
        if (show && !was) {
          card.classList.remove("on");
          card.style.setProperty("--d", (n * 0.05).toFixed(2) + "s");
          card.style.animation = "none"; void card.offsetWidth; card.style.animation = "";
        }
        if (show) n++;
      });
    });
  }

  /* ---------- Steam Workshop box ----------
     Numbers come from steam-stats.js, which a daily workflow rewrites.
     Each mod is a star, and the more subscribers it has the bigger it shines. */
  function renderSteam() {
    var s = window.STEAM, box = $("steam");
    if (!s || !s.mods || !s.mods.length) return;
    var num = function (n) { return n.toLocaleString("en-US"); };
    var top = Math.sqrt(s.mods[0].subs) || 1;
    var day = new Date(s.updated + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
    box.innerHTML =
      '<h2 class="steam-total"><span class="sr">' + num(s.total) + " Steam Workshop subscribers</span>" +
      '<span aria-hidden="true">' + lettering(num(s.total), { seed: hash("steam"), jitter: 0.12 }) + "</span></h2>" +
      '<p class="steam-label" aria-hidden="true">Steam mod subscribers</p>' +
      '<p class="steam-made">Mostly handmade, with a little AI help on some newer updates.</p>' +
      '<ul class="steam-list" tabindex="0" aria-label="Subscribers per mod">' + s.mods.map(function (m) {
        var size = (3 + 11 * Math.sqrt(m.subs) / top).toFixed(1);
        return '<li><a href="https://steamcommunity.com/sharedfiles/filedetails/?id=' + esc(m.id) + '">' +
          '<i style="--s:' + size + 'px"></i><span class="steam-name">' + esc(m.name) + "</span><b>" + num(m.subs) + "</b></a></li>";
      }).join("") + "</ul>" +
      '<p class="steam-foot"><a href="' + esc(s.profile) + '">' + s.mods.length + " mods on Steam</a><span>" + day + "</span></p>";
    box.hidden = false;
  }

  /* ---------- Playful bits ---------- */
  var fx = $("fx");

  function shootingStar() {
    if (!doc.hidden) {
      var s = doc.createElement("span"), r = Math.random;
      s.className = "comet-streak";
      s.style.left = (r() * 70) + "%";
      s.style.top = (r() * 45) + "%";
      s.style.setProperty("--r", (15 + r() * 30).toFixed(0) + "deg");
      s.style.setProperty("--len", (260 + r() * 420).toFixed(0) + "px");
      fx.appendChild(s);
      setTimeout(function () { s.remove(); }, 1300);
    }
    setTimeout(shootingStar, 7000 + Math.random() * 11000);
  }

  function sparks(x, y) {
    var cols = ["var(--a1)", "var(--a2)", "var(--txt)"], frag = doc.createDocumentFragment();
    for (var i = 0; i < 9; i++) {
      var a = (i / 9) * 6.283 + Math.random() * 0.5, d = 24 + Math.random() * 40, s = doc.createElement("span");
      s.className = "spark";
      s.style.left = x + "px"; s.style.top = y + "px";
      s.style.setProperty("--x", (Math.cos(a) * d).toFixed(0) + "px");
      s.style.setProperty("--y", (Math.sin(a) * d).toFixed(0) + "px");
      s.style.setProperty("--c", cols[i % 3]);
      frag.appendChild(s);
    }
    fx.appendChild(frag);
    setTimeout(function () { while (fx.querySelector(".spark")) fx.querySelector(".spark").remove(); }, 900);
  }

  function parallax() {
    var layers = [].slice.call(doc.querySelectorAll(".parallax")), pending = false, px = 0, py = 0;
    addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse") return;
      px = e.clientX / innerWidth - 0.5; py = e.clientY / innerHeight - 0.5;
      if (pending) return;
      pending = true;
      requestAnimationFrame(function () {
        pending = false;
        layers.forEach(function (l) {
          var d = +l.getAttribute("data-depth");
          l.style.transform = "translate3d(" + (-px * d).toFixed(1) + "px," + (-py * d).toFixed(1) + "px,0)";
        });
      });
    }, { passive: true });
  }

  /* ---------- Start ---------- */
  $("title").innerHTML = lettering($("title").getAttribute("data-text"), { seed: skySeed, jitter: 0.22 });
  drawSky();
  markSwitcher();
  renderSteam();
  renderProjects();
  renderFilters();

  $("reshuffle").addEventListener("click", function () {
    var rc = this.getBoundingClientRect();
    skySeed = 1 + Math.floor(Math.random() * 99999);
    $("skyNum").textContent = skySeed;
    paintStars($("starsFar"), starTile(skySeed, 240, 0.35, 0.9, false));
    paintStars($("starsNear"), starTile(skySeed + 1, 48, 0.7, 1.6, true));
    twinkles(skySeed);
    $("title").innerHTML = lettering($("title").getAttribute("data-text"), { seed: skySeed, jitter: 0.22 });
    ripple(rc.left + rc.width / 2, rc.top + rc.height / 2);
    sweepSky(rc.left + rc.width / 2, rc.top + rc.height / 2);
  });

  var rt;
  addEventListener("resize", function () {
    clearTimeout(rt);
    rt = setTimeout(function () { if (!wipe) drawNebula(neb, THEMES[theme]); markSwitcher(); }, 200);
  });

  if (!reduced) {
    parallax();
    setTimeout(shootingStar, 3000);
    doc.addEventListener("pointerdown", function (e) {
      if (e.target.closest("a, button, input, .card")) return;
      sparks(e.clientX, e.clientY);
    });
  }
})();
