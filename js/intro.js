/* ERIFUSION LAB — logo intro on the home page.
   Plays once per browser session, never for "reduce motion" users,
   and can be skipped with a click, a tap or any key. Loaded right after
   the intro markup (not deferred) so a repeat visit never flashes it. */
(function () {
  "use strict";
  var el = document.getElementById("efIntro");
  if (!el) return;
  var root = document.documentElement;
  var seen = false;
  try { seen = sessionStorage.getItem("ef.intro") === "1"; } catch (e) { seen = false; }
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (seen || reduce) { el.parentNode.removeChild(el); return; }
  try { sessionStorage.setItem("ef.intro", "1"); } catch (e) { /* private mode */ }
  root.classList.add("ef-intro-on");
  var done = false, timer;
  function end() {
    if (done) return;
    done = true;
    clearTimeout(timer);
    removeEventListener("keydown", end);
    el.classList.add("out");
    root.classList.remove("ef-intro-on");
    try { document.dispatchEvent(new Event("ef:intro-done")); } catch (e) { /* old browser */ }
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 800);
  }
  el.addEventListener("click", end);
  el.addEventListener("touchstart", end, { passive: true });
  addEventListener("keydown", end);
  timer = setTimeout(end, 3100);
})();
