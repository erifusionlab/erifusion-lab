/* ==========================================================
   ERIFUSION LAB (EF) — "EF-Lab Assistant" website chatbot
   Rule-based (no external AI service): answers from site content,
   routes visitors to the right page, and can email a message to EF.
   ========================================================== */
(() => {
  "use strict";
  const EF = window.EF, esc = EF.esc;
  const MAIL = window.EF_CONTACT.email;
  const KEY = "ef-chat";

  /* ---------- Widget markup ---------- */
  const wrap = document.createElement("div");
  wrap.className = "chat";
  wrap.innerHTML = `
    <button class="chat-fab" id="chatFab" aria-label="Open EF-Lab Assistant" aria-expanded="false">
      <i class="fa-solid fa-comments"></i><span class="chat-fab-label">Ask EF-Lab</span><span class="chat-dot"></span>
    </button>
    <section class="chat-panel" id="chatPanel" role="dialog" aria-label="EF-Lab Assistant" hidden>
      <header class="chat-head">
        <span class="chat-avatar"><img src="assets/img/logo-mark.png" alt="" /></span>
        <div><b>EF-Lab Assistant</b><small><i></i> Online · automated help</small></div>
        <button class="chat-x" id="chatReset" aria-label="Restart conversation" title="Restart"><i class="fa-solid fa-rotate-right"></i></button>
        <button class="chat-x" id="chatClose" aria-label="Close assistant"><i class="fa-solid fa-xmark"></i></button>
      </header>
      <div class="chat-body" id="chatBody" aria-live="polite"></div>
      <div class="chat-quick" id="chatQuick"></div>
      <form class="chat-input" id="chatForm" autocomplete="off">
        <input id="chatText" type="text" maxlength="600" placeholder="Type your question…" aria-label="Message" />
        <button type="submit" aria-label="Send"><i class="fa-solid fa-paper-plane"></i></button>
      </form>
      <p class="chat-foot">Automated assistant · or use the <a href="support.html">contact form</a></p>
    </section>`;
  document.body.append(wrap);

  const fab = wrap.querySelector("#chatFab"), panel = wrap.querySelector("#chatPanel");
  const body = wrap.querySelector("#chatBody"), quick = wrap.querySelector("#chatQuick");
  const input = wrap.querySelector("#chatText");

  /* ---------- Conversation state (kept for this browser tab) ---------- */
  let log = [];
  try { log = JSON.parse(sessionStorage.getItem(KEY) || "[]"); } catch (e) { log = []; }
  const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify(log.slice(-40))); } catch (e) { /* ignore */ } };
  let flow = null; // message-to-engineer flow

  function bubble(who, html) {
    const el = document.createElement("div");
    el.className = "msg " + who;
    el.innerHTML = html;
    body.append(el);
    body.scrollTop = body.scrollHeight;
  }
  function user(text) { bubble("user", esc(text)); log.push({ w: "user", h: esc(text) }); save(); }
  function bot(html, chips) {
    const typing = document.createElement("div");
    typing.className = "msg bot typing";
    typing.innerHTML = "<i></i><i></i><i></i>";
    body.append(typing); body.scrollTop = body.scrollHeight;
    setTimeout(() => {
      typing.remove();
      bubble("bot", html);
      log.push({ w: "bot", h: html }); save();
      setChips(chips || DEFAULT_CHIPS);
    }, 420 + Math.min(900, html.length * 2));
  }
  const DEFAULT_CHIPS = ["Our solutions", "Solar Planner", "Invest & partner", "Energy survey", "Free videos", "Talk to us"];
  function setChips(list) { quick.innerHTML = list.map((c) => `<button type="button">${esc(c)}</button>`).join(""); }

  const link = (href, label) => `<a href="${href}">${label}</a>`;
  const btn = (href, label) => `<a class="chat-btn" href="${href}">${label} <i class="fa-solid fa-arrow-right"></i></a>`;

  /* ---------- Knowledge (matches the current website) ---------- */
  const toolHit = () => null;
  const has = (q, words) => words.some((w) => q.includes(w));

  const intents = [
    { k: [" hello", " hi ", " hey ", " hiya", "good morning", "good afternoon", "good evening", "greetings"], a: () =>
      ["Hello! 👋 I'm the EF-Lab Assistant. I can tell you about our energy solutions, the free Solar Planner, investing and partnering with us, the West Nile energy survey or our free video lessons. What would you like to know?"] },
    { k: ["invest", "investor", "partner", "partnership", "fund", "capital", "opportunity"], a: () => [
      `Energy demand in <b>West Nile</b> is rising fast and supply is unreliable. We find towns and businesses with real demand, measure it, structure the system and business model, and pilot with partners before scaling.${btn("investors.html", "Invest & partner")}`,
      ["Talk to us", "Our solutions"]] },
    { k: ["west nile", "arua", "adjumani", "koboko", "nebbi", "yumbe", "moyo", "zombo", "pakwach", "office", "adjumani office", "obongi", "terego", "maracha", "uganda", "where are you based", "location", "where are you"], a: () => [
      `Our office is in <b>Adjumani, West Nile, Uganda</b>, and we serve Uganda and East Africa. Our first focus is practical electricity and clean cooking solutions in West Nile.${btn("about.html", "About us")}`,
      ["Our solutions", "Energy survey"]] },
    { k: ["survey", "questionnaire", "have your say"], a: () => [
      `Our <b>West Nile energy survey</b> takes a few minutes. Households, businesses and institutions tell us how they use and pay for energy, which helps us see where new solutions are most needed.${btn("survey.html", "Take the survey")}`] },
    { k: ["planner", "designer", "size", "sizing", "how many panels", "estimator", "calculat", "nasa", "how big"], a: () => [
      `Our free <b>Solar Planner</b> gives a preliminary solar and battery size in about three minutes: enter your location, choose the sunshine data, add your appliances and hours of use.${btn("solar-designer.html", "Plan my solar")}`,
      ["Talk to us", "Free videos"]] },
    { k: ["price", "cost", "how much", "quote", "quotation", " charge", " fee", "budget", "afford"], a: () => [
      `Costs depend on your site, loads and location, so we don't publish fixed prices. Start with the free ${link("solar-designer.html", "Solar Planner")} for a first estimate, then send us a message and we'll suggest a next step.${btn("support.html", "Contact us")}`,
      ["Solar Planner", "Talk to us"]] },
    { k: ["mini-grid", "minigrid", "mini grid", "trading centre", "community", "village", "school", "health", "hospital", "clinic", "street light", "institution"], a: () => [
      `<b>For institutions and communities</b><ul><li>Mini-grids for trading centres the grid has not reached</li><li>Reliable supply for schools and health facilities</li><li>Solar street and security lighting</li></ul>${btn("services.html#solutions", "See solutions")}`,
      ["Invest & partner", "Talk to us"]] },
    { k: ["business", "shop", "mill", "workshop", "generator", "diesel", "welding", "cooling", "processing", "productive", "audit", "efficien"], a: () => [
      `<b>For businesses</b><ul><li>Solar with battery backup, so you use less generator fuel</li><li>Productive-use energy for milling, cooling, welding and processing</li><li>Energy audits that find where energy and money are lost</li></ul>${btn("services.html#solutions", "See solutions")}`,
      ["Solar Planner", "Talk to us"]] },
    { k: ["cook", "charcoal", "firewood", "lpg", "gas", "stove", "kitchen", "biogas"], a: () => [
      `<b>Clean cooking</b>: efficient stoves and cleaner fuels for households, schools and food businesses, which can reduce wood use and smoke in kitchens.${btn("services.html#solutions", "See solutions")}`,
      ["Energy survey", "Talk to us"]] },
    { k: ["solar", "panel", "battery", "inverter", "home system", "pump", "renewable", "hydro", "energy", "electricity", "power"], a: () => [
      `<b>Energy solutions</b> for homes, businesses and communities: home solar systems, solar with battery backup, solar water pumping, mini-grids and clean cooking.${btn("services.html", "Our solutions")}`,
      ["Solar Planner", "Talk to us"]] },
    { k: ["research", "study", "feasibility", "thesis", "data", "analysis", "forecast", " ai", "artificial", "machine learning", "evidence"], a: () => [
      `We study energy access, clean cooking, power reliability, solar and storage, and data methods such as load forecasting, and we explain what the evidence does and does not show.${btn("research.html", "Our research")}`,
      ["Talk to us"]] },
    { k: ["implement", "install", "manage", "maintenance", "maintain", "operate", "operation", "build"], a: () => [
      `We don't stop at design. We <b>study</b> the need, <b>design</b> the system, <b>implement</b> it (procurement, installation with qualified technicians, testing and commissioning) and <b>manage</b> it (operation, monitoring, maintenance and performance reporting).${btn("services.html#how", "How we work")}`,
      ["Talk to us", "Our solutions"]] },
    { k: ["motto", "slogan", "discover", "transform", "tagline"], a: () => [
      `Our motto is <b>Discover | Innovate | Transform</b>. We <b>discover</b> real energy needs through evidence, <b>innovate</b> with creative and affordable solutions, and <b>transform</b> homes, businesses and communities with clean energy.${btn("index.html#motto", "Our motto")}`] },
    { k: ["innovation", "creativ", "new idea"], a: () => [
      `We combine engineering with creativity: smart energy and data, creative system design, new business models such as pay-as-you-go, and free digital tools like our Solar Planner. Ideas we are exploring include solar cold storage, electric cooking and e-boda charging.${btn("index.html#innovation", "Innovation")}`] },
    { k: ["train", "course", "learn", "lesson", "video", "watch", "class", "free", "pvsyst", "matlab", "simulink", "homer", "software"], a: () => [
      `<b>Learn free on YouTube</b>, with no sign-up and no payment.<br><b>Available now:</b> Solar PV Design, and Power Converters (a new lesson every day from 26 December).<br><b>From 1 January 2027:</b> Batteries & Energy Storage.<br><b>From 11 January 2027:</b> Renewable Energy (15 lessons, one a day).<br><b>Coming soon:</b> Complete Solar Systems, and Solar Water Pumping.<br>Planned for later: mini-grids, clean cooking, energy efficiency, HOMER Pro, PVsyst, MATLAB & Simulink, AI for smart energy and more.${btn("videos.html", "See all free courses")}`,
      ["Solar Planner", "Our solutions"]] },
    { k: ["facebook", "tiktok", "instagram", "youtube", "whatsapp", "channel", "social media", "follow"], a: () => [
      `Follow Erifusion Lab: ${[["whatsappChannel", "WhatsApp Channel"], ["tiktok", "TikTok"], ["instagram", "Instagram"], ["facebook", "Facebook"], ["youtube", "YouTube"]].filter(([k]) => window.EF_CONTACT[k]).map(([k, n]) => link(window.EF_CONTACT[k], n)).join(" · ")}.`] },
    { k: ["contact", "email", "e-mail", "phone", " call", "reach", "address", "office"], a: () => [
      `You can reach us at ${link("mailto:" + MAIL, esc(MAIL))} or through the ${link("support.html", "contact form")}.`,
      ["Talk to us"]] },
    { k: ["service", "solution", "what do you do", "offer", "help with", "about"], a: () => [
      `Erifusion Lab <b>designs, implements and manages</b> practical energy solutions, starting in West Nile:<ul><li>${link("services.html", "Energy solutions")} for homes, businesses and communities</li><li>${link("solar-designer.html", "Free Solar Planner")}</li><li>${link("research.html", "Energy research")}</li><li>${link("investors.html", "Invest & partner")}</li></ul>`,
      ["Solar Planner", "Invest & partner", "Talk to us"]] },
    { k: ["human", "engineer", "person", "agent", "staff", "talk to", "speak", "message", "someone"], a: () => { startFlow(); return null; } }
  ];

  /* chip shortcuts */
  const chipMap = {
    "our solutions": "service", "solar planner": "planner", "invest & partner": "invest", "energy survey": "survey",
    "free videos": "video", "talk to us": "engineer"
  };
  const chipAction = {};

  /* ---------- Message-to-engineer flow ---------- */
  function startFlow() {
    flow = { step: "name", data: {} };
    bot("Sure — I'll pass your message to the Erifusion Lab team. First, what's your <b>name</b>?", ["Cancel"]);
  }
  function handleFlow(text) {
    if (/^cancel$/i.test(text)) { flow = null; return bot("No problem — cancelled. How else can I help?"); }
    const f = flow;
    if (f.step === "name") {
      if (text.length < 2) return bot("Please type your name.", ["Cancel"]);
      f.data.name = text; f.step = "contact";
      return bot(`Thanks, ${esc(text)}. What's your <b>email or phone number</b> so we can reply?`, ["Cancel"]);
    }
    if (f.step === "contact") {
      const isMail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(text), isPhone = /^[+()\d\s-]{7,}$/.test(text);
      if (!isMail && !isPhone) return bot("That doesn't look like an email or phone number — please try again.", ["Cancel"]);
      f.data.contact = text; f.step = "msg";
      return bot("Got it. Now type your <b>message</b> — what do you need help with?", ["Cancel"]);
    }
    if (f.step === "msg") {
      if (text.length < 8) return bot("Please add a little more detail so we can help.", ["Cancel"]);
      f.data.msg = text; f.step = "confirm";
      return bot(`Please confirm:<br><b>Name:</b> ${esc(f.data.name)}<br><b>Contact:</b> ${esc(f.data.contact)}<br><b>Message:</b> ${esc(f.data.msg)}`, ["Send message", "Cancel"]);
    }
    if (f.step === "confirm") {
      if (!/^send/i.test(text)) return bot("Tap <b>Send message</b> to send, or <b>Cancel</b>.", ["Send message", "Cancel"]);
      const d = f.data; flow = null;
      bot("Sending your message…", []);
      const isMail = d.contact.includes("@");
      EF.sendMail({ Source: "EF-Lab Assistant (website chat)", Name: d.name, Contact: d.contact, Message: d.msg, Page: location.href.split("?")[0], Submitted: new Date().toLocaleString() },
        `[EF Assistant] Message from ${d.name}`, isMail ? d.contact : "").then((ok) => {
        if (ok) bot(`✅ Sent! We will contact you at <b>${esc(d.contact)}</b>. For detailed or urgent issues you can also use the ${link("support.html", "support form")}.`);
        else bot(`I couldn't send it automatically (you may be offline). Please email us instead:${btn(EF.mailtoLink("Message from " + d.name, `${d.msg}\n\nName: ${d.name}\nContact: ${d.contact}`), "Send by email")}`);
      });
    }
  }

  /* ---------- Reply engine ---------- */
  function reply(raw) {
    const text = raw.trim();
    if (!text) return;
    user(text);
    if (flow) return handleFlow(text);
    const q = " " + text.toLowerCase() + " ";
    const chip = chipMap[text.toLowerCase()];
    if (chip && chipAction[chip]) return chipAction[chip]();
    if (chip) return answerFor(" " + chip + " ");
    const tool = toolHit(q);
    if (tool && !has(q, ["train", "course", "learn"])) {
      return bot(`Yes — we work with <b>${esc(tool.n)}</b>: ${esc(tool.d)}<br>We can run the work for you, review your models or advise your team.${btn("support.html?type=project", "Request help with " + esc(tool.n))}`, ["Get a quote", "Our services"]);
    }
    answerFor(q);
  }
  function answerFor(q) {
    for (const it of intents) {
      if (has(q, it.k)) {
        const r = it.a();
        if (r) bot(r[0], r[1]);
        return;
      }
    }
    bot(`I'm not sure I understood that. I can help with our energy solutions, the Solar Planner, investing, the energy survey or free videos — or pass your message to our team.`, ["Our solutions", "Solar Planner", "Talk to us"]);
  }

  /* ---------- Events ---------- */
  function greet() {
    bot(`Hi! 👋 I'm the <b>EF-Lab Assistant</b>.<br>Ask me about our energy solutions, the free Solar Planner, investing with us or our free lessons.`);
  }
  function open() {
    panel.hidden = false; fab.setAttribute("aria-expanded", "true"); wrap.classList.add("open");
    if (!body.children.length) {
      if (log.length) { log.forEach((m) => bubble(m.w, m.h)); setChips(DEFAULT_CHIPS); }
      else greet();
    }
    setTimeout(() => input.focus(), 50);
  }
  function close() { panel.hidden = true; fab.setAttribute("aria-expanded", "false"); wrap.classList.remove("open"); }
  fab.addEventListener("click", () => (panel.hidden ? open() : close()));
  wrap.querySelector("#chatClose").addEventListener("click", close);
  wrap.querySelector("#chatReset").addEventListener("click", () => { log = []; save(); flow = null; body.innerHTML = ""; greet(); });
  wrap.querySelector("#chatForm").addEventListener("submit", (e) => { e.preventDefault(); const v = input.value; input.value = ""; reply(v); });
  quick.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) reply(b.textContent); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !panel.hidden) close(); });
  document.addEventListener("click", (e) => { if (e.target.closest("[data-open-chat]")) { e.preventDefault(); open(); } });
})();
