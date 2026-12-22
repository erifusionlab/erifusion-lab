/* ==========================================================
   ERIFUSION LAB (EF) — "EF-Lab Assistant" website chatbot
   Rule-based (no external AI service): answers from site content,
   routes visitors to the right page, and can email a message to EF.
   ========================================================== */
(() => {
  "use strict";
  const EF = window.EF, esc = EF.esc;
  const GROUPS = window.EF_SERVICE_GROUPS || [];
  const PRODUCTS = window.EF_PRODUCTS || [];
  const TOOLS = window.EF_TOOLS || [];
  const COURSES = window.EF_COURSES || [];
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
      <p class="chat-foot">Automated assistant · for urgent help use <a href="support.html?type=remote">Remote support</a></p>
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
  const DEFAULT_CHIPS = ["Our services", "Technical support", "Get a quote", "Products", "Free videos", "Talk to an engineer"];
  function setChips(list) { quick.innerHTML = list.map((c) => `<button type="button">${esc(c)}</button>`).join(""); }

  const link = (href, label) => `<a href="${href}">${label}</a>`;
  const btn = (href, label) => `<a class="chat-btn" href="${href}">${label} <i class="fa-solid fa-arrow-right"></i></a>`;

  /* ---------- Knowledge ---------- */
  const groupBy = (id) => GROUPS.find((g) => g.id === id);
  const groupAnswer = (id, extra) => {
    const g = groupBy(id);
    return `<b>${esc(g.name)}</b><br>${esc(g.lead)}<ul>${g.items.slice(0, 5).map((s) => `<li>${esc(s)}</li>`).join("")}</ul>${extra || ""}${btn(window.EF_GROUP_HREF(g), "See details")}`;
  };
  const toolHit = (q) => {
    const words = q.toLowerCase();
    return TOOLS.find((t) => t.n.toLowerCase().split(/\s*\/\s*|\s*\(\s*|\)/).some((part) => {
      const p = part.trim();
      return p.length >= 3 && new RegExp("(^|[^a-z])" + p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "([^a-z]|$)").test(words);
    }));
  };
  const has = (q, words) => words.some((w) => q.includes(w));

  const intents = [
    { k: [" hello", " hi ", " hey ", " hiya", "good morning", "good afternoon", "good evening", "greetings"], a: () =>
      ["Hello! 👋 I'm the EF-Lab Assistant. I can help you find a course, an AI tool, a project guide or a service, get technical support or request a quote. What do you need today?"] },
    { k: ["thank", "thanks", "asante", "webale"], a: () => ["You're welcome! Anything else I can help with?"] },
    { k: ["ai tool", "chatgpt", "gemini", "copilot", "claude", "perplexity", "canva", "notebooklm", "grammarly", "prompt"], a: () => [
      `Our <b>AI tools directory</b> explains what each tool does, whether it's free, and how to use it — assistants, research, design, video, coding, data, education and productivity.${btn("energy.html#smart-energy", "Open the AI tools directory")}`,
      ["Courses", "Our services"]] },
    { k: ["innovation hub", "west nile", "arua", "adjumani", "koboko", "nebbi", "yumbe", "moyo", "physical lab", "sponsor", "donate", "volunteer", "partner"], a: () => [
      `The <b>Erifusion Innovation Hub</b> is our plan for a physical technology and training lab in West Nile, serving its 12 districts, Arua City and beyond. You can partner, sponsor, donate equipment or mentor.${btn("innovation-hub.html", "See the vision")}`,
      ["Talk to an engineer"]] },
    { k: ["project idea", "project guide", "submit", "showcase", "final year project", "school project", "my project"], a: () => [
      `We have step-by-step <b>project guides</b> — solar, electronics, AI chatbots, websites, smart agriculture and data — and you can submit your own project for the showcase.${btn("projects.html", "See project guides")}`,
      ["Courses"]] },
    { k: ["newsletter", "digest", "subscribe", "updates", "article"], a: () => [
      `Subscribe to the free <b>Weekly Technology Digest</b> and read our articles in ${link("research.html#insights", "Research & Insights")}.${btn("research.html#digest", "Subscribe")}`] },
    { k: ["website", "web develop", "web design", "web app", "science", "electronics", "physics", "math", "data analys"], a: () => [
      `See ${link("science.html", "Science & Engineering")} — courses, project guides and services for electronics, programming, websites and data analysis.${btn("science.html#services", "Web, data & electronics services")}`,
      ["Get a quote", "Courses"]] },
    { k: ["price", "cost", "how much", "quote", "quotation", " charge", " fee", "budget", " rate", "afford"], a: () => [
      `Every quote is tailored to your scope, size and location — so we don't publish fixed prices. Tell us what you need and we'll send a clear, fixed-scope quote. The consultation is free.${btn("support.html?type=project", "Request a quote")}`,
      ["Talk to an engineer", "Our services"]] },
    { k: ["remote", "support", "not working", "broken", "fault", "error", "repair", "fix", "troubleshoot", "problem", "issue", " down ", "faulty", "damaged"], a: () => [
      `<b>Technical support & repair</b><br>We help remotely first — by phone, video call or remote desktop (AnyDesk / TeamViewer) — and visit on-site when needed.<ul><li>Electrical faults & wiring</li><li>Solar, inverter & battery problems</li><li>Electronics & control-board repair</li><li>Generators & UPS</li><li>Monitoring dashboards & meter data</li></ul>Tip: have photos, error codes and the model number ready.${btn("support.html?type=remote", "Request remote support")}`,
      ["Repair service", "On-site visit", "Talk to an engineer", "Our services"]] },
    { k: ["on-site", "onsite", "visit", "install", "installation", "commission", "wiring", "hardware", "panel build", "switchgear", "prototype", "embedded", "esp32", "arduino", "raspberry"], a: () =>
      [groupAnswer("hardware"), ["Request a site visit", "Energy services", "Get a quote"]] },
    { k: ["electric motorcycle", "e-boda", "boda", "ev ", " evs", "electric vehicle", "electric car", "electric bus", "charging station", "charger", "battery swap", "e-mobility", "emobility", "transport", "tuk"], a: () =>
      [groupAnswer("emobility", `See our ${link("energy.html#transport", "e-mobility services")}.<br>`), ["Get a quote", "Technical support"]] },
    { k: ["cook", "charcoal", "firewood", "lpg", "gas cylinder", "pressure cooker", "induction", "stove", "kitchen"], a: () =>
      [groupAnswer("cleancooking", `See our ${link("energy.html#cooking", "clean cooking services")}.<br>`), ["Get a quote", "Technical support"]] },
    { k: ["solar", "wind", "hydro", "biogas", "biomass", "renewable", "efficien", "pv ", "panel", "battery", "inverter size", "mini-grid", "minigrid", "mini grid", "energy", "power system", "load flow", "audit", "electricity bill"], a: () =>
      [groupAnswer("renewables", `Design it live in our ${link("energy.html#design-lab", "Energy Design Lab")} — know your electricity bill, then size solar, battery, inverter and MPPT.<br>`), ["Solar estimator", "Technical support", "Get a quote"]] },
    { k: ["research", "feasibility", "study", "thesis", "dissertation", "survey", "proposal", "grant", "consult", "lcoe", "spss", "stata", "data analysis", "analyse my data", "analyze my data", "statistic", "regression", "questionnaire", "methodology", "publication", "journal", "simulation", "nvivo"], a: () => [groupAnswer("research"), ["Get a quote", "Talk to an engineer"]] },
    { k: ["predictive", "maintenance", "failure", "anomaly", "theft", "battery health"], a: () =>
      [groupAnswer("maintenance", `See ${link("energy.html#smart-energy", "Smart energy & analytics")}.<br>`), ["Get a quote", "Products"]] },
    { k: ["data", "dashboard", "power bi", "analysis", "analytics", " ai", "artificial", "machine learning", "forecast", "monitoring", "smart meter", "automation"], a: () =>
      [groupAnswer("forecasting", `Try the ${link("research.html#analytics", "live analytics demo")} with your own CSV.<br>`), ["Get a quote", "Products", "Free videos"]] },
    { k: ["train", "course", "learn", " class", "teach", "certificate", "academy", "workshop"], a: () => [
      `<b>Learn free on YouTube</b> — our lessons are 100% free, no sign-up and no payment. Start with the new <b>Solar PV Design Masterclass</b> (one lesson every day), plus Shorts, Solar Power Made Simple and Electricity Made Simple.${btn("videos.html", "Watch free videos")}`,
      ["Our services", "Get a quote"]] },
    { k: ["product", "demo", "ready-made", "ready made", "package"], a: () => [
      `<b>Our products</b> — configured and branded for you:<ul>${PRODUCTS.map((p) => `<li>${esc(p.name)}</li>`).join("")}</ul>${btn("products.html", "View products")}`,
      ["Request a demo", "Get a quote"]] },
    { k: ["free course", "free class", "free lesson", "basics", "basic course", "video", "watch"], a: () => [
      `Yes! Watch our <b>energy lessons free on YouTube</b>: ${link(window.EF_CONTACT.youtubeBasics || window.EF_CONTACT.youtube, "open the free videos")}. No sign-up and no payment.${btn("videos.html", "All free videos")}`] },
    { k: ["facebook", "tiktok", "instagram", "youtube", "free kit", "whatsapp", "channel", "social media", "follow"], a: () => [
      `Follow Erifusion Lab: ${[["whatsappChannel", "WhatsApp Channel"], ["tiktok", "TikTok"], ["instagram", "Instagram"], ["facebook", "Facebook"], ["youtube", "YouTube"]].filter(([k]) => window.EF_CONTACT[k]).map(([k, n]) => link(window.EF_CONTACT[k], n)).join(" · ")}.`] },
    { k: ["contact", "email", "e-mail", "phone", " call", "reach", "address", "location", "where are you", "office"], a: () => [
      `You can reach us at ${link("mailto:" + MAIL, esc(MAIL))}${window.EF_CONTACT.whatsapp ? `, on ${link("https://wa.me/" + window.EF_CONTACT.whatsapp, "WhatsApp (" + esc(window.EF_CONTACT.phone) + ")")}` : ""}, or send a detailed request through the ${link("support.html", "support form")} — it goes straight to our team. We work with clients both remotely and on-site.`,
      ["Talk to an engineer", "Technical support"]] },
    { k: ["software", "tool", "support for", "do you use", "do you work with"], a: () => [
      `We work with 70 energy engineering, data and AI tools — from HOMER Pro, PVsyst, ETAP and PowerFactory to MATLAB, Power BI and Python.${btn("tools.html", "Browse software we support")}`,
      ["Our services", "Free videos"]] },
    { k: ["service", "what do you do", "offer", "help with", "capabilit"], a: () => [
      `Here's what we do:<ul>${GROUPS.map((g) => `<li>${link(window.EF_GROUP_HREF(g), esc(g.name))}</li>`).join("")}</ul>Which one interests you?`,
      ["Technical support", "Energy services", "Get a quote"]] },
    { k: ["human", "engineer", "person", "agent", "staff", "talk to", "speak", "message", "someone"], a: () => { startFlow(); return null; } }
  ];

  /* chip shortcuts */
  const chipMap = {
    "our services": "services", "technical support": "support", "get a quote": "quote", "products": "products", "training": "training", "free videos": "training",
    "talk to an engineer": "engineer", "repair service": "repair", "on-site visit": "onsite", "request a site visit": "onsite",
    "energy services": "solar", "solar estimator": "estimator", "request a demo": "demo", "register for training": "trainreg"
  };
  const chipAction = {
    repair: () => bot(`For repairs, tell us the equipment, brand/model and the fault. We'll advise if it can be fixed remotely or needs a workshop / site visit.${btn("support.html?type=repair", "Request a repair")}`),
    onsite: () => bot(`Book an engineer visit, installation or commissioning here:${btn("support.html?type=onsite", "Request on-site support")}`),
    estimator: () => bot(`Our free estimator sizes PV, battery and inverter in seconds:${btn("tools.html#solar-calc", "Open the solar estimator")}`),
    demo: () => bot(`Choose the product and a preferred date — we'll schedule a live demo.${btn("support.html?type=demo", "Request a demo")}`),
    trainreg: () => bot(`Our lessons are free on YouTube:${btn("videos.html", "Watch free videos")}`)
  };

  /* ---------- Message-to-engineer flow ---------- */
  function startFlow() {
    flow = { step: "name", data: {} };
    bot("Sure — I'll pass your message to an EF engineer. First, what's your <b>name</b>?", ["Cancel"]);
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
      if (text.length < 8) return bot("Please add a little more detail so the engineer can help.", ["Cancel"]);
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
        if (ok) bot(`✅ Sent! An EF engineer will contact you at <b>${esc(d.contact)}</b>. For detailed or urgent issues you can also use the ${link("support.html", "support form")}.`);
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
    if (chip) {
      const map = { services: "service", support: "support", quote: "quote", products: "product", training: "train", engineer: "engineer", solar: "solar" };
      return answerFor(" " + map[chip] + " ");
    }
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
    bot(`I'm not sure I understood that. I can help with services, technical support, quotes, products or training — or pass your message to an engineer.`, ["Our services", "Technical support", "Talk to an engineer"]);
  }

  /* ---------- Events ---------- */
  function greet() {
    bot(`Hi! 👋 I'm the <b>EF-Lab Assistant</b>.<br>Ask me about courses, AI tools, projects or services — or get technical support.`);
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
