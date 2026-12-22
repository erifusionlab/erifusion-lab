/* ==========================================================
   ERIFUSION LAB (EF) — Innovation & creativity tools
   • Idea generator        [data-idea-gen]
   • Innovation challenges [data-challenges] (optional data-dept="energy|ai|science")
   • Creativity toolkit    [data-toolkit]
   • AI prompt library     [data-prompts]
   • Engineering calcs     [data-calcs]
   Edit the arrays below to add content.
   ========================================================== */

/* ---------- Innovation challenges (open problems from the region) ---------- */
window.EF_CHALLENGES = [
  { id: "c-cold", dept: "energy", icon: "fa-snowflake", lvl: "Intermediate", t: "Keep the catch fresh without the grid",
    p: "Fishing communities along the Albert Nile lose income when fish spoil before reaching market.",
    goal: "Design a solar-powered cooling solution a fishing group can afford, run and repair.", hint: "solar-cold-box" },
  { id: "c-school-cook", dept: "energy", icon: "fa-fire-burner", lvl: "Intermediate", t: "Cook school lunch without firewood",
    p: "Many boarding schools burn large amounts of firewood every day, with smoky kitchens and rising costs.",
    goal: "Propose a cleaner cooking system (biogas, briquettes, electric or a mix) with costs and savings.", hint: "biogas" },
  { id: "c-kiosk", dept: "energy", icon: "fa-store", lvl: "Beginner", t: "A solar charging business for a market",
    p: "Traders and boda riders in rural markets need phone charging and lighting where grid power is weak.",
    goal: "Design a solar kiosk: equipment, daily energy, prices and how fast it pays back.", hint: "home-solar" },
  { id: "c-eboda", dept: "energy", icon: "fa-motorcycle", lvl: "Advanced", t: "Plan a battery-swap point for e-bodas",
    p: "Electric motorcycles need fast, reliable charging before riders can switch from petrol.",
    goal: "Size a solar-backed swap station for 20 riders: batteries, chargers, energy and cost per km.", hint: "energy-analysis" },
  { id: "c-farm-bot", dept: "ai", icon: "fa-comments", lvl: "Intermediate", t: "Farm advice in Lugbara, Alur, Kakwa or Madi",
    p: "Farmers often can't reach an extension officer in time, and most advice online is in English.",
    goal: "Build a chatbot that answers verified farming questions in a local language — and knows when to refer.", hint: "farm-chatbot" },
  { id: "c-pest", dept: "ai", icon: "fa-bug", lvl: "Intermediate", t: "Spot crop disease early from a photo",
    p: "Diseases spread fast when they're noticed late, and expert help is far away.",
    goal: "Train and test an image model on local leaf photos; measure how often it is right.", hint: "agri-ai" },
  { id: "c-small-biz", dept: "ai", icon: "fa-briefcase", lvl: "Beginner", t: "AI assistant for a small shop",
    p: "Small businesses spend hours on stock lists, receipts and customer messages.",
    goal: "Use free AI tools to save a real shop at least 3 hours a week — and prove it.", hint: "ai-business" },
  { id: "c-water", dept: "science", icon: "fa-faucet-drip", lvl: "Beginner", t: "Never run out of water at school",
    p: "School and clinic tanks often run dry without warning.",
    goal: "Build a low-cost tank level alarm and a simple weekly water-use chart.", hint: "water-monitor" },
  { id: "c-weather", dept: "science", icon: "fa-cloud-sun-rain", lvl: "Intermediate", t: "Local weather data for planting decisions",
    p: "Farmers plan planting with little local rainfall data.",
    goal: "Build a school weather station and share simple weekly rainfall summaries.", hint: "weather-station" },
  { id: "c-records", dept: "science", icon: "fa-school", lvl: "Intermediate", t: "Paper-free records for a school or clinic",
    p: "Paper registers get lost or damaged, and reports take days to compile.",
    goal: "Build a secure, phone-friendly records app and test it with real staff.", hint: "school-records" },
  { id: "c-dryer", dept: "energy", icon: "fa-sun", lvl: "Beginner", t: "Dry the harvest with the sun's heat",
    p: "Mangoes, cassava and fish spoil after harvest, and drying on the ground is slow, dusty and loses value.",
    goal: "Build a solar dryer that needs no electricity and prove it dries faster and cleaner than open-air drying.", hint: "solar-dryer" },
  { id: "c-sat", dept: "science", icon: "fa-satellite", lvl: "Beginner", t: "Watch your district change from space",
    p: "Forest loss, wetland drainage and changing farmland are hard to see from the ground.",
    goal: "Use free satellite images to map change in one parish over 5 years and present it to local leaders.", hint: "sat-map" },
  { id: "c-print", dept: "science", icon: "fa-cube", lvl: "Intermediate", t: "Make the spare part instead of waiting weeks",
    p: "Small broken plastic parts — knobs, clips, brackets — stop machines, and replacements take weeks to arrive.",
    goal: "Design and 3D-print a working replacement part, test it, and publish the file so others can print it.", hint: "print-3d" },
  { id: "c-blocks", dept: "science", icon: "fa-cubes-stacked", lvl: "Intermediate", t: "Cheaper, stronger building blocks",
    p: "Building costs keep rising, and fired bricks burn large amounts of wood.",
    goal: "Test soil–cement block mixes and find the cheapest one that passes a strength and water test.", hint: "soil-blocks" },
  { id: "c-safe-water", dept: "science", icon: "fa-flask-vial", lvl: "Beginner", t: "Is this water safe to drink?",
    p: "Families use boreholes, springs and rivers without knowing which sources are safest.",
    goal: "Test 5 local water sources, map the results and share clear safe-water advice (with lab checks for bacteria).", hint: "water-test" }
];

/* ---------- Idea generator building blocks ---------- */
window.EF_IDEA_PARTS = {
  who: [
    ["smallholder farmers", "grow more and lose less after harvest"], ["fishing communities", "keep fish fresh and get better prices"],
    ["market traders", "cut costs and serve customers after dark"], ["boda boda riders", "spend less on fuel and repairs"],
    ["schools", "teach science practically and cut energy bills"], ["health centres", "keep power, vaccines and records reliable"],
    ["refugee-hosting communities", "get clean energy, water and skills"], ["women's savings groups", "start and grow small businesses"],
    ["young people", "learn digital skills and earn an income"], ["households", "cook cleanly and pay less for energy"]
  ],
  tech: [
    ["solar power & batteries", "fa-solar-panel", "energy"], ["clean cooking (biogas, briquettes, e-cooking)", "fa-fire-burner", "energy"],
    ["electric mobility", "fa-motorcycle", "energy"], ["an AI chatbot", "fa-comments", "ai"], ["machine learning on data", "fa-brain", "ai"],
    ["IoT sensors (ESP32 / Arduino)", "fa-microchip", "science"], ["a mobile-friendly web app", "fa-mobile-screen", "science"],
    ["a data dashboard", "fa-chart-line", "science"]
  ],
  twist: ["that costs under $100 to start", "that works without internet", "that a local technician can repair", "that pays for itself within a year",
    "that uses local materials", "that works in local languages", "that can be shared by a group", "that runs on solar only"]
};

/* ---------- Creativity toolkit ---------- */
window.EF_TOOLKIT = [
  { icon: "fa-ear-listen", t: "1. Listen", d: "Talk to at least 5 people who have the problem. Ask what they do today and what it costs them.", q: "Who has this problem, and what does it cost them?" },
  { icon: "fa-crosshairs", t: "2. Define", d: "Write the problem in one sentence: \"[Who] needs a way to [do what] because [why].\"", q: "Can you explain the problem in one sentence?" },
  { icon: "fa-lightbulb", t: "3. Imagine", d: "List 10 ideas before choosing one. Combine, borrow from other fields, remove a step.", q: "What would a cheaper, simpler or solar-only version look like?" },
  { icon: "fa-hammer", t: "4. Build", d: "Make the smallest working version in days, not months — a sketch, a breadboard, a spreadsheet.", q: "What can you test this week with what you already have?" },
  { icon: "fa-vial-circle-check", t: "5. Test & improve", d: "Let real users try it. Measure one number (cost, time, litres, kWh) before and after.", q: "What number proves it works?" }
];

/* ---------- AI prompt library ---------- */
window.EF_PROMPTS = [
  { who: "Students", icon: "fa-user-graduate", t: "Explain a topic simply",
    p: "I am a [level, e.g. Senior 4] student in Uganda. Explain [topic] in simple words with one everyday example from Uganda. Then give me 3 practice questions and the answers separately." },
  { who: "Students", icon: "fa-user-graduate", t: "Check my understanding",
    p: "Ask me 5 questions, one at a time, to test my understanding of [topic]. After each answer, tell me what I got right, what I missed, and a hint." },
  { who: "Teachers", icon: "fa-chalkboard-user", t: "Plan a practical lesson",
    p: "Create a 40-minute practical lesson plan on [topic] for [class] with no lab equipment except [materials available]. Include objectives, steps, a group activity and 3 assessment questions." },
  { who: "Teachers", icon: "fa-chalkboard-user", t: "Make a marking guide",
    p: "Write a simple marking guide (rubric) out of 20 for this assignment: [paste assignment]. Use 4 criteria with clear descriptions for each score." },
  { who: "Business", icon: "fa-store", t: "Write a product description",
    p: "Write a short, honest product description (60 words) for [product] sold in [town]. Mention price [price], 3 benefits and how to order. Friendly tone, no exaggeration." },
  { who: "Business", icon: "fa-store", t: "Summarise my sales",
    p: "Here are my sales for the week: [paste table]. Summarise the total, best and worst products, and give 3 practical ideas to increase sales. Show your calculations." },
  { who: "Farmers", icon: "fa-seedling", t: "Plan a planting season",
    p: "I farm [size] acres of [crop] in [district], Uganda. Give me a simple season plan: land preparation, planting time, spacing, fertiliser and pest checks, as a week-by-week table. Remind me to confirm with an extension officer." },
  { who: "Engineers", icon: "fa-helmet-safety", t: "Check my calculation",
    p: "Check this calculation step by step and point out any errors in units or method: [paste calculation]. Then show the corrected version." },
  { who: "Engineers", icon: "fa-helmet-safety", t: "Write a project report",
    p: "Turn these notes into a 1-page technical report with sections: Problem, Method, Results (table), Recommendations. Keep all numbers exactly as given: [paste notes]." },
  { who: "Everyone", icon: "fa-users", t: "Get a second opinion",
    p: "Here is my answer/plan: [paste]. List its 3 biggest weaknesses, what might be wrong or missing, and how to improve it." }
];

/* ---------- Renderers ---------- */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const deptName = { energy: "Energy", ai: "Smart Energy & AI", science: "Science & Engineering" };
  const PROJ = window.EF_PROJECTS || [];

  /* Innovation challenges */
  $$("[data-challenges]").forEach((host) => {
    const only = host.dataset.dept;
    const list = window.EF_CHALLENGES.filter((c) => !only || c.dept === only);
    host.innerHTML = list.map((c) => {
      const guide = PROJ.find((p) => p.id === c.hint);
      return `<article class="chal" id="${c.id}">
        <div class="chal-top"><span class="chal-ico"><i class="fa-solid ${c.icon}"></i></span><span class="chal-dept">${esc(deptName[c.dept])}</span><span class="chal-lvl">${esc(c.lvl)}</span></div>
        <h3>${esc(c.t)}</h3>
        <p class="chal-p"><b>The problem:</b> ${esc(c.p)}</p>
        <p class="chal-g"><b>Your challenge:</b> ${esc(c.goal)}</p>
        <div class="chal-actions">${guide ? `<a class="mk-link" href="projects.html#${guide.id}">Starter guide <i class="fa-solid fa-arrow-right"></i></a>` : ""}<a class="btn btn-primary btn-sm" href="projects.html?idea=${encodeURIComponent(c.t)}#submit">Take the challenge</a></div>
      </article>`;
    }).join("");
  });

  /* Idea generator */
  $$("[data-idea-gen]").forEach((host) => {
    const P = window.EF_IDEA_PARTS;
    const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
    const state = { who: pick(P.who), tech: pick(P.tech), twist: pick(P.twist), lock: {} };
    host.innerHTML = `<div class="idea">
      <div class="idea-parts">
        <button type="button" class="idea-part" data-k="who"><small>Who it helps</small><b></b><i class="fa-solid fa-lock-open" title="Lock"></i></button>
        <button type="button" class="idea-part" data-k="tech"><small>Technology</small><b></b><i class="fa-solid fa-lock-open" title="Lock"></i></button>
        <button type="button" class="idea-part" data-k="twist"><small>Creative twist</small><b></b><i class="fa-solid fa-lock-open" title="Lock"></i></button>
      </div>
      <p class="idea-tip"><i class="fa-solid fa-circle-info"></i> Tap a card to lock it, then shuffle the rest.</p>
      <div class="idea-out" aria-live="polite"></div>
      <div class="idea-actions"><button type="button" class="btn btn-primary" data-shuffle><i class="fa-solid fa-shuffle"></i> New idea</button><a class="btn btn-ghost" data-send href="#"><i class="fa-solid fa-paper-plane"></i> Work on this idea</a></div>
    </div>`;
    const draw = () => {
      const [who, goal] = state.who, [tech, icon, dept] = state.tech;
      $('[data-k="who"] b', host).textContent = who;
      $('[data-k="tech"] b', host).textContent = tech;
      $('[data-k="twist"] b', host).textContent = state.twist;
      $$(".idea-part", host).forEach((b) => { const on = !!state.lock[b.dataset.k]; b.classList.toggle("locked", on); $("i", b).className = "fa-solid " + (on ? "fa-lock" : "fa-lock-open"); b.setAttribute("aria-pressed", on); });
      const title = `Use ${tech} to help ${who} ${goal}, ${state.twist}.`;
      const related = PROJ.filter((p) => p.cat === (dept === "science" ? "electronics" : dept)).slice(0, 2);
      $(".idea-out", host).innerHTML = `<span class="idea-ico"><i class="fa-solid ${icon}"></i></span><div><p class="eyebrow">Your project brief · ${esc(deptName[dept])}</p><h3>${esc(title)}</h3>
        <ol><li>Talk to 5 ${esc(who)} about the problem.</li><li>Sketch 3 ways ${esc(tech)} could help — pick the simplest.</li><li>Build a small test version in one week.</li><li>Measure one number before and after (cost, time, kWh, litres).</li></ol>
        ${related.length ? `<p class="idea-rel">Starter guides: ${related.map((p) => `<a href="projects.html#${p.id}">${esc(p.t)}</a>`).join(" · ")}</p>` : ""}</div>`;
      $("[data-send]", host).href = "projects.html?idea=" + encodeURIComponent(title) + "#submit";
    };
    const shuffle = () => { ["who", "tech", "twist"].forEach((k) => { if (!state.lock[k]) state[k] = pick(P[k]); }); draw(); };
    host.addEventListener("click", (e) => {
      const part = e.target.closest(".idea-part"); if (part) { const k = part.dataset.k; state.lock[k] = !state.lock[k]; draw(); return; }
      if (e.target.closest("[data-shuffle]")) shuffle();
    });
    draw();
  });

  /* Pre-fill the project submission form from an idea or challenge */
  const ideaQ = new URLSearchParams(location.search).get("idea");
  const titleBox = document.querySelector('form[data-mailform] input[name="Title"]');
  if (ideaQ && titleBox) titleBox.value = ideaQ.slice(0, 160);

  /* Creativity toolkit */
  $$("[data-toolkit]").forEach((host) => {
    host.innerHTML = window.EF_TOOLKIT.map((s) => `<div class="tk"><i class="fa-solid ${s.icon}"></i><b>${esc(s.t)}</b><span>${esc(s.d)}</span><em>${esc(s.q)}</em></div>`).join("");
  });

  /* AI prompt library */
  $$("[data-prompts]").forEach((host) => {
    const groups = [...new Set(window.EF_PROMPTS.map((p) => p.who))];
    let cur = "All";
    host.innerHTML = `<div class="chips" role="toolbar" aria-label="Prompt categories">${["All", ...groups].map((g) => `<button type="button" data-g="${esc(g)}" aria-pressed="${g === "All"}">${esc(g)}</button>`).join("")}</div><div class="card-grid prompt-grid"></div>`;
    const grid = $(".prompt-grid", host);
    const draw = () => {
      grid.innerHTML = window.EF_PROMPTS.filter((p) => cur === "All" || p.who === cur).map((p, i) => `<article class="prm"><div class="prm-top"><i class="fa-solid ${p.icon}"></i><span>${esc(p.who)}</span></div><h3>${esc(p.t)}</h3><p class="prm-text">${esc(p.p).replace(/\[([^\]]+)\]/g, "<mark>[$1]</mark>")}</p><button type="button" class="btn btn-ghost btn-sm" data-copy="${esc(p.p)}"><i class="fa-regular fa-copy"></i> Copy prompt</button></article>`).join("");
    };
    host.addEventListener("click", async (e) => {
      const g = e.target.closest("[data-g]");
      if (g) { cur = g.dataset.g; $$("[data-g]", host).forEach((b) => b.setAttribute("aria-pressed", b === g)); draw(); return; }
      const c = e.target.closest("[data-copy]");
      if (c) {
        try { await navigator.clipboard.writeText(c.dataset.copy); c.innerHTML = '<i class="fa-solid fa-check"></i> Copied — fill in the [brackets]'; }
        catch (x) { c.textContent = "Select the text above to copy"; }
        setTimeout(() => { c.innerHTML = '<i class="fa-regular fa-copy"></i> Copy prompt'; }, 2500);
      }
    });
    draw();
  });

  /* Engineering calculators */
  $$("[data-calcs]").forEach((host) => {
    const SETS = { science: ["ohm", "div", "led", "tank", "data"], energy: ["cost", "cook", "moto", "batt"] };
    const FORMS = {
      "ohm": "<form class=\"calc\" data-calc=\"ohm\"><h3><i class=\"fa-solid fa-bolt\"></i> Ohm's law</h3><p>Fill any two — get the rest.</p>\n        <label>Voltage V (volts)<input type=\"number\" step=\"any\" min=\"0\" name=\"v\" inputmode=\"decimal\" /></label>\n        <label>Current I (amps)<input type=\"number\" step=\"any\" min=\"0\" name=\"i\" inputmode=\"decimal\" /></label>\n        <label>Resistance R (ohms)<input type=\"number\" step=\"any\" min=\"0\" name=\"r\" inputmode=\"decimal\" /></label>\n        <output></output><button type=\"reset\" class=\"calc-reset\">Clear</button></form>",
      "led": "<form class=\"calc\" data-calc=\"led\"><h3><i class=\"fa-regular fa-lightbulb\"></i> LED resistor</h3><p>Pick a safe resistor for an LED.</p>\n        <label>Supply voltage (V)<input type=\"number\" step=\"any\" min=\"0\" name=\"vs\" inputmode=\"decimal\" value=\"9\" /></label>\n        <label>LED voltage (V)<input type=\"number\" step=\"any\" min=\"0\" name=\"vf\" inputmode=\"decimal\" value=\"2\" /></label>\n        <label>LED current (mA)<input type=\"number\" step=\"any\" min=\"0\" name=\"ma\" inputmode=\"decimal\" value=\"20\" /></label>\n        <output></output></form>",
      "div": "<form class=\"calc\" data-calc=\"div\"><h3><i class=\"fa-solid fa-code-branch\"></i> Voltage divider</h3><p>Scale a voltage down for a sensor or microcontroller.</p>\n        <label>Input voltage (V)<input type=\"number\" step=\"any\" min=\"0\" name=\"vin\" inputmode=\"decimal\" value=\"12\" /></label>\n        <label>R1 — top resistor (Ω)<input type=\"number\" step=\"any\" min=\"0\" name=\"r1\" inputmode=\"decimal\" value=\"10000\" /></label>\n        <label>R2 — bottom resistor (Ω)<input type=\"number\" step=\"any\" min=\"0\" name=\"r2\" inputmode=\"decimal\" value=\"4700\" /></label>\n        <output></output></form>",
      "tank": "<form class=\"calc\" data-calc=\"tank\"><h3><i class=\"fa-solid fa-faucet-drip\"></i> Water tank volume</h3><p>Round (cylinder) tank — how much water, and for how long?</p>\n        <label>Diameter (m)<input type=\"number\" step=\"any\" min=\"0\" name=\"d\" inputmode=\"decimal\" value=\"2\" /></label>\n        <label>Water height (m)<input type=\"number\" step=\"any\" min=\"0\" name=\"ht\" inputmode=\"decimal\" value=\"2\" /></label>\n        <label>Water used per day (litres)<input type=\"number\" step=\"any\" min=\"0\" name=\"use\" inputmode=\"decimal\" value=\"500\" /></label>\n        <output></output></form>",
      "data": "<form class=\"calc\" data-calc=\"data\"><h3><i class=\"fa-solid fa-wifi\"></i> Download time</h3><p>How long to send or download a file?</p>\n        <label>File size (MB)<input type=\"number\" step=\"any\" min=\"0\" name=\"mb\" inputmode=\"decimal\" value=\"700\" /></label>\n        <label>Internet speed (Mbps)<input type=\"number\" step=\"any\" min=\"0\" name=\"mbps\" inputmode=\"decimal\" value=\"10\" /></label>\n        <output></output></form>",
      "cost": "<form class=\"calc\" data-calc=\"cost\"><h3><i class=\"fa-solid fa-plug\"></i> Appliance energy cost</h3><p>How much does it cost to run?</p>\n        <label>Power (watts)<input type=\"number\" step=\"any\" min=\"0\" name=\"w\" inputmode=\"decimal\" value=\"100\" /></label>\n        <label>Hours per day<input type=\"number\" step=\"any\" min=\"0\" max=\"24\" name=\"h\" value=\"5\" /></label>\n        <label>Price per kWh<input type=\"number\" step=\"any\" min=\"0\" name=\"p\" inputmode=\"decimal\" value=\"800\" /></label>\n        <output></output></form>",
      "cook": "<form class=\"calc\" data-calc=\"cook\"><h3><i class=\"fa-solid fa-fire-burner\"></i> Cooking fuel cost</h3><p>Charcoal vs LPG vs electric — per month. Use your local prices.</p>\n        <label>Charcoal: price of a sack<input type=\"number\" step=\"any\" min=\"0\" name=\"cp\" inputmode=\"decimal\" value=\"90000\" /></label>\n        <label>Charcoal: days a sack lasts<input type=\"number\" step=\"any\" min=\"0\" name=\"cd\" inputmode=\"decimal\" value=\"30\" /></label>\n        <label>LPG: price to refill a cylinder<input type=\"number\" step=\"any\" min=\"0\" name=\"lp\" inputmode=\"decimal\" value=\"130000\" /></label>\n        <label>LPG: days a cylinder lasts<input type=\"number\" step=\"any\" min=\"0\" name=\"ld\" inputmode=\"decimal\" value=\"45\" /></label>\n        <label>Electric pressure cooker: kWh per day<input type=\"number\" step=\"any\" min=\"0\" name=\"ek\" inputmode=\"decimal\" value=\"1\" /></label>\n        <label>Electricity price per kWh<input type=\"number\" step=\"any\" min=\"0\" name=\"ep\" inputmode=\"decimal\" value=\"800\" /></label>\n        <output></output></form>",
      "moto": "<form class=\"calc\" data-calc=\"moto\"><h3><i class=\"fa-solid fa-motorcycle\"></i> Petrol vs electric motorcycle</h3><p>Daily and monthly energy cost for a boda.</p>\n        <label>Distance per day (km)<input type=\"number\" step=\"any\" min=\"0\" name=\"km\" inputmode=\"decimal\" value=\"100\" /></label>\n        <label>Petrol price per litre<input type=\"number\" step=\"any\" min=\"0\" name=\"pp\" inputmode=\"decimal\" value=\"5000\" /></label>\n        <label>Petrol bike: km per litre<input type=\"number\" step=\"any\" min=\"0\" name=\"kml\" inputmode=\"decimal\" value=\"40\" /></label>\n        <label>E-bike: kWh per 100 km<input type=\"number\" step=\"any\" min=\"0\" name=\"kwh\" inputmode=\"decimal\" value=\"4\" /></label>\n        <label>Electricity price per kWh<input type=\"number\" step=\"any\" min=\"0\" name=\"ep\" inputmode=\"decimal\" value=\"800\" /></label>\n        <output></output></form>",
      "batt": "<form class=\"calc\" data-calc=\"batt\"><h3><i class=\"fa-solid fa-car-battery\"></i> Battery runtime</h3><p>How long will a battery last?</p>\n        <label>Battery (Ah)<input type=\"number\" step=\"any\" min=\"0\" name=\"ah\" inputmode=\"decimal\" value=\"100\" /></label>\n        <label>Battery voltage (V)<input type=\"number\" step=\"any\" min=\"0\" name=\"bv\" inputmode=\"decimal\" value=\"12\" /></label>\n        <label>Load (watts)<input type=\"number\" step=\"any\" min=\"0\" name=\"lw\" inputmode=\"decimal\" value=\"60\" /></label>\n        <label>Usable depth of discharge<select name=\"dod\"><option value=\"0.5\">50% (lead-acid)</option><option value=\"0.8\" selected>80% (lithium LiFePO₄)</option></select></label>\n        <output></output></form>"
    };
    host.innerHTML = `<div class="calc-grid">${(SETS[host.dataset.calcs] || SETS.science).map((k) => FORMS[k]).join("")}</div>`;
    const E12 = [1, 1.2, 1.5, 1.8, 2.2, 2.7, 3.3, 3.9, 4.7, 5.6, 6.8, 8.2];
    const nextE12 = (r) => { if (!(r > 0)) return 0; const d = Math.pow(10, Math.floor(Math.log10(r))); const m = r / d; const v = E12.find((x) => x >= m - 1e-9); return v ? v * d : 10 * d; };
    const fmt = (n, d = 2) => Number.isFinite(n) ? Number(n.toFixed(d)).toLocaleString("en-US") : "–";
    const num = (f, k) => { const v = f.elements[k].value; return v === "" ? NaN : Number(v); };
    const calc = {
      ohm(f) {
        const v = num(f, "v"), i = num(f, "i"), r = num(f, "r"), have = [v, i, r].filter(Number.isFinite).length;
        if (have < 2) return "Enter any two values.";
        let V = v, I = i, R = r;
        if (!Number.isFinite(V)) V = I * R; else if (!Number.isFinite(I)) I = R ? V / R : NaN; else if (!Number.isFinite(R)) R = I ? V / I : NaN;
        return `<b>V = ${fmt(V)} V</b> · <b>I = ${fmt(I, 3)} A</b> · <b>R = ${fmt(R)} Ω</b><br>Power P = V × I = <b>${fmt(V * I)} W</b>`;
      },
      cost(f) {
        const w = num(f, "w"), h = num(f, "h"), p = num(f, "p");
        if (![w, h, p].every(Number.isFinite)) return "Fill in all three.";
        const day = (w * h) / 1000;
        return `<b>${fmt(day)} kWh/day</b> · ${fmt(day * 30)} kWh/month<br>Cost ≈ <b>${fmt(day * p, 0)}</b> a day · <b>${fmt(day * 30 * p, 0)}</b> a month (in your currency)`;
      },
      led(f) {
        const vs = num(f, "vs"), vf = num(f, "vf"), ma = num(f, "ma");
        if (![vs, vf, ma].every(Number.isFinite) || ma <= 0) return "Fill in all three.";
        if (vs <= vf) return "Supply voltage must be higher than the LED voltage.";
        const r = (vs - vf) / (ma / 1000), std = nextE12(r), pw = Math.pow(ma / 1000, 2) * std;
        return `Exact: ${fmt(r, 0)} Ω → use <b>${fmt(std, 0)} Ω</b> (next standard value)<br>Resistor power ≈ ${fmt(pw * 1000, 0)} mW → ${pw > 0.25 ? "<b>use a 0.5 W resistor</b>" : "a 0.25 W resistor is fine"}`;
      },
      div(f) {
        const vin = num(f, "vin"), r1 = num(f, "r1"), r2 = num(f, "r2");
        if (![vin, r1, r2].every(Number.isFinite) || r1 + r2 <= 0) return "Fill in all three.";
        const vout = vin * r2 / (r1 + r2), ma = vin / (r1 + r2) * 1000;
        return `Vout = Vin × R2 ÷ (R1 + R2) = <b>${fmt(vout)} V</b><br>Current through the divider ≈ <b>${fmt(ma, 3)} mA</b>${vout > 3.3 ? " · too high for a 3.3 V input (ESP32)" : " · safe for a 3.3 V input"}`;
      },
      tank(f) {
        const d = num(f, "d"), ht = num(f, "ht"), use = num(f, "use");
        if (![d, ht].every(Number.isFinite)) return "Enter the diameter and height.";
        const m3 = Math.PI * Math.pow(d / 2, 2) * ht, L = m3 * 1000;
        return `Volume = π × r² × h = <b>${fmt(m3)} m³</b> ≈ <b>${fmt(L, 0)} litres</b>${use > 0 ? `<br>Lasts about <b>${fmt(L / use, 1)} days</b> at ${fmt(use, 0)} L a day` : ""}`;
      },
      data(f) {
        const mb = num(f, "mb"), mbps = num(f, "mbps");
        if (![mb, mbps].every(Number.isFinite) || mbps <= 0) return "Fill in both values.";
        const sec = mb * 8 / mbps, mm = Math.floor(sec / 60), ss = Math.round(sec % 60);
        return `Time = MB × 8 ÷ Mbps = <b>${fmt(sec, 0)} seconds</b>${sec >= 60 ? ` (≈ ${mm} min ${ss} s)` : ""}<br>Bytes vs bits: 1 byte = 8 bits — that's why we multiply by 8.`;
      },
      cook(f) {
        const v = ["cp", "cd", "lp", "ld", "ek", "ep"].map((k) => num(f, k));
        if (!v.every(Number.isFinite) || v[1] <= 0 || v[3] <= 0) return "Fill in all values.";
        const rows = [["Charcoal", v[0] / v[1] * 30], ["LPG", v[2] / v[3] * 30], ["Electric (EPC)", v[4] * v[5] * 30]];
        const best = rows.reduce((a, b) => (b[1] < a[1] ? b : a));
        return rows.map(([n, c]) => `${n}: <b>${fmt(c, 0)}</b> a month`).join("<br>") + `<br>Cheapest here: <b>${best[0]}</b>`;
      },
      moto(f) {
        const km = num(f, "km"), pp = num(f, "pp"), kml = num(f, "kml"), kwh = num(f, "kwh"), ep = num(f, "ep");
        if (![km, pp, kml, kwh, ep].every(Number.isFinite) || kml <= 0) return "Fill in all values.";
        const petrol = km / kml * pp, elec = km / 100 * kwh * ep;
        return `Petrol: <b>${fmt(petrol, 0)}</b> a day · Electric: <b>${fmt(elec, 0)}</b> a day<br>Saving ≈ <b>${fmt((petrol - elec) * 26, 0)}</b> a month (26 working days). Swap-station prices are higher than home charging.`;
      },
      batt(f) {
        const ah = num(f, "ah"), bv = num(f, "bv"), lw = num(f, "lw"), dod = Number(f.elements.dod.value);
        if (![ah, bv, lw].every(Number.isFinite) || lw <= 0) return "Fill in all values.";
        const usable = ah * bv * dod, hrs = (usable * 0.9) / lw;
        return `Usable energy ≈ <b>${fmt(usable / 1000)} kWh</b><br>Runtime ≈ <b>${fmt(hrs, 1)} hours</b> (includes ~10% inverter loss)`;
      }
    };
    $$("form.calc", host).forEach((f) => {
      const run = () => { $("output", f).innerHTML = calc[f.dataset.calc](f); };
      f.addEventListener("input", run); f.addEventListener("change", run);
      f.addEventListener("submit", (e) => e.preventDefault());
      f.addEventListener("reset", () => setTimeout(run, 0));
      run();
    });
  });
})();
