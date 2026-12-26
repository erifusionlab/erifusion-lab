/* ERIFUSION LAB — home hero slideshow.
   Illustrated scenes (drawn in SVG, no photos), counter,
   progress segments, pause/play, arrows, keyboard and swipe. */
(function () {
  "use strict";
  var hx = document.getElementById("hx");
  if (!hx) return;
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var DUR = 7000;

  /* ---------- real photos and videos ----------
     Videos load only when their slide is shown. Small screens get a light upright
     version where there is one (data-src-sm), otherwise the photo. Never on
     data-saver connections or for "reduce motion" users (they see the photo). */
  var slides = [].slice.call(hx.querySelectorAll(".hx-slide"));
  var conn = navigator.connection || {};
  var noVideo = reduce || conn.saveData || /2g/.test(conn.effectiveType || "");
  var small = window.matchMedia && matchMedia("(max-width: 760px)").matches;
  function media(s, on) {
    var v = s.querySelector("video.hx-media");
    if (!v) return;
    var src = small ? v.dataset.srcSm : v.dataset.src;
    if (on && !noVideo && src) {
      if (!v.src) { v.src = src; v.load(); }
      v.muted = true;
      var p = v.play(); if (p && p.catch) p.catch(function () { /* autoplay blocked: poster stays */ });
    } else if (!v.paused) v.pause();
  }
  /* decode every slide photo up front so a slide never appears empty */
  slides.forEach(function (s) { var im = s.querySelector("img.hx-media"); if (im && im.decode) im.decode().catch(function () { /* ignore */ }); });
  if (window.matchMedia && matchMedia("(max-width: 760px)").matches) {
    slides.forEach(function (s) { var v = s.querySelector("video.hx-media"); if (v && v.dataset.posterSm) v.poster = v.dataset.posterSm; });
  }
  var n = slides.length, cur = 0, timer = null, paused = reduce;
  var count = hx.querySelector(".hx-count b"), total = hx.querySelector(".hx-count span");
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
      media(s, on && !paused);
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
    schedule();
    if (user) live.textContent = "Slide " + (cur + 1) + " of " + n;
  }
  function schedule() { clearTimeout(timer); if (!paused) timer = setTimeout(function () { go(cur + 1); }, DUR); }
  function setPaused(p) {
    paused = p; hx.classList.toggle("paused", p);
    pauseBtn.setAttribute("aria-label", p ? "Play slideshow" : "Pause slideshow");
    pauseBtn.innerHTML = p ? '<i class="fa-solid fa-play"></i>' : '<i class="fa-solid fa-pause"></i>';
    if (p) { clearTimeout(timer); media(slides[cur], false); } else go(cur);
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
