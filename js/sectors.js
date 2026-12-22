/* ==========================================================
   ERIFUSION LAB (EF) — Shared blocks for the four sector pages
   [data-support-hub]            → technical support for every sector
   [data-sector-support="ai"]    → technical support for one sector
   [data-sector-training="ai"]   → courses & workshops for one sector
   [data-tracks]                 → Academy training tracks (training page)
   ========================================================== */
(() => {
  "use strict";
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const EF = window.EF, esc = EF.esc;
  const SUP = window.EF_SECTOR_SUPPORT || {};
  const SECT = window.EF_SECTORS || [];
  const ONLINE = window.EF_ONLINE_COURSES || [];
  const OSEC = window.EF_ONLINE_SECTOR || {};
  const WORK = window.EF_COURSES || [];
  const sName = (id) => (SECT.find((s) => s.id === id) || {}).name || id;
  const supHref = (id) => `support.html?sector=${id}&type=remote#supportForm`;

  /* ---------- Technical support ---------- */
  const supCard = (id, big) => {
    const x = SUP[id]; if (!x) return "";
    return `<article class="sup-card reveal${big ? " sup-big" : ""}">
      <div class="sup-top"><span class="cat-ico"><i class="fa-solid ${x.icon}"></i></span><div><p class="eyebrow">${esc(sName(id))}</p><h3>${esc(x.t)}</h3></div></div>
      <p>${esc(x.d)}</p>
      <ul class="ticks">${x.items.slice(0, 3).map((i) => `<li>${esc(i)}</li>`).join("")}</ul>
      <p class="sup-mode"><i class="fa-solid fa-headset"></i>${esc(x.mode)}</p>
      <a class="btn btn-primary btn-sm" href="${supHref(id)}"><i class="fa-solid fa-life-ring"></i> Get ${esc(sName(id).toLowerCase())} support</a>
    </article>`;
  };
  $$("[data-support-hub]").forEach((h) => { h.innerHTML = Object.keys(SUP).map((id) => supCard(id)).join(""); });
  $$("[data-sector-support]").forEach((h) => {
    const id = h.dataset.sectorSupport;
    const others = Object.keys(SUP).filter((k) => k !== id);
    h.innerHTML = `<div class="sup-wrap">${supCard(id, true)}
      <div class="sup-side reveal">
        <h4>How our support works</h4>
        <ol class="how">
          <li><div><b>Tell us the problem</b>Photos, error codes and model numbers help.</div></li>
          <li><div><b>Remote diagnosis first</b>Phone, video call or remote desktop.</div></li>
          <li><div><b>Fixed — or we visit</b>Workshop or on-site visit when needed.</div></li>
        </ol>
        <p class="sup-also">We also support: ${others.map((k) => `<a class="link" href="${supHref(k)}">${esc(sName(k))}</a>`).join(" · ")}</p>
      </div></div>`;
  });

  /* ---------- Training for one sector ---------- */
  $$("[data-sector-training]").forEach((h) => {
    const id = h.dataset.sectorTraining;
    const on = ONLINE.filter((c) => OSEC[c.id] === id);
    const ws = WORK.filter((c) => c.sector === id);
    h.innerHTML = `<div class="trn-grid">
      ${on.map((c) => `<a class="trn reveal" href="course.html?c=${esc(c.id)}"><i class="fa-solid ${c.icon}"></i><div><span class="trn-tag">Online · $${c.price}</span><b>${esc(c.title)}</b><small>${esc(c.level)} · ${c.hours} h · lesson 1 free</small></div></a>`).join("")}
      ${ws.map((c) => `<a class="trn reveal" href="support.html?sector=academy&type=training" data-add="Training: ${esc(c.n)}" data-go="support.html?sector=academy&type=training"><i class="${c.brand ? "fa-brands" : "fa-solid"} ${c.icon}"></i><div><span class="trn-tag">Workshop · ${esc(c.dur)}</span><b>${esc(c.n)}</b><small>${esc(c.lvl)} · online, in-person or on-site</small></div></a>`).join("")}
    </div>
    <p class="center trn-more"><a class="btn btn-ghost btn-sm" href="training.html#track-${id}">See the full ${esc(id === "ai" ? "AI & Technology" : id === "science" ? "Science & Engineering" : id)} training track <i class="fa-solid fa-arrow-right"></i></a></p>`;
  });

  /* ---------- Academy tracks (training page) ---------- */
  $$("[data-tracks]").forEach((h) => {
    const TR = window.EF_TRACKS || [];
    h.innerHTML = `<div class="trk-tabs" role="tablist">${TR.map((t, i) => `<button type="button" role="tab" aria-selected="${i === 0}" data-trk="${t.id}"><i class="fa-solid ${t.icon}"></i>${esc(t.t)}</button>`).join("")}</div>
      ${TR.map((t, i) => {
        const on = ONLINE.filter((c) => OSEC[c.id] === t.id), ws = WORK.filter((c) => c.sector === t.id);
        return `<div class="trk" id="track-${t.id}" role="tabpanel"${i ? " hidden" : ""}>
          <div class="trk-info">
            <span class="cat-ico"><i class="fa-solid ${t.icon}"></i></span>
            <h3>${esc(t.t)}</h3><p>${esc(t.d)}</p>
            <p class="svc-hint">You will be able to</p>
            <ul class="ticks">${t.outcomes.map((o) => `<li>${esc(o)}</li>`).join("")}</ul>
            <a class="btn btn-primary btn-sm" href="support.html?sector=academy&type=training" data-add="Training track: ${esc(t.t)}" data-go="support.html?sector=academy&type=training">Enrol or plan team training</a>
          </div>
          <div class="trk-list">
            ${on.length ? `<p class="svc-hint">Online courses — start today</p>${on.map((c) => `<a class="trn" href="course.html?c=${esc(c.id)}"><i class="fa-solid ${c.icon}"></i><div><span class="trn-tag">$${c.price} · ${esc(c.level)}</span><b>${esc(c.title)}</b><small>${esc(c.tagline)}</small></div></a>`).join("")}` : ""}
            ${ws.length ? `<p class="svc-hint">Live workshops</p>${ws.map((c) => `<a class="trn" href="support.html?sector=academy&type=training" data-add="Training: ${esc(c.n)}" data-go="support.html?sector=academy&type=training"><i class="${c.brand ? "fa-brands" : "fa-solid"} ${c.icon}"></i><div><span class="trn-tag">${esc(c.dur)} · ${esc(c.lvl)}</span><b>${esc(c.n)}</b></div></a>`).join("")}` : ""}
          </div>
        </div>`;
      }).join("")}`;
    const pick = (id) => {
      if (!h.querySelector("#track-" + id)) return false;
      $$("[data-trk]", h).forEach((b) => b.setAttribute("aria-selected", b.dataset.trk === id));
      $$(".trk", h).forEach((p) => { p.hidden = p.id !== "track-" + id; });
      return true;
    };
    h.addEventListener("click", (e) => { const b = e.target.closest("[data-trk]"); if (b) pick(b.dataset.trk); });
    const fromHash = () => { const m = location.hash.match(/^#track-(\w+)/); if (m && pick(m[1])) setTimeout(() => h.scrollIntoView({ block: "start" }), 80); };
    addEventListener("hashchange", fromHash); fromHash();
  });

  /* reveal for injected content */
  const io = new IntersectionObserver((ents) => ents.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } }), { threshold: 0.1 });
  $$(".reveal:not(.in)").forEach((el) => io.observe(el));
})();
