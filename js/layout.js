/* ==========================================================
   ERIFUSION LAB (EF) — Shared layout: header, footer, request list
   ========================================================== */

/* ----------------------------------------------------------
   CONTACT DETAILS
   email    → where support requests & assistant messages are delivered
   phone / whatsapp → leave "" to hide. WhatsApp: digits only, e.g. "256700000000"
   ---------------------------------------------------------- */
window.EF_CONTACT = {
  email: "erifusionlab@gmail.com",
  phone: "+256 740 003651",
  whatsapp: "",            // direct WhatsApp chat switched off (follow the channel instead)
  /* official channels — leave "" to hide one */
  facebook: "https://www.facebook.com/share/19wJ7wpFrc/",
  whatsappChannel: "https://whatsapp.com/channel/0029VbE5sNEGpLHPON29pQ1I",
  tiktok: "https://www.tiktok.com/@erifusion.lab",
  instagram: "https://www.instagram.com/erifusion_lab/",
  youtube: "https://www.youtube.com/@erifusionlab",
  /* free "basics" course on YouTube — paste the playlist link here
     (e.g. https://www.youtube.com/playlist?list=...). Empty = opens the channel. */
  youtubeBasics: "https://www.youtube.com/playlist?list=PLBg2xOsCwLcw",   // Solar PV Design Masterclass
  location: ""
};

(function () {
  "use strict";
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* storage unavailable */ } }
  };
  /* Clickjacking guard: never allow this site to be shown inside another site's frame */
  if (window.top !== window.self) {
    let sameSite = false;
    try { sameSite = window.top.location.origin === window.location.origin; } catch (e) { sameSite = false; }
    if (!sameSite) { try { window.top.location = window.self.location.href; } catch (e) { document.documentElement.style.display = "none"; } }
  }
  // clean URL: show www.erifusionlab.com/ instead of /index.html
  if (/\/index\.html$/.test(location.pathname)) {
    try { history.replaceState(null, "", location.pathname.replace(/index\.html$/, "") + location.search + location.hash); } catch (e) {}
  }
  const page = document.body.dataset.page || "home";
  /* Official social channels (footer + any [data-social] placeholder) */
  const SOCIAL = [
    { k: "youtube", icon: "fa-youtube", n: "YouTube", cta: "Subscribe on YouTube" },
    { k: "facebook", icon: "fa-facebook-f", n: "Facebook", cta: "Follow on Facebook" },
    { k: "instagram", icon: "fa-instagram", n: "Instagram", cta: "Follow on Instagram" },
    { k: "tiktok", icon: "fa-tiktok", n: "TikTok", cta: "Follow on TikTok" },
    { k: "whatsappChannel", icon: "fa-whatsapp", n: "WhatsApp Channel", cta: "Follow the channel" }
  ].filter((x) => window.EF_CONTACT[x.k]);
  const C = window.EF_CONTACT;

  /* ---------- Header: simple, flat main menu ----------
     label = short text on desktop · full = full name (mobile menu & tooltip)
     pages = data-page values that highlight this item */
  const MENU = [
    { href: "./", label: "Home", pages: ["home"] },
    { href: "about.html", label: "About", pages: ["about"] },
    { href: "services.html", label: "Solutions", pages: ["services", "energy"] },
    { href: "videos.html", label: "Resources", pages: ["solar", "intelligrid", "videos"], dd: [
      ["solar-designer.html", "fa-sun", "Solar Planner", "Size solar &amp; batteries for free"],
      ["intelligrid.html", "fa-brain", "IntelliGrid (beta)", "Forecast, battery &amp; smart energy advice"],
      ["videos.html", "fa-play", "Free video courses", "Solar PV Design Masterclass on YouTube"]
    ] },
    { href: "research.html", label: "Research", pages: ["research", "survey"], dd: [
      ["research.html", "fa-flask", "Research", "Evidence for better energy decisions"],
      ["./#innovation", "fa-lightbulb", "Innovation", "Creative ideas &amp; smart energy"],
      ["survey.html", "fa-clipboard-list", "Energy survey", "Share how you use and pay for energy"]
    ] },
    { href: "investors.html", label: "Invest &amp; Partner", pages: ["investors"] }
  ];
  /* Section tabs: pages that share one menu item get a tab strip in their page header */
  const SECTION_TABS = [];
  const tabSet = SECTION_TABS.find((set) => set.some((t) => t[2] === page));
  const heroBox = tabSet && document.querySelector(".page-hero .container");
  if (heroBox) {
    const nav = document.createElement("nav");
    nav.className = "sec-tabs"; nav.setAttribute("aria-label", "In this section");
    nav.innerHTML = tabSet.map(([href, t, id, icon, fam]) => `<a href="${href}"${id === page ? ' class="on" aria-current="page"' : ""}><i class="${fam || "fa-solid"} ${icon}"></i> ${t}</a>`).join("");
    const crumbs = heroBox.querySelector(".crumbs");
    crumbs ? crumbs.after(nav) : heroBox.prepend(nav);
  }
  const menuHTML = MENU.map((m) => {
    const cur = m.pages.includes(page) ? ' active" aria-current="page' : "";
    const top = `<a href="${m.href}" class="nav-top${m.mobileOnly ? " nav-mobile-only" : ""}${cur}"><span class="nl-short">${m.label}</span><span class="nl-full">${m.label}</span></a>`;
    if (m.cols) return `<div class="nav-item has-dd">${top}<button type="button" class="dd-toggle" aria-expanded="false" aria-label="Show ${m.label} menu"><i class="fa-solid fa-chevron-down"></i></button>
      <div class="dd dd-mega"><div class="dd-cols">${m.cols.map(([h, links]) => `<div><p class="dd-h">${h}</p>${links.map(([u, ic, t, d]) => `<a class="dd-link" href="${u}"><i class="fa-solid ${ic}"></i><span><b>${t}</b><small>${d}</small></span></a>`).join("")}</div>`).join("")}</div>
      ${m.foot ? `<a class="dd-foot" href="${m.foot[0]}"><i class="fa-solid fa-bolt"></i> ${m.foot[1]} <i class="fa-solid fa-arrow-right"></i></a>` : ""}</div></div>`;
    if (!m.dd) return top;
    return `<div class="nav-item has-dd">${top}<button type="button" class="dd-toggle" aria-expanded="false" aria-label="Show ${m.label} menu"><i class="fa-solid fa-chevron-down"></i></button>
      <div class="dd dd-one"><div class="dd-grid">${m.dd.map(([h, ic, t, d]) => `<a class="dd-link" href="${h}"><i class="fa-solid ${ic}"></i><span><b>${t}</b><small>${d}</small></span></a>`).join("")}</div>
      ${m.foot ? `<a class="dd-foot" href="${m.foot[0]}"><i class="fa-solid fa-bolt"></i> ${m.foot[1]} <i class="fa-solid fa-arrow-right"></i></a>` : ""}</div></div>`;
  }).join("");
  const header = document.createElement("header");
  header.className = "nav"; header.id = "nav";
  header.innerHTML = `
    <a href="./" class="brand" aria-label="Erifusion Lab home">
      <span class="brand-mark"><img src="assets/img/logo-mark.png" alt="" width="40" height="40" /></span>
      <span class="brand-stack"><span class="brand-text">ERI<b>FUSION</b> <small>LAB</small></span><span class="brand-slogan"><span>Discover</span><i>·</i><span>Innovate</span><i>·</i><span>Transform</span></span></span>
    </a>
    <nav class="nav-links" id="navLinks" aria-label="Main">
      ${menuHTML}
      <a href="support.html?sector=energy&amp;type=project" class="btn btn-primary btn-sm nav-cta-mobile"><i class="fa-solid fa-file-signature"></i> Contact us</a>
    </nav>
    <div class="nav-actions">
      <a href="support.html?sector=energy&amp;type=project" class="btn btn-primary btn-sm nav-cta"${page === "support" ? ' aria-current="page"' : ""}><i class="fa-solid fa-file-signature"></i> Contact us <span class="cart-badge" id="cartBadge" hidden>0</span></a>
      <button class="icon-btn burger" id="burger" aria-label="Open menu" aria-expanded="false"><i class="fa-solid fa-bars"></i></button>
    </div>`;
  document.body.prepend(header);
  /* Slim top bar above the header (wide screens): location + quick links */
  const topbar = document.createElement("div");
  topbar.className = "topbar"; topbar.id = "topbar";
  topbar.innerHTML = `<div class="tb-in">
      <p class="tb-loc"><i class="fa-solid fa-location-dot" aria-hidden="true"></i> Integrated energy hub &middot; West Nile, Uganda</p>
      <nav class="tb-links" aria-label="Quick links">
        <a href="solar-designer.html"><i class="fa-solid fa-sun" aria-hidden="true"></i> Solar Planner</a>
        <a href="intelligrid.html"><i class="fa-solid fa-brain" aria-hidden="true"></i> IntelliGrid</a>
        <a href="videos.html"><i class="fa-solid fa-circle-play" aria-hidden="true"></i> Free lessons</a>
        <a href="mailto:${esc(C.email)}"><i class="fa-solid fa-envelope" aria-hidden="true"></i> ${esc(C.email)}</a>
      </nav>
    </div>`;
  document.body.prepend(topbar);
  document.body.classList.add("has-tb");
  const progress = document.createElement("div");
  progress.className = "scroll-progress"; progress.id = "scrollProgress";
  document.body.prepend(progress);

  /* ---------- Footer ---------- */
  const year = new Date().getFullYear();
  const footer = document.createElement("footer");
  footer.className = "footer";
  footer.innerHTML = `
    <div class="container foot-grid">
      <div class="foot-brand">
        <p class="foot-name">ERI<b>FUSION</b> <small>LAB</small></p>
        <p class="foot-slogan">Discover · Innovate · Transform</p>
        <p>An integrated energy hub: renewable energy, energy projects, energy access, clean cooking, energy economics and markets, starting in West Nile.</p>
        <a href="mailto:${esc(C.email)}" class="foot-mail"><i class="fa-solid fa-envelope"></i> ${esc(C.email)}</a>
        ${C.whatsapp ? `<a href="https://wa.me/${esc(C.whatsapp)}" target="_blank" rel="noopener" class="foot-mail"><i class="fa-brands fa-whatsapp"></i> WhatsApp</a>` : ""}
        ${SOCIAL.length ? `<div class="foot-social">${SOCIAL.map((x) => `<a href="${esc(C[x.k])}" target="_blank" rel="noopener" aria-label="Erifusion Lab on ${x.n}" title="${x.n}"><i class="fa-brands ${x.icon}"></i></a>`).join("")}</div>` : ""}
      </div>
      <div><h5>Explore</h5><a href="services.html#expertise">Our services</a><a href="research.html">Research</a><a href="videos.html">Free video lessons</a><a href="solar-designer.html">Solar planner</a><a href="intelligrid.html">IntelliGrid</a><a href="survey.html">Energy survey</a></div>
      <div><h5>Company</h5><a href="investors.html">Invest &amp; Partner</a><a href="about.html">About us</a><a href="support.html?sector=energy&amp;type=project">Contact us</a><a href="security.html">Security &amp; privacy</a></div>
      <div class="foot-office"><h5>Our office</h5><a class="foot-map-link" href="https://www.google.com/maps/search/?api=1&amp;query=Adjumani%2C+West+Nile%2C+Uganda" target="_blank" rel="noopener" title="Open West Nile and Adjumani in Google Maps"><svg class="foot-map" viewBox="0 0 230 236" role="img" aria-label="Map of Uganda showing our office in Adjumani"><polygon class="fm-land" points="58.4,36.4 71.2,24.4 86.0,29.6 102.0,32.0 112.0,35.6 131.6,24.4 144.0,20.8 164.8,26.0 183.6,7.2 202.0,29.2 208.0,52.0 222.0,78.0 220.0,110.0 206.0,131.2 188.0,152.0 180.8,172.0 180.0,216.0 124.0,216.0 92.0,216.0 56.0,216.8 42.8,218.4 30.0,230.0 7.2,231.2 8.0,200.0 12.8,174.0 20.0,158.0 22.4,142.8 32.0,132.0 52.0,114.0 76.0,90.0 64.0,82.0 54.0,72.0 60.0,56.0 58.4,36.4"/><polygon class="fm-wn" points="58.4,36.4 71.2,24.4 86.0,29.6 102.0,32.0 112.0,35.6 118.0,47.2 110.0,56.8 98.0,59.2 86.0,72.0 80.8,84.0 76.0,90.0 64.0,82.0 54.0,72.0 60.0,56.0 58.4,36.4"/><text class="fm-lbl fm-wnl" x="62.0" y="66.0">West Nile</text><polygon class="fm-lake" points="94.0,216.0 180.0,216.0 180.8,172.0 168.0,168.0 152.0,160.8 140.0,170.0 128.0,166.0 116.0,172.0 108.0,178.0 98.0,190.0 94.0,216.0"/><circle class="fm-city" cx="127.2" cy="162.0" r="3"/><circle class="fm-hy" cx="113.6" cy="86.0" r="5.5"><title>Karuma hydropower (600 MW) (approximate location)</title></circle><circle class="fm-hy" cx="144.0" cy="144.4" r="5.5"><title>Isimba hydropower (183 MW) (approximate location)</title></circle><circle class="fm-hy" cx="149.6" cy="156.0" r="5.5"><title>Bujagali hydropower (250 MW) (approximate location)</title></circle><circle class="fm-hy" cx="151.6" cy="159.2" r="5.5"><title>Nalubaale & Kiira hydropower, Jinja (approximate location)</title></circle><circle class="fm-hy" cx="62.0" cy="76.0" r="5.5"><title>Nyagak hydropower, Zombo (West Nile) (approximate location)</title></circle><circle class="fm-hy" cx="28.0" cy="166.0" r="5.5"><title>Rwenzori small hydropower, Kasese (approximate location)</title></circle><circle class="fm-so" cx="168.0" cy="107.2" r="5.5"><title>Soroti solar plant (10 MW) (approximate location)</title></circle><circle class="fm-so" cx="191.2" cy="148.4" r="5.5"><title>Tororo solar plant (10 MW) (approximate location)</title></circle><circle class="fm-so" cx="98.0" cy="174.0" r="5.5"><title>Kabulasoke solar plant (20 MW) (approximate location)</title></circle><circle class="fm-th" cx="131.2" cy="161.6" r="5.5"><title>Namanve thermal plant, Kampala (approximate location)</title></circle><circle class="fm-th" cx="60.8" cy="55.2" r="5.5"><title>Arua thermal plant (West Nile) (approximate location)</title></circle><circle class="fm-ring" cx="95.6" cy="40.8" r="9"/><path class="fm-pin" d="M95.6 41.8 c-5 -7 -8 -10 -8 -14 a8 8 0 0 1 16 0 c0 4 -3 7 -8 14z"/><circle cx="95.6" cy="27.799999999999997" r="3" fill="#00163f"/><text class="fm-lbl fm-adj" x="106.6" y="30.799999999999997">Adjumani</text></svg></a><p class="fm-legend"><span><i class="fm-k hy"></i>Hydro</span><span><i class="fm-k so"></i>Solar</span><span><i class="fm-k th"></i>Thermal</span></p><p class="foot-addr"><i class="fa-solid fa-location-dot"></i> <b>Adjumani</b>, West Nile, Uganda</p><p class="foot-serve">Serving Uganda &amp; East Africa</p><a class="foot-maplink" href="https://www.google.com/maps/search/?api=1&amp;query=Adjumani%2C+West+Nile%2C+Uganda" target="_blank" rel="noopener"><i class="fa-solid fa-map-location-dot"></i> View on Google Maps</a></div>
    </div>
    <div class="container foot-bottom">
      <p>© ${year} Erifusion Lab (EF). All rights reserved. · <a href="security.html#privacy">Privacy</a> · <a href="security.html#report">Report a security issue</a></p>
      <p class="motto small"><span>DISCOVER</span><i>|</i><span class="gold">INNOVATE</span><i>|</i><span>TRANSFORM</span></p>
    </div>`;
  document.body.append(footer);
  /* "Watch our basics course free on YouTube" banners */
  const ytUrl = C.youtubeBasics || C.youtube;
  document.querySelectorAll("[data-yt-free]").forEach((h) => {
    if (!ytUrl) { h.remove(); return; }
    h.innerHTML = `<div class="yt-free">
      <span class="yt-ico"><i class="fa-brands fa-youtube"></i></span>
      <div class="yt-copy"><span class="yt-tag">100% free</span><h3>Watch our energy lessons free on YouTube</h3>
        <p>Step-by-step video lessons on solar, electricity and energy design. No account, no payment — new lessons every week.</p></div>
      <div class="yt-actions"><a class="btn yt-btn" href="${esc(ytUrl)}" target="_blank" rel="noopener"><i class="fa-solid fa-play"></i> Watch free on YouTube</a>
        ${C.youtube && C.youtubeBasics ? `<a class="yt-sub" href="${esc(C.youtube)}" target="_blank" rel="noopener">Subscribe to the channel</a>` : `<small>Subscribe so you never miss a new lesson</small>`}</div>
    </div>`;
  });
  document.querySelectorAll("[data-social]").forEach((h) => {
    h.innerHTML = SOCIAL.map((x) => `<a class="soc soc-${x.k}" href="${esc(C[x.k])}" target="_blank" rel="noopener"><i class="fa-brands ${x.icon}"></i><span><b>${x.n}</b><small>${x.cta}</small></span></a>`).join("");
  });

  const toTop = document.createElement("a");
  toTop.href = "#"; toTop.className = "to-top"; toTop.id = "toTop"; toTop.setAttribute("aria-label", "Back to top");
  toTop.innerHTML = '<i class="fa-solid fa-arrow-up"></i>';
  toTop.addEventListener("click", (e) => { e.preventDefault(); scrollTo({ top: 0, behavior: "smooth" }); });
  const toastEl = document.createElement("div");
  toastEl.className = "toast"; toastEl.id = "toast"; toastEl.setAttribute("role", "status"); toastEl.setAttribute("aria-live", "polite");
  document.body.append(toTop, toastEl);
  EF_WA: {
    /* wa.me link with an optional pre-filled message */
    window.EF_WA_LINK = (msg) => C.whatsapp ? "https://wa.me/" + C.whatsapp + (msg ? "?text=" + encodeURIComponent(msg) : "") : "";
    if (!C.whatsapp) break EF_WA;
    const wa = document.createElement("a");
    wa.className = "wa-float"; wa.href = window.EF_WA_LINK("Hello Erifusion Lab, I'd like to ask about "); wa.target = "_blank"; wa.rel = "noopener";
    wa.setAttribute("aria-label", "Chat with us on WhatsApp"); wa.title = "Chat with us on WhatsApp";
    wa.innerHTML = '<i class="fa-brands fa-whatsapp"></i>';
    document.body.append(wa);
  }

  /* ---------- Circuit art with data pulses (hero + page heroes) ---------- */
  const ART = {
    hero: { vb: "0 0 1440 760", paths: ["M-20 120 H120 L170 170 H230", "M-20 470 H90 L140 420 H220", "M150 780 V690 L200 640 H240", "M-20 300 H60 L100 260 H150",
      "M1460 90 H1320 L1270 140 H1200", "M1460 660 H1320 L1260 600 H1190", "M1380 780 V700 L1320 640", "M1460 380 H1400 L1370 410", "M980 -10 V30 L1020 70 H1100"],
      nodes: [[230, 170], [220, 420], [240, 640], [150, 260], [1200, 140], [1190, 600], [1320, 640], [1370, 410], [1100, 70]],
      icons: [["fa-bolt", "2.2%", "24%"], ["fa-microchip", "1.6%", "64%"], ["fa-wifi", "96%", "22%"], ["fa-solar-panel", "95.6%", "76%"]] },
    market: { vb: "0 0 1440 800", paths: ["M-20 150 H40 L80 190 V300", "M-20 520 H30 L70 560 V700", "M60 820 V760 L90 730",
      "M1460 120 H1400 L1370 150 V260", "M1460 480 H1410 L1380 510 V640", "M1360 820 V770 L1400 730 H1460", "M-20 380 H50"],
      nodes: [[80, 300], [70, 700], [90, 730], [1370, 260], [1380, 640], [50, 380]],
      icons: [["fa-bolt", "1.6%", "30%"], ["fa-microchip", "1.4%", "72%"], ["fa-wifi", "96.4%", "22%"], ["fa-solar-panel", "96.2%", "62%"]] },
    page: { vb: "0 0 1440 360", paths: ["M1460 60 H1300 L1250 110 H1120", "M1460 200 H1360 L1320 240 H1200 L1170 270", "M1100 -10 V40 L1140 80 H1220",
      "M1460 320 H1280 L1240 280", "M980 380 V330 L1020 290 H1080", "M-20 300 H40 L80 260"],
      nodes: [[1120, 110], [1170, 270], [1220, 80], [1240, 280], [1080, 290], [80, 260]],
      icons: [["fa-microchip", "84%", "30%"], ["fa-bolt", "92%", "64%"], ["fa-code", "76%", "70%"]] }
  };
  document.querySelectorAll("[data-circuit]").forEach((host) => {
    const a = ART[host.dataset.circuit] || ART.page;
    const svg = `<svg class="${host.dataset.circuit === "page" ? "ph-circuit" : "hero-circuit"}" viewBox="${a.vb}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <g class="trace">${a.paths.map((d) => `<path d="${d}"/>`).join("")}</g>
      <g class="pulse">${a.paths.map((d) => `<path d="${d}"/>`).join("")}</g>
      <g class="node">${a.nodes.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.5"/>`).join("")}</g></svg>`;
    host.insertAdjacentHTML("afterbegin", svg + a.icons.map(([ic, x, y], i) =>
      `<span class="chip-ic" style="left:${x};top:${y};animation-delay:${-i * 1.7}s" aria-hidden="true"><i class="fa-solid ${ic}"></i></span>`).join(""));
  });

  /* ---------- Toast ---------- */
  let toastT;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastT);
    toastT = setTimeout(() => toastEl.classList.remove("show"), 2400);
  }

  /* ---------- Request list (shared across pages) ---------- */
  const cart = new Set();
  try { JSON.parse(store.get("ef-cart") || "[]").forEach((x) => cart.add(x)); } catch (e) { /* ignore */ }
  const listeners = [];
  function changed() {
    store.set("ef-cart", JSON.stringify([...cart]));
    const b = document.getElementById("cartBadge");
    b.hidden = cart.size === 0; b.textContent = cart.size;
    listeners.forEach((fn) => fn());
  }
  const EF = window.EF = {
    esc, store, toast, cart,
    onCart(fn) { listeners.push(fn); },
    has(x) { return cart.has(x); },
    add(x) { if (!cart.has(x)) { cart.add(x); changed(); } toast("Added to your request: " + x); },
    remove(x) { cart.delete(x); changed(); },
    toggle(x) { if (cart.has(x)) { cart.delete(x); toast("Removed: " + x); } else { cart.add(x); toast("Added to your request: " + x); } changed(); },
    clear() { cart.clear(); changed(); }
  };
  changed();

  /* ---------- Email delivery (FormSubmit → EF_CONTACT.email) ----------
     • The site must be online (http/https). Pages opened as local files
       (file://) cannot send — the form then offers "Send by email" instead.
     • The very first submission makes FormSubmit email an "Activate form"
       link to the inbox. Click it once; every later request is delivered.
     • Without attachments: AJAX (we can read the reply).
       With photos/files: standard multipart POST (FormSubmit's documented
       way to send attachments, max 10 MB in total) into a hidden frame.
     EF.sendMail(fields, subject, replyTo, files) → true / false
     EF.mailStatus = { reason: "ok" | "local" | "activation" | "rejected" | "network", message } */
  EF.isLocal = location.protocol === "file:";
  const LOADED = Date.now();
  EF.mailStatus = { reason: "", message: "" };
  const MAIL_URL = "https://formsubmit.co/";
  const meta = (subject, replyTo) => Object.assign({ _subject: subject, _template: "table", _captcha: "false" }, replyTo ? { _replyto: replyTo } : {});

  async function sendAjax(fields, subject, replyTo) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 25000);
    try {
      const res = await fetch(MAIL_URL + "ajax/" + encodeURIComponent(C.email), {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(Object.assign({}, fields, meta(subject, replyTo))),
        signal: ctrl.signal
      });
      const data = await res.json().catch(() => ({}));
      const msg = String(data.message || "");
      if (res.ok && String(data.success) === "true") return { reason: "ok", message: msg };
      if (/activat|confirm/i.test(msg)) return { reason: "activation", message: msg };
      return { reason: "rejected", message: msg || "HTTP " + res.status };
    } catch (e) {
      return { reason: "network", message: e.name === "AbortError" ? "Timed out" : "Network error" };
    } finally {
      clearTimeout(timer);
    }
  }

  function sendWithFiles(fields, subject, replyTo, files) {
    return new Promise((resolve) => {
      const name = "ef-mail-" + Date.now();
      const frame = document.createElement("iframe");
      frame.name = name; frame.hidden = true; frame.setAttribute("aria-hidden", "true");
      const f = document.createElement("form");
      f.action = MAIL_URL + encodeURIComponent(C.email);
      f.method = "POST"; f.enctype = "multipart/form-data"; f.target = name; f.hidden = true;
      const all = Object.assign({}, fields, meta(subject, replyTo));
      Object.entries(all).forEach(([k, v]) => {
        const i = document.createElement("input");
        i.type = "hidden"; i.name = k; i.value = v; f.append(i);
      });
      if (replyTo) { const e = document.createElement("input"); e.type = "email"; e.name = "email"; e.value = replyTo; f.append(e); }
      files.forEach((file, n) => {
        const inp = document.createElement("input");
        inp.type = "file"; inp.name = n === 0 ? "attachment" : "attachment" + (n + 1);
        const dt = new DataTransfer(); dt.items.add(file); inp.files = dt.files;
        f.append(inp);
      });
      let settled = false;
      const done = (r) => { if (settled) return; settled = true; setTimeout(() => { frame.remove(); f.remove(); }, 1500); resolve(r); };
      const timer = setTimeout(() => done({ reason: "network", message: "Timed out while uploading" }), 60000);
      frame.addEventListener("load", () => { if (!frame.dataset.ready) return; clearTimeout(timer); done({ reason: "ok", message: "Submitted with attachments" }); });
      document.body.append(frame, f);
      frame.dataset.ready = "1";
      try { f.submit(); } catch (e) { clearTimeout(timer); done({ reason: "network", message: "Could not submit" }); }
    });
  }

  EF.sendMail = async function (fields, subject, replyTo, files = []) {
    if (EF.isLocal) {
      EF.mailStatus = { reason: "local", message: "Page opened from a local file" };
      return false;
    }
    if (!navigator.onLine) {
      EF.mailStatus = { reason: "network", message: "Offline" };
      return false;
    }
    /* Anti-abuse: bots submit instantly and repeatedly; people do not. */
    if (Date.now() - LOADED < 4000) { EF.mailStatus = { reason: "rejected", message: "Sent too fast" }; return false; }
    let log = []; try { log = JSON.parse(localStorage.getItem("ef.mail.log") || "[]").filter((t) => Date.now() - t < 600000); } catch (e) { log = []; }
    if (log.length >= 4 || (log.length && Date.now() - log[log.length - 1] < 20000)) {
      EF.mailStatus = { reason: "limit", message: "Please wait a minute before sending another message." };
      return false;
    }
    /* Clean every value: no control characters, sensible lengths, a valid reply address only */
    const tidy = (v, n) => String(v == null ? "" : v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "").slice(0, n);
    const safe = {};
    Object.entries(fields || {}).slice(0, 60).forEach(([k, v]) => { const key = tidy(k, 80).replace(/[\r\n]/g, " ").trim(); if (key && !key.startsWith("_")) safe[key] = tidy(v, 5000); });
    fields = safe;
    subject = tidy(subject, 150).replace(/[\r\n]+/g, " ");
    replyTo = /^[^\s@<>"]{1,64}@[^\s@<>"]{1,190}\.[a-z]{2,}$/i.test(String(replyTo || "")) ? String(replyTo) : "";
    files = (files || []).slice(0, 10);
    let r;
    if (files && files.length) {
      // Make sure the address is active first (AJAX gives a readable answer), then upload.
      r = await sendAjax(Object.assign({}, fields, { Attachments: files.map((x) => x.name).join(", ") + " (sent in a follow-up email with the files)" }), subject, replyTo);
      if (r.reason === "ok") r = await sendWithFiles(Object.assign({ "Attachments for": fields.Ticket || subject }, { Ticket: fields.Ticket || "", Name: fields.Name || "", Email: fields.Email || "" }), "[Files] " + subject, replyTo, files);
    } else {
      r = await sendAjax(fields, subject, replyTo);
    }
    EF.mailStatus = r;
    if (r.reason === "ok") { log.push(Date.now()); try { localStorage.setItem("ef.mail.log", JSON.stringify(log)); } catch (e) { /* storage unavailable */ } }
    return r.reason === "ok";
  };
  EF.mailtoLink = (subject, body) => `mailto:${C.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  /* any [data-add] button adds an item; buttons also jump to the support form */
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-add]");
    if (!b) return;
    EF.add(b.dataset.add);
    if (b.dataset.go) { e.preventDefault(); setTimeout(() => { location.href = b.dataset.go; }, 450); }
  });

  /* ---------- Nav behaviour ---------- */
  const navLinks = document.getElementById("navLinks");
  const burger = document.getElementById("burger");
  burger.addEventListener("click", () => {
    const open = navLinks.classList.toggle("open");
    document.body.classList.toggle("menu-open", open);
    burger.setAttribute("aria-expanded", open);
    burger.innerHTML = open ? '<i class="fa-solid fa-xmark"></i>' : '<i class="fa-solid fa-bars"></i>';
  });
  /* dropdowns: hover/focus on desktop (CSS), tap the arrow on touch & mobile */
  const items = [...navLinks.querySelectorAll(".has-dd")];
  const closeAll = (except) => items.forEach((it) => {
    if (it === except) return;
    it.classList.remove("open");
    it.querySelector(".dd-toggle").setAttribute("aria-expanded", "false");
  });
  items.forEach((it) => {
    const tg = it.querySelector(".dd-toggle");
    tg.addEventListener("click", (e) => {
      e.stopPropagation();
      const open = !it.classList.contains("open");
      closeAll(it);
      it.classList.toggle("open", open);
      tg.setAttribute("aria-expanded", open);
    });
  });
  document.addEventListener("click", (e) => { if (!e.target.closest(".has-dd")) closeAll(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeAll(); });
  navLinks.addEventListener("click", (e) => {
    if (!e.target.closest(".dd-link, .dd-all, .dd-foot")) return;
    closeAll();
    navLinks.classList.remove("open");
    document.body.classList.remove("menu-open");
    burger.setAttribute("aria-expanded", "false");
    burger.innerHTML = '<i class="fa-solid fa-bars"></i>';
  });

  function onScroll() {
    const y = window.scrollY;
    header.classList.toggle("scrolled", y > 20);
    document.body.classList.toggle("tb-hide", y > 60);
    toTop.classList.toggle("show", y > 700);
    const h = document.documentElement.scrollHeight - innerHeight;
    progress.style.width = (h > 0 ? (y / h) * 100 : 0) + "%";
  }
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();
})();

/* External links and documents open in a new tab (site-wide, incl. links added later) */
(function () {
  function isExternal(a) {
    var h = a.getAttribute("href") || "";
    if (!h || h.charAt(0) === "#" || /^(mailto:|tel:|javascript:)/i.test(h)) return false;
    if (/\.pdf(\?|#|$)/i.test(h)) return true;
    try { var u = new URL(h, location.href); return /^https?:$/.test(u.protocol) && u.host !== location.host; } catch (e) { return false; }
  }
  function mark(a) { if (!a.target && isExternal(a)) { a.target = "_blank"; a.rel = ((a.rel || "") + " noopener noreferrer").trim(); } }
  function markAll() { document.querySelectorAll("a[href]").forEach(mark); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", markAll); else markAll();
  document.addEventListener("click", function (e) { var a = e.target.closest && e.target.closest("a[href]"); if (a) mark(a); }, true);
})();
