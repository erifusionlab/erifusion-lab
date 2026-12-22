/* ==========================================================
   ERIFUSION LAB (EF) — Energy Design Lab (energy.html#design-lab)
   Six linked calculators:
     Load → Know your bill → Solar PV → Battery → Inverter → MPPT
   The country chosen at the top sets the electricity tariff (from
   js/tariffs.js) and the sunshine, so every number updates itself.
   Results are indicative; detailed designs use HOMER, PVsyst and
   site data.
   ========================================================== */
(() => {
  "use strict";
  const host = document.getElementById("energyLab");
  if (!host) return;
  const EF = window.EF, esc = EF.esc;
  const $ = (s, r = host) => r.querySelector(s);
  const $$ = (s, r = host) => [...r.querySelectorAll(s)];
  const el = (id) => document.getElementById(id);
  const num = (id) => +el(id).value;
  const fmt = (n, d = 1) => (isFinite(n) ? Number(n).toLocaleString(undefined, { maximumFractionDigits: d }) : "–");
  const PR_SHAPE = (() => { const s = []; for (let h = 0; h < 24; h++) s.push(Math.max(0, Math.sin((Math.PI * (h + 0.5 - 6)) / 12))); const t = s.reduce((a, b) => a + b, 0); return s.map((x) => x / t); })();

  /* ---------- Reference data ---------- */
  const TARIFFS = window.EF_TARIFFS || [];
  const CONFIGS = {
    ongrid: { t: "On-grid (grid-tied)", d: "Solar feeds your loads and the grid covers the rest. Lowest cost and fastest payback — but it switches off during a blackout." },
    hybrid: { t: "Hybrid (grid + battery)", d: "Solar, battery and grid work together: backup during outages, more self-consumption and lower bills." },
    standalone: { t: "Standalone (off-grid)", d: "No grid connection. Solar and a battery (often with a backup generator) supply everything, every day." },
    minigrid: { t: "Mini-grid", d: "A shared standalone system for a community, campus or estate — usually solar, battery and backup generation." }
  };
  const PRESETS = {
    home: [["LED bulbs", 10, 8, 5, "evening"], ["TV & decoder", 80, 1, 5, "evening"], ["Fridge", 150, 1, 10, "allday", 1], ["Phone charging", 10, 4, 3, "evening"],
      ["Laptop", 60, 1, 4, "day"], ["Fans", 60, 2, 6, "day"], ["Water pump", 750, 1, 1, "day", 1], ["Wi-Fi router", 12, 1, 24, "allday"], ["Electric pressure cooker", 900, 1, 1, "evening"]],
    shop: [["Lighting", 20, 10, 10, "day"], ["Display fridges", 300, 2, 12, "allday", 1], ["Till & computer", 120, 2, 10, "day"], ["Fans", 60, 3, 8, "day"], ["Security lights", 30, 4, 12, "night"]],
    office: [["Lighting", 18, 30, 9, "day"], ["Computers", 100, 15, 9, "day"], ["Air conditioners", 1500, 2, 8, "day", 1], ["Printers & copier", 400, 2, 2, "day"], ["Server & network", 300, 1, 24, "allday"], ["Security lights", 30, 6, 12, "night"]],
    clinic: [["Lighting", 15, 20, 10, "day"], ["Vaccine fridges", 100, 2, 24, "allday", 1], ["Lab equipment", 500, 1, 6, "day"], ["Computers", 100, 4, 8, "day"], ["Sterilizer", 2000, 1, 1, "day"], ["Fans", 60, 6, 8, "day"], ["Security lights", 30, 6, 12, "night"]],
    school: [["Classroom lighting", 15, 40, 6, "day"], ["Computer lab", 100, 30, 6, "day"], ["Projectors", 300, 3, 5, "day"], ["Printers", 400, 2, 2, "day"], ["Fans", 60, 10, 6, "day"], ["Dormitory lights", 10, 40, 4, "evening"], ["Water pump", 1500, 1, 2, "day", 1]],
    farm: [["Irrigation pump", 2200, 1, 6, "day", 1], ["Cold room", 1500, 1, 16, "allday", 1], ["Milk chiller", 750, 1, 8, "allday", 1], ["Lighting", 15, 10, 6, "evening"], ["Electric fence & security", 20, 3, 12, "night"]]
  };
  /* building or load type → tariff class and a typical monthly demand */
  const BUILDINGS = [
    ["home-s", "Small home (1–2 rooms)", "dom", 40], ["home-m", "Family home", "dom", 150], ["home-l", "Large home", "dom", 450],
    ["shop", "Shop / small business", "com", 300], ["office", "Office", "com", 1500], ["school", "School", "com", 2000],
    ["clinic", "Clinic / health centre", "com", 1200], ["hotel", "Hotel / restaurant", "com", 4000], ["church", "Church / mosque / community hall", "com", 250],
    ["farm", "Farm / agro-processing", "ind", 3000], ["factory", "Workshop / small factory", "ind", 10000]
  ];
  const CLASS_NAME = { dom: "Domestic (home)", com: "Commercial / institution", ind: "Industrial / large user" };
  const WIN = { day: [8, 18], evening: [18, 23], night: [18, 30], allday: [0, 24] }; // hours (night wraps to 06:00)
  const PSH = [["Kampala, UG", 5.1], ["Gulu, UG", 5.6], ["Mbarara, UG", 5.0], ["Nairobi, KE", 5.4], ["Mombasa, KE", 5.8], ["Dar es Salaam, TZ", 5.4], ["Dodoma, TZ", 5.9],
    ["Kigali, RW", 5.0], ["Juba, SS", 6.0], ["Addis Ababa, ET", 5.6], ["Kinshasa, CD", 4.6], ["Lusaka, ZM", 5.9], ["Lagos, NG", 4.9], ["Abuja, NG", 5.6], ["Accra, GH", 5.0], ["Johannesburg, ZA", 5.7]];
  const CHEM = [
    { id: "lfp", n: "LiFePO₄ (lithium iron phosphate)", dod: 0.9, eff: 0.95, cyc: 6000, cal: 15, whkg: 110, usd: 300, heat: [1, 0.95, 0.85], note: "Safe, long-life, maintenance-free — the default for daily solar cycling." },
    { id: "tub", n: "Lead-acid tubular (flooded / OPzS)", dod: 0.5, eff: 0.8, cyc: 1500, cal: 8, whkg: 30, usd: 120, heat: [1, 0.75, 0.5], note: "Lowest upfront cost; needs topping-up with water and a ventilated room." },
    { id: "agm", n: "AGM / Gel (sealed lead-acid)", dod: 0.5, eff: 0.85, cyc: 1000, cal: 5, whkg: 35, usd: 150, heat: [1, 0.75, 0.5], note: "Sealed and simple; short life when cycled deeply every day." },
    { id: "nmc", n: "NMC lithium-ion", dod: 0.9, eff: 0.95, cyc: 3500, cal: 12, whkg: 160, usd: 350, heat: [1, 0.85, 0.7], note: "Lightest and most compact; needs good thermal management." },
    { id: "na", n: "Sodium-ion", dod: 0.9, eff: 0.92, cyc: 4000, cal: 15, whkg: 120, usd: 280, heat: [1, 0.95, 0.9], note: "Emerging option: good in heat and cold, cobalt- and lithium-free; limited suppliers so far." }
  ];
  const INV_SIZES = [1, 1.5, 2, 3, 3.6, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30, 36, 40, 50, 60, 80, 100, 110, 125, 150, 200, 250, 300, 500];
  /* typical datasheet values per panel size (STC): Voc, Vmp, Isc, Imp */
  const PANELS = { 450: [49.5, 41.5, 11.6, 10.85], 550: [49.9, 41.9, 14.0, 13.13], 620: [55.8, 46.4, 14.1, 13.36], 700: [48.3, 40.3, 18.4, 17.37] };
  const B_VOC = -0.0027, B_VMP = -0.0035; // temperature coefficients per °C
  const MPPT_A = [15, 20, 30, 35, 40, 50, 60, 70, 80, 85, 100, 150, 200, 250];
  const MPPT_V = [100, 150, 250]; // charge-controller PV voltage classes

  /* ---------- UI helpers ---------- */
  const range = (id, label, min, max, step, val, unit, link) => `<div class="lf">
      <label for="${id}">${label} <span><output id="o-${id}">${val}</output> ${unit}</span></label>
      <input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}" />
      ${link ? `<label class="lk"><input type="checkbox" id="lk-${id}" checked /> <i class="fa-solid fa-link"></i> linked to ${link}</label>` : ""}
    </div>`;
  const select = (id, label, opts, val) => `<div class="lf"><label for="${id}">${label}</label><select id="${id}">${opts.map(([v, t]) => `<option value="${esc(v)}"${String(v) === String(val) ? " selected" : ""}>${esc(t)}</option>`).join("")}</select></div>`;
  const kpi = (id, label, sub = "") => `<div class="kpi"><span>${label}</span><b id="${id}">–</b><small id="${id}-s">${sub}</small></div>`;
  const panel = (id, form, out, extra = "") => `<div class="lab-panel" id="lab-${id}" role="tabpanel" hidden><div class="lab-body"><form class="lab-form">${form}</form><div class="lab-out" aria-live="polite">${out}</div></div>${extra}</div>`;
  const note = (id) => `<p class="lab-note" id="${id}"></p>`;

  const TABS = [["load", "fa-plug", "Load / demand"], ["bill", "fa-file-invoice-dollar", "Know your bill"], ["solar", "fa-sun", "Solar PV"],
    ["battery", "fa-car-battery", "Battery"], ["inverter", "fa-bolt", "Inverter"], ["mppt", "fa-solar-panel", "MPPT sizing"]];

  host.innerHTML = `
  <div class="lab-config" role="group" aria-label="Country and system configuration">
    <span class="lab-config-l">Country</span>
    <select id="labCountry" class="lab-country" aria-label="Country — sets the electricity price and sunshine">${TARIFFS.map((c) => `<option value="${esc(c.id)}">${esc(c.n)}</option>`).join("")}</select>
    <span class="lab-config-l lab-config-l2">System</span>
    <span role="radiogroup" aria-label="System configuration" class="lab-cfg-btns">${Object.entries(CONFIGS).map(([k, c]) => `<button type="button" role="radio" aria-checked="${k === "hybrid"}" data-config="${k}">${esc(c.t)}</button>`).join("")}</span>
    <p id="cfgNote" class="lab-cfg-note"></p>
  </div>
  <div class="lab-tabs" role="tablist">${TABS.map(([id, ic, t], i) => `<button type="button" role="tab" aria-selected="${i === 0}" aria-controls="lab-${id}" data-tab="${id}"><i class="fa-solid ${ic}"></i><span>${t}</span></button>`).join("")}</div>

  ${panel("load", `
      <div class="presets lab-presets" role="group" aria-label="Load presets">${Object.keys(PRESETS).map((k) => `<button type="button" data-preset="${k}">${k[0].toUpperCase() + k.slice(1)}</button>`).join("")}</div>
      <p class="app-hint">Each row: appliance · watts · quantity · hours per day · when it runs · motor?</p>
      <div class="app-table" id="appTable"></div>
      <button type="button" class="btn btn-ghost btn-sm" id="appAdd"><i class="fa-solid fa-plus"></i> Add appliance</button>`,
    kpi("L-kwh", "Daily energy") + kpi("L-peak", "Peak demand") + kpi("L-surge", "Starting surge", "motors start at ~3× power") + kpi("L-night", "Night-time energy", "18:00 – 07:00 · needs battery or grid") + note("L-note"),
    `<div class="lab-chart"><div class="lab-chart-h"><b>24-hour load vs solar output</b><span><i class="sw sw-load"></i>Load <i class="sw sw-pv"></i>Solar (from Solar PV tab)</span></div><div id="loadChart"></div><p class="lab-note" id="L-match"></p></div>`)}

  ${panel("bill", `
      <p class="app-hint">Choose your building and enter your demand. The bill is worked out with the official tariff for the country chosen at the top.</p>
      ${select("k-bld", "Type of building or load", BUILDINGS.map(([v, t]) => [v, t]), "home-m")}
      <div class="lf"><label for="k-dem">Your demand <span>kWh per month</span></label>
        <input type="number" id="k-dem" min="0" max="1000000" step="1" value="150" inputmode="numeric" />
        <label class="lk"><input type="checkbox" id="lk-k-dem" checked /> <i class="fa-solid fa-link"></i> linked to Load (daily energy × 30)</label></div>
      <div id="k-custom" class="k-custom" hidden>
        <div class="row2"><div class="lf"><label for="k-cur">Currency code</label><input type="text" id="k-cur" value="USD" maxlength="4" /></div>
        <div class="lf"><label for="k-rate">Price per kWh</label><input type="number" id="k-rate" value="0.20" min="0" step="0.001" /></div></div>
        <div class="row2"><div class="lf"><label for="k-fixed">Fixed charge per month</label><input type="number" id="k-fixed" value="0" min="0" step="0.01" /></div>
        <div class="lf"><label for="k-vat">VAT &amp; levies (%)</label><input type="number" id="k-vat" value="18" min="0" max="60" step="0.5" /></div></div>
        <div class="lf"><label for="k-usd">Local currency per 1 US dollar</label><input type="number" id="k-usd" value="1" min="0.0001" step="0.01" /></div>
      </div>`,
    kpi("K-bill", "Monthly bill") + kpi("K-avg", "Average price per kWh") + kpi("K-year", "Yearly bill") + kpi("K-solar", "Bill with solar", "from the Solar PV tab") + note("K-note"),
    `<div class="table-wrap lab-table"><table><thead><tr><th>Bill line</th><th>Units</th><th>Rate</th><th>Amount</th></tr></thead><tbody id="billRows"></tbody></table>
      <p class="lab-note" id="K-src"></p></div>`)}

  ${panel("solar", `
      ${range("s-kwh", "Daily energy to supply", 1, 1000, 1, 18, "kWh/day", "Load")}
      <div class="row2">${select("s-loc", "Location (sunshine)", PSH.map(([n, v]) => [n, n + " · " + v + " h"]).concat([["custom", "Custom…"]]), "Kampala, UG")}
      ${select("s-wp", "Panel size", [[450, "450 Wp"], [550, "550 Wp"], [620, "620 Wp"], [700, "700 Wp"]], 550)}</div>
      ${range("s-psh", "Peak sun hours", 3, 7, 0.1, 5.1, "h/day")}
      ${range("s-cover", "Share of load from solar", 20, 100, 5, 80, "%")}
      ${range("s-pr", "Performance ratio (losses)", 0.65, 0.85, 0.01, 0.77, "")}
      <div class="row2">${range("s-cost", "Installed PV cost", 0.4, 2, 0.05, 0.8, "$/Wp")}${range("s-tariff", "Electricity price", 0.01, 0.6, 0.005, 0.18, "$/kWh", "your bill")}</div>`,
    kpi("S-kwp", "PV array") + kpi("S-yield", "Annual solar energy") + kpi("S-spec", "Specific yield", "kWh per kWp per year") + kpi("S-pay", "Simple payback") + note("S-note"))}

  ${panel("battery", `
      ${range("b-kwh", "Energy to store per day", 0.5, 1000, 0.5, 8, "kWh", "Load")}
      ${range("b-days", "Days of autonomy", 0.5, 5, 0.5, 1, "day(s)")}
      <div class="row2">${select("b-v", "System voltage", [[12, "12 V"], [24, "24 V"], [48, "48 V"], [200, "High-voltage (~200 V+)"]], 48)}
      ${select("b-temp", "Battery room temperature", [[0, "Cool — under 25 °C"], [1, "Warm — 25–35 °C"], [2, "Hot — over 35 °C"]], 1)}</div>
      <div class="row2">${select("b-use", "How it will be used", [["daily", "Daily solar cycling"], ["backup", "Backup only (occasional outages)"]], "daily")}
      ${select("b-pri", "Your priority", [["life", "Best lifetime value"], ["upfront", "Lowest upfront cost"], ["compact", "Lightest & most compact"]], "life")}</div>`,
    kpi("B-rec", "Recommended") + kpi("B-kwh", "Battery bank size") + kpi("B-life", "Expected life") + kpi("B-amp", "Max discharge current") + note("B-note"),
    `<div class="table-wrap lab-table"><table><thead><tr><th>Chemistry</th><th>Nominal size</th><th>Capacity</th><th>Weight</th><th>Life</th><th>Upfront*</th><th>Cost / kWh delivered*</th></tr></thead><tbody id="battRows"></tbody></table>
      <p class="lab-note">* Indicative market averages for comparison only — your quote uses current local prices and specific brands.</p></div>`)}

  ${panel("inverter", `
      ${range("i-peak", "Peak demand", 0.3, 500, 0.1, 5, "kW", "Load")}
      ${range("i-surge", "Starting surge", 0.3, 1000, 0.1, 8, "kW", "Load")}
      ${range("i-pv", "PV array", 0, 1000, 0.1, 6, "kWp", "Solar PV")}
      <div class="row2">${select("i-phase", "Grid / supply available", [["single", "Single-phase"], ["three", "Three-phase"], ["none", "No grid"]], "single")}
      ${select("i-3ph", "Three-phase motors or machines?", [["no", "No"], ["yes", "Yes"]], "no")}</div>`,
    kpi("I-kw", "Inverter rating", "continuous") + kpi("I-surge", "Surge capability needed") + kpi("I-type", "Inverter type") + kpi("I-dc", "Battery-side current") + note("I-note"))}

  ${panel("mppt", `
      ${range("m-pv", "PV array", 0.2, 1000, 0.1, 6, "kWp", "Solar PV")}
      <div class="row2">${select("m-type", "Charge controller", [["auto", "Automatic (by system type)"], ["scc", "Separate MPPT charge controller"], ["inv", "Inverter's built-in MPPT"]], "auto")}
      <div class="lf"><label>Panel</label><p class="m-panel" id="m-panel">–</p></div></div>
      <div class="row2">${range("m-tmin", "Coldest morning at site", -5, 25, 1, 12, "°C")}${range("m-tmax", "Hottest afternoon", 25, 45, 1, 33, "°C")}</div>`,
    kpi("M-ser", "Panels in series", "per string") + kpi("M-par", "Strings in parallel") + kpi("M-ctl", "MPPT controller") + kpi("M-v", "PV voltage range") + note("M-note"))}

  <div class="lab-sum">
    <div><p class="eyebrow">Your design so far</p><ul id="labSum"></ul></div>
    <div class="lab-sum-act">
      <button type="button" class="btn btn-primary" id="labSend"><i class="fa-solid fa-paper-plane"></i> Send this design to an engineer</button>
      <button type="button" class="btn btn-ghost btn-sm" id="labCopy"><i class="fa-regular fa-copy"></i> Copy summary</button>
    </div>
    <p class="lab-note">Indicative only. Tariffs are the latest published rates we have (updated ${esc(window.EF_TARIFFS_UPDATED || "")}) — always compare with your own bill. Our engineers verify every design with site data, HOMER Pro and PVsyst before you buy.</p>
  </div>`;

  host.addEventListener("submit", (e) => e.preventDefault()); // Enter in a field must not reload the page

  /* ---------- State ---------- */
  let config = "hybrid";
  let apps = PRESETS.home.map(([n, w, q, h, when, motor]) => ({ n, w, q, h, when, motor: !!motor }));
  const visited = new Set(["load"]);
  const R = {}; // results shared between tabs

  /* ---------- Appliance table ---------- */
  function renderApps() {
    el("appTable").innerHTML = `<div class="app-row app-head"><span>Appliance</span><span>Watts</span><span>Qty</span><span>h/day</span><span>When</span><span title="Motor (fridge, pump, AC)">Motor</span><span></span></div>` +
      apps.map((a, i) => `<div class="app-row" data-i="${i}">
        <input type="text" data-k="n" value="${esc(a.n)}" aria-label="Appliance name" maxlength="40" />
        <input type="number" data-k="w" value="${a.w}" min="1" max="200000" aria-label="Watts" />
        <input type="number" data-k="q" value="${a.q}" min="0" max="1000" aria-label="Quantity" />
        <input type="number" data-k="h" value="${a.h}" min="0" max="24" step="0.5" aria-label="Hours per day" />
        <select data-k="when" aria-label="When used">${[["day", "Day"], ["evening", "Evening"], ["night", "Night"], ["allday", "24 h"]].map(([v, t]) => `<option value="${v}"${a.when === v ? " selected" : ""}>${t}</option>`).join("")}</select>
        <input type="checkbox" data-k="motor"${a.motor ? " checked" : ""} aria-label="Has a motor" />
        <button type="button" class="app-rm" data-rm="${i}" aria-label="Remove ${esc(a.n)}"><i class="fa-solid fa-xmark"></i></button>
      </div>`).join("");
  }
  el("appTable").addEventListener("input", (e) => {
    const row = e.target.closest("[data-i]"); if (!row) return;
    const a = apps[+row.dataset.i], k = e.target.dataset.k;
    a[k] = k === "motor" ? e.target.checked : k === "n" || k === "when" ? e.target.value : Math.max(0, +e.target.value || 0);
    if (k === "h") a.h = Math.min(24, a.h);
    $$(".lab-presets button").forEach((b) => b.classList.remove("on"));
    calc();
  });
  el("appTable").addEventListener("click", (e) => { const b = e.target.closest("[data-rm]"); if (!b) return; apps.splice(+b.dataset.rm, 1); renderApps(); calc(); });
  el("appAdd").addEventListener("click", () => { apps.push({ n: "New appliance", w: 100, q: 1, h: 4, when: "day", motor: false }); renderApps(); calc(); const last = $$(".app-row input[data-k=n]").pop(); if (last) last.select(); });
  host.querySelector(".lab-presets").addEventListener("click", (e) => {
    const b = e.target.closest("[data-preset]"); if (!b) return;
    apps = PRESETS[b.dataset.preset].map(([n, w, q, h, when, motor]) => ({ n, w, q, h, when, motor: !!motor }));
    $$(".lab-presets button").forEach((x) => x.classList.toggle("on", x === b));
    renderApps(); calc();
  });

  /* ---------- Calculations ---------- */
  function loadCalc() {
    const hourly = Array(24).fill(0), rated = Array(24).fill(0);
    let connected = 0, motorMax = 0;
    apps.forEach((a) => {
      const p = (a.w * a.q) / 1000; // kW
      if (!p || !a.h) return;
      connected += p;
      if (a.motor) motorMax = Math.max(motorMax, a.w / 1000);
      let [s, e] = WIN[a.when] || WIN.day;
      if (a.h > e - s) [s, e] = WIN.allday;
      const len = e - s, kwh = p * a.h;
      for (let x = s; x < e; x++) { const hr = x % 24; hourly[hr] += kwh / len; rated[hr] += p; }
    });
    const kwh = hourly.reduce((a, b) => a + b, 0);
    const peak = Math.min(connected, Math.max(...rated) * 0.8);
    const night = hourly.reduce((a, v, h) => a + (h >= 18 || h < 7 ? v : 0), 0);
    return { hourly, kwh, peak: Math.max(peak, kwh ? 0.1 : 0), surge: peak + motorMax * 2, night, connected };
  }

  /* electricity bill for one month, using the country's tariff */
  function country() { return TARIFFS.find((c) => c.id === el("labCountry").value) || TARIFFS[0]; }
  function tariffFor(c, cls) {
    if (!c.custom) return c[cls] || c.dom;
    const v = Math.max(0, num("k-vat")) / 100;
    return { blocks: [[Infinity, Math.max(0, num("k-rate"))]], fixed: Math.max(0, num("k-fixed")), vat: v };
  }
  function bill(c, cls, kwh) {
    const t = tariffFor(c, cls), rows = [];
    let energy = 0, fixed = t.fixed || 0;
    kwh = Math.max(0, kwh);
    if (t.life && kwh <= t.life[0]) {
      energy = kwh * t.life[1]; fixed = 0;
      rows.push([`Lifeline rate (you use ${t.life[0]} kWh or less)`, kwh, t.life[1], energy]);
    } else if (t.cat) {
      const band = t.blocks.find((b) => kwh <= b[0]) || t.blocks[t.blocks.length - 1];
      const i = t.blocks.indexOf(band), lo = i ? t.blocks[i - 1][0] : (t.life ? t.life[0] : 0);
      energy = kwh * band[1];
      rows.push([`All units at the ${band[0] === Infinity ? `above-${lo} kWh` : `${lo + 1}–${band[0]} kWh`} rate`, kwh, band[1], energy]);
    } else {
      let prev = 0;
      for (const [lim, rate] of t.blocks) {
        const u = Math.max(0, Math.min(kwh, lim) - prev);
        if (u > 0) rows.push([lim === Infinity ? (prev ? `Above ${prev} kWh` : "All units") : prev ? `${prev + 1}–${lim} kWh` : `First ${lim} kWh`, u, rate, u * rate]);
        energy += u * rate; prev = lim;
        if (kwh <= lim) break;
      }
    }
    const adders = kwh * (t.add || 0), levy = energy * (t.levy || 0), vat = (energy + adders + levy + fixed) * (t.vat || 0);
    if (adders) rows.push(["Fuel, forex & inflation charges", kwh, t.add, adders]);
    if (levy) rows.push([`Levies (${fmt((t.levy || 0) * 100, 1)}% of energy)`, "", "", levy]);
    if (fixed) rows.push(["Fixed / service charge", "", "", fixed]);
    if (vat) rows.push([`VAT (${fmt((t.vat || 0) * 100, 1)}%)`, "", "", vat]);
    const total = energy + adders + levy + fixed + vat;
    return { rows, total, avg: kwh ? total / kwh : 0 };
  }
  const money = (c, v) => `${c.custom ? (el("k-cur").value || "USD").toUpperCase() : c.cur} ${fmt(v, c.custom ? 2 : c.dec)}`;
  const rateTxt = (c, r) => `${c.custom ? (el("k-cur").value || "USD").toUpperCase() : c.cur} ${fmt(r, 4)}/kWh`; // unit rates keep their decimals
  const usdRate = (c) => (c.custom ? Math.max(0.0001, num("k-usd")) : c.usd);

  const stdSize = (kw) => INV_SIZES.find((s) => s >= kw) || Math.ceil(kw / 50) * 50;

  /* linked inputs: copy the source value unless the visitor took control */
  function link(id, value, dec = 1) {
    const lk = el("lk-" + id);
    if (lk && lk.checked && isFinite(value)) {
      const inp = el(id), v = Math.min(+inp.max, Math.max(+inp.min, +value.toFixed(dec)));
      inp.value = v;
    }
  }
  const out = (id, v, sub) => { el(id).textContent = v; if (sub !== undefined) el(id + "-s").textContent = sub; };

  function calc() {
    $$("input[type=range]").forEach((r) => { const o = el("o-" + r.id); if (o) o.textContent = fmt(+r.value, 3); });
    el("cfgNote").textContent = CONFIGS[config].d;
    const offgrid = config === "standalone" || config === "minigrid";
    const C = country(), cls = (BUILDINGS.find((b) => b[0] === el("k-bld").value) || BUILDINGS[1])[2];
    el("k-custom").hidden = !C.custom;

    /* LOAD */
    const L = loadCalc(); R.load = L;
    const kwhD = L.kwh, nightD = L.night;
    out("L-kwh", fmt(L.kwh) + " kWh", `${fmt(L.kwh * 30, 0)} kWh / month`);
    out("L-peak", fmt(L.peak, 2) + " kW", `connected load ${fmt(L.connected, 2)} kW`);
    out("L-surge", fmt(L.surge, 2) + " kW");
    out("L-night", fmt(L.night) + " kWh", L.kwh ? `${fmt((L.night / L.kwh) * 100, 0)}% of daily use` : "");
    el("L-note").textContent = L.kwh ? `Tip: anything you can move into daytime (pumping, ironing, cooking, charging) runs straight from solar and shrinks the battery.` : "Add appliances or choose a preset.";

    /* BILL (before solar, so the solar payback uses your real price) */
    link("k-dem", L.kwh * 30, 0);
    const dem = Math.max(0, num("k-dem"));
    const B = bill(C, cls, dem), fx = usdRate(C);
    R.bill = { C, cls, dem, B };
    link("s-tariff", B.avg / fx, 3);

    /* SOLAR */
    link("s-kwh", kwhD, 0);
    if (el("s-loc").value !== "custom") { const p = PSH.find((x) => x[0] === el("s-loc").value); if (p) el("s-psh").value = p[1]; }
    el("o-s-psh").textContent = fmt(num("s-psh"));
    el("s-cover").closest(".lf").hidden = offgrid; // off-grid must cover 100%
    const cover = offgrid ? 1 : num("s-cover") / 100;
    const psh = num("s-psh"), pr = num("s-pr"), wp = +el("s-wp").value;
    const margin = offgrid ? 1.25 : 1; // off-grid: allow for cloudy days & battery losses
    const target = num("s-kwh") * cover * margin;
    const panels = Math.max(1, Math.ceil((target / (psh * pr)) * 1000 / wp));
    const kwp = (panels * wp) / 1000, yieldY = kwp * psh * pr * 365;
    const useful = Math.min(yieldY, num("s-kwh") * 365), tariff = num("s-tariff");
    const energyCost = offgrid ? Math.max(tariff, 0.45) : tariff; // off-grid displaces diesel / generator energy
    const capex = kwp * 1000 * num("s-cost"), saving = useful * energyCost;
    R.solar = { kwp, panels, wp, yieldY, psh, pr };
    out("S-kwp", fmt(kwp, 2) + " kWp", `${panels} × ${wp} Wp panels · ~${fmt(panels * (wp / 212), 0)} m²`);
    out("S-yield", fmt(yieldY / 1000, 2) + " MWh", `≈ ${fmt((yieldY * (offgrid ? 0.8 : 0.5)) / 1000, 1)} t CO₂ avoided / year`);
    out("S-spec", fmt(psh * pr * 365, 0) + " kWh/kWp");
    out("S-pay", saving > 0 ? fmt(capex / saving, 1) + " years" : "–", `PV cost ≈ $${fmt(capex, 0)} · saves ≈ $${fmt(saving, 0)}/yr${offgrid ? " vs generator power" : ` at $${fmt(tariff, 3)}/kWh`}`);
    el("S-note").textContent = config === "ongrid" ? "On-grid: sized to cover your daytime use. No battery — the grid is your backup, so the system stops during blackouts (anti-islanding)."
      : config === "hybrid" ? "Hybrid: the battery stores daytime surplus for the evening and keeps you running during outages."
      : "Off-grid sizing includes a 25% margin for cloudy days and battery losses. A small backup generator covers long rainy spells.";

    /* BILL outputs (now that solar is known) */
    const solarMonth = offgrid ? dem : Math.min(dem * (config === "ongrid" ? Math.min(cover, 0.6) : cover), (useful / 12) * (dem && L.kwh ? Math.min(1, dem / (L.kwh * 30)) : 1));
    const B2 = bill(C, cls, Math.max(0, dem - solarMonth));
    out("K-bill", money(C, B.total), `≈ $${fmt(B.total / fx, 2)} · ${fmt(dem, 0)} kWh · ${CLASS_NAME[cls].toLowerCase()} tariff`);
    out("K-avg", money(C, B.avg), `≈ $${fmt(B.avg / fx, 3)} per kWh, all charges included`);
    out("K-year", money(C, B.total * 12), `≈ $${fmt((B.total * 12) / fx, 0)} a year`);
    out("K-solar", money(C, B2.total), B.total > B2.total ? `saves ${money(C, (B.total - B2.total) * 12)} a year (≈ $${fmt(((B.total - B2.total) * 12) / fx, 0)})` : "add solar on the Solar PV tab");
    el("billRows").innerHTML = B.rows.map(([t, u, r, a]) => `<tr><td>${esc(t)}</td><td class="num">${u === "" ? "" : fmt(u, 0) + " kWh"}</td><td class="num">${r === "" ? "" : esc(rateTxt(C, r))}</td><td class="num">${esc(money(C, a))}</td></tr>`).join("")
      + `<tr class="best"><td><b>Total for the month</b></td><td class="num">${fmt(dem, 0)} kWh</td><td></td><td class="num"><b>${esc(money(C, B.total))}</b></td></tr>`;
    el("K-src").textContent = `${C.n}: ${C.src}${C.inclVat ? " Prices include VAT." : ""} Exchange rate used: ${fmt(fx, 2)} ${C.custom ? (el("k-cur").value || "USD").toUpperCase() : C.cur} per US$ (approximate).`;
    el("K-note").textContent = offgrid ? "Off-grid: you pay no utility bill, but generator fuel usually costs far more per kWh — this shows what the same energy would cost from the grid."
      : dem > 0 && B.avg > 0 ? `Every kWh you save or make with solar cuts about ${money(C, B.avg)} from your bill. Cutting waste first (LED, efficient fridges, pressure cookers) is the cheapest way to lower it.` : "Enter your monthly demand.";

    /* BATTERY */
    link("b-kwh", offgrid ? kwhD : nightD, 1);
    const store = num("b-kwh") * num("b-days"), V = +el("b-v").value, temp = +el("b-temp").value, use = el("b-use").value, pri = el("b-pri").value;
    const rows = CHEM.map((ch) => {
      const nominal = store / (ch.dod * ch.eff);
      const cycles = ch.cyc * ch.heat[temp];
      const life = use === "daily" ? Math.min(ch.cal * (temp === 2 && ch.id !== "lfp" && ch.id !== "na" ? 0.7 : 1), cycles / 365) : ch.cal * ch.heat[temp];
      const upfront = nominal * ch.usd;
      const delivered = use === "daily" ? Math.min(cycles, life * 365) * store : life * 12 * store; // backup: ~1 deep cycle / month
      return { ch, nominal, ah: (nominal * 1000) / V, kg: (nominal * 1000) / ch.whkg, life, upfront, perKwh: upfront / Math.max(1, delivered) };
    });
    const pickBy = { life: (r) => r.perKwh, upfront: (r) => r.upfront, compact: (r) => r.kg };
    const viable = rows.filter((r) => !(pri !== "upfront" && use === "daily" && r.ch.id === "agm"));
    const best = viable.slice().sort((a, b) => pickBy[pri](a) - pickBy[pri](b))[0];
    const maxA = (Math.max(L.peak, 0.1) * 1000) / (V * 0.92);
    R.battery = { best, V, store };
    out("B-rec", best.ch.n.split(" (")[0], best.ch.note);
    out("B-kwh", fmt(best.nominal, 1) + " kWh", `${fmt(store, 1)} kWh usable · ${fmt(best.ah, 0)} Ah @ ${V === 200 ? "HV" : V + " V"}`);
    out("B-life", fmt(best.life, 0) + " years", use === "daily" ? `≈ ${fmt(best.ch.cyc * best.ch.heat[temp], 0)} cycles at this temperature` : "calendar life, backup duty");
    out("B-amp", fmt(maxA, 0) + " A", `at ${fmt(L.peak, 1)} kW peak`);
    const vAdvice = L.peak > 15 && V < 200 ? "Your peak load is high — a high-voltage battery or multiple 48 V strings will keep currents and cable sizes practical. "
      : L.peak > 4 && V < 48 ? "At this power, choose a 48 V system: current halves versus 24 V, so cables, fuses and losses are smaller. " : "";
    el("B-note").textContent = vAdvice + (config === "ongrid" ? "Note: a pure on-grid system needs no battery — switch to Hybrid if you want backup." : `Sized for ${fmt(num("b-days"), 1)} day(s) of autonomy at ${Math.round(best.ch.dod * 100)}% depth of discharge.`);
    el("battRows").innerHTML = rows.map((r) => `<tr${r === best ? ' class="best"' : ""}><td>${r === best ? '<i class="fa-solid fa-star"></i> ' : ""}${esc(r.ch.n)}</td><td class="num">${fmt(r.nominal, 1)} kWh</td><td class="num">${fmt(r.ah, 0)} Ah</td><td class="num">${fmt(r.kg, 0)} kg</td><td class="num">${fmt(r.life, 0)} yrs</td><td class="num">$${fmt(r.upfront, 0)}</td><td class="num">$${fmt(r.perKwh, 2)}</td></tr>`).join("");

    /* INVERTER */
    link("i-peak", L.peak, 1); link("i-surge", L.surge, 1); link("i-pv", kwp, 1);
    const peakI = num("i-peak"), surgeI = num("i-surge"), pvI = num("i-pv");
    const need = Math.max(peakI * 1.25, config === "ongrid" ? pvI / 1.2 : 0, 0.5);
    const rating = stdSize(need);
    const three = el("i-3ph").value === "yes" || rating > 10 || (el("i-phase").value === "three" && rating > 6);
    const lowFreq = surgeI > rating * 2;
    const type = config === "ongrid" ? (pvI <= 5 ? "Grid-tie string or micro-inverters" : "Grid-tie string inverter")
      : config === "hybrid" ? "Hybrid inverter (MPPT + charger)" : lowFreq ? "Off-grid inverter-charger (low-frequency)" : "Off-grid inverter-charger";
    const dcA = config === "ongrid" ? 0 : (rating * 1000) / (V * 0.92);
    R.inverter = { rating, type, three };
    out("I-kw", fmt(rating, 1) + " kW", `${three ? "three-phase" : "single-phase"} · ${fmt(need, 1)} kW needed`);
    out("I-surge", fmt(surgeI, 1) + " kVA", lowFreq ? "above 2× rating → low-frequency type" : "within typical 2× surge rating");
    out("I-type", type, config === "ongrid" ? `PV ${fmt(pvI, 1)} kWp · DC/AC ratio ${fmt(pvI / rating, 2)}` : `max PV input ≈ ${fmt(rating * 1.3, 1)} kWp`);
    out("I-dc", dcA ? fmt(dcA, 0) + " A" : "–", dcA ? `at ${V === 200 ? "HV" : V + " V"} — size cables & fuses for this` : "no battery");
    el("I-note").textContent = (three ? "Three-phase: use a three-phase inverter or three matched single-phase units. " : "")
      + "Choose ≥ 95% efficiency and low idle consumption (it matters most off-grid). Check the inverter's warranty, local service support and battery compatibility list.";

    /* MPPT */
    link("m-pv", kwp, 1);
    mppt({ pvKw: num("m-pv"), wp, V, rating });

    drawChart(L);
    summary();
  }

  /* ---------- MPPT / string sizing ---------- */
  function mppt({ pvKw, wp, V, rating }) {
    const [voc, vmp, isc, imp] = PANELS[wp] || PANELS[550];
    const tMin = num("m-tmin"), tCell = num("m-tmax") + 25; // panels run ~25 °C hotter than the air
    const vocCold = voc * (1 + B_VOC * (tMin - 25)), vmpHot = vmp * (1 + B_VMP * (tCell - 25));
    const panels = Math.max(1, Math.ceil((pvKw * 1000) / wp));
    let mode = el("m-type").value;
    if (mode === "auto") mode = config === "ongrid" || config === "hybrid" ? "inv" : "scc";
    if (config === "ongrid") mode = "inv"; // grid-tie: always the inverter's own MPPT
    el("m-panel").textContent = `${wp} Wp · Voc ${voc} V · Vmp ${vmp} V · Isc ${isc} A`;
    let ns, np, ctl, ctlSub, vNote = "", warn = "";

    if (mode === "inv") {
      // typical string window: grid-tie ~80–550 V (600 V max); low-voltage hybrid ~150–425 V (500 V max)
      const [vLo, vHi, vMax, iMax, nIn] = config === "ongrid" ? [80, 550, 600, 16, 2] : [150, 425, 500, 18, 2];
      const nsMin = Math.ceil(vLo / vmpHot), nsMax = Math.min(Math.floor(vMax / vocCold), Math.floor(vHi / (vmp * (1 + B_VMP * (tMin - 25)))));
      const units = Math.max(1, Math.ceil(pvKw / Math.max(rating * 1.3, 1)));
      if (nsMax < nsMin) { ns = nsMax; warn = "These panels can't reach the inverter's MPPT window — use a different panel or inverter. "; }
      else ns = Math.max(nsMin, Math.min(nsMax, Math.ceil(panels / (nIn * units)) || nsMin));
      np = Math.max(1, Math.ceil(panels / ns));
      const perInput = Math.ceil(np / (nIn * units));
      ctl = `${units} × inverter, ${nIn} MPPT inputs`;
      ctlSub = `${perInput} string${perInput > 1 ? "s" : ""} per MPPT input · ≈ ${fmt(imp * perInput, 1)} A each`;
      if (imp * perInput > iMax) warn += `Each MPPT input takes about ${iMax} A — ${fmt(imp * perInput, 1)} A is too much, so add another inverter or choose one with more MPPT inputs. `;
      vNote = `MPPT window ≈ ${vLo}–${vHi} V, absolute maximum ${vMax} V.`;
    } else {
      // separate charge controller: PV must stay ~5 V above battery charge voltage when hot, and below the controller limit when cold
      const vCharge = V * 1.2, nsMin = Math.max(1, Math.ceil((vCharge + 5) / vmpHot));
      const vClass = MPPT_V.find((vc) => Math.floor(vc / vocCold) >= nsMin) || 250;
      const nsMax = Math.max(1, Math.floor(vClass / vocCold));
      // the longest safe string = fewer cables and lower current (but never longer than the array)
      ns = nsMax < nsMin ? nsMax : Math.max(nsMin, Math.min(nsMax, panels));
      if (nsMax < nsMin) warn = `Even ${vClass} V controllers can't take a long enough string of these panels for a ${V} V battery — use a high-voltage controller or an inverter MPPT. `;
      np = Math.max(1, Math.ceil(panels / ns));
      const amps = ((ns * np * wp) / V) * 1.0; // charge current at full sun
      const n = Math.max(1, Math.ceil(amps / 100));
      const each = MPPT_A.find((a) => a >= amps / n) || 250;
      ctl = `${n} × ${vClass}/${each} MPPT`;
      ctlSub = `${vClass} V max PV · ${each} A charge${n > 1 ? " each" : ""} · needs ≈ ${fmt(amps, 0)} A at ${V === 200 ? "HV" : V + " V"}`;
      if (V >= 200) { ctl = "Use the inverter's MPPT"; ctlSub = "high-voltage batteries charge through the hybrid inverter"; }
      if (np < n) warn += "Fewer strings than controllers — use shorter strings or one larger controller. ";
      vNote = `Battery charges at ≈ ${fmt(vCharge, 0)} V, so each string needs at least ${fmt(vCharge + 5, 0)} V on a hot afternoon.`;
    }
    const total = ns * np;
    if (total > panels && np === 1) warn = `The controller needs at least ${ns} panels in a string to reach its working voltage, so the array grows from ${panels} to ${total} panels. ` + warn;
    R.mppt = { ns, np, ctl, total, vocCold: vocCold * ns, vmpHot: vmpHot * ns };
    out("M-ser", ns + " panels", `string: ${fmt(vmp * ns, 0)} V working · ${fmt(voc * ns, 0)} V open-circuit at 25 °C`);
    out("M-par", np + " string" + (np > 1 ? "s" : ""), `${total} panels = ${fmt((total * wp) / 1000, 2)} kWp${total !== panels ? ` (rounded from ${panels})` : ""} · ${fmt(isc * np, 1)} A short-circuit`);
    out("M-ctl", ctl, ctlSub);
    out("M-v", `${fmt(vmpHot * ns, 0)}–${fmt(vocCold * ns, 0)} V`, `hot working voltage → cold open-circuit voltage`);
    el("M-note").textContent = warn + vNote + " Cold mornings raise panel voltage — the cold open-circuit voltage must never exceed the controller's maximum, or it can be destroyed. Fit a DC isolator and fuses on every string.";
  }

  /* ---------- Load vs solar chart (inline SVG) ---------- */
  function drawChart(L) {
    const s = R.solar, pv = PR_SHAPE.map((x) => x * s.kwp * s.psh * s.pr);
    const load = L.hourly;
    const max = Math.max(0.1, ...load, ...pv) * 1.1, W = 720, Hh = 200, pad = 30, bw = (W - pad) / 24;
    const y = (v) => Hh - 22 - (v / max) * (Hh - 40);
    const bars = load.map((v, h) => `<rect x="${pad + h * bw + 2}" y="${y(v)}" width="${bw - 4}" height="${Math.max(0, Hh - 22 - y(v))}" rx="3" class="b-load"><title>${String(h).padStart(2, "0")}:00 load ${fmt(v, 2)} kW</title></rect>`).join("");
    const line = pv.map((v, h) => `${h ? "L" : "M"}${pad + h * bw + bw / 2},${y(v)}`).join(" ");
    const ticks = [0, 6, 12, 18, 23].map((h) => `<text x="${pad + h * bw + bw / 2}" y="${Hh - 6}" text-anchor="middle">${String(h).padStart(2, "0")}:00</text>`).join("");
    const grid = [0.5, 1].map((f) => `<line x1="${pad}" x2="${W}" y1="${y(max / 1.1 * f)}" y2="${y(max / 1.1 * f)}" class="g"/><text x="${pad - 4}" y="${y(max / 1.1 * f) + 4}" text-anchor="end">${fmt(max / 1.1 * f, 1)}</text>`).join("");
    el("loadChart").innerHTML = `<svg viewBox="0 0 ${W} ${Hh}" role="img" aria-label="Hourly load and solar output in kW">${grid}${bars}<path d="${line}" class="l-pv"/>${ticks}</svg>`;
    const direct = load.reduce((a, v, h) => a + Math.min(v, pv[h]), 0), tot = load.reduce((a, b) => a + b, 0);
    const surplus = pv.reduce((a, v, h) => a + Math.max(0, v - load[h]), 0);
    el("L-match").textContent = tot ? `Solar covers ${fmt((direct / tot) * 100, 0)}% of your use directly. ${fmt(tot - direct, 1)} kWh/day must come from the battery, grid or another source; ${fmt(surplus, 1)} kWh/day of daytime surplus can charge the battery${config === "ongrid" ? " or be exported" : ""}.` : "";
  }

  /* ---------- Summary & send ---------- */
  function lines() {
    const L = R.load, o = [`Country: ${R.bill.C.n} · ${CONFIGS[config].t}`];
    if (L && L.kwh) o.push(`Load ${fmt(L.kwh)} kWh/day, ${fmt(L.peak, 1)} kW peak, ${fmt(L.night)} kWh at night`);
    if (visited.has("bill")) o.push(`Electricity bill: ${money(R.bill.C, R.bill.B.total)}/month for ${fmt(R.bill.dem, 0)} kWh (${CLASS_NAME[R.bill.cls].toLowerCase()})`);
    o.push(`Solar PV ${fmt(R.solar.kwp, 2)} kWp (${R.solar.panels} × ${R.solar.wp} Wp)`);
    if (config !== "ongrid") o.push(`Battery ${fmt(R.battery.best.nominal, 1)} kWh ${R.battery.best.ch.n.split(" (")[0]} @ ${R.battery.V === 200 ? "HV" : R.battery.V + " V"}`);
    o.push(`Inverter ${fmt(R.inverter.rating, 1)} kW ${R.inverter.type}, ${R.inverter.three ? "three" : "single"}-phase`);
    if (visited.has("mppt")) o.push(`PV strings: ${R.mppt.np} × ${R.mppt.ns} panels · ${R.mppt.ctl}`);
    return o;
  }
  function summary() { el("labSum").innerHTML = lines().map((l) => `<li><i class="fa-solid fa-check"></i>${esc(l)}</li>`).join(""); }
  el("labSend").addEventListener("click", () => {
    [...EF.cart].filter((x) => x.startsWith("Energy design:")).forEach((x) => EF.cart.delete(x));
    EF.add("Energy design: " + lines().join(" · "));
    setTimeout(() => { location.href = "support.html?sector=energy&type=project"; }, 450);
  });
  el("labCopy").addEventListener("click", async () => {
    try { await navigator.clipboard.writeText("EF Energy Design Lab\n- " + lines().join("\n- ")); EF.toast("Design summary copied"); } catch (e) { EF.toast("Copy not available in this browser"); }
  });

  /* ---------- Tabs, config, country, inputs ---------- */
  function showTab(id, scroll) {
    if (!el("lab-" + id)) return;
    visited.add(id);
    $$("[data-tab]").forEach((b) => b.setAttribute("aria-selected", b.dataset.tab === id));
    $$(".lab-panel").forEach((p) => { p.hidden = p.id !== "lab-" + id; });
    summary();
    if (scroll) { const t = document.getElementById("design-lab"); if (t) setTimeout(() => t.scrollIntoView({ block: "start" }), 60); }
  }
  host.querySelector(".lab-tabs").addEventListener("click", (e) => { const b = e.target.closest("[data-tab]"); if (b) showTab(b.dataset.tab); });
  host.querySelector(".lab-config").addEventListener("click", (e) => {
    const b = e.target.closest("[data-config]"); if (!b) return;
    config = b.dataset.config;
    $$("[data-config]").forEach((x) => x.setAttribute("aria-checked", x === b));
    calc();
  });
  host.addEventListener("input", (e) => {
    if (e.target.closest("#appTable")) return;
    const id = e.target.id;
    if ((e.target.type === "range" || e.target.type === "number") && el("lk-" + id)) el("lk-" + id).checked = false; // visitor took control
    if (id === "s-psh") el("s-loc").value = "custom";
    calc();
  });
  host.addEventListener("change", (e) => {
    if (e.target.closest("#appTable")) return;
    const id = e.target.id;
    if (id === "labCountry") { // country sets the sunshine and the tariff
      const c = country(); if (!c.custom && PSH.some((p) => p[0] === c.city)) el("s-loc").value = c.city;
      el("lk-s-tariff").checked = true;
    }
    if (id === "k-bld") { const b = BUILDINGS.find((x) => x[0] === e.target.value); if (b) { el("k-dem").value = b[3]; el("lk-k-dem").checked = false; } }
    calc();
  });
  const fromHash = () => { const m = location.hash.match(/^#lab-(\w+)/); if (m) showTab(m[1], true); };
  addEventListener("hashchange", fromHash);

  renderApps();
  $$(".lab-presets button")[0].classList.add("on");
  $(".lab-panel").hidden = false;
  calc();
  fromHash();
})();
