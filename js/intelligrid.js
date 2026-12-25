/* ==========================================================
   ERIFUSION LAB — IntelliGrid (intelligrid.html)
   AI-powered energy management & optimisation (beta).
   UI only: every calculation lives in js/intelligrid-engine.js.
   Data stays in this browser (localStorage). Network calls: Open-Meteo
   (forecast, geocoding, archive) and NASA POWER (long-term averages) —
   only coordinates are sent. Advisory only: no equipment is controlled.
   ========================================================== */
(() => {
  "use strict";
  const root = document.getElementById("intelligrid");
  if (!root || !window.IGEngine) return;
  const E = window.IGEngine;
  const $ = (s, el = root) => el.querySelector(s);
  const $$ = (s, el = root) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const f1 = (n, d = 1) => (n == null || !isFinite(n) ? "–" : Number(n).toLocaleString("en", { maximumFractionDigits: d, minimumFractionDigits: 0 }));
  const sum = (a) => a.reduce((s, x) => s + x, 0);
  const HH = (h) => E.hh(h);
  const KEY = "ef.ig.v1";
  const uid = () => "s" + Math.random().toString(36).slice(2, 9);
  const TAG = { m: ["Measured", "m"], u: ["User-entered", "u"], e: ["Estimated", "e"], s: ["Simulated", "s"], f: ["Forecast", "fc"] };
  const tag = (k) => `<span class="ig-tag ig-${TAG[k][1]}">${TAG[k][0]}</span>`;
  const PRI_N = { critical: "Critical", important: "Important", flexible: "Flexible", nonessential: "Non-essential" };
  const FACING = [["", "Automatic (towards the equator)"], ["180", "South"], ["135", "South-east"], ["225", "South-west"], ["90", "East"], ["270", "West"], ["0", "North"], ["45", "North-east"], ["315", "North-west"]];
  const SURGE = [["1", "None (lights, electronics, heaters)"], ["1.5", "Small (TV, computer)"], ["3", "Motor (fan, mill, grinder)"], ["5", "Compressor (fridge, freezer, AC)"], ["6", "Pump (borehole, water)"]];
  const CUR = ["UGX", "USD", "KES", "TZS", "RWF", "EUR", "GBP"];

  /* ---------- templates (typical example equipment; edit to match your site) ----------
     item = [name, qty, watts, from, to, hours/day (null = whole window), priority, surge ×] */
  const TEMPLATES = {
    home: { n: "Home", icon: "fa-house", d: "Typical family home: lights, fridge, TV, charging, ironing and a water pump.", items: [["LED lights", 8, 10, 18, 23, null, "important", 1], ["Fridge", 1, 150, 0, 0, 10, "important", 5], ["TV & decoder", 1, 100, 19, 23, null, "nonessential", 1.5], ["Phone & laptop charging", 1, 60, 18, 22, null, "important", 1], ["Iron", 1, 1000, 9, 10, null, "flexible", 1], ["Water pump", 1, 750, 9, 11, null, "flexible", 6]] },
    shop: { n: "Shop", icon: "fa-store", d: "Retail shop or kiosk: lighting, cooler, till and router, fans and music.", items: [["Lights", 6, 18, 18, 22, null, "important", 1], ["Display cooler", 1, 300, 0, 0, 12, "important", 5], ["Till, phone & router", 1, 50, 8, 21, null, "critical", 1.5], ["Fans", 2, 60, 10, 17, null, "nonessential", 3], ["Music system", 1, 50, 9, 20, null, "nonessential", 1]] },
    clinic: { n: "Clinic", icon: "fa-house-medical", d: "Health centre: vaccine fridge and night lighting are critical; sterilising and pumping are flexible.", items: [["Vaccine fridge", 1, 100, 0, 0, 12, "critical", 5], ["Lighting", 12, 15, 18, 6, null, "critical", 1], ["Lab equipment", 1, 400, 8, 16, null, "important", 1.5], ["Computers", 2, 100, 8, 17, null, "important", 1.5], ["Steriliser", 1, 1500, 10, 12, null, "flexible", 1], ["Water pump", 1, 750, 11, 13, null, "flexible", 6]] },
    school: { n: "School", icon: "fa-school", d: "Day or boarding school: classroom lighting, computer lab, projector and borehole pump.", items: [["Lighting", 20, 15, 18, 21, null, "important", 1], ["Computer lab", 15, 80, 8, 16, null, "important", 1.5], ["Projector", 1, 250, 9, 15, null, "nonessential", 1.5], ["Borehole pump", 1, 1100, 11, 14, null, "flexible", 6], ["Staff-room fridge", 1, 150, 0, 0, 10, "nonessential", 5]] },
    office: { n: "Office", icon: "fa-briefcase", d: "Small office: computers, printer, network, lighting and fans.", items: [["Computers", 6, 100, 8, 17, null, "important", 1.5], ["Laser printer", 1, 400, 9, 16, 1, "important", 1.5], ["Router & network", 1, 30, 0, 0, null, "critical", 1], ["LED lighting", 10, 18, 8, 18, null, "important", 1], ["Fans", 4, 60, 11, 16, null, "nonessential", 3], ["Kettle", 1, 2000, 10, 11, 0.3, "flexible", 1]] },
    hotel: { n: "Guest house", icon: "fa-bed", d: "Small hotel or guest house: rooms, kitchen fridge and freezer, water heater, Wi-Fi and security lights.", items: [["Room lighting", 15, 10, 18, 23, null, "important", 1], ["Kitchen fridge", 1, 200, 0, 0, 10, "important", 5], ["Chest freezer", 1, 200, 0, 0, 12, "important", 5], ["Water heater", 1, 2000, 10, 14, 2, "flexible", 1], ["Wi-Fi router", 1, 20, 0, 0, null, "critical", 1], ["Security lights", 6, 30, 19, 6, null, "important", 1], ["TV (reception)", 1, 100, 17, 23, null, "nonessential", 1.5]] },
    farm: { n: "Farm", icon: "fa-tractor", d: "Farm or agro-processing: irrigation pump, cold room, grain mill and security lights.", items: [["Irrigation pump", 1, 2200, 9, 15, null, "flexible", 6], ["Cold room", 1, 1500, 0, 0, 14, "critical", 5], ["Grain mill", 1, 5500, 10, 13, null, "flexible", 3], ["Security lights", 6, 15, 18, 22, null, "important", 1]] },
    workshop: { n: "Workshop", icon: "fa-screwdriver-wrench", d: "Metal or wood workshop: welding, grinding, drilling, lighting and charging.", items: [["Welding machine", 1, 4000, 10, 12, null, "flexible", 1.5], ["Grinder", 1, 900, 9, 16, 3, "important", 3], ["Drill", 1, 700, 9, 16, 2, "important", 3], ["Lights", 6, 18, 18, 21, null, "important", 1], ["Phone charging", 1, 30, 8, 18, null, "important", 1]] },
    worship: { n: "Place of worship", icon: "fa-place-of-worship", d: "Church or mosque: sound system, lighting and fans.", items: [["Sound system", 1, 300, 8, 13, null, "important", 1], ["Lighting", 20, 15, 18, 21, null, "important", 1], ["Fans", 6, 60, 9, 13, null, "nonessential", 3], ["Projector", 1, 250, 9, 12, null, "nonessential", 1.5]] },
    minigrid: { n: "Mini-grid village", icon: "fa-tower-broadcast", d: "Small village mini-grid: homes, shop fridges, a mill and street lights (grouped loads).", items: [["Household connections (lights, phones, TV)", 40, 60, 18, 23, null, "important", 1], ["Shop fridges", 5, 150, 0, 0, 10, "important", 5], ["Maize mill", 1, 7500, 9, 13, null, "flexible", 3], ["Street lights", 10, 30, 18, 6, null, "important", 1], ["Phone charging kiosk", 2, 100, 8, 19, null, "nonessential", 1]] }
  };
  /* site type → suggested template */
  const SITE_TPL = { home: "home", shop: "shop", clinic: "clinic", school: "school", office: "office", hotel: "hotel", farm: "farm", workshop: "workshop", worship: "worship", minigrid: "minigrid" };
  /* equipment library: [name, watts, from, to, hours (null = window), priority, surge ×, keywords] */
  const LIBRARY = [
    ["Lighting", [["LED bulb", 10, 18, 23, null, "important", 1, "led bulb light lamp"], ["LED tube", 18, 18, 22, null, "important", 1, "tube fluorescent"], ["Floodlight / security light", 50, 19, 6, null, "important", 1, "flood security street outdoor"]]],
    ["Cooling", [["Fridge", 150, 0, 0, 10, "important", 5, "fridge refrigerator"], ["Chest freezer", 200, 0, 0, 12, "important", 5, "freezer"], ["Display cooler", 300, 0, 0, 12, "important", 5, "cooler display soda"], ["Cold room", 1500, 0, 0, 14, "critical", 5, "coldroom cold-room"], ["Air conditioner", 1200, 11, 18, 6, "nonessential", 5, "conditioner aircon"], ["Fan", 60, 10, 17, null, "nonessential", 3, "fan"]]],
    ["Office & ICT", [["Laptop", 60, 8, 17, null, "important", 1, "laptop notebook"], ["Desktop computer", 120, 8, 17, null, "important", 1.5, "desktop computer"], ["Wi-Fi router", 15, 0, 0, null, "critical", 1, "router wifi wi-fi modem internet"], ["Laser printer", 400, 9, 16, 1, "important", 1.5, "printer photocopier copier"], ["TV", 100, 19, 23, null, "nonessential", 1.5, "television"], ["Decoder", 20, 19, 23, null, "nonessential", 1, "decoder dstv gotv"], ["Projector", 250, 9, 15, null, "nonessential", 1.5, "projector"], ["CCTV system", 40, 0, 0, null, "critical", 1, "cctv camera"], ["Phone charging", 10, 18, 22, null, "important", 1, "phone charging charger"]]],
    ["Kitchen", [["Electric kettle", 2000, 7, 8, 0.3, "flexible", 1, "kettle"], ["Microwave", 1000, 12, 13, 0.3, "flexible", 1, "microwave"], ["Electric pressure cooker", 1000, 11, 14, 1, "flexible", 1, "pressure cooker ecook e-cook"], ["Blender", 400, 7, 8, 0.2, "flexible", 3, "blender juice"]]],
    ["Water", [["Borehole pump", 1100, 10, 14, null, "flexible", 6, "borehole submersible"], ["Surface water pump", 750, 9, 11, null, "flexible", 6, "pump"], ["Irrigation pump", 2200, 9, 15, null, "flexible", 6, "irrigation"], ["Electric water heater", 2000, 10, 14, 2, "flexible", 1, "heater geyser boiler"]]],
    ["Processing & tools", [["Grain mill", 5500, 10, 13, null, "flexible", 3, "mill milling maize posho"], ["Welding machine", 4000, 10, 12, null, "flexible", 1.5, "weld welding welder"], ["Angle grinder", 900, 9, 16, 3, "important", 3, "grinder"], ["Electric drill", 700, 9, 16, 2, "important", 3, "drill"], ["Sewing machine", 100, 8, 17, null, "important", 3, "sewing tailor"], ["Hair clipper", 15, 9, 20, null, "important", 1, "clipper barber salon"], ["Hair dryer", 1200, 10, 18, 2, "important", 1, "dryer"], ["Iron", 1000, 9, 10, null, "flexible", 1, "iron"]]],
    ["Health", [["Vaccine fridge", 100, 0, 0, 12, "critical", 5, "vaccine"], ["Oxygen concentrator", 350, 0, 0, null, "critical", 3, "oxygen concentrator"], ["Steriliser / autoclave", 1500, 10, 12, null, "flexible", 1, "steriliser sterilizer autoclave"], ["Microscope", 30, 8, 16, null, "important", 1, "microscope"], ["Lab centrifuge", 400, 9, 15, 2, "important", 3, "centrifuge"]]],
    ["Transport", [["E-boda charger", 800, 11, 15, null, "flexible", 1, "boda e-bike ebike motorcycle scooter"], ["Battery swap charger", 1500, 10, 16, null, "flexible", 1, "swap station"]]]
  ];
  const LIB = LIBRARY.flatMap(([g, items]) => items.map((x) => ({ g, name: x[0], w: x[1], from: x[2], to: x[3], hours: x[4], priority: x[5], surge: x[6], kw: (x[0].toLowerCase() + " " + x[7]).split(/\s+/) })));
  /* best library match for a typed name: longest keyword contained in the name */
  const libMatch = (name) => { const n = String(name || "").toLowerCase(); if (n.length < 3) return null; let best = null; LIB.forEach((x) => x.kw.forEach((k) => { if (k.length >= 3 && n.includes(k) && (!best || k.length > best.k.length)) best = { x, k }; })); return best && best.x; };
  const PRESETS = Object.fromEntries(Object.entries(TEMPLATES).map(([k, v]) => [k, v.items]));
  const loadSig = (loads) => JSON.stringify((loads || []).map((l) => [l.name, +l.qty, +l.w, +l.from, +l.to, l.hours == null || l.hours === "" ? null : +l.hours, l.priority, +l.surge, l.days || "all", l.monthsText || ""]));
  const mkLoad = (p) => ({ id: "l" + Math.random().toString(36).slice(2, 8), name: p[0], qty: p[1], w: p[2], from: p[3], to: p[4], hours: p[5], priority: p[6], surge: p[7], pf: p[7] >= 3 ? 0.8 : p[7] > 1 ? 0.9 : 1, days: "all", monthsText: "" });
  function blankSite(name) {
    return { id: uid(), name: name || "My site", currency: "UGX", site: { lat: null, lon: null, name: "", type: "home" },
      pv: { kwp: "", tilt: "", azimuth: "", losses: 14, shading: 0, age: 0, degr: 0.5, tempCoeff: -0.4, dcLimit: "", arrays: 1, install: "Roof" },
      inverter: { type: "hybrid", kw: "", kva: "", units: 1, eff: 96, surge: 2, model: "" },
      battery: { kwh: "", chem: "lfp", units: 1, voltage: "", minSoc: 20, chargeKw: "", dischargeKw: "", rte: "", soh: 100, startSoc: 50 },
      gens: [], grid: { enabled: false, importKw: "", price: "", tou: [], exportAllowed: false, exportPrice: "", exportKw: "", outFrom: "", outTo: "", gridCharge: false },
      strategy: "cost", reserveTarget: 60, emis: { gridEF: "" }, loads: [], useMeter: true, accepted: [] };
  }
  function exampleSite() {
    const s = blankSite("Example: health centre near Arua");
    s.example = true; s.site = { lat: 3.02, lon: 30.91, name: "Arua, Uganda", type: "clinic" };
    s.pv.kwp = 5; s.inverter = Object.assign(s.inverter, { type: "hybrid", kw: 5, kva: 5 }); s.battery = Object.assign(s.battery, { kwh: 10, minSoc: 20, chargeKw: 5, dischargeKw: 5, startSoc: 60 });
    s.gens = [{ name: "Diesel generator", kw: 6, fuel: "diesel", price: 5000, fullLph: "", minLoad: 30 }];
    s.grid = Object.assign(s.grid, { enabled: true, price: 750, outFrom: 19, outTo: 23 });
    s.loads = PRESETS.clinic.map(mkLoad); s.template = "clinic"; s.templateSig = loadSig(s.loads);
    return s;
  }

  /* ---------- store ---------- */
  /* Security: imported files are untrusted. Strip markup characters from every text value,
     cap text length and nesting, and drop prototype-polluting keys. */
  const BAD_KEYS = new Set(["__proto__", "constructor", "prototype"]);
  function clean(v, depth = 0) {
    if (depth > 12) return null;
    if (typeof v === "string") return v.replace(/[<>"'`\u0000-\u001f]/g, "").slice(0, 300);
    if (typeof v === "number") return Number.isFinite(v) ? v : 0;
    if (typeof v === "boolean" || v == null) return v;
    if (Array.isArray(v)) return v.slice(0, 20000).map((x) => clean(x, depth + 1));
    if (typeof v === "object") { const o = {}; Object.keys(v).slice(0, 5000).forEach((k) => { if (!BAD_KEYS.has(k)) o[clean(k, depth + 1)] = clean(v[k], depth + 1); }); return o; }
    return null;
  }
  let store;
  try { store = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { store = null; }
  if (!store || !Array.isArray(store.sites) || !store.sites.length) { const s = blankSite(); store = { sites: [s], active: s.id }; }
  const cfg = () => store.sites.find((s) => s.id === store.active) || store.sites[0];
  let saveT = null;
  const save = () => { clearTimeout(saveT); saveT = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { flash("Could not save in this browser (storage full or blocked).", true); } }, 200); };
  const meterKey = (id) => "ef.ig.meter." + id;
  const getMeter = (id) => { try { return JSON.parse(localStorage.getItem(meterKey(id)) || "null"); } catch (e) { return null; } };

  /* ---------- runtime state ---------- */
  const R = { tab: "setup", day: 0, wx: null, wxMeta: null, clim: null, sim: null, adv: null, q: null, dismissed: new Set(), adv2: false, scenarios: [], chat: [] };

  /* ---------- engine input from UI config ---------- */
  function months(text) {
    const out = new Set(); String(text || "").split(",").forEach((p) => { const m = p.trim().match(/^(\d{1,2})(?:\s*-\s*(\d{1,2}))?$/); if (!m) return; const a = +m[1], b = m[2] ? +m[2] : a; for (let k = a; ; k = (k % 12) + 1) { if (k >= 1 && k <= 12) out.add(k - 1); if (k === b || out.size >= 12) break; } });
    return [...out];
  }
  function engineCfg(c = cfg()) {
    const x = JSON.parse(JSON.stringify(c));
    x.site.tz = R.wx && R.wx.tz != null ? R.wx.tz : null;
    x.site.lat = +x.site.lat; x.site.lon = +x.site.lon;
    x.gens = (x.gens || []).map((g) => { const kw = +g.kw || 0; const o = Object.assign({}, g, { kw }); if (+g.fullLph > 0 && kw > 0) { const b = (+g.fullLph - 0.08415 * kw) / kw; if (b > 0) o.b = b; } return o; });
    x.loads = (x.loads || []).map((l) => Object.assign({}, l, { months: months(l.monthsText), hours: l.hours === "" ? null : l.hours }));
    if (x.emis && x.emis.gridEF === "") x.emis.gridEF = null;
    return x;
  }
  function measured() {
    const c = cfg(); if (!c.useMeter) return null;
    const m = getMeter(c.id); return m && m.profile && m.profile.days >= 7 ? m.profile : null;
  }
  const hasLoc = (c = cfg()) => c.site && c.site.lat !== null && c.site.lat !== "" && isFinite(+c.site.lat) && isFinite(+c.site.lon);
  const dayName = (i) => { if (!R.wx || !R.wx.days[i]) return ""; if (i === 0) return "Today"; if (i === 1) return "Tomorrow"; const d = R.wx.days[i].date; return new Date(d + "T12:00:00Z").toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }); };
  const nowLocalHour = () => { const tz = R.wx && R.wx.tz != null ? R.wx.tz : Math.round((+cfg().site.lon || 0) / 15); return new Date(Date.now() + tz * 3600e3).getUTCHours(); };
  const money = (v) => `${esc(cfg().currency || "")} ${Math.round(v || 0).toLocaleString("en")}`;

  /* ---------- weather ---------- */
  const wxKey = (c) => `ef.ig.wx.${(+c.site.lat).toFixed(2)},${(+c.site.lon).toFixed(2)}`;
  const climKey = (c) => `ef.ig.clim.${(+c.site.lat).toFixed(1)},${(+c.site.lon).toFixed(1)}`;
  function todayAt(tz) { return new Date(Date.now() + tz * 3600e3).toISOString().slice(0, 10); }
  async function loadWeather(force) {
    const c = cfg(); if (!hasLoc(c)) { R.wx = null; R.wxMeta = null; compute(); return; }
    status("Getting the 7-day solar and weather forecast…");
    let cached = null; try { cached = JSON.parse(localStorage.getItem(wxKey(c)) || "null"); } catch (e) { cached = null; }
    const fresh = cached && Date.now() - cached.at < 3 * 3600e3;
    if (cached && fresh && !force) { useForecast(cached.json, cached.at, "cache"); return; }
    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${(+c.site.lat).toFixed(4)}&longitude=${(+c.site.lon).toFixed(4)}&hourly=shortwave_radiation,diffuse_radiation,temperature_2m,cloud_cover&forecast_days=7&timezone=auto`;
      const r = await fetch(url); if (!r.ok) throw new Error("HTTP " + r.status);
      const json = await r.json();
      try { localStorage.setItem(wxKey(c), JSON.stringify({ at: Date.now(), json })); } catch (e) { /* storage full: still use it */ }
      useForecast(json, Date.now(), "live");
    } catch (e) {
      if (cached) { useForecast(cached.json, cached.at, "offline"); return; }
      await useClimatology("Forecast unavailable (offline or service busy).");
    }
  }
  function useForecast(json, at, how) {
    const w = E.fromOpenMeteo(json);
    if (!w || !w.days.length) { useClimatology("Forecast data incomplete."); return; }
    const today = todayAt(w.tz); const i = w.days.findIndex((d) => d.date >= today);
    w.days = w.days.slice(Math.max(0, i));
    if (!w.days.length) { useClimatology("Saved forecast has expired."); return; }
    R.wx = w; R.wxMeta = { source: "forecast", at, how };
    status(""); compute();
  }
  async function getClim(c) {
    let cl = null; try { cl = JSON.parse(localStorage.getItem(climKey(c)) || "null"); } catch (e) { cl = null; }
    if (cl) return cl;
    const r = await fetch(`https://power.larc.nasa.gov/api/temporal/climatology/point?parameters=ALLSKY_SFC_SW_DWN,T2M&community=RE&longitude=${(+c.site.lon).toFixed(3)}&latitude=${(+c.site.lat).toFixed(3)}&format=JSON`);
    if (!r.ok) throw new Error("NASA " + r.status);
    const d = await r.json(); const p = d.properties.parameter; const K = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
    cl = { H: K.map((k) => p.ALLSKY_SFC_SW_DWN[k]), T: K.map((k) => p.T2M[k]), at: Date.now() };
    if (cl.H.some((v) => !(v >= 0))) throw new Error("NASA data incomplete");
    try { localStorage.setItem(climKey(c), JSON.stringify(cl)); } catch (e) { /* ignore */ }
    return cl;
  }
  async function useClimatology(reason) {
    const c = cfg(); const tz = Math.round(+c.site.lon / 15); const start = todayAt(tz);
    try {
      const cl = await getClim(c); R.clim = cl;
      R.wx = { tz, days: Array.from({ length: 7 }, (_, i) => E.climatologyDay(E.addDays(start, i), +c.site.lat, +c.site.lon, tz, cl.H, cl.T)) };
      R.wxMeta = { source: "climatology", at: cl.at, how: "nasa", reason };
    } catch (e) {
      R.wx = { tz, days: Array.from({ length: 7 }, (_, i) => E.roughDay(E.addDays(start, i), +c.site.lat, +c.site.lon, tz)) };
      R.wxMeta = { source: "rough", at: Date.now(), how: "none", reason: reason + " Long-term data also unavailable." };
    }
    status(""); compute();
  }

  /* ---------- compute ---------- */
  function compute() {
    const c = cfg();
    const ok = hasLoc(c) && R.wx && (+c.pv.kwp > 0 || (c.loads || []).length);
    const m = getMeter(c.id);
    R.q = E.dataQuality(engineCfg(), R.wx, m && m.profile ? m.profile : null);
    if (ok) {
      const ec = engineCfg(); const meas = measured();
      R.sim = E.simulate(ec, R.wx, { measured: meas });
      R.adv = E.advise(ec, R.wx, { sim: R.sim, measured: meas, quality: R.q, meter: m && m.profile, currency: c.currency, dayNames: R.wx.days.map((_, i) => dayName(i).toLowerCase()) });
      R.check = E.check(R.sim);
    } else { R.sim = null; R.adv = null; R.check = null; }
    render();
  }
  let compT = null; const recompute = () => { clearTimeout(compT); compT = setTimeout(compute, 250); };

  /* ---------- UI shell ---------- */
  const TABS = [["setup", "fa-sliders", "1. Setup"], ["loads", "fa-plug", "2. Loads"], ["dash", "fa-gauge-high", "3. Dashboard"], ["advisor", "fa-lightbulb", "4. Advisor"], ["whatif", "fa-flask", "5. What-if & sizing"], ["data", "fa-file-arrow-up", "6. Data & reports"], ["chat", "fa-comments", "Assistant"]];
  root.innerHTML = `
    <div class="ig-top">
      <div class="ig-sites"><label><span>Site</span><select id="igSite" aria-label="Choose site"></select></label>
        <button type="button" class="btn btn-ghost btn-sm" id="igNewSite"><i class="fa-solid fa-plus"></i> New site</button>
        <button type="button" class="btn btn-ghost btn-sm" id="igExample"><i class="fa-solid fa-hospital"></i> Load example</button></div>
      <label class="ig-switch"><input type="checkbox" id="igAdv" /> <span>Advanced settings</span></label>
    </div>
    <ol class="ig-steps" id="igSteps"></ol>
    <div class="ig-legend" aria-label="What the labels mean">${Object.keys(TAG).map((k) => tag(k)).join("")}<small>Every value is labelled. Nothing is invented: no live data is shown unless you upload it.</small></div>
    <div class="ig-tabs" role="tablist">${TABS.map(([k, ic, t]) => `<button type="button" role="tab" data-tab="${k}" aria-selected="false"><i class="fa-solid ${ic}"></i> ${t}</button>`).join("")}</div>
    <p class="ig-status" id="igStatus" role="status"></p>
    <div id="igBody"></div>
    <p class="ig-foot"><i class="fa-solid fa-shield-halved"></i> Advisory only: IntelliGrid never switches or controls equipment. Your data stays in this browser; only your coordinates are sent to Open-Meteo and NASA POWER to get weather and solar data. Results are estimates for planning, not a substitute for a qualified engineer.</p>`;
  const status = (t, bad) => { const s = $("#igStatus"); s.textContent = t || ""; s.classList.toggle("bad", !!bad); };
  const flash = (t, bad) => { status(t, bad); if (t) setTimeout(() => { if ($("#igStatus").textContent === t) status(""); }, 5000); };

  function renderTop() {
    $("#igSite").innerHTML = store.sites.map((s) => `<option value="${esc(s.id)}"${s.id === store.active ? " selected" : ""}>${esc(s.name)}</option>`).join("");
    $("#igAdv").checked = R.adv2;
    root.classList.toggle("ig-show-adv", R.adv2);
    const c = cfg();
    const st = [["Site & system", hasLoc(c) && +c.pv.kwp > 0], ["Loads", (c.loads || []).length > 0], ["Forecast & advice", !!R.sim]];
    $("#igSteps").innerHTML = st.map(([t, ok], i) => `<li class="${ok ? "done" : ""}"><b>${ok ? '<i class="fa-solid fa-check"></i>' : i + 1}</b> ${t}</li>`).join("");
    $$(".ig-tabs [data-tab]").forEach((b) => { const on = b.dataset.tab === R.tab; b.setAttribute("aria-selected", on); b.classList.toggle("on", on); });
  }
  function focusKey(el) {
    if (!el || !root.contains(el) || !/^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName)) return null;
    let sel = null;
    if (el.id) sel = "#" + el.id;
    else if (el.dataset.k) sel = `[data-k="${el.dataset.k}"]`;
    else if (el.dataset.l) { const r = el.closest("[data-li]"); if (r) sel = `[data-li="${r.dataset.li}"] [data-l="${el.dataset.l}"]`; }
    else if (el.dataset.g) { const r = el.closest("[data-gen]"); if (r) sel = `[data-gen="${r.dataset.gen}"] [data-g="${el.dataset.g}"]`; }
    else if (el.closest("[data-tou]")) { const r = el.closest("[data-tou]"); sel = `[data-tou="${r.dataset.tou}"] .${[...el.classList].find((x) => /^ig-t[ftp]$/.test(x))}`; }
    if (!sel) return null;
    let pos = null; try { pos = el.selectionStart; } catch (e) { pos = null; }
    return { sel, pos };
  }
  function render() {
    const fk = focusKey(document.activeElement);
    renderTop();
    const body = $("#igBody");
    const fn = { setup: vSetup, loads: vLoads, dash: vDash, advisor: vAdvisor, whatif: vWhatIf, data: vData, chat: vChat }[R.tab];
    body.innerHTML = fn();
    after[R.tab] && after[R.tab]();
    if (fk) { const el = root.querySelector(fk.sel); if (el) { el.focus({ preventScroll: true }); if (fk.pos != null) try { el.setSelectionRange(fk.pos, fk.pos); } catch (e) { /* number inputs */ } } }
    if (R.focusNew) { const i = (cfg().loads || []).findIndex((l) => l.id === R.focusNew); R.focusNew = null; const el = i >= 0 && $(`[data-li='${i}'] input[data-l=name]`); if (el) el.focus(); }
  }
  const after = {};

  /* ---------- small builders ---------- */
  const fld = (label, path, o = {}) => {
    const v = get(path); const adv = o.adv ? " ig-adv" : "";
    const hint = o.hint ? `<small>${o.hint}</small>` : "";
    const miss = o.req && (v === "" || v == null) ? " sd-invalid" : "";
    if (o.sel) return `<label class="ig-f${adv}"><span>${label}${o.req ? ' <b class="sd-req" aria-hidden="true">*</b>' : ""}</span><select data-k="${path}"${o.req ? " required" : ""}>${o.sel.map(([a, b]) => `<option value="${esc(a)}"${String(v) === String(a) ? " selected" : ""}>${esc(b)}</option>`).join("")}</select>${hint}</label>`;
    if (o.chk) return `<label class="ig-f ig-chk${adv}"><input type="checkbox" data-k="${path}"${v ? " checked" : ""}/> <span>${label}</span>${hint}</label>`;
    return `<label class="ig-f${adv}"><span>${label}${o.unit ? ` <em>(${o.unit})</em>` : ""}${o.req ? ' <b class="sd-req" aria-hidden="true">*</b>' : ""}</span><input class="${miss}" type="${o.text ? "text" : "number"}" data-k="${path}"${o.req ? ' required aria-required="true"' : ""} value="${esc(v == null ? "" : v)}"${o.min != null ? ` min="${o.min}"` : ""}${o.max != null ? ` max="${o.max}"` : ""} step="${o.step || "any"}" placeholder="${esc(o.ph || "")}"${o.text ? ' maxlength="80"' : ""}/>${hint}</label>`;
  };
  function get(path) { return path.split(".").reduce((o, k) => (o == null ? undefined : o[k]), cfg()); }
  function set(path, val) { const ks = path.split("."); let o = cfg(); ks.slice(0, -1).forEach((k) => { if (o[k] == null) o[k] = {}; o = o[k]; }); o[ks[ks.length - 1]] = val; }
  const hourSel = (cls, v, extra = "") => `<select class="${cls}" ${extra}>${Array.from({ length: 24 }, (_, h) => `<option value="${h}"${+v === h ? " selected" : ""}>${HH(h)}</option>`).join("")}</select>`;
  const kpi = (label, val, t, sub = "") => `<div class="ig-kpi"><span>${label} ${t ? tag(t) : ""}</span><b>${val}</b>${sub ? `<small>${sub}</small>` : ""}</div>`;

  /* ---------- charts (SVG) ---------- */
  function chart(o) {
    const W = 760, H = o.h || 250, P = { l: 46, r: 12, t: 14, b: 30 };
    const n = o.labels.length; const iw = W - P.l - P.r, ih = H - P.t - P.b, bw = iw / n;
    const stackTot = o.bars ? o.labels.map((_, i) => (o.stacked ? sum(o.bars.map((b) => Math.max(0, b.vals[i] || 0))) : Math.max(...o.bars.map((b) => b.vals[i] || 0)))) : [0];
    const lineMax = Math.max(0, ...(o.lines || []).flatMap((l) => l.vals.filter((v) => v != null)), ...(o.band ? o.band.hi : []));
    const max = o.max || Math.max(1e-6, ...stackTot, lineMax) * 1.12;
    const y = (v) => P.t + ih - (Math.max(0, v) / max) * ih;
    let g = "";
    for (let i = 0; i <= 4; i++) { const v = (max / 4) * i, yy = y(v); g += `<line x1="${P.l}" x2="${W - P.r}" y1="${yy}" y2="${yy}" class="ig-gl"/><text x="${P.l - 5}" y="${yy + 4}" text-anchor="end" class="ig-ax">${f1(v, max < 3 ? 2 : max < 30 ? 1 : 0)}</text>`; }
    if (o.hi != null) g += `<rect x="${P.l + o.hi * bw}" y="${P.t}" width="${bw}" height="${ih}" class="ig-now"/>`;
    let bars = "";
    if (o.bars) o.labels.forEach((lab, i) => { let base = 0; o.bars.forEach((b, bi) => { const v = Math.max(0, b.vals[i] || 0); if (v <= 0) return; const x = o.stacked ? P.l + i * bw + bw * 0.14 : P.l + i * bw + bw * 0.1 + (bw * 0.8 / o.bars.length) * bi; const w = o.stacked ? bw * 0.72 : bw * 0.8 / o.bars.length; const y0 = y(base + (o.stacked ? v : 0)), y1 = o.stacked ? y(base) : y(0); bars += `<rect x="${x}" y="${o.stacked ? y0 : y(v)}" width="${w}" height="${Math.max(0, o.stacked ? y1 - y0 : y(0) - y(v))}" class="${b.cls}"><title>${esc(lab)} · ${esc(b.name)}: ${f1(v, 2)} ${esc(o.unit || "")}</title></rect>`; if (o.stacked) base += v; }); });
    let band = "";
    if (o.band) { const pts = o.band.hi.map((v, i) => `${P.l + i * bw + bw / 2},${y(v)}`).concat(o.band.lo.map((v, i) => `${P.l + i * bw + bw / 2},${y(v)}`).reverse()); band = `<polygon points="${pts.join(" ")}" class="ig-band"><title>${esc(o.band.name || "Likely range")}</title></polygon>`; }
    const lines = (o.lines || []).map((l) => { const pts = l.vals.map((v, i) => (v == null ? null : `${P.l + i * bw + bw / 2},${y(v)}`)).filter(Boolean); return `<polyline points="${pts.join(" ")}" class="${l.cls}"/>` + l.vals.map((v, i) => (v == null ? "" : `<circle cx="${P.l + i * bw + bw / 2}" cy="${y(v)}" r="2.6" class="${l.cls}-d"><title>${esc(o.labels[i])} · ${esc(l.name)}: ${f1(v, 2)} ${esc(l.unit || o.unit || "")}</title></circle>`)).join(""); }).join("");
    const lab = o.labels.map((t, i) => (n > 14 && i % (n > 30 ? 6 : 3)) ? "" : `<text x="${P.l + i * bw + bw / 2}" y="${H - 10}" text-anchor="middle" class="ig-ax">${esc(t)}</text>`).join("");
    const leg = `<div class="ig-leg">${(o.bars || []).map((b) => `<span><i class="${b.cls}"></i>${esc(b.name)}</span>`).join("")}${(o.lines || []).map((l) => `<span><i class="${l.cls}-k"></i>${esc(l.name)}</span>`).join("")}${o.band ? `<span><i class="ig-band-k"></i>${esc(o.band.name || "Likely range")}</span>` : ""}</div>`;
    return `<figure class="ig-chart"><figcaption>${o.title} ${o.t ? o.t.map(tag).join("") : ""}</figcaption><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.titleText || "chart")}">${g}${band}${bars}${lines}${lab}<text x="11" y="${P.t + ih / 2}" transform="rotate(-90 11 ${P.t + ih / 2})" text-anchor="middle" class="ig-ax">${esc(o.unit || "")}</text></svg>${leg}</figure>`;
  }
  function sankey(rows) {
    const S = (k) => sum(rows.map((r) => r[k]));
    const D = R.sim.D;
    const flows = [
      ["Solar", "Loads", S("pv2load") / D.eff, "pv"], ["Solar", "Battery", S("pv2bat"), "pv"], ["Solar", "Grid export", S("pvExport") / D.eff, "pv"], ["Solar", "Not used", S("curtail"), "pv"],
      ["Battery", "Loads", S("bat2load"), "bat"], ["Grid", "Loads", S("grid2load"), "grid"], ["Grid", "Battery", S("grid2bat"), "grid"], ["Generator", "Loads", S("gen2load"), "gen"], ["Generator", "Battery", S("gen2bat"), "gen"], ["Generator", "Not used", S("genSpill"), "gen"]
    ].filter((f) => f[2] > 0.005);
    const unmet = S("unmet");
    if (!flows.length) return `<p class="ig-muted">No energy flows in this period.</p>`;
    const srcs = [...new Set(flows.map((f) => f[0]))], dsts = [...new Set(flows.map((f) => f[1]))];
    const W = 760, H = 260, pad = 10, nodeW = 14;
    const tot = Math.max(sum(flows.map((f) => f[2])), 1e-9);
    const scale = (H - pad * (Math.max(srcs.length, dsts.length) + 1)) / tot;
    const pos = (list, side) => { let yy = pad; const m = {}; list.forEach((n) => { const v = sum(flows.filter((f) => f[side] === n).map((f) => f[2])); m[n] = { y: yy, h: v * scale, off: 0, v }; yy += v * scale + pad; }); return m; };
    const A = pos(srcs, 0), B = pos(dsts, 1);
    const x0 = 150, x1 = W - 170;
    const paths = flows.map((f) => { const a = A[f[0]], b = B[f[1]]; const h = f[2] * scale; const ya = a.y + a.off + h / 2, yb = b.y + b.off + h / 2; a.off += h; b.off += h; return `<path d="M${x0 + nodeW},${ya} C${(x0 + x1) / 2},${ya} ${(x0 + x1) / 2},${yb} ${x1},${yb}" class="ig-flow ig-fl-${f[3]}" stroke-width="${Math.max(1, h)}"><title>${f[0]} → ${f[1]}: ${f1(f[2], 2)} kWh</title></path>`; }).join("");
    const nodes = srcs.map((n) => `<rect x="${x0}" y="${A[n].y}" width="${nodeW}" height="${Math.max(2, A[n].h)}" class="ig-node"/><text x="${x0 - 6}" y="${A[n].y + A[n].h / 2 + 4}" text-anchor="end" class="ig-nl">${n} ${f1(A[n].v, 1)} kWh</text>`).join("") +
      dsts.map((n) => `<rect x="${x1}" y="${B[n].y}" width="${nodeW}" height="${Math.max(2, B[n].h)}" class="ig-node"/><text x="${x1 + nodeW + 6}" y="${B[n].y + B[n].h / 2 + 4}" class="ig-nl">${n} ${f1(B[n].v, 1)} kWh</text>`).join("");
    return `<figure class="ig-chart"><figcaption>Energy flow ${tag("s")}</figcaption><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Energy flow diagram">${paths}${nodes}</svg><p class="ig-muted">Solar values are DC energy before the inverter; flows to loads are AC. Losses: inverter and battery conversion.${unmet > 0.005 ? ` <b class="ig-bad">Unmet demand: ${f1(unmet, 2)} kWh.</b>` : ""}</p></figure>`;
  }

  /* ---------- 1. Setup ---------- */
  function qualityBox() {
    const q = R.q; if (!q) return "";
    return `<aside class="ig-quality ig-q-${q.level.toLowerCase()}"><h4><i class="fa-solid fa-signal"></i> Estimate quality: ${q.level} <small>(${q.score}/100)</small></h4>
      ${q.missing.length ? `<p>What would improve it most:</p><ul>${q.missing.slice(0, 6).map(([a, b]) => `<li><b>${esc(a)}</b> — ${esc(b)}</li>`).join("")}</ul>` : "<p>All key inputs are provided.</p>"}</aside>`;
  }
  function missingRequired(c = cfg()) {
    const m = []; const e = (v) => v === "" || v == null;
    if (!String(c.name || "").trim()) m.push("Site name");
    if (!hasLoc(c)) m.push("Location (latitude and longitude)");
    if (e(c.pv.kwp)) m.push("Installed PV capacity");
    if (e(c.inverter.kw)) m.push("Inverter rated power");
    if (c.inverter.type !== "gridtied") { if (e(c.battery.kwh)) m.push("Battery capacity"); if (e(c.battery.minSoc)) m.push("Battery minimum reserve"); if (e(c.battery.startSoc)) m.push("Battery level at the start of today"); }
    (c.gens || []).forEach((g, i) => { if (!String(g.name || "").trim() || e(g.kw) || e(g.price)) m.push(`Generator ${i + 1}: name, rated output and fuel price`); });
    if (c.inverter.type !== "offgrid" && c.grid.enabled) { if (e(c.grid.price)) m.push("Grid flat tariff"); if ((c.grid.tou || []).some((b) => e(b.price))) m.push("Price of each time-of-use band"); }
    if (!(c.loads || []).length) m.push("At least one load (Loads tab)");
    else if (c.loads.some((l) => !String(l.name || "").trim() || e(l.qty) || e(l.w))) m.push("Name, quantity and power of every load");
    return m;
  }
  function reqNote() {
    const m = missingRequired();
    return `<p class="ig-reqnote"><b class="sd-req" aria-hidden="true">*</b> = must be filled. Fields without a star are optional: leave them blank and IntelliGrid uses a stated assumption.</p>` +
      (m.length ? `<p class="ig-reqmiss"><i class="fa-solid fa-triangle-exclamation"></i> Still to fill: ${m.map(esc).join(" · ")}</p>` : `<p class="ig-reqok"><i class="fa-solid fa-check"></i> All required fields are filled.</p>`);
  }
  function vSetup() {
    const c = cfg(); const it = c.inverter.type;
    const gens = (c.gens || []).map((g, i) => `<div class="ig-rowcard" data-gen="${i}"><div class="ig-grid4">
      <label class="ig-f"><span>Name <b class="sd-req" aria-hidden="true">*</b></span><input type="text" required data-g="name" value="${esc(g.name)}" maxlength="40"/></label>
      <label class="ig-f"><span>Rated output <em>(kW)</em> <b class="sd-req" aria-hidden="true">*</b></span><input type="number" min="0" step="any" required class="${g.kw === "" || g.kw == null ? "sd-invalid" : ""}" data-g="kw" value="${esc(g.kw)}"/></label>
      <label class="ig-f"><span>Fuel</span><select data-g="fuel"><option value="diesel"${g.fuel === "diesel" ? " selected" : ""}>Diesel</option><option value="petrol"${g.fuel === "petrol" ? " selected" : ""}>Petrol</option></select></label>
      <label class="ig-f"><span>Fuel price <em>(${esc(c.currency)}/litre)</em> <b class="sd-req" aria-hidden="true">*</b></span><input type="number" min="0" step="any" required class="${g.price === "" || g.price == null ? "sd-invalid" : ""}" data-g="price" value="${esc(g.price)}"/></label>
      <label class="ig-f"><span>Fuel use at full load <em>(L/h)</em></span><input type="number" min="0" step="any" data-g="fullLph" value="${esc(g.fullLph)}" placeholder="from datasheet"/></label>
      <label class="ig-f"><span>Minimum stable load <em>(%)</em></span><input type="number" min="0" max="100" step="any" data-g="minLoad" value="${esc(g.minLoad)}"/></label>
      <label class="ig-f ig-adv"><span>Rated <em>(kVA)</em></span><input type="number" min="0" step="any" data-g="kva" value="${esc(g.kva || "")}"/></label>
      <label class="ig-f"><span>Available</span><select data-g="avail"><option value="always"${g.avail !== "none" ? " selected" : ""}>Yes</option><option value="none"${g.avail === "none" ? " selected" : ""}>Not available</option></select></label>
      </div><button type="button" class="ig-x" data-delgen="${i}" aria-label="Remove generator"><i class="fa-solid fa-trash"></i></button></div>`).join("");
    const tou = (c.grid.tou || []).map((b, i) => `<div class="ig-tou" data-tou="${i}">${hourSel("ig-tf", b.from, 'aria-label="From"')} → ${hourSel("ig-tt", b.to, 'aria-label="To"')}<input type="number" min="0" step="any" class="ig-tp${b.price === "" || b.price == null ? " sd-invalid" : ""}" value="${esc(b.price)}" aria-label="Price (required)" required placeholder="price *"/> <span>${esc(c.currency)}/kWh</span><button type="button" class="ig-x" data-deltou="${i}" aria-label="Remove band"><i class="fa-solid fa-xmark"></i></button></div>`).join("");
    return `${c.example ? '<p class="ig-next"><i class="fa-solid fa-circle-info"></i><span><b>Example site:</b> the system sizes, tariff, fuel price and outage hours are illustrative values, not data from a real facility. Replace them with yours, or create a new site.</span></p>' : ""}${reqNote()}<div class="ig-two"><div>
      <section class="sd-card"><h3><span class="sd-n">A</span> Site &amp; solar PV</h3>
        <div class="ig-grid3">${fld("Site name", "name", { req: true, text: true, ph: "e.g. Main shop" })}${fld("Site type", "site.type", { sel: [["home", "Home"], ["shop", "Shop / SME"], ["clinic", "Health facility"], ["school", "School / institution"], ["office", "Office"], ["hotel", "Hotel / guest house"], ["farm", "Farm / agro-processing"], ["workshop", "Workshop / industry"], ["worship", "Place of worship"], ["minigrid", "Mini-grid"], ["other", "Other"]] })}${fld("Currency", "currency", { sel: CUR.map((x) => [x, x]) })}</div>
        <div class="sd-row"><input type="search" id="igQ" placeholder="Town or city, e.g. Arua, Gulu, Kampala" aria-label="Search location"/><button class="btn btn-primary btn-sm" type="button" id="igFind"><i class="fa-solid fa-magnifying-glass"></i> Search</button><button class="btn btn-ghost btn-sm" type="button" id="igGps"><i class="fa-solid fa-location-crosshairs"></i> My location</button></div>
        <div class="sd-results" id="igRes"></div>
        <div class="ig-grid3">${fld("Latitude", "site.lat", { req: true, min: -90, max: 90, ph: "e.g. 3.02" })}${fld("Longitude", "site.lon", { req: true, min: -180, max: 180, ph: "e.g. 30.91" })}<div class="ig-f"><span>Location</span><p class="ig-loc">${hasLoc(c) ? `<i class="fa-solid fa-location-dot"></i> ${esc(c.site.name || `${c.site.lat}, ${c.site.lon}`)}` : "Not set"}</p></div></div>
        <div class="ig-grid3">${fld("Installed PV capacity", "pv.kwp", { unit: "kWp", req: true, min: 0, ph: "e.g. 5" })}${fld("Panel tilt", "pv.tilt", { unit: "°", min: 0, max: 90, ph: "auto", hint: "Leave blank to use latitude." })}${fld("Panels face", "pv.azimuth", { sel: FACING })}
          ${fld("Number of arrays", "pv.arrays", { min: 1, step: 1, adv: true })}${fld("Installation", "pv.install", { sel: [["Roof", "Roof"], ["Ground", "Ground"], ["Carport / pole", "Carport / pole"]], adv: true })}${fld("System age", "pv.age", { unit: "years", min: 0 })}
          ${fld("Shading loss", "pv.shading", { unit: "%", min: 0, max: 90 })}${fld("Other losses (dust, wiring, mismatch)", "pv.losses", { unit: "%", min: 0, max: 60, adv: true })}${fld("Temperature coefficient", "pv.tempCoeff", { unit: "%/°C", adv: true })}
          ${fld("Degradation", "pv.degr", { unit: "%/year", min: 0, max: 5, adv: true })}${fld("PV input limit of inverter", "pv.dcLimit", { unit: "kW DC", min: 0, adv: true, ph: "if known" })}</div>
      </section>
      <section class="sd-card"><h3><span class="sd-n">B</span> Inverter</h3><div class="ig-grid3">
        ${fld("Inverter type", "inverter.type", { req: true, sel: [["hybrid", "Hybrid (solar + battery + grid/generator)"], ["offgrid", "Off-grid (solar + battery)"], ["gridtied", "Grid-tied (no battery)"]] })}
        ${fld("Rated active power (per unit)", "inverter.kw", { req: true, unit: "kW", min: 0, ph: "e.g. 5" })}${fld("Number of units", "inverter.units", { min: 1, step: 1 })}
        ${fld("Rated apparent power (per unit)", "inverter.kva", { unit: "kVA", min: 0, adv: true })}${fld("Efficiency", "inverter.eff", { unit: "%", min: 50, max: 100, adv: true })}${fld("Short-time surge capability", "inverter.surge", { unit: "× rating", min: 1, max: 5, adv: true, hint: "Typical 1.5–2× for a few seconds; check the datasheet." })}
        ${fld("Manufacturer / model", "inverter.model", { text: true, adv: true, ph: "e.g. brand and model" })}</div></section>
      ${it === "gridtied" ? "" : `<section class="sd-card"><h3><span class="sd-n">C</span> Battery</h3><div class="ig-grid3">
        ${fld("Capacity (per unit)", "battery.kwh", { req: true, unit: "kWh", min: 0, ph: "e.g. 10" })}${fld("Number of units", "battery.units", { min: 1, step: 1 })}${fld("Chemistry", "battery.chem", { sel: [["lfp", "Lithium (LiFePO₄)"], ["lead", "Lead-acid / gel"]] })}
        ${fld("Minimum reserve (state of charge)", "battery.minSoc", { req: true, unit: "%", min: 0, max: 95, hint: "Max depth of discharge = 100 − reserve." })}${fld("Battery level at the start of today", "battery.startSoc", { req: true, unit: "%", min: 0, max: 100 })}${fld("Battery health", "battery.soh", { unit: "%", min: 10, max: 100, adv: true })}
        ${fld("Max charge power", "battery.chargeKw", { unit: "kW", min: 0, ph: "if known" })}${fld("Max discharge power", "battery.dischargeKw", { unit: "kW", min: 0, ph: "if known" })}${fld("Round-trip efficiency", "battery.rte", { unit: "%", min: 30, max: 100, adv: true, ph: "auto" })}
        ${fld("Nominal voltage", "battery.voltage", { unit: "V", min: 0, adv: true })}</div>
        <p class="ig-muted">${(() => { const D = E.derived(E.normalise(engineCfg())); return D.cap > 0 ? `Usable energy ${tag("e")}: <b>${f1(D.cap - D.Emin, 1)} kWh</b> = ${f1(D.cap, 1)} kWh × health − ${c.battery.minSoc}% reserve; delivered to loads after losses ≈ <b>${f1((D.cap - D.Emin) * D.etaB * D.eff, 1)} kWh</b>. Charge/discharge limits ${+c.battery.chargeKw > 0 && +c.battery.dischargeKw > 0 ? "as entered" : "assumed 0.5C where blank"}.` : "Enter the battery capacity to model storage."; })()}</p></section>`}
      <section class="sd-card"><h3><span class="sd-n">D</span> Generator &amp; grid</h3>
        <h4 class="sd-subh">Generators</h4>${gens || '<p class="ig-muted">No generator.</p>'}<button type="button" class="btn btn-ghost btn-sm" id="igAddGen"${(c.gens || []).length >= 3 ? " disabled" : ""}><i class="fa-solid fa-plus"></i> Add generator</button>
        ${it === "offgrid" ? '<p class="ig-muted">Off-grid inverter selected: no grid connection.</p>' : `<h4 class="sd-subh">Grid</h4><div class="ig-grid3">${fld("Grid connected", "grid.enabled", { chk: true })}${fld("Flat tariff", "grid.price", { req: !!c.grid.enabled, unit: `${esc(c.currency)}/kWh`, min: 0 })}${fld("Import limit", "grid.importKw", { unit: "kW", min: 0, ph: "no limit" })}
          ${fld("Daily outage from", "grid.outFrom", { sel: [["", "No regular outage"]].concat(Array.from({ length: 24 }, (_, h) => [String(h), HH(h)])) })}${fld("Outage until", "grid.outTo", { sel: [["", "—"]].concat(Array.from({ length: 24 }, (_, h) => [String(h), HH(h)])) })}${fld("Export allowed", "grid.exportAllowed", { chk: true })}
          ${fld("Export tariff", "grid.exportPrice", { unit: `${esc(c.currency)}/kWh`, min: 0, adv: true })}${fld("Export limit", "grid.exportKw", { unit: "kW", min: 0, adv: true })}${fld("Allow charging the battery from the grid in the cheapest hours", "grid.gridCharge", { chk: true, adv: true })}</div>
          <h4 class="sd-subh">Time-of-use tariffs <small>(hours not covered use the flat tariff)</small></h4>${tou}<button type="button" class="btn btn-ghost btn-sm" id="igAddTou"><i class="fa-solid fa-plus"></i> Add tariff band</button>`}
      </section>
      <section class="sd-card"><h3><span class="sd-n">E</span> Operating objective</h3><div class="ig-grid3">
        ${fld("Strategy", "strategy", { req: true, sel: Object.entries(E.STRATEGIES) })}${fld("Backup reserve target", "reserveTarget", { unit: "%", min: 0, max: 100, hint: "Used by the 'maximum backup reserve' strategy and grid charging." })}${fld("Grid emission factor", "emis.gridEF", { unit: "kg CO₂/kWh", min: 0, adv: true, ph: "if known", hint: "Enter your utility's published factor to estimate avoided grid emissions." })}</div>
        <button type="button" class="btn btn-primary" data-go="loads">Next: add loads <i class="fa-solid fa-arrow-right"></i></button></section>
    </div>${qualityBox()}</div>`;
  }
  after.setup = () => {
    const search = async () => {
      const q = $("#igQ").value.trim(); if (q.length < 2) return;
      $("#igRes").innerHTML = '<p class="sd-hint">Searching…</p>';
      try {
        const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=6&language=en&format=json`); const d = await r.json(); const list = d.results || [];
        $("#igRes").innerHTML = list.length ? list.map((x, i) => `<button type="button" data-i="${i}"><i class="fa-solid fa-location-dot"></i> ${esc(x.name)}${x.admin1 ? ", " + esc(x.admin1) : ""} — ${esc(x.country || "")}</button>`).join("") : '<p class="sd-hint">No place found. Try a bigger nearby town or enter coordinates.</p>';
        $("#igRes").onclick = (e) => { const b = e.target.closest("[data-i]"); if (!b) return; const x = list[+b.dataset.i]; setLoc(x.latitude, x.longitude, `${x.name}${x.country ? ", " + x.country : ""}`); };
      } catch (e) { $("#igRes").innerHTML = '<p class="sd-hint bad">Search unavailable. Enter coordinates instead.</p>'; }
    };
    $("#igFind").onclick = search; $("#igQ").addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); search(); } });
    $("#igGps").onclick = () => { if (!navigator.geolocation) return flash("This browser cannot share location.", true); navigator.geolocation.getCurrentPosition((p) => setLoc(p.coords.latitude, p.coords.longitude, "My location"), () => flash("Location permission refused. Search your town instead.", true), { timeout: 15000 }); };
  };
  function setLoc(lat, lon, name) { const c = cfg(); c.site.lat = +(+lat).toFixed(4); c.site.lon = +(+lon).toFixed(4); c.site.name = name; R.clim = null; save(); render(); loadWeather(); }

  /* ---------- 2. Loads ---------- */
  function tplBar(c) {
    const cur = c.template && TEMPLATES[c.template] ? c.template : null;
    const edited = cur && loadSig(c.loads) !== c.templateSig;
    const sug = !cur && !(c.loads || []).length ? SITE_TPL[c.site.type] : null;
    const chips = Object.entries(TEMPLATES).map(([k, t]) => `<button type="button" class="chip ig-tpl${k === cur ? " on" : ""}${k === sug ? " sug" : ""}" data-preset="${k}" aria-pressed="${k === cur}" title="${esc(t.d)} (${t.items.length} items)"><i class="fa-solid ${t.icon}"></i> ${esc(t.n)}${k === cur && edited ? " <small>edited</small>" : ""}</button>`).join("");
    const undo = R.undo ? `<div class="ig-undo" role="status"><i class="fa-solid fa-circle-info"></i> <span>${esc(R.undo.msg)}</span> <button type="button" class="btn btn-ghost btn-sm" id="igUndo"><i class="fa-solid fa-rotate-left"></i> Undo</button></div>` : "";
    return `<div class="ig-tplbar"><p class="ig-tplh"><b>Start from a template</b> <small>One click replaces the list (nothing is added twice). Changes can be undone.</small></p><div class="sd-presets">${chips}<button type="button" class="chip ig-clear" data-preset="clear"${(c.loads || []).length ? "" : " disabled"}><i class="fa-solid fa-eraser"></i> Clear all</button></div>
      ${cur ? `<p class="ig-tpld"><i class="fa-solid fa-check"></i> <b>${esc(TEMPLATES[cur].n)}</b> template${edited ? " (edited by you)" : ""}: ${esc(TEMPLATES[cur].d)} These are typical values: replace them with your real equipment.</p>` : sug ? `<p class="ig-tpld"><i class="fa-solid fa-lightbulb"></i> Suggested for your site type: <b>${esc(TEMPLATES[sug].n)}</b>.</p>` : ""}${undo}</div>`;
  }
  function loadChecks(c, st) {
    const w = []; const seen = {};
    (c.loads || []).forEach((l, i) => {
      const nm = String(l.name || "").trim() || `Row ${i + 1}`; const win = E.span(+l.from, +l.to);
      if (l.hours != null && l.hours !== "" && +l.hours > win) w.push(`<b>${esc(nm)}</b>: ${esc(l.hours)} h/day is longer than its ${win} h window (${HH(+l.from)}–${HH(+l.to)}); IntelliGrid uses ${win} h. Widen the window or lower the hours.`);
      if (+l.w > 15000) w.push(`<b>${esc(nm)}</b>: ${f1(+l.w, 0)} W per unit is very large. Check that the power is entered in watts.`);
      if (l.qty !== "" && +l.qty === 0) w.push(`<b>${esc(nm)}</b> has quantity 0 and is not counted.`);
      if (/fridge|freezer|cooler|cold room/i.test(nm) && win === 24 && (l.hours == null || l.hours === "" || +l.hours >= 20)) w.push(`<b>${esc(nm)}</b>: fridges and freezers switch on and off. Typical running time is 8–14 h in 24 h; set <b>Hours/day</b> so energy is not overestimated.`);
      if (/pump|mill|grinder|compressor|motor|fridge|freezer|air con/i.test(nm) && +l.surge <= 1) w.push(`<b>${esc(nm)}</b> usually draws a starting surge; choose a surge type so the inverter check is realistic.`);
      const key = nm.toLowerCase() + "|" + l.from + "|" + l.to; if (seen[key] != null) w.push(`<b>${esc(nm)}</b> appears twice with the same hours. If it is one device, remove the copy or raise the quantity instead.`); seen[key] = i;
    });
    const D = E.derived(E.normalise(engineCfg()));
    if (+c.inverter.kw > 0 && st.peak > D.invKw) w.push(`Peak demand ${f1(st.peak, 2)} kW is above the inverter rating ${f1(D.invKw, 2)} kW. Stagger large loads or check the inverter size in Setup.`);
    if (+c.inverter.kw > 0 && st.surge > D.invKw * (+c.inverter.surge || 2)) w.push(`Worst-case starting load ${f1(st.surge, 2)} kW may exceed the inverter's short-time capability. Avoid starting motors at the same time.`);
    if (!w.length) return (c.loads || []).length ? `<p class="ig-reqok"><i class="fa-solid fa-check"></i> Load list checked: no obvious errors found.</p>` : "";
    return `<div class="ig-checks"><h4><i class="fa-solid fa-list-check"></i> Checks (${w.length})</h4><ul>${w.slice(0, 10).map((x) => `<li>${x}</li>`).join("")}</ul></div>`;
  }
  function applyTemplate(k) {
    const c = cfg(); const prev = { loads: JSON.parse(JSON.stringify(c.loads || [])), template: c.template || null, templateSig: c.templateSig || null };
    const edited = c.template && loadSig(c.loads) !== c.templateSig;
    if (k === "clear") {
      if (!(c.loads || []).length) return;
      c.loads = []; c.template = null; c.templateSig = null;
      R.undo = { prev, msg: `Removed ${prev.loads.length} item${prev.loads.length === 1 ? "" : "s"}.` };
    } else {
      if (!TEMPLATES[k]) return;
      if (c.template === k && !edited) { flash(`The ${TEMPLATES[k].n} template is already loaded. Nothing was added twice.`); return; }
      c.loads = TEMPLATES[k].items.map(mkLoad); c.template = k; c.templateSig = loadSig(c.loads);
      R.undo = prev.loads.length ? { prev, msg: k === prev.template ? `${TEMPLATES[k].n} template restored to its original values.` : `Replaced ${prev.loads.length} item${prev.loads.length === 1 ? "" : "s"} with the ${TEMPLATES[k].n} template (${c.loads.length} items).` } : null;
      if (!R.undo) flash(`${TEMPLATES[k].n} template loaded: ${c.loads.length} items. Adjust them to your real equipment.`);
    }
    save(); compute();
  }
  function vLoads() {
    const c = cfg(); const ec = E.normalise(engineCfg());
    const date = R.wx ? R.wx.days[0].date : new Date().toISOString().slice(0, 10);
    const st = E.loadStats(ec, date);
    const rows = (c.loads || []).map((l, i) => `<tr data-li="${i}">
      <td><input type="text" data-l="name" class="${String(l.name || "").trim() ? "" : "sd-invalid"}" required value="${esc(l.name)}" maxlength="60" placeholder="e.g. Fridge" aria-label="Equipment name (required)"/></td>
      <td><input type="number" data-l="qty" class="${l.qty === "" || l.qty == null ? "sd-invalid" : ""}" required value="${esc(l.qty)}" min="0" step="1" aria-label="Quantity (required)"/></td>
      <td><input type="number" data-l="w" class="${l.w === "" || l.w == null ? "sd-invalid" : ""}" required value="${esc(l.w)}" min="0" step="any" placeholder="W" aria-label="Rated power W (required)"/></td>
      <td class="ig-adv"><input type="number" data-l="pf" value="${esc(l.pf)}" min="0.3" max="1" step="0.01" aria-label="Power factor"/></td>
      <td>${hourSel("", l.from, 'data-l="from" aria-label="From"')}</td><td>${hourSel("", l.to, 'data-l="to" aria-label="To"')}</td>
      <td><input type="number" data-l="hours" value="${esc(l.hours == null ? "" : l.hours)}" min="0" max="24" step="any" placeholder="${E.span(+l.from, +l.to)}" aria-label="Hours per day"/></td>
      <td><select data-l="days" aria-label="Days"><option value="all"${l.days === "all" ? " selected" : ""}>Every day</option><option value="wd"${l.days === "wd" ? " selected" : ""}>Weekdays</option><option value="we"${l.days === "we" ? " selected" : ""}>Weekends</option></select></td>
      <td class="ig-adv"><input type="text" data-l="monthsText" value="${esc(l.monthsText || "")}" placeholder="all year" aria-label="Months, e.g. 1-3,11-12" maxlength="30"/></td>
      <td><select data-l="surge" aria-label="Starting surge">${SURGE.map(([v, t]) => `<option value="${v}"${String(l.surge) === v ? " selected" : ""}>${v}× ${t.split(" (")[0]}</option>`).join("")}</select></td>
      <td><select data-l="priority" class="ig-p-${esc(l.priority)}" aria-label="Priority">${Object.entries(PRI_N).map(([k, t]) => `<option value="${k}"${l.priority === k ? " selected" : ""}>${t}</option>`).join("")}</select></td>
      <td class="ig-num">${f1(E.loadKw ? 0 : 0) && ""}${f1(sum(Array.from({ length: 24 }, (_, h) => E.loadHourKw(ec.loads[i], date, h))), 2)}</td>
      <td class="ig-acts"><button type="button" data-dup="${i}" aria-label="Duplicate"><i class="fa-regular fa-copy"></i></button><button type="button" data-del="${i}" aria-label="Remove"><i class="fa-solid fa-trash"></i></button></td></tr>`).join("");
    const byPri = ["critical", "important", "flexible", "nonessential"].map((k) => ({ name: PRI_N[k], cls: "ig-b-" + k, vals: Array.from({ length: 24 }, (_, h) => E.demandHour(ec, date, h)[k]) }));
    return `${reqNote()}<section class="sd-card"><h3><span class="sd-n">2</span> Load library ${tag("u")}</h3>
      <p class="sd-hint">Columns marked <b class="sd-req" aria-hidden="true">*</b> must be filled; the others are optional. Add each piece of equipment, when it runs and how important it is. <b>Hours/day</b> below the window length means it cycles (e.g. a fridge runs about 10 of 24 hours). IntelliGrid does not assume everything runs at once.</p>
      ${tplBar(c)}
      <div class="sd-table-wrap"><table class="sd-table ig-ltable"><thead><tr><th>Equipment <b class="sd-req" aria-hidden="true">*</b></th><th>Qty <b class="sd-req" aria-hidden="true">*</b></th><th>Power (W) <b class="sd-req" aria-hidden="true">*</b></th><th class="ig-adv">PF</th><th>From <b class="sd-req" aria-hidden="true">*</b></th><th>To <b class="sd-req" aria-hidden="true">*</b></th><th>Hours/day</th><th>Days</th><th class="ig-adv">Months</th><th>Starting surge</th><th>Priority <b class="sd-req" aria-hidden="true">*</b></th><th>kWh/day</th><th></th></tr></thead><tbody>${rows || `<tr><td colspan="13" class="ig-muted">No equipment yet. Choose a template above, add from the equipment library, or add your own.</td></tr>`}</tbody>${(c.loads || []).length ? `<tfoot><tr><th colspan="2">Total: ${c.loads.length} item${c.loads.length === 1 ? "" : "s"}</th><th>${f1(st.connected * 1000, 0)} W</th><th class="ig-adv"></th><th colspan="4"></th><th class="ig-adv"></th><th colspan="2"></th><th class="ig-num">${f1(st.energy, 2)}</th><th></th></tr></tfoot>` : ""}</table></div>
      <div class="ig-addrow"><button type="button" class="btn btn-ghost btn-sm" id="igAddLoad"><i class="fa-solid fa-plus"></i> Add equipment</button>
        <label class="ig-lib"><span><i class="fa-solid fa-book-open"></i> Add from equipment library</span><select id="igLib" aria-label="Add from equipment library"><option value="">Choose equipment…</option>${LIBRARY.map(([g, items]) => `<optgroup label="${esc(g)}">${items.map((x) => `<option value="${esc(x[0])}">${esc(x[0])} — ${x[1] >= 1000 ? f1(x[1] / 1000, 1) + " kW" : x[1] + " W"}</option>`).join("")}</optgroup>`).join("")}</select></label></div>
      <p class="ig-muted"><i class="fa-solid fa-wand-magic-sparkles"></i> Smart fill: in a new row, type a name such as "fridge", "borehole pump" or "grain mill" and typical power, hours, surge and priority are filled in. Always check them against the equipment's label.</p>
      ${loadChecks(c, st)}
      <details class="sd-types"><summary>What do the priorities mean?</summary><ul><li><b>Critical</b>: must stay on where technically possible (vaccine fridge, safety lighting). Never scheduled off.</li><li><b>Important</b>: should normally run, little flexibility.</li><li><b>Flexible</b>: can move to a better time (pumping, washing, milling). The advisor proposes new times.</li><li><b>Non-essential</b>: first to be cut during shortages.</li></ul><p>Months (advanced): leave blank for all year, or enter e.g. <code>1-3,11-12</code> for seasonal use.</p></details>
      <div class="ig-kpis">${kpi("Connected load", f1(st.connected, 2) + " kW", "e")}${kpi("Connected apparent power", f1(st.connectedKva, 2) + " kVA", "e")}${kpi("Energy use", f1(st.energy, 2) + " kWh/day", "e")}${kpi("Peak (likely simultaneous) demand", f1(st.peak, 2) + " kW", "e", st.peak ? "around " + HH(st.peakHour) : "")}${kpi("Load factor", f1(st.loadFactor * 100, 0) + "%", "e")}${kpi("Diversity (peak ÷ connected)", f1(st.diversity * 100, 0) + "%", "e")}${kpi("Worst-case starting load", f1(st.surge, 2) + " kW", "e")}${kpi("Day shown", esc(R.wx ? dayName(0) : date), "")}</div>
      ${(c.loads || []).length ? chart({ title: "Hourly demand by priority", titleText: "Hourly demand by priority", t: [measured() ? "m" : "e"], labels: Array.from({ length: 24 }, (_, h) => HH(h)), bars: byPri, stacked: true, unit: "kW" }) : ""}
      ${measured() ? `<p class="ig-muted"><i class="fa-solid fa-chart-line"></i> Your uploaded meter history is used to scale demand forecasts (Data &amp; reports tab). The chart above shows the equipment model.</p>` : ""}
      <button type="button" class="btn btn-primary" data-go="dash">See the forecast <i class="fa-solid fa-arrow-right"></i></button></section>`;
  }

  /* ---------- 3. Dashboard ---------- */
  function needSetup() {
    const c = cfg();
    if (!hasLoc(c)) return `<section class="sd-card ig-empty"><i class="fa-solid fa-location-dot"></i><h3>Set your location first</h3><p>IntelliGrid needs the site location for sun position and weather.</p><button class="btn btn-primary" data-go="setup" type="button">Go to setup</button> <button class="btn btn-ghost" type="button" id="igExample2">Or load the example</button></section>`;
    if (!R.wx) return `<section class="sd-card ig-empty"><i class="fa-solid fa-cloud-sun"></i><h3>Getting weather data…</h3></section>`;
    if (!(+c.pv.kwp > 0) && !(c.loads || []).length) return `<section class="sd-card ig-empty"><i class="fa-solid fa-solar-panel"></i><h3>Add your system and loads</h3><button class="btn btn-primary" data-go="setup" type="button">Go to setup</button></section>`;
    return "";
  }
  function srcLine() {
    const m = R.wxMeta; if (!m) return "";
    const age = Math.max(0, Math.round((Date.now() - m.at) / 60000));
    const ageT = age < 60 ? `${age} min ago` : age < 2880 ? `${Math.round(age / 60)} h ago` : `${Math.round(age / 1440)} days ago`;
    if (m.source === "forecast") return `<span class="ig-src ${m.how === "offline" ? "warn" : ""}"><i class="fa-solid fa-cloud-sun"></i> Weather: Open-Meteo forecast, updated ${ageT}${m.how === "offline" ? " — <b>offline, showing saved forecast</b>" : ""}</span>`;
    if (m.source === "climatology") return `<span class="ig-src warn"><i class="fa-solid fa-chart-area"></i> Weather: NASA POWER long-term averages (${esc(m.reason || "")} Day-to-day clouds not captured.)</span>`;
    return `<span class="ig-src bad"><i class="fa-solid fa-triangle-exclamation"></i> Weather: rough clear-sky estimate only. ${esc(m.reason || "")}</span>`;
  }
  function dayRows(d) { return R.sim.rows.filter((r) => r.d === d); }
  function vDash() {
    const ns = needSetup(); if (ns) return ns;
    const d = R.day; const many = d === "all";
    const missReq = missingRequired();
    const rows = many ? R.sim.rows : dayRows(d);
    const s = many ? E.summarise(R.sim) : E.summarise(R.sim, d, d);
    const kind = R.wx.days[many ? 0 : d].kind;
    const band = E.bandFrac(kind, many ? 3 : d, R.wx.days[many ? 0 : d].cloud);
    const D = R.sim.D; const pvAC = rows.map((r) => Math.min(r.pvDC * D.eff, D.invKw));
    const nowH = nowLocalHour();
    const cur = d === 0 ? dayRows(0)[nowH] : null;
    const next = cur ? nextAction(nowH) : null;
    const best = E.compareStrategies(engineCfg(), R.wx, { measured: measured() }).sort((a, b) => a.score - b.score)[0];
    const top = (R.adv ? R.adv.recs : []).filter((r) => !R.dismissed.has(r.title)).slice(0, 3);
    const alerts = (R.adv ? R.adv.recs : []).filter((r) => r.kind === "alert" || r.kind === "warn").slice(0, 4);
    const dayBtns = R.wx.days.map((_, i) => `<button type="button" data-day="${i}" class="chip${d === i ? " on" : ""}">${esc(dayName(i))}</button>`).join("") + `<button type="button" data-day="all" class="chip${many ? " on" : ""}">7 days</button>`;
    const labels = many ? rows.map((r) => (r.h === 0 ? dayName(r.d).slice(0, 9) : r.h === 12 ? "12:00" : "")) : rows.map((r) => HH(r.h));
    const daily = R.wx.days.map((_, i) => E.summarise(R.sim, i, i));
    return `${missReq.length ? `<p class="ig-reqmiss"><i class="fa-solid fa-triangle-exclamation"></i> Results use assumptions until these required fields are filled: ${missReq.map(esc).join(" · ")}. <button type="button" class="btn btn-ghost btn-sm" data-go="setup">Fill them</button></p>` : ""}<div class="ig-dayrow">${dayBtns}</div><p>${srcLine()}</p>
      <div class="ig-kpis">
        ${kpi(`Solar ${many ? "over 7 days" : dayName(d).toLowerCase()}`, f1(sum(pvAC), 1) + " kWh", "f", `likely ${f1(sum(pvAC) * (1 - band), 1)}–${f1(sum(pvAC) * (1 + band), 1)} kWh`)}
        ${kpi("Demand", f1(s.demand, 1) + " kWh", measured() ? "m" : "e", `peak ${f1(s.peakDemand, 2)} kW`)}
        ${D.cap > 0 ? kpi("Battery", `${f1(rows[0].soc != null ? (many || d === 0 ? (R.sim.E0 / D.cap) * 100 : R.sim.rows.find((r) => r.d === d).Estart / D.cap * 100) : null, 0)}% → ${f1(s.endSoc, 0)}%`, "s", `lowest ${f1(s.minSoc, 0)}%`) : kpi("Battery", "None", "")}
        ${kpi(s.unmet > 0.01 ? "Shortfall" : "Shortfall", s.unmet > 0.01 ? `<span class="ig-bad">${f1(s.unmet, 1)} kWh</span>` : "None expected", "f", s.unmet > 0.01 ? s.shortWins.slice(0, 2).map(E.fmtWin).join(", ") : s.curtail > 0.05 ? `surplus ${f1(s.curtail, 1)} kWh unused` : "")}
        ${kpi("Estimated cost", money(s.cost), "s", `${f1(s.fuel, 1)} L fuel · ${f1(s.gridImport, 1)} kWh grid`)}
        ${kpi("Renewable share", f1(s.renewShare * 100, 0) + "%", "s", `self-sufficiency ${f1(s.selfSufficiency * 100, 0)}%`)}
        ${kpi("Best strategy", esc(best.name), "s", best.key === cfg().strategy ? "matches your setting" : `yours: ${esc(E.STRATEGIES[cfg().strategy])}`)}
        ${kpi("Forecast confidence", esc(R.q.level), "", `${R.check && R.check.ok ? '<i class="fa-solid fa-check"></i> energy balance verified' : '<span class="ig-bad">balance check failed</span>'}`)}
      </div>
      ${next ? `<div class="ig-next"><i class="fa-solid fa-circle-arrow-right"></i><div><b>Now (${HH(nowH)}):</b> ${next}</div></div>` : ""}
      ${chart({ title: many ? "Solar vs demand, next 7 days" : `Solar vs demand — ${esc(dayName(d))}`, titleText: "Solar generation and demand", t: ["f"], labels, unit: "kW", hi: !many && d === 0 ? nowH : null,
        bars: [{ name: "Solar available (AC)", cls: "ig-b-pv", vals: pvAC }], lines: [{ name: "Demand", cls: "ig-l-dem", vals: rows.map((r) => r.demand) }],
        band: { name: "Likely solar range", lo: pvAC.map((v) => v * (1 - band)), hi: pvAC.map((v) => v * (1 + band)) } })}
      ${chart({ title: "How demand is supplied", titleText: "Supply by source", t: ["s"], labels, unit: "kW", stacked: true, hi: !many && d === 0 ? nowH : null,
        bars: [{ name: "Solar", cls: "ig-b-pv", vals: rows.map((r) => r.pv2load) }, { name: "Battery", cls: "ig-b-bat", vals: rows.map((r) => r.bat2load) }, { name: "Grid", cls: "ig-b-grid", vals: rows.map((r) => r.grid2load) }, { name: "Generator", cls: "ig-b-gen", vals: rows.map((r) => r.gen2load) }, { name: "Unmet", cls: "ig-b-unmet", vals: rows.map((r) => r.unmet) }] })}
      ${D.cap > 0 ? chart({ title: "Battery state of charge", titleText: "Battery state of charge", t: ["s"], labels, unit: "%", max: 105, h: 200, hi: !many && d === 0 ? nowH : null, lines: [{ name: "State of charge", cls: "ig-l-soc", vals: rows.map((r) => r.soc) }, { name: `Reserve ${cfg().battery.minSoc}%`, cls: "ig-l-res", vals: rows.map(() => +cfg().battery.minSoc) }] }) : ""}
      ${chart({ title: "Daily outlook", titleText: "Daily solar and demand", t: ["f"], labels: R.wx.days.map((_, i) => dayName(i)), unit: "kWh", bars: [{ name: "Solar (AC)", cls: "ig-b-pv", vals: daily.map((x, i) => sum(dayRows(i).map((r) => Math.min(r.pvDC * D.eff, D.invKw)))) }, { name: "Demand", cls: "ig-b-dem", vals: daily.map((x) => x.demand) }, { name: "Unmet", cls: "ig-b-unmet", vals: daily.map((x) => x.unmet) }] })}
      <div class="ig-two"><div>${sankey(rows)}</div>
      <aside class="sd-card ig-advp"><h4><i class="fa-solid fa-lightbulb"></i> Energy Advisor</h4>${top.length ? top.map((r) => recCard(r, true)).join("") : '<p class="ig-muted">No actions needed.</p>'}<button type="button" class="btn btn-ghost btn-sm" data-go="advisor">All recommendations</button>
        ${alerts.length ? `<h4 class="ig-mt"><i class="fa-solid fa-bell"></i> Alerts</h4><ul class="ig-alerts">${alerts.map((a) => `<li class="ig-${a.kind}">${esc(a.title)}</li>`).join("")}</ul>` : ""}
        <h4 class="ig-mt"><i class="fa-solid fa-signal"></i> Data quality</h4><p class="ig-muted">${esc(R.q.level)} (${R.q.score}/100). ${R.q.missing[0] ? "Top gap: " + esc(R.q.missing[0][0]) + "." : ""}</p></aside></div>`;
  }
  function nextAction(h) {
    const rows = dayRows(0); const r = rows[h]; if (!r) return "";
    const parts = [];
    const src = [["solar", r.pv2load], ["battery", r.bat2load], ["grid", r.grid2load], ["generator", r.gen2load]].filter((x) => x[1] > 0.01).map((x) => x[0]);
    parts.push(src.length ? `supply from <b>${src.join(" + ")}</b>` : r.demand > 0 ? "<b>no source available</b>" : "no demand expected");
    if (r.action === "charge") parts.push("battery <b>charging</b>"); else if (r.action === "discharge") parts.push("battery <b>discharging</b>"); else if (R.sim.D.cap > 0) parts.push("battery <b>holding</b>");
    const up = rows.slice(h + 1, h + 4).find((x) => x.unmet > 0.01);
    if (r.unmet > 0.01) parts.push(`<span class="ig-bad">${f1(r.unmet, 2)} kWh short this hour — switch off non-essential loads</span>`);
    else if (up) parts.push(`shortfall expected at ${HH(up.h)} — avoid starting large loads`);
    else if (r.curtail > 0.05) parts.push("solar surplus now — good time for flexible loads");
    return parts.join(" · ") + ".";
  }
  function recCard(r, compact) {
    if (compact) return `<article class="ig-rec ig-${r.kind}"><h5>${esc(r.title)}</h5><p>${esc(r.what)}</p><p class="ig-muted"><b>Benefit:</b> ${esc(r.benefit)} · <b>Confidence:</b> ${esc(r.confidence)}</p>${r.shift ? `<button type="button" class="btn btn-primary btn-sm" data-accept="${esc(r.shift.id)}" data-from="${r.shift.newFrom}" data-to="${r.shift.newTo}"><i class="fa-solid fa-check"></i> Accept new time</button>` : ""}</article>`;
    return `<article class="ig-rec ig-${r.kind}"><h5>${esc(r.title)}</h5><p>${esc(r.what)}</p>
      <dl><dt>When</dt><dd>${esc(r.when || "—")}</dd><dt>Why</dt><dd>${esc(r.why)}</dd><dt>Expected benefit</dt><dd>${esc(r.benefit)}</dd><dt>Trade-off</dt><dd>${esc(r.tradeoff)}</dd><dt>If ignored</dt><dd>${esc(r.ifIgnored)}</dd><dt>Confidence</dt><dd>${esc(r.confidence)}</dd></dl>
      <div class="ig-recb">${r.shift ? `<button type="button" class="btn btn-primary btn-sm" data-accept="${esc(r.shift.id)}" data-from="${r.shift.newFrom}" data-to="${r.shift.newTo}"><i class="fa-solid fa-check"></i> Accept new time</button>` : ""}<button type="button" class="btn btn-ghost btn-sm" data-dismiss="${esc(r.title)}">Dismiss</button></div></article>`;
  }

  /* ---------- 4. Advisor ---------- */
  function vAdvisor() {
    const ns = needSetup(); if (ns) return ns;
    const recs = R.adv.recs.filter((r) => !R.dismissed.has(r.title));
    const cmp = E.compareStrategies(engineCfg(), R.wx, { measured: measured() });
    const best = cmp.slice().sort((a, b) => a.score - b.score)[0];
    const d = R.day === "all" ? 0 : R.day;
    const def = E.simulate(engineCfg(), R.wx, { strategy: "self", measured: measured() });
    const dS = E.summarise(def, d, d), pS = E.summarise(R.sim, d, d);
    const rows = dayRows(d);
    const shiftsDone = (cfg().accepted || []);
    const sched = rows.map((r) => {
      const src = [["Solar", r.pv2load, "pv"], ["Battery", r.bat2load, "bat"], ["Grid", r.grid2load, "grid"], ["Generator", r.gen2load, "gen"]].filter((x) => x[1] > 0.005);
      const runs = E.normalise(engineCfg()).loads.filter((l) => l.priority === "flexible" && E.loadHourKw(l, r.date, r.h) > 0).map((l) => l.name);
      const note = r.unmet > 0.01 ? `<span class="ig-bad">Short ${f1(r.unmet, 2)} kWh${r.unmetPri.critical > 0.001 ? " (critical!)" : ""}</span>` : r.curtail > 0.05 ? "Surplus solar" : r.genOn ? "Generator on" : "";
      return `<tr class="${r.unmet > 0.01 ? "ig-tr-bad" : r.curtail > 0.05 ? "ig-tr-sur" : ""}"><td>${HH(r.h)}</td><td>${f1(Math.min(r.pvDC * R.sim.D.eff, R.sim.D.invKw), 2)}</td><td>${f1(r.demand, 2)}</td><td>${src.map((x) => `<span class="ig-pill ig-pill-${x[2]}">${x[0]} ${f1(x[1], 2)}</span>`).join(" ") || "—"}</td><td>${r.soc == null ? "—" : `${r.action} · ${f1(r.soc, 0)}%`}</td><td>${r.gridOn ? (r.price ? f1(r.price, 0) : "–") : cfg().grid.enabled ? "outage" : "—"}</td><td>${esc(runs.join(", "))}</td><td>${note}</td></tr>`;
    }).join("");
    return `<div class="ig-dayrow">${R.wx.days.slice(0, 7).map((_, i) => `<button type="button" data-day="${i}" class="chip${d === i ? " on" : ""}">${esc(dayName(i))}</button>`).join("")}</div>
      <section class="sd-card"><h3><i class="fa-solid fa-lightbulb"></i> Recommendations ${tag("s")}</h3><p class="sd-hint">Each recommendation is computed from your inputs and the forecast. Load moves are tested by re-running the full hourly simulation. Nothing is switched automatically: accept a change and it updates your schedule.</p>
        <div class="ig-recs">${recs.length ? recs.map((r) => recCard(r)).join("") : '<p class="ig-muted">No recommendations: your system covers the forecast demand.</p>'}</div>
        ${R.dismissed.size ? `<button type="button" class="btn btn-ghost btn-sm" id="igUndismiss">Show ${R.dismissed.size} dismissed</button>` : ""}${shiftsDone.length ? `<p class="ig-muted">Accepted changes: ${shiftsDone.map((x) => esc(x)).join("; ")}</p>` : ""}</section>
      <section class="sd-card"><h3><i class="fa-solid fa-scale-balanced"></i> Compare operating strategies <small>(next ${R.wx.days.length} days)</small> ${tag("s")}</h3>
        <div class="sd-tbl-wrap"><table class="sd-tbl ig-cmp"><thead><tr><th>Strategy</th><th>Cost</th><th>Unmet</th><th>Critical unmet</th><th>Renewable share</th><th>Generator</th><th>Fuel</th><th>CO₂</th><th>Grid</th><th></th></tr></thead><tbody>
        ${cmp.map((x) => `<tr class="${x.key === best.key ? "ig-best" : ""}"><td><b>${esc(x.name)}</b>${x.key === best.key ? ' <span class="ig-tag ig-s">Recommended</span>' : ""}${x.key === cfg().strategy ? ' <span class="ig-tag ig-u">Current</span>' : ""}</td><td>${money(x.s.cost)}</td><td>${f1(x.s.unmet, 1)} kWh</td><td>${f1(x.s.unmetCritical, 1)} kWh</td><td>${f1(x.s.renewShare * 100, 0)}%</td><td>${x.s.genHours} h</td><td>${f1(x.s.fuel, 1)} L</td><td>${f1(x.s.emis, 0)} kg</td><td>${f1(x.s.gridImport, 1)} kWh</td><td>${x.key === cfg().strategy ? "" : `<button type="button" class="btn btn-ghost btn-sm" data-strategy="${x.key}">Use</button>`}</td></tr>`).join("")}</tbody></table></div>
        <p class="ig-muted">Recommended = best overall score: cost, plus heavy penalties for unmet (especially critical) demand, plus the value of energy left in the battery. The source order is never fixed: it changes with tariffs, fuel price, battery level and grid availability.</p></section>
      <section class="sd-card"><h3><i class="fa-solid fa-calendar-day"></i> Proposed hourly schedule — ${esc(dayName(d))} ${tag("s")}</h3>
        <details class="ig-why" open><summary>Why this schedule?</summary><p>Solar first supplies loads; extra solar charges the battery${cfg().grid.exportAllowed ? ", then exports" : ""}. When solar is short, the <b>${esc(E.STRATEGIES[cfg().strategy])}</b> strategy decides between battery, grid and generator, respecting the battery reserve (${cfg().battery.minSoc}%), inverter (${f1(R.sim.D.invKw, 1)} kW), charge/discharge and import limits. If demand still cannot be met, non-essential loads are cut first, then flexible, then important; critical loads last.</p>
        <p>Compared with a simple default (solar → battery → grid → generator, no changes): cost <b>${money(pS.cost)}</b> vs ${money(dS.cost)}, unmet <b>${f1(pS.unmet, 2)}</b> vs ${f1(dS.unmet, 2)} kWh, generator <b>${pS.genHours}</b> vs ${dS.genHours} h, battery end <b>${f1(pS.endSoc, 0)}%</b> vs ${f1(dS.endSoc, 0)}%.</p></details>
        <div class="sd-tbl-wrap"><table class="sd-tbl ig-sched"><thead><tr><th>Hour</th><th>Solar kW</th><th>Demand kW</th><th>Supplied by (kW)</th><th>Battery</th><th>Grid price</th><th>Flexible loads running</th><th>Note</th></tr></thead><tbody>${sched}</tbody></table></div></section>`;
  }

  /* ---------- 5. What-if & sizing ---------- */
  function vWhatIf() {
    const ns = needSetup(); if (ns) return ns;
    const sz = E.sizing(engineCfg(), R.wx, { measured: measured() });
    const sc = R.scenarios;
    const cols = [{ name: "Current system", s: E.summarise(R.sim) }].concat(sc.map((x) => ({ name: x.name, s: x.s })));
    const rowsT = [["Solar used", (s) => f1(s.pvUsed, 1) + " kWh"], ["Demand", (s) => f1(s.demand, 1) + " kWh"], ["Unmet demand", (s) => f1(s.unmet, 1) + " kWh"], ["Critical unmet", (s) => f1(s.unmetCritical, 1) + " kWh"], ["Cost", (s) => money(s.cost)], ["Renewable share", (s) => f1(s.renewShare * 100, 0) + "%"], ["Generator hours", (s) => s.genHours + " h"], ["Fuel", (s) => f1(s.fuel, 1) + " L"], ["Grid import", (s) => f1(s.gridImport, 1) + " kWh"], ["Solar not used", (s) => f1(s.curtail, 1) + " kWh"], ["CO₂ emitted", (s) => f1(s.emis, 0) + " kg"]];
    const res = R.res;
    return `<div class="ig-two"><div>
      <section class="sd-card"><h3><i class="fa-solid fa-flask"></i> What-if simulator ${tag("s")}</h3><p class="sd-hint">Test a change before spending money. Results use the same 7-day forecast and hourly engine.</p>
        <div class="ig-grid3">
          <label class="ig-f"><span>Add PV <em>(kWp)</em></span><input type="number" id="wPv" step="any" placeholder="0"/></label>
          <label class="ig-f"><span>Add battery <em>(kWh)</em></span><input type="number" id="wBat" step="any" placeholder="0"/></label>
          <label class="ig-f"><span>Add inverter capacity <em>(kW)</em></span><input type="number" id="wInv" step="any" placeholder="0"/></label>
          <label class="ig-f"><span>New load name</span><input type="text" id="wLn" placeholder="e.g. 5 kW pump" maxlength="40"/></label>
          <label class="ig-f"><span>New load power <em>(kW)</em></span><input type="number" id="wLk" step="any" min="0" placeholder="0"/></label>
          <label class="ig-f"><span>Runs from → to</span><span class="ig-inline">${hourSel("", 10, 'id="wLf"')} ${hourSel("", 13, 'id="wLt"')}</span></label>
          <label class="ig-f"><span>New load priority</span><select id="wLp">${Object.entries(PRI_N).map(([k, t]) => `<option value="${k}"${k === "flexible" ? " selected" : ""}>${t}</option>`).join("")}</select></label>
          <label class="ig-f"><span>Add generator <em>(kW)</em></span><input type="number" id="wGen" step="any" placeholder="0"/></label>
          <label class="ig-f"><span>Tariff change <em>(%)</em></span><input type="number" id="wTar" step="any" placeholder="0, e.g. +20"/></label>
          <label class="ig-f"><span>Extend operating hours <em>(h)</em></span><input type="number" id="wExt" step="1" min="0" max="12" placeholder="0"/></label>
          <label class="ig-f ig-chk"><input type="checkbox" id="wGrid"/> <span>Disconnect the grid</span></label>
        </div><button type="button" class="btn btn-primary" id="wRun"><i class="fa-solid fa-play"></i> Run scenario</button>${sc.length ? ' <button type="button" class="btn btn-ghost" id="wClear">Clear scenarios</button>' : ""}
        <div class="sd-tbl-wrap"><table class="sd-tbl ig-cmp"><thead><tr><th>Next ${R.wx.days.length} days</th>${cols.map((c) => `<th>${esc(c.name)}</th>`).join("")}</tr></thead><tbody>${rowsT.map(([t, fn]) => `<tr><td>${t}</td>${cols.map((c) => `<td>${fn(c.s)}</td>`).join("")}</tr>`).join("")}</tbody></table></div></section>
      <section class="sd-card"><h3><i class="fa-solid fa-shield-heart"></i> Resilience &amp; outage planning ${tag("s")}</h3>
        <div class="ig-grid3"><label class="ig-f"><span>Outage starts</span>${hourSel("", res ? res.o.startHour % 24 : 18, 'id="rStart"')}</label>
          <label class="ig-f"><span>Backup needed <em>(hours)</em></span><input type="number" id="rHours" min="1" max="72" value="${res ? res.o.backupHours : 12}"/></label>
          <label class="ig-f"><span>Solar during outage</span><select id="rSun"><option value="1">Normal forecast</option><option value="0.3"${res && res.o.solarFactor === 0.3 ? " selected" : ""}>Poor-solar day (30%)</option><option value="0"${res && res.o.solarFactor === 0 ? " selected" : ""}>No solar</option></select></label>
          <label class="ig-f"><span>Battery at start <em>(%)</em></span><input type="number" id="rSoc" min="0" max="100" value="${res ? res.o.startSoc : cfg().battery.startSoc}"/></label>
          <label class="ig-f ig-chk"><input type="checkbox" id="rGen"${res && res.o.genOn ? " checked" : ""}/> <span>Generator available</span></label></div>
        <button type="button" class="btn btn-primary btn-sm" id="rRun"><i class="fa-solid fa-play"></i> Simulate outage</button>
        ${res ? `<div class="ig-kpis">${kpi("Critical loads supported", res.r.limited ? `${res.r.hours}+ h` : `${res.r.hours} h`, "s", `grid off from ${HH(res.o.startHour % 24)}`)}${kpi("Average critical load", f1(res.r.critKw, 2) + " kW", "e")}${kpi(`Reserve needed for ${res.o.backupHours} h`, res.r.reserveSoc == null ? "No battery" : res.r.reserveSoc + "%", "e", "set as backup reserve target")}</div>
          <p class="ig-muted">${res.r.hours >= res.o.backupHours ? `<i class="fa-solid fa-check"></i> Critical loads are covered for the ${res.o.backupHours} hours requested in this scenario.` : `<b class="ig-bad">Critical loads are not covered for ${res.o.backupHours} hours.</b> Raise the battery reserve, add storage or keep a generator available.`} Only critical loads are modelled during the outage.</p>
          ${res.r.reserveSoc != null && res.r.reserveSoc <= 100 ? `<button type="button" class="btn btn-ghost btn-sm" id="rApply">Use ${res.r.reserveSoc}% as backup reserve target</button>` : ""}` : ""}</section>
      <section class="sd-card"><h3><i class="fa-solid fa-calendar"></i> Monthly outlook ${tag("e")}</h3>${R.monthly ? monthlyChart() : `<p class="sd-hint">Estimate each month's solar energy from NASA POWER long-term averages and compare with your demand.</p><button type="button" class="btn btn-ghost btn-sm" id="mLoad"><i class="fa-solid fa-satellite"></i> Load monthly outlook</button>`}</section>
    </div><aside class="sd-card ig-size"><h3><i class="fa-solid fa-ruler-combined"></i> System sizing advisor ${tag("e")}</h3>
      ${sz.items.map((i) => `<div class="ig-sz ig-sz-${i.status}"><h5>${esc(i.part)} <span>${i.status === "ok" ? "OK" : i.status === "tight" ? "Tight" : "Undersized"}</span></h5><p>${esc(i.detail)}</p><p><b>${esc(i.suggest)}</b></p></div>`).join("")}
      <p class="ig-note"><i class="fa-solid fa-circle-info"></i> ${esc(sz.note)}</p><a class="btn btn-ghost btn-sm" href="solar-designer.html">Full design in the Solar Planner</a> <a class="btn btn-ghost btn-sm" href="support.html?sector=energy&type=project">Ask an engineer</a></aside></div>`;
  }
  function monthlyChart() {
    const c = cfg(); const ec = engineCfg(); const cl = R.monthly; const tz = R.wx.tz;
    const year = +R.wx.days[0].date.slice(0, 4);
    const pv = [], dem = [];
    for (let m = 0; m < 12; m++) {
      const date = `${year}-${String(m + 1).padStart(2, "0")}-15`;
      const day = E.climatologyDay(date, +c.site.lat, +c.site.lon, tz, cl.H, cl.T);
      const sim = E.simulate(ec, { days: [day] }, { measured: measured() });
      const dim = new Date(Date.UTC(year, m + 1, 0)).getUTCDate();
      pv.push(sum(sim.rows.map((r) => Math.min(r.pvDC * sim.D.eff, sim.D.invKw))) * dim); dem.push(sum(sim.rows.map((r) => r.demand)) * dim);
    }
    return chart({ title: "Estimated monthly solar vs demand", titleText: "Monthly outlook", t: ["e"], labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], unit: "kWh", bars: [{ name: "Solar (AC, available)", cls: "ig-b-pv", vals: pv }, { name: "Demand", cls: "ig-b-dem", vals: dem }] }) + `<p class="ig-muted">From NASA POWER long-term monthly averages for this location; a typical mid-month day × days in month. Year total ≈ ${f1(sum(pv), 0)} kWh solar vs ${f1(sum(dem), 0)} kWh demand.</p>`;
  }

  /* ---------- 6. Data & reports ---------- */
  function vData() {
    const c = cfg(); const m = getMeter(c.id); const p = m && m.profile;
    const co = R.sim ? E.carbon(R.sim, engineCfg()) : null;
    const portfolio = store.sites.map((s) => {
      if (s.id === c.id && R.sim) { const x = E.summarise(R.sim); return { s, x, src: "7-day forecast" }; }
      return { s, x: null };
    });
    return `<div class="ig-two"><div>
      <section class="sd-card"><h3><i class="fa-solid fa-file-csv"></i> Upload meter history ${tag("m")}</h3>
        <p class="sd-hint">CSV with a header row: <code>timestamp, consumption_kwh, pv_kwh</code> (the PV column can be left out). Any interval (5-min, 15-min, hourly); timestamps in the site's local time, e.g. <code>2026-11-02 14:00</code>. The file is read in your browser and saved only here.</p>
        <input type="file" id="dCsv" accept=".csv,text/csv" aria-label="Upload CSV"/>
        ${m ? `<div class="ig-kpis">${kpi("Rows read", f1(m.rows, 0), "m", m.bad ? `${m.bad} rows skipped` : "")}${kpi("Period", `${esc(m.first.slice(0, 10))} → ${esc(m.last.slice(0, 10))}`, "m")}${kpi("Complete days", f1(p.days, 0), "m", p.days < 7 ? "need 7+ to learn pattern" : "pattern learned")}${kpi("Average use", f1(p.mean, 1) + " kWh/day", "m", p.stale ? `<span class="ig-bad">stale: ${p.ageDays} days old</span>` : `latest ${p.ageDays} day(s) ago`)}</div>
          <label class="ig-f ig-chk"><input type="checkbox" id="dUse"${c.useMeter ? " checked" : ""}${p.days < 7 ? " disabled" : ""}/> <span>Use my meter pattern for demand forecasts (keeps priorities from the load list)</span></label>
          ${p.days ? chart({ title: "Learned hourly demand pattern", titleText: "Learned demand pattern", t: ["m"], labels: Array.from({ length: 24 }, (_, h) => HH(h)), unit: "kWh", lines: [{ name: "Weekday", cls: "ig-l-dem", vals: p.wd }, { name: "Weekend", cls: "ig-l-soc", vals: p.we }] }) : ""}
          ${p.anomalies.length ? `<h4 class="sd-subh">Unusual days</h4><ul class="ig-alerts">${p.anomalies.map((a) => `<li class="ig-warn">${esc(a.date)}: ${f1(a.kwh, 1)} kWh (${a.dir} vs average ${f1(a.mean, 1)}). Biggest differences at ${a.topHours.map((t) => HH(t.h)).join(", ")}.</li>`).join("")}</ul>` : p.days ? '<p class="ig-muted">No unusual days detected (threshold: 2.5 standard deviations).</p>' : ""}
          ${m.hasPv ? `<button type="button" class="btn btn-ghost btn-sm" id="dPv"><i class="fa-solid fa-magnifying-glass-chart"></i> Check PV performance against weather</button><div id="dPvOut">${m.pvCheck ? pvCheckHtml(m.pvCheck) : ""}</div>` : ""}
          <button type="button" class="btn btn-ghost btn-sm" id="dDelMeter"><i class="fa-solid fa-trash"></i> Remove meter data</button>` : ""}
        <p class="ig-muted">Roadmap: read-only connections to inverter portals, smart meters and Modbus gateways will be added later. IntelliGrid will never send control commands without manufacturer-approved interfaces, engineering review and your authorisation.</p></section>
      <section class="sd-card"><h3><i class="fa-solid fa-file-export"></i> Reports</h3><div class="ig-btns">
        <button type="button" class="btn btn-primary btn-sm" id="rPrint"${R.sim ? "" : " disabled"}><i class="fa-solid fa-print"></i> Energy report (print / PDF)</button>
        <button type="button" class="btn btn-ghost btn-sm" id="rHourly"${R.sim ? "" : " disabled"}><i class="fa-solid fa-table"></i> Hourly data (CSV)</button>
        <button type="button" class="btn btn-ghost btn-sm" id="rDaily"${R.sim ? "" : " disabled"}><i class="fa-solid fa-calendar-days"></i> Daily summary (CSV)</button></div></section>
      ${co ? `<section class="sd-card"><h3><i class="fa-solid fa-leaf"></i> Carbon &amp; sustainability ${tag("e")}</h3><div class="ig-kpis">${kpi("Solar energy used", f1(co.solarUsed, 1) + " kWh", "s", "next 7 days")}${kpi("Avoided vs diesel generator", f1(co.vsDiesel, 0) + " kg CO₂", "e", `${f1(co.lPerKwh, 2)} L/kWh × ${co.fuel ? "" : ""}${E.CO2.diesel} kg/L`)}${kpi("Avoided vs grid", co.vsGrid == null ? "Set factor" : f1(co.vsGrid, 0) + " kg CO₂", "e", co.vsGrid == null ? "enter grid factor in Setup (advanced)" : `${esc(cfg().emis.gridEF)} kg/kWh`)}${kpi("Emitted by backup", f1(co.actual, 0) + " kg CO₂", "s", `${f1(co.fuel, 1)} L fuel`)}</div>
        <p class="ig-muted">Method: solar energy used × emissions of the alternative. Diesel: fuel curve at typical loading × 2.68 kg CO₂/L (petrol 2.31). Indicative estimates, not verified emissions accounting or carbon credits.</p></section>` : ""}
    </div><aside>
      <section class="sd-card"><h3><i class="fa-solid fa-building"></i> Sites (portfolio)</h3><div class="sd-tbl-wrap"><table class="sd-tbl"><thead><tr><th>Site</th><th>PV</th><th>Battery</th><th>Loads</th><th>7-day solar</th><th>Unmet</th><th></th></tr></thead><tbody>
        ${portfolio.map(({ s, x }) => `<tr${s.id === c.id ? ' class="ig-best"' : ""}><td><b>${esc(s.name)}</b><br><small>${esc(s.site.name || "")}</small></td><td>${f1(+s.pv.kwp || 0, 1)} kWp</td><td>${f1((+s.battery.kwh || 0) * (+s.battery.units || 1), 1)} kWh</td><td>${(s.loads || []).length}</td><td>${x ? f1(x.pvUsed, 0) + " kWh" : "—"}</td><td>${x ? f1(x.unmet, 1) + " kWh" : "—"}</td><td>${s.id === c.id ? "Open" : `<button type="button" class="btn btn-ghost btn-sm" data-open="${esc(s.id)}">Open</button>`}</td></tr>`).join("")}</tbody></table></div>
        <div class="ig-btns"><button type="button" class="btn btn-ghost btn-sm" id="sDup"><i class="fa-regular fa-copy"></i> Duplicate site</button><button type="button" class="btn btn-ghost btn-sm" id="sDel"><i class="fa-solid fa-trash"></i> Delete site</button></div>
        <p class="ig-muted">Open a site to forecast it. Sites are stored only in this browser (no accounts or shared access yet).</p></section>
      <section class="sd-card"><h3><i class="fa-solid fa-lock"></i> Your data</h3><p class="ig-muted">Everything stays in this browser. Export a backup or move it to another device; delete it at any time.</p>
        <div class="ig-btns"><button type="button" class="btn btn-ghost btn-sm" id="xExp"><i class="fa-solid fa-download"></i> Export (JSON)</button><label class="btn btn-ghost btn-sm ig-file"><i class="fa-solid fa-upload"></i> Import<input type="file" id="xImp" accept=".json,application/json"/></label><button type="button" class="btn btn-ghost btn-sm ig-danger" id="xDel"><i class="fa-solid fa-trash-can"></i> Delete all IntelliGrid data</button></div></section>
      ${R.check ? `<section class="sd-card"><h3><i class="fa-solid fa-calculator"></i> Calculation check</h3><p class="ig-muted">${R.check.ok ? `<i class="fa-solid fa-check"></i> Energy is conserved in every hour (largest residual ${R.check.worstResidual.toExponential(1)} kWh) and all power limits are respected.` : `<b class="ig-bad">Check failed:</b> ${esc(R.check.issues.slice(0, 3).join("; "))}`}</p></section>` : ""}
    </aside></div>`;
  }
  function pvCheckHtml(r) {
    if (!r.daily.length) return '<p class="ig-muted">Not enough overlapping PV data and weather to compare.</p>';
    return `<p class="ig-muted">${r.daily.length} days compared · median measured/expected <b>${f1(r.median * 100, 0)}%</b> ${tag("m")} vs ${tag("e")}.</p>` +
      (r.alerts.length ? `<ul class="ig-alerts">${r.alerts.map((a) => `<li class="ig-warn">Investigation alert: ${a.length} days in a row below 80% of expected (${esc(a[0].date)} → ${esc(a[a.length - 1].date)}). Possible causes: dirty panels, shading, a tripped string, inverter derating or meter error. Inspect before concluding.</li>`).join("")}</ul>` : '<p class="ig-muted"><i class="fa-solid fa-check"></i> No persistent underperformance (alerts need 3+ consecutive days below 80%).</p>');
  }

  /* ---------- 7. Assistant (rule-based, grounded in results) ---------- */
  function vChat() {
    return `<section class="sd-card ig-chat"><h3><i class="fa-solid fa-comments"></i> Energy assistant</h3>
      <p class="sd-hint">Ask about your own system. Answers come only from IntelliGrid's calculations for this site (no external AI service, no invented measurements).</p>
      <div class="ig-log" id="cLog" aria-live="polite">${R.chat.map((m) => `<div class="ig-msg ig-${m.who}">${m.html}</div>`).join("") || '<div class="ig-msg ig-bot">Hello! Try one of the questions below.</div>'}</div>
      <div class="sd-presets">${["How much solar tomorrow?", "Will I run short?", "When should I run the water pump?", "How is my battery?", "What will it cost this week?", "What if I add a 5 kW pump from 10 to 13?", "How confident is the forecast?"].map((q) => `<button type="button" class="chip" data-q="${esc(q)}">${esc(q)}</button>`).join("")}</div>
      <form id="cForm" class="sd-row"><input type="text" id="cIn" maxlength="200" placeholder="Ask a question about your energy…" aria-label="Your question"/><button class="btn btn-primary btn-sm" type="submit"><i class="fa-solid fa-paper-plane"></i> Ask</button></form></section>`;
  }
  function answer(qRaw) {
    const q = qRaw.toLowerCase();
    if (!R.sim) return "I need your location, PV system and loads first (Setup and Loads tabs).";
    const D = R.sim.D;
    const dIdx = /tomorrow/.test(q) ? 1 : /week|7 day|seven/.test(q) ? "all" : 0;
    const s = dIdx === "all" ? E.summarise(R.sim) : E.summarise(R.sim, dIdx, dIdx);
    const label = dIdx === "all" ? "over the next 7 days" : dIdx === 1 ? "tomorrow" : "today";
    const rows = dIdx === "all" ? R.sim.rows : dayRows(dIdx);
    const m = q.match(/(\d+(?:\.\d+)?)\s*kw\s*([a-z ]*?)(?:\s+from\s+(\d{1,2})(?::00)?\s*(?:to|-)\s*(\d{1,2}))?(?:\?|$)/);
    if (/what if|add/.test(q) && m) {
      const kw = +m[1], name = (m[2] || "new load").trim() || "new load", from = m[3] != null ? +m[3] % 24 : 10, to = m[4] != null ? +m[4] % 24 : 13;
      if (/pv|solar|panel/.test(name)) { const r = E.whatIf(engineCfg(), R.wx, { pvAdd: kw }, { measured: measured() }); return `Adding ${kw} kWp of PV ${tag("s")}: unmet demand ${f1(r.base.unmet, 1)} → <b>${f1(r.alt.unmet, 1)} kWh</b>, cost ${money(r.base.cost)} → <b>${money(r.alt.cost)}</b>, renewable share ${f1(r.base.renewShare * 100, 0)}% → <b>${f1(r.alt.renewShare * 100, 0)}%</b> over 7 days.`; }
      const r = E.whatIf(engineCfg(), R.wx, { addLoad: { name, kw, from, to, priority: "flexible", surge: /pump/.test(name) ? 6 : /mill|motor/.test(name) ? 3 : 1 } }, { measured: measured() });
      return `Adding a ${kw} kW ${esc(name)} running ${HH(from)}–${HH(to)} ${tag("s")}: demand +${f1(r.alt.demand - r.base.demand, 1)} kWh over 7 days; unmet ${f1(r.base.unmet, 1)} → <b>${f1(r.alt.unmet, 1)} kWh</b>; cost ${money(r.base.cost)} → <b>${money(r.alt.cost)}</b>; generator ${r.base.genHours} → <b>${r.alt.genHours} h</b>.${r.alt.unmet > r.base.unmet + 0.1 ? " Consider a different time window, more PV or storage (see What-if & sizing)." : " Your system can absorb it in that window."}`;
    }
    if (/short|enough|outage|unmet|blackout/.test(q)) return s.unmet > 0.01 ? `Yes — about <b>${f1(s.unmet, 1)} kWh</b> may be unmet ${label} ${tag("f")}, around ${s.shortWins.slice(0, 3).map(E.fmtWin).join(", ")}${s.unmetCritical > 0.01 ? `, including ${f1(s.unmetCritical, 1)} kWh of critical load` : ""}. See the Advisor tab for actions.` : `No shortfall expected ${label} ${tag("f")}. Lowest battery level ${s.minSoc == null ? "n/a" : f1(s.minSoc, 0) + "%"}.`;
    if (/run|when should|best time|schedule/.test(q)) {
      const L = E.normalise(engineCfg()).loads.find((l) => q.includes(l.name.toLowerCase()) || l.name.toLowerCase().split(/\s+/).some((w) => w.length > 3 && q.includes(w)));
      const len = L ? E.span(+L.from, +L.to) : 3;
      const bw = E.bestWindow(R.sim, dIdx === "all" ? 0 : dIdx, Math.min(len, 12));
      const rec = L && R.adv.recs.find((r) => r.shift && r.shift.id === L.id);
      if (rec) return `${esc(rec.what)} ${esc(rec.benefit)} (confidence ${esc(rec.confidence)}).`;
      return `${L ? `For ${esc(L.name)} (${len} h), the` : "The"} best solar window ${label} is about <b>${HH(bw.s)}–${HH((bw.s + Math.min(len, 12)) % 24)}</b> ${tag("f")}, when surplus solar is highest.${L ? ` It currently runs ${HH(+L.from)}–${HH(+L.to)}.` : ""}`;
    }
    if (/battery|soc|charge/.test(q)) { if (!(D.cap > 0)) return "No battery is configured."; const full = rows.find((r) => r.soc >= 99.5); return `Battery ${label} ${tag("s")}: lowest about <b>${f1(s.minSoc, 0)}%</b>, ending at <b>${f1(s.endSoc, 0)}%</b>.${full ? ` Expected full around ${HH(full.h)}${dIdx === "all" ? " on " + dayName(full.d) : ""}.` : " Not expected to reach full charge."} Reserve is ${cfg().battery.minSoc}%.`; }
    if (/cost|money|spend|bill|price|fuel/.test(q)) return `Estimated cost ${label} ${tag("s")}: <b>${money(s.cost)}</b> (grid ${f1(s.gridImport, 1)} kWh, generator ${s.genHours} h / ${f1(s.fuel, 1)} L${s.export > 0 ? `, export ${f1(s.export, 1)} kWh` : ""}).`;
    if (/carbon|co2|emission/.test(q)) { const co = E.carbon(R.sim, engineCfg()); return `Over 7 days solar avoids about <b>${f1(co.vsDiesel, 0)} kg CO₂</b> compared with a diesel generator ${tag("e")}; backup sources emit about ${f1(co.actual, 0)} kg.`; }
    if (/confiden|accura|quality|reliable/.test(q)) return `Estimate quality is <b>${esc(R.q.level)}</b> (${R.q.score}/100). ${R.q.missing.length ? "Biggest gaps: " + R.q.missing.slice(0, 3).map((x) => esc(x[0])).join(", ") + "." : ""} Weather source: ${esc(R.wxMeta ? R.wxMeta.source : "none")}.`;
    if (/demand|consum|use|load/.test(q)) return `Forecast demand ${label} ${tag(measured() ? "m" : "e")}: <b>${f1(s.demand, 1)} kWh</b>, peak ${f1(s.peakDemand, 2)} kW.`;
    if (/solar|sun|generat|pv|produce/.test(q)) { const pv = sum(rows.map((r) => Math.min(r.pvDC * D.eff, D.invKw))); const pk = rows.reduce((a, r) => (r.pvDC > a.pvDC ? r : a), rows[0]); return `Expected solar ${label} ${tag("f")}: <b>${f1(pv, 1)} kWh</b> (AC available), peaking around ${HH(pk.h)}${dIdx === "all" ? " on " + dayName(pk.d) : ""}. Of this, ${f1(s.pvUsed, 1)} kWh is used or stored.`; }
    return "I can answer about solar, demand, battery, shortfalls, costs, emissions, best times to run equipment, confidence, and what-if questions like “What if I add a 3 kW mill from 9 to 12?”.";
  }

  /* ---------- reports ---------- */
  function download(name, text, type) { const b = new Blob([text], { type }); const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); }
  const csvCell = (v) => { const s = String(v == null ? "" : v); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  function hourlyCSV() {
    const head = ["date", "hour", "label", "solar_dc_kwh", "demand_kwh", "pv_to_load", "pv_to_battery", "pv_export", "pv_not_used", "battery_to_load", "grid_to_load", "grid_to_battery", "generator_to_load", "generator_to_battery", "fuel_litres", "unmet_kwh", "unmet_critical_kwh", "battery_soc_pct", "battery_action", "grid_available", "price", "cost"];
    const lines = R.sim.rows.map((r) => [r.date, HH(r.h), "simulated/forecast", r.pvDC, r.demand, r.pv2load, r.pv2bat, r.pvExport, r.curtail, r.bat2load, r.grid2load, r.grid2bat, r.gen2load, r.gen2bat, r.fuel, r.unmet, r.unmetPri.critical || 0, r.soc == null ? "" : r.soc, r.action, r.gridOn ? 1 : 0, r.price, r.cost].map((v) => (typeof v === "number" ? +v.toFixed(4) : v)).map(csvCell).join(","));
    return head.join(",") + "\n" + lines.join("\n");
  }
  function dailyCSV() {
    const head = ["date", "solar_dc_kwh", "solar_used_kwh", "demand_kwh", "unmet_kwh", "unmet_critical_kwh", "grid_import_kwh", "export_kwh", "generator_hours", "fuel_litres", "cost", "renewable_share_pct", "min_soc_pct", "co2_kg"];
    return head.join(",") + "\n" + R.wx.days.map((d, i) => { const s = E.summarise(R.sim, i, i); return [d.date, s.pvDC, s.pvUsed, s.demand, s.unmet, s.unmetCritical, s.gridImport, s.export, s.genHours, s.fuel, s.cost, s.renewShare * 100, s.minSoc == null ? "" : s.minSoc, s.emis].map((v) => (typeof v === "number" ? +v.toFixed(3) : v)).map(csvCell).join(","); }).join("\n");
  }
  function printReport() {
    const c = cfg(); const s = E.summarise(R.sim); const sz = E.sizing(engineCfg(), R.wx, { measured: measured() });
    const days = R.wx.days.map((d, i) => ({ n: dayName(i), s: E.summarise(R.sim, i, i), pv: sum(dayRows(i).map((r) => Math.min(r.pvDC * R.sim.D.eff, R.sim.D.invKw))) }));
    const recs = R.adv.recs.filter((r) => !R.dismissed.has(r.title)).slice(0, 8);
    const css = "body{font-family:Inter,Arial,sans-serif;color:#0b1b3a;margin:28px;font-size:12px}h1{font-size:20px;margin:0}h2{font-size:14px;margin:18px 0 6px;color:#00163f;border-bottom:2px solid #f5b301;padding-bottom:3px}table{border-collapse:collapse;width:100%}td,th{border:1px solid #d6dbe6;padding:4px 6px;text-align:center;vertical-align:middle}th{background:#f1f3f6}.m{color:#556;font-size:11px}.b{color:#b42318;font-weight:700}";
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>IntelliGrid report — ${esc(c.name)}</title><style>${css}</style></head><body>
      <h1>IntelliGrid energy report — ${esc(c.name)}</h1><p class="m">Erifusion Lab · www.erifusionlab.com · generated ${new Date().toLocaleString("en-GB")} · ${esc(c.site.name || "")} (${f1(+c.site.lat, 4)}, ${f1(+c.site.lon, 4)})</p>
      <p class="m">All values are estimates, simulations or forecasts from user-entered data${measured() ? " and uploaded meter history" : ""}. Weather: ${esc(R.wxMeta.source)}. Estimate quality: ${esc(R.q.level)} (${R.q.score}/100). Advisory only.</p>
      <h2>System</h2><table><tr><th>PV</th><td>${f1(+c.pv.kwp, 2)} kWp, tilt ${esc(c.pv.tilt || "auto")}°, losses ${esc(c.pv.losses)}%</td><th>Inverter</th><td>${esc(c.inverter.type)}, ${f1(R.sim.D.invKw, 2)} kW</td></tr><tr><th>Battery</th><td>${f1(R.sim.D.cap, 1)} kWh, reserve ${esc(c.battery.minSoc)}%</td><th>Backup</th><td>${c.grid.enabled ? "Grid" : "No grid"}${(c.gens || []).length ? " · " + c.gens.map((g) => esc(g.name) + " " + esc(g.kw) + " kW").join(", ") : ""}</td></tr><tr><th>Strategy</th><td>${esc(E.STRATEGIES[c.strategy])}</td><th>Loads</th><td>${(c.loads || []).length} items</td></tr></table>
      <h2>7-day summary (forecast)</h2><table><tr><th>Day</th><th>Solar AC kWh</th><th>Demand kWh</th><th>Unmet kWh</th><th>Grid kWh</th><th>Generator h</th><th>Cost (${esc(c.currency)})</th><th>Renewable %</th><th>Min SOC %</th></tr>${days.map((d) => `<tr><td>${esc(d.n)}</td><td>${f1(d.pv, 1)}</td><td>${f1(d.s.demand, 1)}</td><td${d.s.unmet > 0.01 ? ' class="b"' : ""}>${f1(d.s.unmet, 1)}</td><td>${f1(d.s.gridImport, 1)}</td><td>${d.s.genHours}</td><td>${f1(d.s.cost, 0)}</td><td>${f1(d.s.renewShare * 100, 0)}</td><td>${f1(d.s.minSoc, 0)}</td></tr>`).join("")}<tr><th>Total</th><th>${f1(sum(days.map((d) => d.pv)), 1)}</th><th>${f1(s.demand, 1)}</th><th>${f1(s.unmet, 1)}</th><th>${f1(s.gridImport, 1)}</th><th>${s.genHours}</th><th>${f1(s.cost, 0)}</th><th>${f1(s.renewShare * 100, 0)}</th><th>${f1(s.minSoc, 0)}</th></tr></table>
      <h2>Recommendations</h2><table><tr><th>Action</th><th>When</th><th>Benefit</th><th>Confidence</th></tr>${recs.map((r) => `<tr><td><b>${esc(r.title)}</b><br>${esc(r.what)}</td><td>${esc(r.when)}</td><td>${esc(r.benefit)}</td><td>${esc(r.confidence)}</td></tr>`).join("")}</table>
      <h2>Sizing check (preliminary)</h2><table>${sz.items.map((i) => `<tr><th>${esc(i.part)}</th><td>${esc(i.detail)}<br><b>${esc(i.suggest)}</b></td></tr>`).join("")}</table><p class="m">${esc(sz.note)}</p>
      <h2>Method</h2><p class="m">Hourly simulation: sun position and plane-of-array irradiance (isotropic sky), cell temperature and losses, inverter limits, battery state of charge with efficiency, reserve and power limits, grid/generator availability, tariffs and fuel curves; unmet demand is reported, never hidden. Energy conservation verified: ${R.check.ok ? "passed" : "failed"}.</p></body></html>`;
    const w = window.open("", "_blank");
    if (!w) { download(`IntelliGrid-report-${c.name.replace(/[^a-z0-9]+/gi, "-")}.html`, html, "text/html"); flash("Pop-up blocked: the report was downloaded instead. Open it and print."); return; }
    w.document.open(); w.document.write(html); w.document.close(); setTimeout(() => { try { w.focus(); w.print(); } catch (e) { /* ignore */ } }, 400);
  }

  /* ---------- events ---------- */
  root.addEventListener("click", async (e) => {
    const t = e.target.closest("button, [data-tab]"); if (!t) return;
    const c = cfg();
    if (t.dataset.tab) { R.tab = t.dataset.tab; R.undo = null; render(); return; }
    if (t.dataset.go) { R.tab = t.dataset.go; render(); root.scrollIntoView({ behavior: "smooth", block: "start" }); return; }
    if (t.dataset.day != null) { R.day = t.dataset.day === "all" ? "all" : +t.dataset.day; render(); return; }
    if (t.id === "igNewSite") { R.undo = null; const s = blankSite("Site " + (store.sites.length + 1)); store.sites.push(s); store.active = s.id; R.scenarios = []; R.res = null; R.monthly = null; save(); R.tab = "setup"; R.wx = null; compute(); return; }
    if (t.id === "igExample" || t.id === "igExample2") { let s = store.sites.find((x) => x.example); if (!s) { s = exampleSite(); store.sites.push(s); } store.active = s.id; save(); R.tab = "dash"; R.day = 0; R.scenarios = []; R.res = null; R.monthly = null; render(); loadWeather(); return; }
    if (t.id === "igAddGen") { c.gens = c.gens || []; c.gens.push({ name: "Generator " + (c.gens.length + 1), kw: "", fuel: "diesel", price: "", fullLph: "", minLoad: 30, avail: "always" }); save(); render(); return; }
    if (t.dataset.delgen != null) { c.gens.splice(+t.dataset.delgen, 1); save(); compute(); return; }
    if (t.id === "igAddTou") { c.grid.tou = c.grid.tou || []; c.grid.tou.push({ from: 18, to: 22, price: "" }); save(); render(); return; }
    if (t.dataset.deltou != null) { c.grid.tou.splice(+t.dataset.deltou, 1); save(); compute(); return; }
    if (t.dataset.preset) { applyTemplate(t.dataset.preset); return; }
    if (t.id === "igUndo") { if (R.undo) { Object.assign(c, R.undo.prev); R.undo = null; save(); flash("Previous equipment list restored."); compute(); } return; }
    if (t.id === "igAddLoad") { c.loads = c.loads || []; const l = mkLoad(["", 1, "", 8, 17, null, "important", 1]); l.auto = true; c.loads.push(l); R.undo = null; R.focusNew = l.id; save(); compute(); return; }
    if (t.dataset.dup != null) { const l = JSON.parse(JSON.stringify(c.loads[+t.dataset.dup])); l.id = "l" + Math.random().toString(36).slice(2, 8); l.name += " (copy)"; c.loads.splice(+t.dataset.dup + 1, 0, l); save(); compute(); return; }
    if (t.dataset.del != null) { c.loads.splice(+t.dataset.del, 1); save(); compute(); return; }
    if (t.dataset.accept) { const l = (c.loads || []).find((x) => x.id === t.dataset.accept); if (l) { (c.accepted = c.accepted || []).push(`${l.name}: ${HH(+l.from)}–${HH(+l.to)} → ${HH(+t.dataset.from)}–${HH(+t.dataset.to)}`); l.from = +t.dataset.from; l.to = +t.dataset.to; save(); flash(`Schedule updated: ${l.name} now runs ${HH(l.from)}–${HH(l.to)}.`); compute(); } return; }
    if (t.dataset.dismiss) { R.dismissed.add(t.dataset.dismiss); render(); return; }
    if (t.id === "igUndismiss") { R.dismissed.clear(); render(); return; }
    if (t.dataset.strategy) { c.strategy = t.dataset.strategy; save(); compute(); return; }
    if (t.id === "wRun") {
      const v = (id) => $("#" + id).value;
      const sc = { pvAdd: +v("wPv") || 0, batAdd: +v("wBat") || 0, invAdd: +v("wInv") || 0, genAdd: +v("wGen") || 0, tariffMult: v("wTar") ? 1 + (+v("wTar")) / 100 : 1, extendHours: +v("wExt") || 0, grid: $("#wGrid").checked ? "off" : null };
      if (+v("wLk") > 0) sc.addLoad = { name: v("wLn") || "New load", kw: +v("wLk"), from: +v("wLf"), to: +v("wLt"), priority: v("wLp"), surge: /pump/i.test(v("wLn")) ? 6 : /mill|motor|grinder/i.test(v("wLn")) ? 3 : 1 };
      const parts = []; if (sc.pvAdd) parts.push(`+${sc.pvAdd} kWp`); if (sc.batAdd) parts.push(`+${sc.batAdd} kWh`); if (sc.invAdd) parts.push(`+${sc.invAdd} kW inverter`); if (sc.addLoad) parts.push(`+${sc.addLoad.kw} kW ${sc.addLoad.name}`); if (sc.genAdd) parts.push(`+${sc.genAdd} kW generator`); if (sc.tariffMult !== 1) parts.push(`tariff ${v("wTar") > 0 ? "+" : ""}${v("wTar")}%`); if (sc.extendHours) parts.push(`+${sc.extendHours} h operation`); if (sc.grid) parts.push("no grid");
      if (!parts.length) { flash("Enter at least one change.", true); return; }
      const r = E.whatIf(engineCfg(), R.wx, sc, { measured: measured() });
      R.scenarios.push({ name: parts.join(", "), s: r.alt }); if (R.scenarios.length > 4) R.scenarios.shift(); render(); return;
    }
    if (t.id === "wClear") { R.scenarios = []; render(); return; }
    if (t.id === "rRun") { const o = { startHour: +$("#rStart").value, backupHours: Math.max(1, +$("#rHours").value || 12), solarFactor: +$("#rSun").value, startSoc: Math.min(100, Math.max(0, +$("#rSoc").value || 0)), genOn: $("#rGen").checked }; R.res = { o, r: E.resilience(engineCfg(), R.wx, o) }; render(); return; }
    if (t.id === "rApply") { c.reserveTarget = R.res.r.reserveSoc; c.strategy = "reserve"; save(); flash(`Backup reserve target set to ${c.reserveTarget}% and strategy set to maximum backup reserve.`); compute(); return; }
    if (t.id === "mLoad") { t.disabled = true; try { R.monthly = R.clim || await getClim(c); render(); } catch (err) { flash("NASA POWER is unavailable right now. Try again later.", true); t.disabled = false; } return; }
    if (t.id === "rPrint") { printReport(); return; }
    if (t.id === "rHourly") { download(`IntelliGrid-hourly-${c.name.replace(/[^a-z0-9]+/gi, "-")}.csv`, hourlyCSV(), "text/csv"); return; }
    if (t.id === "rDaily") { download(`IntelliGrid-daily-${c.name.replace(/[^a-z0-9]+/gi, "-")}.csv`, dailyCSV(), "text/csv"); return; }
    if (t.dataset.open) { store.active = t.dataset.open; save(); R.scenarios = []; R.res = null; R.monthly = null; R.tab = "dash"; R.wx = null; render(); loadWeather(); return; }
    if (t.id === "sDup") { const s = JSON.parse(JSON.stringify(c)); s.id = uid(); s.name += " (copy)"; delete s.example; store.sites.push(s); store.active = s.id; save(); compute(); return; }
    if (t.id === "sDel") { if (!window.confirm(`Delete the site "${c.name}" and its meter data from this browser?`)) return; localStorage.removeItem(meterKey(c.id)); store.sites = store.sites.filter((s) => s.id !== c.id); if (!store.sites.length) store.sites.push(blankSite()); store.active = store.sites[0].id; save(); R.wx = null; render(); loadWeather(); return; }
    if (t.id === "xExp") { const all = { app: "IntelliGrid", version: 1, exported: new Date().toISOString(), store, meters: Object.fromEntries(store.sites.map((s) => [s.id, getMeter(s.id)])) }; download("IntelliGrid-data.json", JSON.stringify(all, null, 2), "application/json"); return; }
    if (t.id === "xDel") { if (!window.confirm("Delete ALL IntelliGrid sites, meter data and cached weather from this browser? This cannot be undone.")) return; Object.keys(localStorage).filter((k) => k.startsWith("ef.ig.")).forEach((k) => localStorage.removeItem(k)); const s = blankSite(); store = { sites: [s], active: s.id }; R.wx = null; R.tab = "setup"; save(); compute(); flash("All IntelliGrid data deleted from this browser."); return; }
    if (t.id === "dDelMeter") { localStorage.removeItem(meterKey(c.id)); compute(); return; }
    if (t.id === "dPv") {
      const m = getMeter(c.id); if (!m || !m.hourly) return;
      const dates = Object.keys(m.hourly).map((k) => k.slice(0, 10)).sort(); const end = dates[dates.length - 1]; let start = dates[0];
      if ((Date.parse(end) - Date.parse(start)) / 864e5 > 60) start = E.addDays(end, -60);
      t.disabled = true; $("#dPvOut").innerHTML = '<p class="sd-hint">Getting historical weather…</p>';
      try {
        const r = await fetch(`https://archive-api.open-meteo.com/v1/archive?latitude=${(+c.site.lat).toFixed(4)}&longitude=${(+c.site.lon).toFixed(4)}&start_date=${start}&end_date=${end}&hourly=shortwave_radiation,diffuse_radiation,temperature_2m,cloud_cover&timezone=auto`);
        if (!r.ok) throw new Error("archive " + r.status);
        const w = E.fromOpenMeteo(await r.json()); const ec = engineCfg(); ec.site.tz = w.tz;
        const res = E.pvPerformance(ec, { hourly: m.hourly }, w); m.pvCheck = res;
        try { localStorage.setItem(meterKey(c.id), JSON.stringify(m)); } catch (err) { /* ignore */ }
        $("#dPvOut").innerHTML = pvCheckHtml(res);
      } catch (err) { $("#dPvOut").innerHTML = '<p class="sd-hint bad">Historical weather unavailable (recent days may not be in the archive yet). Try again later.</p>'; }
      t.disabled = false; return;
    }
    if (t.dataset.q) { ask(t.dataset.q); return; }
  });
  function ask(q) { if (!q.trim()) return; R.chat.push({ who: "me", html: esc(q) }); R.chat.push({ who: "bot", html: answer(q) }); if (R.chat.length > 30) R.chat = R.chat.slice(-30); render(); const log = $("#cLog"); if (log) log.scrollTop = log.scrollHeight; }
  root.addEventListener("submit", (e) => { if (e.target.id === "cForm") { e.preventDefault(); ask($("#cIn").value); } });
  root.addEventListener("change", async (e) => {
    const t = e.target; const c = cfg();
    if (t.id === "igSite") { R.undo = null; store.active = t.value; save(); R.scenarios = []; R.res = null; R.monthly = null; R.wx = null; R.day = 0; render(); loadWeather(); return; }
    if (t.id === "igAdv") { R.adv2 = t.checked; root.classList.toggle("ig-show-adv", R.adv2); return; }
    if (t.id === "dUse") { c.useMeter = t.checked; save(); compute(); return; }
    if (t.id === "igLib") {
      const x = LIB.find((y) => y.name === t.value); if (!x) return;
      c.loads = c.loads || []; c.loads.push(mkLoad([x.name, 1, x.w, x.from, x.to, x.hours, x.priority, x.surge])); R.undo = null;
      save(); flash(`${x.name} added with typical values (${x.w} W, ${HH(x.from)}–${HH(x.to)}). Check against the equipment label.`); compute(); return;
    }
    if (t.dataset.l === "name") {
      const li = t.closest("[data-li]"); const l = li && c.loads[+li.dataset.li];
      if (l && l.auto) { const x = libMatch(t.value); l.name = t.value; if (x) { Object.assign(l, { w: x.w, from: x.from, to: x.to, hours: x.hours, priority: x.priority, surge: x.surge, pf: x.surge >= 3 ? 0.8 : x.surge > 1 ? 0.9 : 1 }); delete l.auto; save(); flash(`Smart fill: typical values for "${x.name}" applied (${x.w} W). Adjust them to your equipment.`); compute(); return; } }
    }
    if (t.id === "dCsv" && t.files[0]) {
      const file = t.files[0]; if (file.size > 15e6) { flash("File too large (max 15 MB).", true); return; }
      const text = await file.text(); const p = E.parseCSV(text);
      if (p.error) { flash(p.error, true); return; }
      const prof = E.learnProfile(p, Date.now());
      const m = { rows: p.rows, bad: p.bad, first: p.first, last: p.last, hasPv: p.hasPv, hasLoad: p.hasLoad, hourly: p.hourly, profile: prof, at: Date.now() };
      try { localStorage.setItem(meterKey(c.id), JSON.stringify(m)); } catch (err) { m.hourly = {}; localStorage.setItem(meterKey(c.id), JSON.stringify(m)); flash("Large file: pattern saved, detailed hours not kept.", true); }
      if (!p.hasLoad) flash("No consumption column found: PV data only.");
      compute(); return;
    }
    if (t.id === "xImp" && t.files[0]) {
      if (t.files[0].size > 25e6) { flash("File too large (max 25 MB).", true); return; }
      try { const d = clean(JSON.parse(await t.files[0].text())); if (!d || d.app !== "IntelliGrid" || !d.store || !Array.isArray(d.store.sites)) throw new Error("not IntelliGrid"); store = d.store; store.sites.forEach((x) => { if (x.site) { x.site.lat = Number.isFinite(+x.site.lat) ? +x.site.lat : ""; x.site.lon = Number.isFinite(+x.site.lon) ? +x.site.lon : ""; } }); Object.entries(d.meters || {}).forEach(([id, m]) => { if (m && /^[\w-]{1,40}$/.test(id)) localStorage.setItem(meterKey(id), JSON.stringify(m)); }); save(); R.wx = null; render(); loadWeather(); flash("Data imported."); }
      catch (err) { flash("That file is not an IntelliGrid export.", true); }
      return;
    }
    handleInput(t, true);
  });
  root.addEventListener("input", (e) => { if (e.target.matches("input[type=number], input[type=text]")) handleInput(e.target, false); });
  function handleInput(t, isChange) {
    const c = cfg();
    if (t.dataset.k) {
      let v = t.type === "checkbox" ? t.checked : t.value;
      if (t.type === "number") { v = t.value === "" ? "" : +t.value; if (t.value !== "" && ((t.min !== "" && +t.value < +t.min) || (t.max !== "" && +t.value > +t.max))) { t.classList.add("sd-invalid"); return; } t.classList.remove("sd-invalid"); }
      set(t.dataset.k, v); save();
      if (t.dataset.k === "site.lat" || t.dataset.k === "site.lon") { c.site.name = ""; if (isChange && hasLoc(c)) { R.clim = null; loadWeather(); } return; }
      if (t.dataset.k === "inverter.type" || t.dataset.k.startsWith("grid.enabled") || t.dataset.k === "currency") { compute(); return; }
      if (t.dataset.k === "name") { renderTop(); return; }
      if (isChange || t.type === "number") recompute();
      return;
    }
    const gi = t.closest("[data-gen]");
    if (gi && t.dataset.g) { const g = c.gens[+gi.dataset.gen]; g[t.dataset.g] = t.type === "number" ? (t.value === "" ? "" : +t.value) : t.value; save(); recompute(); return; }
    const ti = t.closest("[data-tou]");
    if (ti) { const b = c.grid.tou[+ti.dataset.tou]; if (t.classList.contains("ig-tf")) b.from = +t.value; else if (t.classList.contains("ig-tt")) b.to = +t.value; else if (t.classList.contains("ig-tp")) b.price = t.value === "" ? "" : +t.value; save(); recompute(); return; }
    const li = t.closest("[data-li]");
    if (li && t.dataset.l) {
      const l = c.loads[+li.dataset.li]; const k = t.dataset.l;
      if (["qty", "w", "pf", "hours"].includes(k)) { if (t.value !== "" && +t.value < 0) { t.classList.add("sd-invalid"); return; } t.classList.remove("sd-invalid"); l[k] = t.value === "" ? (k === "hours" ? null : "") : +t.value; }
      else if (["from", "to", "surge"].includes(k)) l[k] = +t.value; else l[k] = t.value;
      if (k === "surge") l.pf = +t.value >= 3 ? 0.8 : +t.value > 1 ? 0.9 : 1;
      if (k === "w" && t.value !== "") delete l.auto;
      save();
      if (isChange && (t.tagName === "SELECT")) compute(); else if (isChange) compute(); else recompute();
    }
  }

  /* ---------- hand-off from the Solar Planner ---------- */
  try {
    const h = JSON.parse(sessionStorage.getItem("ef.ig.handoff") || "null");
    if (h && h.at && Date.now() - h.at < 6 * 3600e3) {
      sessionStorage.removeItem("ef.ig.handoff");
      const s = blankSite(h.name || "From Solar Planner");
      Object.assign(s.site, { lat: h.lat, lon: h.lon, name: h.place || "", type: h.type || "home" });
      s.pv.kwp = h.kwp || ""; s.inverter.kw = h.invKw || ""; s.inverter.kva = h.invKva || ""; s.inverter.type = h.sysType === "ongrid" ? "gridtied" : h.sysType === "offgrid" ? "offgrid" : "hybrid";
      s.battery.kwh = h.batKwh || ""; s.battery.chem = h.chem === "lead" ? "lead" : "lfp"; s.battery.minSoc = h.chem === "lead" ? 50 : 20;
      if (s.inverter.type === "hybrid") s.grid.enabled = true;
      s.loads = (h.loads || []).map((l) => mkLoad([l.name, l.qty, l.w, l.from, l.to, l.hours, "important", l.surge || 1]));
      store.sites.push(s); store.active = s.id; save(); R.tab = "dash";
      setTimeout(() => flash("Your Solar Planner design was loaded. Check the inputs in Setup, then review the forecast."), 300);
    }
  } catch (e) { /* ignore */ }

  render();
  if (hasLoc()) loadWeather(); else compute();
})();
