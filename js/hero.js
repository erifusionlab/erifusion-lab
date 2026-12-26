/* ERIFUSION LAB — home hero slideshow.
   Illustrated scenes (drawn in SVG, no photos), counter, captions,
   progress segments, pause/play, arrows, keyboard and swipe. */
(function () {
  "use strict";
  var hx = document.getElementById("hx");
  if (!hx) return;
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var DUR = 7000;

  /* ---------- shared drawing helpers ---------- */
  function stars(n, w, h, seed) {
    var s = "", x = seed || 7;
    for (var i = 0; i < n; i++) {
      x = (x * 9301 + 49297) % 233280; var px = (x / 233280) * w;
      x = (x * 9301 + 49297) % 233280; var py = (x / 233280) * h;
      x = (x * 9301 + 49297) % 233280; var r = 0.8 + (x / 233280) * 1.6;
      s += '<circle class="hx-twinkle" cx="' + px.toFixed(0) + '" cy="' + py.toFixed(0) + '" r="' + r.toFixed(1) + '" fill="#fff"/>';
    }
    return s;
  }
  function hut(x, y, s, lit) {
    var w = 70 * s, h = 46 * s;
    return '<g>' +
      '<rect x="' + (x - w / 2) + '" y="' + (y - h) + '" width="' + w + '" height="' + h + '" fill="#0d2452"/>' +
      '<path d="M' + (x - w / 2 - 12 * s) + ' ' + (y - h + 2) + ' L' + x + ' ' + (y - h - 46 * s) + ' L' + (x + w / 2 + 12 * s) + ' ' + (y - h + 2) + 'Z" fill="#3a2c17"/>' +
      '<path d="M' + (x - w / 2 - 12 * s) + ' ' + (y - h + 2) + ' L' + x + ' ' + (y - h - 46 * s) + ' L' + x + ' ' + (y - h + 2) + 'Z" fill="#4a3920"/>' +
      (lit ? '<rect class="hx-glow" x="' + (x - 9 * s) + '" y="' + (y - h + 12 * s) + '" width="' + 18 * s + '" height="' + 16 * s + '" rx="2" fill="#ffd25a"/>' +
             '<circle cx="' + x + '" cy="' + (y - h + 20 * s) + '" r="' + 26 * s + '" fill="url(#gWin)"/>' : '') +
      '<rect x="' + (x + w / 2 - 22 * s) + '" y="' + (y - 30 * s) + '" width="' + 14 * s + '" height="' + 30 * s + '" fill="#081a3d"/>' +
      '</g>';
  }
  function panelRow(x, y, n, w, h) {
    var s = "";
    for (var i = 0; i < n; i++) {
      var px = x + i * (w + 6);
      s += '<g><path d="M' + px + ' ' + y + ' l' + w + ' 0 l' + (-14) + ' ' + h + ' l' + (-w) + ' 0Z" fill="url(#gPv)" stroke="#7fa8f0" stroke-width="1.2"/>' +
        '<path d="M' + (px + w / 3) + ' ' + y + ' l-5 ' + h + 'M' + (px + 2 * w / 3) + ' ' + y + ' l-9 ' + h + 'M' + (px - 7) + ' ' + (y + h / 2) + ' l' + w + ' 0" stroke="#7fa8f0" stroke-width=".8" opacity=".7"/>' +
        '<path d="M' + (px + w / 2 - 7) + ' ' + (y + h) + ' l0 ' + 22 + '" stroke="#5b6b86" stroke-width="3"/></g>';
    }
    return s;
  }
  function pole(x, y, h) {
    return '<path d="M' + x + ' ' + y + ' l0 ' + (-h) + ' M' + (x - 16) + ' ' + (y - h + 8) + ' l32 0" stroke="#22365f" stroke-width="5" stroke-linecap="round"/>';
  }
  var DEFS = '<defs>' +
    '<linearGradient id="gPv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2d63c4"/><stop offset="1" stop-color="#143a83"/></linearGradient>' +
    '<radialGradient id="gWin"><stop offset="0" stop-color="#ffd25a" stop-opacity=".45"/><stop offset="1" stop-color="#ffd25a" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="gSun"><stop offset="0" stop-color="#ffe08a"/><stop offset=".55" stop-color="#f5b301"/><stop offset="1" stop-color="#f5b301" stop-opacity="0"/></radialGradient>' +
    '</defs>';

  /* ---------- the five scenes ---------- */
  var SCENES = {
    /* 1. Integrated hub: dusk landscape — solar, wind, mini-grid and homes connected */
    hub: function () {
      return '<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' + DEFS +
        '<linearGradient id="g1Sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#05163a"/><stop offset=".45" stop-color="#0f3170"/><stop offset=".72" stop-color="#3c4f86"/><stop offset=".9" stop-color="#c98a35"/></linearGradient>' +
        '<rect width="1600" height="900" fill="url(#g1Sky)"/>' + stars(40, 1600, 330, 3) +
        '<circle cx="1190" cy="640" r="230" fill="url(#gSun)" opacity=".55"/><circle cx="1190" cy="640" r="74" fill="#ffd25a"/>' +
        '<path d="M0 660 C220 600 420 640 640 610 C860 580 1060 640 1280 600 C1420 575 1520 600 1600 590 L1600 900 L0 900Z" fill="#14306a"/>' +
        '<path d="M0 720 C260 680 520 720 800 690 C1080 660 1300 710 1600 680 L1600 900 L0 900Z" fill="#0b2254"/>' +
        /* wind turbine */
        '<path d="M1452 690 L1460 690 L1458 410 L1454 410Z" fill="#c9d3e6"/>' +
        '<g class="hx-spin"><circle cx="1456" cy="410" r="120" fill="none"/><path d="M1456 410 L1450 300 L1462 300Z M1456 410 L1556 462 L1550 472Z M1456 410 L1362 470 L1356 460Z" fill="#e6ecf6"/><circle cx="1456" cy="410" r="8" fill="#fff"/></g>' +
        /* mini-grid line with energy flow */
        pole(980, 690, 120) + pole(1150, 680, 120) + pole(1320, 690, 120) +
        '<path d="M980 578 Q1065 610 1150 568 Q1235 610 1320 578" fill="none" stroke="#2c4373" stroke-width="2.5"/>' +
        '<path class="hx-flow" d="M980 578 Q1065 610 1150 568 Q1235 610 1320 578" fill="none" stroke="#ffd25a" stroke-width="3" stroke-linecap="round"/>' +
        hut(900, 712, 1, true) + hut(1060, 704, .9, true) + hut(1240, 712, 1.05, true) +
        /* solar array in front */
        '<path d="M0 790 C300 760 700 790 1000 770 C1250 755 1450 780 1600 770 L1600 900 L0 900Z" fill="#071a40"/>' +
        panelRow(820, 760, 6, 92, 44) +
        '</svg>';
    },
    /* 2. Solar + battery for homes and businesses */
    solar: function () {
      return '<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' + DEFS +
        '<linearGradient id="g2Sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#082457"/><stop offset=".6" stop-color="#1a4a98"/><stop offset="1" stop-color="#2f66b8"/></linearGradient>' +
        '<rect width="1600" height="900" fill="url(#g2Sky)"/>' +
        '<g class="hx-rays" opacity=".18"><path d="M1380 170 L1600 120 L1600 220Z M1380 170 L1500 -40 L1580 10Z M1380 170 L1260 -40 L1340 -60Z M1380 170 L1600 330 L1560 400Z M1380 170 L1160 40 L1140 120Z" fill="#ffd25a"/></g>' +
        '<circle cx="1380" cy="170" r="170" fill="url(#gSun)" opacity=".7"/><circle cx="1380" cy="170" r="62" fill="#ffd25a"/>' +
        '<path d="M0 720 C300 690 700 720 1000 700 C1250 685 1450 705 1600 695 L1600 900 L0 900Z" fill="#0b2254"/>' +
        /* shop */
        '<rect x="840" y="470" width="360" height="250" fill="#1d3b72"/><rect x="840" y="470" width="360" height="26" fill="#f5b301"/>' +
        '<path d="M822 470 L1218 470 L1180 360 L860 360Z" fill="#132c5c"/>' + panelRow(880, 372, 4, 74, 34) +
        '<rect x="880" y="530" width="170" height="190" fill="#0a1f4a"/><path d="M880 552 h170 M880 574 h170 M880 596 h170 M880 618 h170 M880 640 h170" stroke="#1d3b72" stroke-width="3"/>' +
        '<rect class="hx-glow" x="1080" y="540" width="90" height="70" rx="4" fill="#ffd25a" opacity=".85"/>' +
        /* battery cabinet with charging bars */
        '<rect x="1222" y="560" width="88" height="160" rx="10" fill="#e6ecf6"/><rect x="1236" y="578" width="60" height="124" rx="5" fill="#0a1f4a"/>' +
        '<rect class="hx-fillbar" x="1244" y="672" width="44" height="22" rx="3" fill="#2fbf71"/><rect class="hx-fillbar" x="1244" y="644" width="44" height="22" rx="3" fill="#2fbf71"/><rect class="hx-fillbar" x="1244" y="616" width="44" height="22" rx="3" fill="#2fbf71"/><rect class="hx-fillbar" x="1244" y="588" width="44" height="22" rx="3" fill="#f5b301"/>' +
        '<path class="hx-flow" d="M1190 420 C1250 430 1266 480 1266 560" fill="none" stroke="#ffd25a" stroke-width="3" stroke-linecap="round"/>' +
        /* house */
        '<rect x="1360" y="560" width="200" height="160" fill="#1d3b72"/><path d="M1340 566 L1460 470 L1580 566Z" fill="#132c5c"/>' + panelRow(1400, 505, 2, 56, 26) +
        '<rect class="hx-glow" x="1390" y="600" width="46" height="40" rx="3" fill="#ffd25a"/><rect x="1480" y="626" width="40" height="94" fill="#0a1f4a"/>' +
        '<path d="M0 800 C400 780 900 800 1600 785 L1600 900 L0 900Z" fill="#071a40"/>' +
        '</svg>';
    },
    /* 3. Mini-grids and energy access: a village lit at night */
    grid: function () {
      var lights = "";
      for (var i = 0; i < 14; i++) { var t = i / 13; lights += '<circle class="hx-twinkle" cx="' + (760 + t * 760).toFixed(0) + '" cy="' + (540 + Math.sin(t * Math.PI * 3) * 18).toFixed(0) + '" r="4" fill="#ffd25a"/>'; }
      return '<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' + DEFS +
        '<linearGradient id="g3Sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#020b24"/><stop offset=".7" stop-color="#0a2052"/><stop offset="1" stop-color="#173a7a"/></linearGradient>' +
        '<rect width="1600" height="900" fill="url(#g3Sky)"/>' + stars(90, 1600, 460, 11) +
        '<circle cx="1440" cy="140" r="44" fill="#f3f0dc"/><circle cx="1462" cy="128" r="40" fill="#061536"/>' +
        '<path d="M0 640 C300 610 600 650 900 620 C1150 598 1400 630 1600 615 L1600 900 L0 900Z" fill="#0c2352"/>' +
        /* power station + small solar farm */
        panelRow(700, 600, 4, 70, 32) +
        '<rect x="1000" y="580" width="150" height="80" rx="6" fill="#e6ecf6"/><rect x="1000" y="580" width="150" height="14" fill="#f5b301"/><path d="M1080 604 l-16 26 h14 l-8 22 l24 -30 h-14 l8 -18Z" fill="#00163f"/>' +
        /* wires with lights and energy flow */
        pole(1180, 690, 140) + pole(1360, 700, 140) + pole(1530, 690, 140) +
        '<path d="M760 548 Q970 600 1180 558 Q1270 590 1360 566 Q1445 592 1530 558" fill="none" stroke="#2c4373" stroke-width="2.5"/>' +
        '<path class="hx-flow" d="M1150 620 Q1165 590 1180 558 Q1270 590 1360 566 Q1445 592 1530 558" fill="none" stroke="#ffd25a" stroke-width="3" stroke-linecap="round"/>' + lights +
        hut(1230, 720, 1, true) + hut(1400, 728, 1.1, true) + hut(1540, 716, .85, true) + hut(1110, 728, .8, true) +
        '<path d="M0 780 C400 760 900 790 1600 770 L1600 900 L0 900Z" fill="#061536"/>' +
        '</svg>';
    },
    /* 4. Clean cooking: improved stove and electric cooking */
    cook: function () {
      return '<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' + DEFS +
        '<linearGradient id="g4Sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#071a40"/><stop offset="1" stop-color="#16346f"/></linearGradient>' +
        '<rect width="1600" height="900" fill="url(#g4Sky)"/>' +
        '<circle cx="1080" cy="560" r="300" fill="url(#gSun)" opacity=".28"/>' +
        /* tree kept standing */
        '<rect x="1440" y="430" width="26" height="290" fill="#3a2c17"/><circle cx="1452" cy="400" r="110" fill="#1f6b4a"/><circle cx="1390" cy="450" r="70" fill="#25805a"/><circle cx="1515" cy="455" r="72" fill="#1c5f42"/>' +
        '<path d="M0 720 L1600 720 L1600 900 L0 900Z" fill="#0b2254"/><path d="M760 720 h620" stroke="#2a4a86" stroke-width="4"/>' +
        /* improved cookstove with pot and steam */
        '<rect x="930" y="560" width="190" height="160" rx="18" fill="#c9d3e6"/><rect x="930" y="600" width="190" height="20" fill="#9aa8c2"/>' +
        '<path class="hx-glow" d="M990 700 q35 -60 70 0Z" fill="#f5b301"/><rect x="975" y="660" width="100" height="56" rx="8" fill="#1d2b49"/><path class="hx-glow" d="M1000 712 q25 -46 50 0Z" fill="#ffb020"/>' +
        '<rect x="910" y="470" width="230" height="96" rx="14" fill="#2b3f66"/><ellipse cx="1025" cy="470" rx="115" ry="18" fill="#3b5280"/><rect x="890" y="490" width="26" height="12" rx="6" fill="#2b3f66"/><rect x="1134" y="490" width="26" height="12" rx="6" fill="#2b3f66"/>' +
        '<path class="hx-steam" d="M990 448 c-20 -30 20 -50 0 -80" stroke="#e6ecf6" stroke-width="6" fill="none" stroke-linecap="round"/>' +
        '<path class="hx-steam s2" d="M1030 448 c-20 -30 20 -50 0 -80" stroke="#e6ecf6" stroke-width="6" fill="none" stroke-linecap="round"/>' +
        '<path class="hx-steam s3" d="M1070 448 c-20 -30 20 -50 0 -80" stroke="#e6ecf6" stroke-width="6" fill="none" stroke-linecap="round"/>' +
        /* electric pressure cooker powered by solar battery */
        '<rect x="1210" y="590" width="130" height="130" rx="26" fill="#e6ecf6"/><ellipse cx="1275" cy="590" rx="70" ry="16" fill="#c9d3e6"/><rect x="1250" y="560" width="50" height="18" rx="6" fill="#9aa8c2"/><circle class="hx-glow" cx="1275" cy="660" r="9" fill="#2fbf71"/>' +
        '<path class="hx-flow" d="M1340 680 C1380 690 1390 720 1420 720" fill="none" stroke="#ffd25a" stroke-width="3" stroke-linecap="round"/>' +
        '</svg>';
    },
    /* 5. Smart energy: IntelliGrid-style forecast and advice */
    data: function () {
      var grid = "";
      for (var i = 0; i < 17; i++) grid += '<path d="M' + (i * 100) + ' 0 V900" stroke="#ffffff" stroke-opacity=".04"/>';
      for (var j = 0; j < 10; j++) grid += '<path d="M0 ' + (j * 100) + ' H1600" stroke="#ffffff" stroke-opacity=".04"/>';
      return '<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' + DEFS +
        '<linearGradient id="g5Bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#061a44"/><stop offset="1" stop-color="#0d3478"/></linearGradient>' +
        '<linearGradient id="g5Pv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f5b301" stop-opacity=".55"/><stop offset="1" stop-color="#f5b301" stop-opacity="0"/></linearGradient>' +
        '<rect width="1600" height="900" fill="url(#g5Bg)"/>' + grid +
        /* dashboard panel */
        '<rect x="820" y="150" width="660" height="470" rx="22" fill="#0e2a5e" stroke="#2f5fae" stroke-width="2"/>' +
        '<circle cx="852" cy="180" r="6" fill="#ff6b6b"/><circle cx="872" cy="180" r="6" fill="#f5b301"/><circle cx="892" cy="180" r="6" fill="#2fbf71"/>' +
        '<path d="M860 520 H1240" stroke="#2f5fae" stroke-width="2"/>' +
        '<path d="M860 520 C930 520 960 300 1050 290 C1140 300 1170 520 1240 520Z" fill="url(#g5Pv)"/>' +
        '<path class="hx-draw" d="M860 520 C930 520 960 300 1050 290 C1140 300 1170 520 1240 520" fill="none" stroke="#f5b301" stroke-width="4"/>' +
        '<path class="hx-draw" d="M860 430 C920 400 960 470 1010 450 C1070 420 1110 460 1160 380 C1190 340 1220 360 1240 400" fill="none" stroke="#7fb4ff" stroke-width="3" stroke-dasharray="1400"/>' +
        '<path d="M1080 300 C1100 330 1140 360 1150 420" fill="none" stroke="#f5b301" stroke-width="2" stroke-dasharray="6 8" opacity=".7"/>' +
        /* battery gauge */
        '<circle cx="1360" cy="320" r="70" fill="none" stroke="#1d3b72" stroke-width="16"/>' +
        '<circle class="hx-draw" cx="1360" cy="320" r="70" fill="none" stroke="#2fbf71" stroke-width="16" stroke-linecap="round" transform="rotate(-90 1360 320)" style="stroke-dasharray:440;stroke-dashoffset:440"/>' +
        '<rect x="1318" y="300" width="84" height="40" rx="8" fill="none" stroke="#c9d3e6" stroke-width="4"/><rect x="1402" y="312" width="8" height="16" rx="2" fill="#c9d3e6"/><rect x="1326" y="308" width="52" height="24" rx="3" fill="#2fbf71"/>' +
        /* bars */
        '<rect class="hx-fillbar" x="1300" y="470" width="26" height="80" rx="4" fill="#7fb4ff"/><rect class="hx-fillbar" x="1340" y="440" width="26" height="110" rx="4" fill="#7fb4ff"/><rect class="hx-fillbar" x="1380" y="490" width="26" height="60" rx="4" fill="#f5b301"/><rect class="hx-fillbar" x="1420" y="420" width="26" height="130" rx="4" fill="#7fb4ff"/>' +
        /* site linked to the dashboard */
        '<path class="hx-flow" d="M1000 760 C1000 690 1050 660 1050 620" fill="none" stroke="#ffd25a" stroke-width="3" stroke-linecap="round"/>' +
        '<rect x="900" y="760" width="200" height="110" fill="#1d3b72"/><path d="M880 766 L1000 690 L1120 766Z" fill="#132c5c"/>' + panelRow(930, 716, 2, 56, 24) +
        '<rect class="hx-glow" x="930" y="790" width="40" height="34" rx="3" fill="#ffd25a"/>' +
        '</svg>';
    }
  };

  /* ---------- build ---------- */
  var slides = [].slice.call(hx.querySelectorAll(".hx-slide"));
  slides.forEach(function (s) {
    var art = s.querySelector(".hx-art"), f = SCENES[s.dataset.scene];
    if (art && f) art.innerHTML = f();
  });
  var n = slides.length, cur = 0, timer = null, paused = reduce;
  var count = hx.querySelector(".hx-count b"), total = hx.querySelector(".hx-count span"), cap = hx.querySelector(".hx-cap");
  var segs = hx.querySelector(".hx-segs"), pauseBtn = hx.querySelector("[data-hx=pause]");
  var pad = function (k) { return (k < 10 ? "0" : "") + k; };
  total.textContent = " / " + pad(n);
  segs.innerHTML = slides.map(function (s, i) { return '<button type="button" aria-label="Show slide ' + (i + 1) + ' of ' + n + '"><i></i></button>'; }).join("");
  var segBtns = [].slice.call(segs.children);
  hx.style.setProperty("--hx-dur", DUR / 1000 + "s");
  hx.classList.remove("hx-static");

  function go(i, user) {
    cur = (i + n) % n;
    slides.forEach(function (s, k) {
      var on = k === cur;
      s.classList.toggle("on", on);
      s.setAttribute("aria-hidden", on ? "false" : "true");
      [].forEach.call(s.querySelectorAll("a"), function (a) { a.tabIndex = on ? 0 : -1; });
    });
    segBtns.forEach(function (b, k) {
      b.classList.remove("on"); b.classList.toggle("done", k < cur);
      b.setAttribute("aria-current", k === cur ? "true" : "false");
    });
    void segBtns[cur].offsetWidth; // restart the progress animation
    segBtns[cur].classList.add("on");
    count.textContent = pad(cur + 1);
    cap.innerHTML = slides[cur].dataset.cap || "";
    schedule();
    if (user) live.textContent = "Slide " + (cur + 1) + " of " + n;
  }
  function schedule() { clearTimeout(timer); if (!paused) timer = setTimeout(function () { go(cur + 1); }, DUR); }
  function setPaused(p) {
    paused = p; hx.classList.toggle("paused", p);
    pauseBtn.setAttribute("aria-label", p ? "Play slideshow" : "Pause slideshow");
    pauseBtn.innerHTML = p ? '<i class="fa-solid fa-play"></i>' : '<i class="fa-solid fa-pause"></i>';
    if (p) clearTimeout(timer); else go(cur);
  }
  var live = document.createElement("p");
  live.className = "sr-only"; live.setAttribute("aria-live", "polite");
  live.style.cssText = "position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)";
  hx.appendChild(live);

  segs.addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) go(segBtns.indexOf(b), true); });
  hx.querySelector("[data-hx=prev]").addEventListener("click", function () { go(cur - 1, true); });
  hx.querySelector("[data-hx=next]").addEventListener("click", function () { go(cur + 1, true); });
  pauseBtn.addEventListener("click", function () { setPaused(!paused); });
  hx.addEventListener("keydown", function (e) {
    if (e.key === "ArrowRight") { go(cur + 1, true); e.preventDefault(); }
    if (e.key === "ArrowLeft") { go(cur - 1, true); e.preventDefault(); }
  });
  var sx = null;
  hx.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; }, { passive: true });
  hx.addEventListener("touchend", function (e) {
    if (sx === null) return; var dx = e.changedTouches[0].clientX - sx;
    if (Math.abs(dx) > 50) go(cur + (dx < 0 ? 1 : -1), true); sx = null;
  });
  /* pause while the visitor reads (hover/focus) or the tab is hidden */
  var hold = false;
  function holdOn() { if (!paused) { hold = true; clearTimeout(timer); hx.classList.add("paused"); } }
  function holdOff() { if (hold) { hold = false; hx.classList.remove("paused"); go(cur); } }
  hx.querySelector(".hx-slides").addEventListener("mouseenter", holdOn);
  hx.querySelector(".hx-slides").addEventListener("mouseleave", holdOff);
  hx.addEventListener("focusin", function (e) { if (!e.target.closest(".hx-bar")) holdOn(); });
  hx.addEventListener("focusout", holdOff);
  document.addEventListener("visibilitychange", function () { if (document.hidden) holdOn(); else holdOff(); });

  /* keep the hero exactly under the fixed header */
  function fit() {
    var nav = document.getElementById("nav");
    if (!nav || window.scrollY > 4) return;
    var bottom = nav.getBoundingClientRect().bottom, pad = parseFloat(getComputedStyle(document.body).paddingTop) || 0;
    hx.style.setProperty("--hx-top", Math.round(bottom - pad) + "px");
    hx.style.setProperty("--hx-off", Math.round(bottom) + "px");
  }
  addEventListener("resize", fit); setTimeout(fit, 0); setTimeout(fit, 400);

  /* start after the logo intro finishes (if it is showing) */
  function start() { go(0); if (paused) setPaused(true); }
  if (document.documentElement.classList.contains("ef-intro-on")) document.addEventListener("ef:intro-done", start, { once: true });
  else start();
})();
