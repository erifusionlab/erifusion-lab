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

  // pages & key sections
  [
    ["Home", "Page", "index.html", "fa-house", "marketplace start main featured offers", 4],
    ["Energy — power, transport & clean cooking", "Page", "energy.html", "fa-solar-panel", "energy power electricity grid generator renewable solar wind hydro biomass biogas battery inverter efficiency mini-grid on-grid off-grid standalone hybrid transport cooking", 6],
    ["Transport & e-mobility — EVs, charging & battery swap", "Section", "energy.html#transport", "fa-motorcycle", "transport e-mobility electric motorcycle boda e-boda tuk car bus boat ev charging charger battery swap station fleet fuel petrol diesel", 5],
    ["Clean cooking — electric, biogas & LPG", "Section", "energy.html#cooking", "fa-fire-burner", "clean cooking cook charcoal firewood lpg gas biogas electric pressure cooker epc induction stove kitchen school hospital smoke", 5],
    ["Virtual energy meter — prepaid units, kWh & bill", "Tool", "energy.html#meter", "fa-gauge-high", "meter virtual smart meter prepaid units token yaka kwh credit bill tariff appliances consumption electricity", 6],
    ["Energy design lab — live calculators", "Tool", "energy.html#design-lab", "fa-calculator", "design demo calculator load demand bill electricity bill tariff price country solar battery inverter mppt charge controller string sizing", 6],
    ["Know your electricity bill — by country", "Tool", "energy.html#lab-bill", "fa-file-invoice-dollar", "electricity bill tariff price per kwh umeme uedcl yaka kenya power tanesco reg zesco eskom purc nerc cost units", 6],
    ["Smart energy & analytics — AI applied to energy", "Page", "energy.html#smart-energy", "fa-brain", "ai artificial intelligence generative chatgpt prompt prompting machine learning python iot robotics automation agriculture business education forecasting predictive maintenance energy ai", 9],
    ["Science & Engineering — electronics, programming, web & data", "Page", "science.html", "fa-atom", "science engineering electrical electronics circuits computer science programming web development website maths mathematics physics data science analytics design", 9],
    ["AI tools directory — ChatGPT, Gemini, Canva & more", "Page", "energy.html#smart-energy", "fa-toolbox", "ai tools directory chatgpt gemini copilot claude perplexity canva firefly runway capcut cursor notebooklm grammarly notion free paid", 9],
    ["Design software we support — HOMER, PVsyst, MATLAB/Simulink, Python, EPLAN, AutoCAD Electrical", "Page", "energy.html#design-software", "fa-laptop-code", "design software homer pvsyst matlab simulink python eplan autocad electrical etap powerfactory dialux revit solidworks remote support technical report reports project design simulation model", 10],
    ["Verify a certificate — check an Erifusion Lab / EF Academy certificate ID", "Page", "verify.html", "fa-award", "verify certificate check certificate id qr code genuine authentic course completion academy diploma", 10],
    ["Idea Lab — idea generator & innovation challenges", "Page", "idea-lab.html", "fa-wand-magic-sparkles", "idea ideas generator creativity creative innovation challenge challenges invent invention design thinking toolkit", 9],
    ["AI prompt library — copy-ready prompts", "Section", "energy.html#smart-energy#prompts", "fa-keyboard", "prompt prompts library chatgpt template copy students teachers business farmers", 7],
    ["Engineering calculators — Ohm's law, energy cost, LED, battery", "Tool", "science.html#calculators", "fa-calculator", "calculator ohm ohms law voltage current resistance power energy cost kwh led resistor battery runtime ah", 8],
    ["Practical projects — step-by-step guides", "Page", "projects.html", "fa-screwdriver-wrench", "projects project guides build practical solar irrigation chatbot website arduino electronics data submit showcase", 8],
    ["Submit a project or article", "Section", "projects.html#submit", "fa-upload", "submit project article contribute write publish showcase community", 5],
    ["Innovation Hub — future lab in West Nile", "Page", "innovation-hub.html", "fa-lightbulb", "innovation hub lab west nile arua city adjumani koboko madi-okollo maracha moyo nebbi obongi pakwach terego yumbe zombo districts physical facility equipment robotics computer lab partner sponsor donate volunteer", 8],
    ["Articles & insights", "Section", "research.html#insights", "fa-newspaper", "articles insights news discoveries blog learn read", 6],
    ["Weekly technology digest — newsletter", "Section", "research.html#digest", "fa-envelope-open-text", "newsletter digest weekly subscribe email updates question of the week", 6],
    ["Free learning resources", "Section", "research.html#resources", "fa-gift", "free resources notes guides lessons download", 6],
    ["Research & Insights — research, data & models", "Page", "research.html", "fa-flask", "research thesis analysis models forecasting machine learning simulation fields how soon turnaround", 6],
    ["All services", "Page", "services.html", "fa-microchip", "technology all services what we do", 3],
    ["Products & packages", "Page", "products.html", "fa-box-open", "products ready-made systems packages", 4],
    ["Tools & software", "Page", "tools.html", "fa-layer-group", "software tools estimator demo", 4],
    ["Free videos on YouTube — Solar PV Design Masterclass", "Page", "videos.html", "fa-play", "free videos youtube lessons course learn solar pv design masterclass shorts watch", 7],
    ["About Erifusion Lab", "Page", "about.html", "fa-building", "company who we are values story", 4],
    ["Support & quotes", "Page", "support.html", "fa-headset", "help request quote form ticket contact", 4],
    ["Solar system estimator", "Tool", "tools.html#solar-calc", "fa-solar-panel", "calculator sizing size pv battery inverter kwp free", 4],
    ["Analytics demo", "Tool", "tools.html#analytics", "fa-chart-line", "csv chart forecast data upload demo", 3],
    ["Software we support", "Section", "tools.html#software", "fa-layer-group", "tools list catalogue energy software", 3],
    ["Service packages", "Section", "products.html#packages", "fa-box-open", "bundles packages offers price", 3],
    ["Industries we serve", "Section", "about.html#industries", "fa-industry", "sectors clients", 3],
    ["Erifusion Lab & Innovation Hub", "Section", "about.html#branches", "fa-sitemap", "branches brand structure vision mission objectives", 2],
    ["Ways to work with us", "Section", "about.html#engagement", "fa-handshake", "engagement models consultancy partnership managed support", 2],
    ["Frequently asked questions", "Section", "about.html#faq", "fa-circle-question", "faq questions answers", 3]
  ].forEach(([t, type, href, icon, k, w]) => add({ t, type, href, icon, k, w }));

  (W.EF_TRENDS || []).forEach((x) => add({ t: x.t, type: "Trend", sub: x.d, k: x.f + " " + x.why + " new future emerging trending technology", href: (x.dept === "energy" ? "energy.html" : "science.html") + "#trends", icon: x.icon, w: 3 }));
  (W.EF_CHALLENGES || []).forEach((c) => add({ t: c.t, type: "Challenge", sub: c.p, k: c.goal + " innovation challenge", href: "idea-lab.html#" + c.id, icon: c.icon, w: 4 }));
  (W.EF_PROMPTS || []).forEach((p) => add({ t: "Prompt: " + p.t, type: "AI prompt", sub: p.who, k: p.p, href: "energy.html#smart-energy#prompts", icon: "fa-keyboard", w: 2 }));
  (W.EF_AI_TOOLS || []).forEach((t) => add({ t: t.n + " — AI tool", type: "AI tool", sub: t.d, k: t.by + " " + t.cat + " " + t.f.join(" ") + " " + t.use, href: "energy.html#smart-energy?cat=" + t.cat, icon: "fa-robot", w: 4 }));
  (W.EF_PROJECTS || []).forEach((p) => add({ t: p.t, type: "Project guide", sub: p.lvl + " · " + p.time + " · " + p.d, k: p.parts.join(" ") + " project build", href: "projects.html#" + p.id, icon: p.icon, w: 4 }));
  (W.EF_ARTICLES || []).forEach((a) => add({ t: a.t, type: "Article", sub: a.d, href: "research.html#insights", icon: a.icon, w: 3 }));
  (W.EF_EXPERTISE || []).forEach((x) => add({ t: x.t, type: "Expertise", sub: x.d, href: x.href, icon: x.icon, w: 7 }));
  (W.EF_SERVICE_CATS || []).forEach((c) => add({ t: c.name, type: "Category", sub: c.d, href: c.page || "services.html#" + c.id, icon: c.icon, w: 3 }));
  (W.EF_SERVICE_GROUPS || []).forEach((g) => {
    add({ t: g.name, type: "Service area", sub: g.short, k: g.lead + " " + g.tools + " " + (g.desc || ""), href: W.EF_GROUP_HREF(g), icon: g.icon, w: 6 });
    g.items.forEach((it) => add({ t: it, type: "Service", sub: g.name, k: g.tools, href: W.EF_GROUP_HREF(g), icon: g.icon, w: 3 }));
  });
  (W.EF_PRODUCT_CATS || []).forEach((c) => add({ t: c.name + " products", type: "Category", sub: c.d, href: "products.html#" + c.id, icon: c.icon, w: 2 }));
  (W.EF_PRODUCTS || []).forEach((p) => add({ t: p.name, type: "Product", sub: p.pitch, k: p.feats.join(" ") + " " + p.tag, href: "products.html#" + slug(p.name), icon: p.icon, w: 3 }));
  (W.EF_PACKAGES || []).forEach((p) => add({ t: p.n + " package", type: "Package", sub: p.d, href: "products.html#packages", icon: "fa-box-open", w: 2 }));
  const toolCat = Object.fromEntries((W.EF_TOOL_CATS || []).map((c) => [c.id, c.label]));
  (W.EF_TOOLS || []).forEach((t) => add({ t: t.n, type: "Software", sub: toolCat[t.c] || "", k: t.d, href: "tools.html#software", icon: "fa-cube", w: 1 }));
  (W.EF_INDUSTRIES || []).forEach((x) => add({ t: x.n, type: "Industry", sub: x.d, href: "about.html#industries", icon: x.icon, w: 1 }));
  (W.EF_FAQ || []).forEach((f) => add({ t: f.q, type: "FAQ", sub: f.a, href: "about.html#faq", icon: "fa-circle-question", w: 2 }));
  (W.EF_SUPPORT_TYPES || []).forEach((t) => add({ t: "Request: " + t.name, type: "Request", sub: t.d, href: "support.html?type=" + t.id, icon: t.icon, w: 2 }));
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
    const here = location.pathname.split("/").pop() || "index.html";
    if (hash && (path === "" || path === here)) {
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
