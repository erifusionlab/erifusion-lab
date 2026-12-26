/* ==========================================================
   ERIFUSION LAB (EF) — Home marketplace: search, promo carousel,
   featured listings, shop-by-need and category rail
   ========================================================== */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const EF = window.EF, esc = EF.esc;
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const GROUPS = window.EF_SERVICE_GROUPS || [];
  const slug = (s) => "p-" + s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

  /* ---------- Hero search (uses the shared site-wide index: js/search.js) ---------- */
  if ($("#mkSearch")) {
  const form = $("#mkSearch"), input = $("#mkQuery"), box = $("#mkResults");
  let results = [], active = -1;
  const search = (q) => EF.search(q, 7);
  const hl = (text, q) => EF.highlight(text, q);
  function render() {
    const q = input.value.trim();
    results = search(q); active = -1;
    if (!q) { box.hidden = true; input.setAttribute("aria-expanded", "false"); return; }
    box.innerHTML = (results.length
      ? results.map((r, i) => `<a class="mk-res" role="option" id="mkr${i}" ${r.chat ? 'href="#" data-open-chat' : `href="${r.href}"`}><i class="fa-solid ${r.icon}"></i><span><b>${hl(r.t, q)}</b><small>${esc(r.sub || "")}</small></span><em>${esc(r.type)}</em></a>`).join("")
      : `<p class="mk-none">No exact match for “${esc(q)}”.</p>`)
      + `<a class="mk-res mk-custom" href="support.html"><i class="fa-solid fa-paper-plane"></i><span><b>Ask us about “${esc(q)}”</b><small>Send a short message and we will reply</small></span></a>`;
    box.hidden = false; input.setAttribute("aria-expanded", "true");
  }
  function setActive(i) {
    const items = $$(".mk-res", box);
    if (!items.length) return;
    active = (i + items.length) % items.length;
    items.forEach((el, k) => el.classList.toggle("on", k === active));
    items[active].scrollIntoView({ block: "nearest" });
  }
  input.addEventListener("input", render);
  input.addEventListener("focus", () => { if (input.value.trim()) render(); });
  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setActive(active + 1); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive(active - 1); }
    else if (e.key === "Escape") { box.hidden = true; }
  });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const items = $$(".mk-res", box);
    if (box.hidden) render();
    const target = $$(".mk-res", box)[active >= 0 ? active : 0] || items[0];
    if (target) location.href = target.getAttribute("href");
  });
  document.addEventListener("click", (e) => { if (!e.target.closest("#mkSearch")) box.hidden = true; });
  $$(".mk-popular [data-q]").forEach((b) => b.addEventListener("click", () => { input.value = b.dataset.q; input.focus(); render(); }));
  }

  /* ---------- Promo carousel ---------- */
  const PROMOS = window.EF_PROMOS || [];
  const track = $("#promoTrack"), dots = $("#promoDots");
  if (track && dots) {
  track.innerHTML = PROMOS.map((p, i) => `
    <article class="promo-slide tone-${p.tone}" role="group" aria-roledescription="slide" aria-label="${i + 1} of ${PROMOS.length}">
      <div class="promo-copy">
        <span class="promo-eyebrow">${esc(p.eyebrow)}</span>
        <h2>${esc(p.t)}</h2>
        <p>${esc(p.d)}</p>
        <div class="promo-chips">${p.chips.map((c) => `<span>${esc(c)}</span>`).join("")}</div>
        <a class="btn promo-btn" href="${p.href}">${esc(p.cta)} <i class="fa-solid fa-arrow-right"></i></a>
      </div>
      <div class="promo-art" aria-hidden="true"><span class="ring r1"></span><span class="ring r2"></span>${p.img ? `<img src="${p.img}" alt="" width="120" height="120" />` : `<i class="fa-solid ${p.icon}"></i>`}</div>
    </article>`).join("");
  dots.innerHTML = PROMOS.map((_, i) => `<button type="button" role="tab" aria-label="Show offer ${i + 1}" data-i="${i}"></button>`).join("");
  let cur = 0, timer = null;
  function go(i) {
    cur = (i + PROMOS.length) % PROMOS.length;
    track.style.transform = `translateX(-${cur * 100}%)`;
    $$("button", dots).forEach((d, k) => d.setAttribute("aria-selected", k === cur));
    $$(".promo-slide", track).forEach((s, k) => { s.setAttribute("aria-hidden", k !== cur); $$("a", s).forEach((a) => { a.tabIndex = k === cur ? 0 : -1; }); });
  }
  const play = () => { if (!reduceMotion) { clearInterval(timer); timer = setInterval(() => go(cur + 1), 6000); } };
  const stop = () => clearInterval(timer);
  $("#promoNext").addEventListener("click", () => { go(cur + 1); play(); });
  $("#promoPrev").addEventListener("click", () => { go(cur - 1); play(); });
  dots.addEventListener("click", (e) => { const b = e.target.closest("[data-i]"); if (b) { go(+b.dataset.i); play(); } });
  const promo = $("#promo");
  promo.addEventListener("mouseenter", stop); promo.addEventListener("mouseleave", play);
  promo.addEventListener("focusin", stop); promo.addEventListener("focusout", play);
  let sx = null;
  promo.addEventListener("touchstart", (e) => { sx = e.touches[0].clientX; }, { passive: true });
  promo.addEventListener("touchend", (e) => { if (sx === null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 40) { go(cur + (dx < 0 ? 1 : -1)); play(); } sx = null; });
  go(0); play();
  }

  /* ---------- Areas of expertise ---------- */
  const xb = $("#expertise");
  if (xb) xb.innerHTML = (window.EF_EXPERTISE || []).map((x) =>
    `<a class="xp" href="${x.href}"><span><i class="fa-solid ${x.icon}"></i></span><div><b>${esc(x.t)}</b><small>${esc(x.d)}</small></div></a>`).join("");

  /* ---------- Shop by need ---------- */
  if ($("#needGrid")) $("#needGrid").innerHTML = (window.EF_NEEDS || []).map((n) =>
    `<a class="need reveal" href="${n.href}"><i class="fa-solid ${n.icon}"></i><b>${esc(n.t)}</b><small>${esc(n.d)}</small><span class="need-go"><i class="fa-solid fa-arrow-right"></i></span></a>`).join("");

  /* ---------- Featured listings ---------- */
  const LIST = window.EF_LISTINGS || [];
  const kindLabel = { service: "Service", product: "Product", training: "Training" };
  let kind = "all", showAll = false;
  function renderListings() {
    const list = LIST.filter((l) => kind === "all" || l.kind === kind);
    const more = $("#listMore");
    more.hidden = showAll || list.length <= 8;
    more.innerHTML = `<i class="fa-solid fa-chevron-down"></i> Show ${list.length - 8} more offers`;
    $("#listingGrid").innerHTML = list.slice(0, showAll ? list.length : 8).map((l) => {
      const on = EF.has(l.add);
      return `<article class="lst tone-${l.tone}">
        <div class="lst-media"><span class="lst-kind">${kindLabel[l.kind]}</span><i class="fa-solid ${l.icon}"></i></div>
        <div class="lst-body">
          <span class="lst-tag">${esc(l.tag)}</span>
          <h3>${esc(l.t)}</h3>
          <p>${esc(l.d)}</p>
          <div class="lst-meta"><span><i class="fa-solid fa-location-dot"></i>${esc(l.mode)}</span><span><i class="fa-solid fa-tag"></i>Price on quote</span></div>
          <div class="lst-actions">
            <a class="btn btn-primary btn-sm" href="${l.href}" data-add="${esc(l.add)}" data-go="${l.href}">${esc(l.cta)}</a>
            <button type="button" class="lst-save" data-save="${esc(l.add)}" aria-pressed="${on}" aria-label="${on ? "Remove from" : "Add to"} request" title="${on ? "In your request" : "Add to request"}"><i class="fa-solid ${on ? "fa-check" : "fa-cart-plus"}"></i></button>
          </div>
        </div>
      </article>`;
    }).join("");
  }
  if ($("#listingGrid")) {
  $("#mkTabs").addEventListener("click", (e) => {
    const b = e.target.closest("[data-kind]"); if (!b) return;
    kind = b.dataset.kind; showAll = false;
    $$("#mkTabs button").forEach((x) => x.setAttribute("aria-selected", x === b));
    renderListings();
  });
  $("#listingGrid").addEventListener("click", (e) => { const b = e.target.closest("[data-save]"); if (b) EF.toggle(b.dataset.save); });
  $("#listMore").addEventListener("click", () => { showAll = true; renderListings(); });
  EF.onCart(renderListings);
  renderListings();
  }

  /* ---------- Category rail ---------- */
  if ($("#catRail")) $("#catRail").innerHTML = GROUPS.map((g) =>
    `<a class="rail-item reveal" href="${window.EF_GROUP_HREF(g)}"><span><i class="fa-solid ${g.icon}"></i></span><b>${esc(g.name)}</b><small>${g.items.length} services</small></a>`).join("");

  /* re-run reveal for injected content */
  const io = new IntersectionObserver((ents) => ents.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } }), { threshold: 0.1 });
  $$(".reveal:not(.in)").forEach((el) => io.observe(el));
})();
