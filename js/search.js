/* ==========================================================
   ERIFUSION LAB (EF) — Site-wide search
   One index of everything on the website, available on every page:
   header button, Ctrl+K or "/" opens the search panel.
   EF.search(query, limit) is also used by the Home hero search.
   ========================================================== */
(() => {
  "use strict";
  const EF = window.EF, esc = EF.esc;
  const slug = (s) => "p-" + s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const W = window;

  /* ---------- Build the index ---------- */
  const IDX = [];
  const add = (o) => IDX.push(Object.assign({ k: "", w: 1 }, o));

  // pages & key sections (current site)
  [
    ["Our services — integrated energy hub", "Page", "services.html#expertise", "fa-layer-group", "services expertise renewable energy solar wind hydro biomass biogas hybrid project development feasibility design procurement commissioning operation maintenance energy access mini-grid electrification productive use e-mobility clean cooking lpg stoves ecooking energy economics markets market efficiency financial modelling lcoe tariff investment appraisal cost benefit policy regulation efficiency audit data ai gis forecasting training capacity", 9],
    ["Innovation projects: AgroEnergy, IntelliGrid, ColdEnergy, PowerHub", "Innovation", "investors.html#pilots", "fa-lightbulb", "innovation projects pilots ideas test agroenergy smart irrigation solar irrigation iot sensors intelligrid ai energy management smart grid forecasting battery monitoring predictive maintenance coldenergy cold storage cold room refrigeration post-harvest powerhub productive use hub milling drying cooperatives support invest", 8],
    ["Energy economics & markets", "Service", "services.html#expertise", "fa-chart-line", "economics energy economics markets market efficiency tariff tariffs financial model lcoe cost of energy investment appraisal cost-benefit policy regulation affordability", 8],
    ["Home — clean energy for West Nile", "Page", "./", "fa-house", "home start main erifusion lab west nile uganda energy plan", 4],
    ["Our energy plan — generation, mini-grids, productive use, clean cooking, efficiency", "Section", "./#plan", "fa-bolt", "plan generation solar battery storage hydro mini-grid minigrid trading centre productive use milling cooling pumping clean cooking efficiency audit", 7],
    ["Why energy matters now — market facts", "Section", "./#market", "fa-chart-line", "market statistics investment compact shortfall mw access west nile electricity numbers", 6],
    ["Our motto — Discover | Innovate | Transform", "Section", "./#motto", "fa-quote-left", "motto slogan discover innovate transform values method", 7],
    ["How we innovate", "Section", "about.html#innovation", "fa-lightbulb", "innovation innovate creativity creative ideas pilot test data digital", 5],
    ["Innovation & creativity", "Section", "./#innovation", "fa-lightbulb", "innovation creativity smart energy ai machine learning forecasting new business models pay as you go research prototype", 6],
    ["Solutions — homes, businesses, institutions & communities", "Page", "services.html", "fa-solar-panel", "solutions services solar battery backup productive use energy audit home solar clean cooking stove water pumping mini-grid school health facility street lighting", 8],
    ["Solutions for businesses", "Section", "services.html#solutions", "fa-store", "business shop mill workshop generator fuel welding processing audit", 6],
    ["Solutions for homes", "Section", "services.html#solutions", "fa-house-chimney", "home household solar system lighting tv fridge cooking stove pumping", 6],
    ["Mini-grids, schools & health facilities", "Section", "services.html#solutions", "fa-tower-broadcast", "mini-grid minigrid community institution school hospital health clinic street lighting security", 6],
    ["How we work — study, design, implement & manage", "Section", "services.html#how", "fa-compass-drafting", "energy study survey load profile feasibility design sizing implement implementation installation install commissioning procurement manage management operation maintenance monitoring repair", 7],
    ["Energy questions answered — FAQ", "Section", "services.html", "fa-circle-question", "faq questions answers size grid investors available", 5],
    ["IntelliGrid — AI energy management (beta)", "Tool", "intelligrid.html", "fa-brain", "intelligrid energy management forecast solar generation demand battery state of charge soc generator grid tariff time of use dispatch schedule advisor what-if outage backup resilience sizing meter csv carbon ai smart grid optimisation", 9],
    ["Security & privacy: data protection, scams, report a vulnerability", "Policy", "security.html", "fa-shield-halved", "security privacy policy data protection personal data cookies tracking gdpr uganda data protection act scam fraud fake impersonation phishing report vulnerability bug disclosure security.txt safe", 6],
    ["Solar Planner — size your solar free", "Tool", "solar-designer.html", "fa-sun", "solar planner designer calculator sizing panels battery inverter nasa irradiance load appliances hours kwh estimate", 9],
    ["Free energy courses — all courses and lessons", "Page", "videos.html", "fa-play", "free videos youtube lessons learn course courses masterclass catalogue shorts watch training", 8],
    ["Solar PV Design Masterclass — free course, available now", "Section", "videos.html#solar-pv", "fa-solar-panel", "solar pv design masterclass panels modules datasheet voltage current series parallel site assessment sizing shading mounting", 8],
    ["Power Converters Masterclass — free course, available now", "Section", "videos.html#power-converters", "fa-wave-square", "power converter electronics rectifier inverter dc-dc buck boost igbt mosfet diode ups charger", 7],
    ["Batteries & Energy Storage Masterclass — free course, from 1 January 2027", "Section", "videos.html#batteries", "fa-car-battery", "battery batteries storage lithium lfp lead-acid bms amp-hours depth of discharge charging sizing safety", 7],
    ["Renewable Energy Masterclass — free course, from 11 January 2027", "Section", "videos.html#renewable-energy", "fa-wind", "renewable energy wind hydropower bioenergy geothermal ocean hydrogen grid", 7],
    ["Complete Solar Systems Masterclass — free course, coming soon", "Section", "videos.html#complete-solar", "fa-house-signal", "complete solar system installation audit cables voltage drop protection earthing mounting maintenance", 7],
    ["Solar Water Pumping Masterclass — free course, available now", "Section", "videos.html#solar-water-pumping", "fa-faucet-drip", "solar water pump pumping borehole well head tank irrigation drip farm clean water", 7],
    ["Planned courses — mini-grids, clean cooking, efficiency, finance, HOMER Pro, PVsyst, MATLAB, AI", "Section", "videos.html#planned", "fa-book-open", "planned mini-grid clean cooking productive use efficiency audit electricity basics business finance software homer pro pvsyst matlab simulink ai artificial intelligence forecasting smart meter", 6],
    ["Research — energy access, clean cooking, reliability", "Page", "research.html", "fa-flask", "research study evidence data energy access clean cooking power reliability outages solar storage forecasting", 6],
    ["Invest & Partner", "Page", "investors.html", "fa-handshake", "invest investor partner partnership funding capital opportunity risk mini-grid market", 7],
    ["West Nile energy survey", "Page", "survey.html", "fa-clipboard-check", "survey questionnaire energy use spending household business district west nile arua koboko yumbe nebbi adjumani", 7],
    ["About Erifusion Lab — vision, mission, sustainability", "Page", "about.html", "fa-building", "about company who we are vision mission values sustainability", 5],
    ["Contact us", "Page", "support.html", "fa-envelope-open-text", "contact message enquiry quote help consultation", 6]
  ].forEach(([t, type, href, icon, k, w]) => add({ t, type, href, icon, k, w }));
  add({ t: "Contact us — email Erifusion Lab", type: "Contact", sub: W.EF_CONTACT.email, k: "email contact address mail reach phone", href: "mailto:" + W.EF_CONTACT.email, icon: "fa-envelope", w: 8 });
  add({ t: "Chat with EF-Lab Assistant", type: "Contact", sub: "Instant answers about services, support and quotes", k: "chat chatbot assistant bot talk help", href: "#", chat: true, icon: "fa-comments", w: 2 });

  IDX.forEach((r) => {
    r.title = r.t.toLowerCase();
    r.hay = (r.t + " " + (r.sub || "") + " " + r.type + " " + r.k).toLowerCase();
  });

  /* ---------- Matching ---------- */
  const SYN = {
    ml: ["machine learning"], ai: ["artificial intelligence", "machine learning", " ai"], pv: ["solar", "pv"], solar: ["solar", "pv"],
    forecast: ["forecast", "forecasting"], prediction: ["predict", "forecast"], maintenance: ["maintenance", "fault"],
    fix: ["repair", "fix", "troubleshoot"], broken: ["repair", "fault", "troubleshoot"], faulty: ["repair", "fault"], problem: ["troubleshoot", "repair", "support", "fault"], problems: ["troubleshoot", "repair", "support"],
    electric: ["electrical"], electricity: ["electrical", "energy"], wiring: ["wiring", "electrical installation"],
    stats: ["statistical"], statistics: ["statistical"], analysis: ["analysis", "analyse", "analytics"], analyse: ["analysis", "analyse"], analyze: ["analysis", "analyse"],
    research: ["research", "study", "thesis"], thesis: ["thesis", "dissertation"], course: ["course", "training"], courses: ["course", "training"], learn: ["training", "course"],
    price: ["quote", "price", "package"], cost: ["quote", "price", "package"], pricing: ["quote", "price", "package"],
    contact: ["contact", "email"], help: ["support", "help"], bot: ["chatbot", "assistant"], chatbot: ["chatbot", "assistant"],
    iot: ["iot", "sensor"], dashboard: ["dashboard", "power bi"], bi: ["power bi", " bi"], battery: ["battery", "storage"], inverters: ["inverter"]
  };
  function termMatch(hay, w) {
    const alts = [w].concat(SYN[w] || []);
    return alts.some((a) => {
      if (a.length <= 2) return new RegExp("(^|[^a-z0-9])" + a + "([^a-z0-9]|$)").test(hay);
      return hay.includes(a);
    });
  }
  EF.search = function (q, limit = 40) {
    const words = q.toLowerCase().replace(/[^\w\s&+./-]/g, " ").split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    const out = [];
    for (const r of IDX) {
      if (!words.every((w) => termMatch(r.hay, w))) continue;
      let s = r.w;
      const phrase = words.join(" ");
      if (r.title === phrase) s += 30;
      else if (r.title.startsWith(phrase)) s += 16;
      else if (r.title.includes(phrase)) s += 10;
      words.forEach((w) => { if (termMatch(r.title, w)) s += 4; });
      out.push(Object.assign({ score: s }, r));
    }
    return out.sort((a, b) => b.score - a.score).slice(0, limit);
  };
  EF.highlight = function (text, q) {
    let html = esc(text);
    q.toLowerCase().split(/\s+/).filter((w) => w.length > 1).forEach((w) => {
      html = html.replace(new RegExp("(" + w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")", "ig"), "<mark>$1</mark>");
    });
    return html;
  };

  /* ---------- Header button ---------- */
  const actions = document.querySelector(".nav-actions");
  const btn = document.createElement("button");
  btn.type = "button"; btn.className = "nav-search"; btn.id = "navSearch";
  btn.setAttribute("aria-label", "Search the website");
  btn.innerHTML = '<i class="fa-solid fa-magnifying-glass"></i><span>Search</span><kbd>Ctrl K</kbd>';
  actions.prepend(btn);

  /* ---------- Search panel ---------- */
  const ov = document.createElement("div");
  ov.className = "sx"; ov.hidden = true;
  ov.innerHTML = `
    <div class="sx-backdrop" data-close></div>
    <div class="sx-panel" role="dialog" aria-modal="true" aria-label="Search Erifusion Lab">
      <div class="sx-bar">
        <i class="fa-solid fa-magnifying-glass"></i>
        <input type="search" id="sxInput" placeholder="Search services, products, software, courses, FAQs…" autocomplete="off" aria-controls="sxList" />
        <button type="button" class="sx-esc" data-close aria-label="Close search">Esc</button>
      </div>
      <div class="sx-body" id="sxList" role="listbox"></div>
      <div class="sx-foot"><span><kbd>↑</kbd><kbd>↓</kbd> navigate</span><span><kbd>Enter</kbd> open</span><span><kbd>Esc</kbd> close</span><span class="sx-count" id="sxCount"></span></div>
    </div>`;
  document.body.append(ov);
  const input = ov.querySelector("#sxInput"), list = ov.querySelector("#sxList"), count = ov.querySelector("#sxCount");
  let active = -1;

  const ORDER = ["Expertise", "Online course", "Page", "Tool", "Section", "Category", "Service area", "Service", "Product", "Package", "Course", "FAQ", "Software", "Industry", "Request", "Contact"];
  const SUGGEST = ["Inverter repair", "Solar design", "Electrical installation", "Battery storage", "Demand forecasting", "Predictive maintenance", "Energy audit", "HOMER Pro", "Training"];

  function itemHTML(r, q, i) {
    const attrs = r.chat ? 'href="#" data-open-chat' : `href="${r.href}"`;
    return `<a class="sx-item" role="option" data-i="${i}" ${attrs}><i class="fa-solid ${r.icon}"></i><span><b>${q ? EF.highlight(r.t, q) : esc(r.t)}</b>${r.sub ? `<small>${q ? EF.highlight(r.sub, q) : esc(r.sub)}</small>` : ""}</span><em>${esc(r.type)}</em></a>`;
  }
  function render() {
    const q = input.value.trim();
    active = -1;
    if (!q) {
      count.textContent = "";
      list.innerHTML = `<p class="sx-h">Popular searches</p><div class="sx-sugg">${SUGGEST.map((s) => `<button type="button" data-q="${esc(s)}">${esc(s)}</button>`).join("")}</div>
        <p class="sx-h">Pages</p>${IDX.filter((r) => r.type === "Page").map((r, i) => itemHTML(r, "", i)).join("")}`;
      return;
    }
    const res = EF.search(q, 60);
    count.textContent = res.length ? `${res.length} result${res.length > 1 ? "s" : ""}` : "";
    if (!res.length) {
      list.innerHTML = `<div class="sx-empty"><i class="fa-solid fa-magnifying-glass"></i><b>No results for “${esc(q)}”</b><span>Try another word — or ask us directly.</span>
        <div class="sx-empty-actions"><a class="btn btn-primary btn-sm" href="support.html?type=general">Ask an engineer</a><a class="btn btn-ghost btn-sm" href="#" data-open-chat>Chat with EF-Lab</a></div></div>`;
      return;
    }
    const groups = {};
    res.forEach((r) => { (groups[r.type] = groups[r.type] || []).push(r); });
    // best match first, then grouped by type
    const top = res[0];
    let i = 0, html = `<p class="sx-h">Best match</p>${itemHTML(top, q, i++)}`;
    ORDER.forEach((type) => {
      const g = (groups[type] || []).filter((r) => r !== top).slice(0, 6);
      if (g.length) html += `<p class="sx-h">${type === "FAQ" ? "FAQs" : type + (type.endsWith("s") ? "" : "s")}</p>` + g.map((r) => itemHTML(r, q, i++)).join("");
    });
    list.innerHTML = html;
  }
  function setActive(n) {
    const items = [...list.querySelectorAll(".sx-item")];
    if (!items.length) return;
    active = (n + items.length) % items.length;
    items.forEach((el, k) => el.classList.toggle("on", k === active));
    items[active].scrollIntoView({ block: "nearest" });
  }
  let lastFocus = null;
  function open(q) {
    lastFocus = document.activeElement;
    ov.hidden = false; document.body.classList.add("sx-open");
    if (typeof q === "string") input.value = q;
    render();
    setTimeout(() => { input.focus(); input.select(); }, 20);
  }
  function close() {
    ov.hidden = true; document.body.classList.remove("sx-open");
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  EF.openSearch = open;

  btn.addEventListener("click", () => open());
  let t;
  input.addEventListener("input", () => { clearTimeout(t); t = setTimeout(render, 60); });
  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setActive(active + 1); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive(active - 1); }
    else if (e.key === "Enter") {
      e.preventDefault();
      const items = [...list.querySelectorAll(".sx-item")];
      const el = items[active >= 0 ? active : 0];
      if (el) el.click();
    }
  });
  ov.addEventListener("click", (e) => {
    if (e.target.closest("[data-close]")) return close();
    const s = e.target.closest("[data-q]");
    if (s) { input.value = s.dataset.q; render(); input.focus(); return; }
    const a = e.target.closest("a");
    if (!a) return;
    if (a.hasAttribute("data-open-chat")) { close(); return; } // chatbot opens itself
    const href = a.getAttribute("href");
    close();
    // same-page anchor: scroll to it (the page is already rendered)
    const [path, hash] = href.split("#");
    const norm = (p) => (p === "" || p === "./" || p === "index.html") ? "index.html" : p;
    const here = location.pathname.split("/").pop() || "index.html";
    if (hash && (path === "" || norm(path) === norm(here))) {
      e.preventDefault();
      const el = document.getElementById(hash);
      if (el) { history.replaceState(null, "", "#" + hash); el.scrollIntoView({ behavior: "smooth", block: "start" }); }
    }
  });
  document.addEventListener("keydown", (e) => {
    const typing = /^(input|textarea|select)$/i.test((e.target.tagName || "")) || e.target.isContentEditable;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); ov.hidden ? open() : close(); }
    else if (e.key === "/" && !typing && ov.hidden) { e.preventDefault(); open(); }
    else if (e.key === "Escape" && !ov.hidden) { close(); }
  });
})();
