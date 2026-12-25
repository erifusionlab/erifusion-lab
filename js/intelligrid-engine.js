/* ==========================================================
   ERIFUSION LAB — IntelliGrid calculation engine (no DOM, no network)
   Pure functions: solar geometry → PV → loads → hourly dispatch →
   summaries, strategies, advisor, what-if, sizing, resilience,
   data quality, meter-history learning and checks.
   Used by js/intelligrid.js (browser) and tests/intelligrid.test.js (Node).
   Units: power kW, energy kWh (1 hour steps, so kW-average = kWh per step).
   All outputs are ESTIMATES / SIMULATIONS / FORECASTS — never measurements,
   unless they come from data the user uploaded (labelled "measured").
   ========================================================== */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.IGEngine = api;
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  const RAD = Math.PI / 180;
  const EPS = 1e-9;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const num = (v, d) => (v === "" || v == null || !isFinite(+v) ? d : +v);
  const sum = (a) => a.reduce((s, x) => s + x, 0);
  const PRI = ["critical", "important", "flexible", "nonessential"];
  const SHED_ORDER = ["nonessential", "flexible", "important", "critical"];
  const STRATEGIES = {
    cost: "Lowest cost",
    self: "Maximum solar self-consumption",
    reserve: "Maximum backup reserve",
    gen: "Lowest generator runtime"
  };
  /* Generator fuel curve defaults (litres/hour = A·rated kW + B·output kW).
     Widely used default diesel curve (as in HOMER): A 0.08415, B 0.246. */
  const FUEL_A = 0.08415, FUEL_B = 0.246;
  const CO2 = { diesel: 2.68, petrol: 2.31 }; // kg CO2 per litre burned (typical combustion factors)

  /* ---------------- dates ---------------- */
  function doy(dateStr) {
    const [y, m, d] = dateStr.split("-").map(Number);
    const t = Date.UTC(y, m - 1, d), t0 = Date.UTC(y, 0, 0);
    return Math.round((t - t0) / 864e5);
  }
  function weekday(dateStr) { const [y, m, d] = dateStr.split("-").map(Number); return new Date(Date.UTC(y, m - 1, d)).getUTCDay(); }
  function month(dateStr) { return +dateStr.split("-")[1] - 1; }
  function addDays(dateStr, n) { const [y, m, d] = dateStr.split("-").map(Number); const t = new Date(Date.UTC(y, m - 1, d + n)); return t.toISOString().slice(0, 10); }
  const span = (f, t) => ((t - f + 24) % 24) || 24;
  const inWindow = (h, f, t) => { const s = span(f, t); return ((h - f + 24) % 24) < s; };
  const hh = (h) => String(h % 24).padStart(2, "0") + ":00";

  /* ---------------- solar geometry ---------------- */
  function sunAt(lat, lon, tz, n, localHour) {
    const decl = 23.45 * Math.sin(RAD * (360 * (284 + n) / 365));
    const B = RAD * ((n - 81) * 360 / 364);
    const eot = 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B); // minutes
    const solarTime = localHour + (4 * (lon - 15 * tz) + eot) / 60;
    const omega = 15 * (solarTime - 12);
    const phi = lat * RAD, d = decl * RAD, w = omega * RAD;
    const cosZ = Math.sin(phi) * Math.sin(d) + Math.cos(phi) * Math.cos(d) * Math.cos(w);
    const g0 = 1367 * (1 + 0.033 * Math.cos(RAD * 360 * n / 365)) * Math.max(0, cosZ);
    return { decl, omega, cosZ, g0 };
  }
  function cosIncidence(lat, decl, omega, tilt, gamma) {
    const p = lat * RAD, d = decl * RAD, w = omega * RAD, b = tilt * RAD, g = gamma * RAD;
    return Math.sin(d) * Math.sin(p) * Math.cos(b) - Math.sin(d) * Math.cos(p) * Math.sin(b) * Math.cos(g) +
      Math.cos(d) * Math.cos(p) * Math.cos(b) * Math.cos(w) + Math.cos(d) * Math.sin(p) * Math.sin(b) * Math.cos(g) * Math.cos(w) +
      Math.cos(d) * Math.sin(b) * Math.sin(g) * Math.sin(w);
  }
  /* Erbs diffuse fraction from clearness index */
  function erbs(kt) {
    if (kt <= 0.22) return 1 - 0.09 * kt;
    if (kt <= 0.8) return 0.9511 - 0.1604 * kt + 4.388 * kt * kt - 16.638 * kt ** 3 + 12.336 * kt ** 4;
    return 0.165;
  }
  /* Plane-of-array irradiance (W/m²), isotropic sky model.
     azimuthBearing: compass direction the panels FACE (180 = south, 0 = north). */
  function poa(ghi, dif, sun, lat, tilt, azimuthBearing, albedo = 0.2) {
    if (ghi <= 0 || sun.cosZ <= 0.01) return { poa: 0, beam: 0, diffuse: 0, ground: 0 };
    let Gd = dif;
    if (Gd == null || !isFinite(Gd)) { const kt = sun.g0 > 0 ? clamp(ghi / sun.g0, 0, 1) : 1; Gd = ghi * erbs(kt); }
    Gd = clamp(Gd, 0, ghi);
    const Gb = ghi - Gd;
    const gamma = azimuthBearing - 180;
    const ci = cosIncidence(lat, sun.decl, sun.omega, tilt, gamma);
    const rb = sun.cosZ < 0.065 ? 0 : clamp(Math.max(0, ci) / sun.cosZ, 0, 5);
    const b = Gb * rb, df = Gd * (1 + Math.cos(tilt * RAD)) / 2, gr = ghi * albedo * (1 - Math.cos(tilt * RAD)) / 2;
    return { poa: b + df + gr, beam: b, diffuse: df, ground: gr };
  }

  /* ---------------- weather days ---------------- */
  /* Long-term-average day: monthly daily irradiation H (kWh/m²/day) → hourly GHI using the
     Collares-Pereira & Rabl distribution (not a flat "sun-hours" multiplier). */
  function climatologyDay(dateStr, lat, lon, tz, Hmonth, Tmonth) {
    const n = doy(dateStr), m = month(dateStr);
    const H = Math.max(0, num(Hmonth[m], 0));
    const Tm = Tmonth ? num(Tmonth[m], 25) : 25;
    const decl = 23.45 * Math.sin(RAD * (360 * (284 + n) / 365));
    const x = -Math.tan(lat * RAD) * Math.tan(decl * RAD);
    const ws = Math.acos(clamp(x, -1, 1)) / RAD; // sunset hour angle (deg)
    const a = 0.409 + 0.5016 * Math.sin(RAD * (ws - 60)), b = 0.6609 - 0.4767 * Math.sin(RAD * (ws - 60));
    const den = Math.sin(ws * RAD) - (Math.PI * ws / 180) * Math.cos(ws * RAD);
    const raw = [];
    for (let h = 0; h < 24; h++) {
      const s = sunAt(lat, lon, tz, n, h + 0.5);
      const cw = Math.cos(s.omega * RAD), cs = Math.cos(ws * RAD);
      const rt = cw > cs && den > 0 ? (Math.PI / 24) * (a + b * cw) * (cw - cs) / den : 0;
      raw.push(Math.max(0, rt));
    }
    const tot = sum(raw);
    const ghi = raw.map((r) => (tot > 0 ? (r / tot) * H * 1000 : 0)); // W/m² average in the hour
    const temp = Array.from({ length: 24 }, (_, h) => Tm + 5 * Math.cos(2 * Math.PI * (h - 15) / 24));
    return { date: dateStr, ghi, dif: null, temp, cloud: null, kind: "climatology" };
  }
  /* Rough fallback when no weather data at all: clear-sky (Haurwitz) × typical clearness 0.55 */
  function roughDay(dateStr, lat, lon, tz) {
    const n = doy(dateStr);
    const ghi = Array.from({ length: 24 }, (_, h) => { const s = sunAt(lat, lon, tz, n, h + 0.5); return s.cosZ > 0 ? 0.55 * 1098 * s.cosZ * Math.exp(-0.057 / s.cosZ) : 0; });
    return { date: dateStr, ghi, dif: null, temp: Array(24).fill(26), cloud: null, kind: "rough" };
  }
  /* Open-Meteo hourly JSON → day objects. Radiation values are means of the PRECEDING hour,
     so the value stamped hh:00 belongs to the slot (hh-1). */
  function fromOpenMeteo(json) {
    const H = json && json.hourly; if (!H || !H.time) return null;
    const idx = {}; H.time.forEach((t, i) => { idx[t] = i; });
    const dates = [...new Set(H.time.map((t) => t.slice(0, 10)))];
    const days = [];
    dates.forEach((date) => {
      const ghi = [], dif = [], temp = [], cloud = []; let ok = 0;
      for (let h = 0; h < 24; h++) {
        const stamp = h < 23 ? `${date}T${hh(h + 1)}` : `${addDays(date, 1)}T00:00`;
        const i = idx[stamp], j = idx[`${date}T${hh(h)}`];
        const g = i != null ? H.shortwave_radiation[i] : null;
        if (g != null) ok++;
        ghi.push(g != null ? Math.max(0, g) : 0);
        dif.push(i != null && H.diffuse_radiation && H.diffuse_radiation[i] != null ? Math.max(0, H.diffuse_radiation[i]) : null);
        temp.push(j != null && H.temperature_2m && H.temperature_2m[j] != null ? H.temperature_2m[j] : 25);
        cloud.push(j != null && H.cloud_cover && H.cloud_cover[j] != null ? H.cloud_cover[j] : null);
      }
      if (ok >= 20) days.push({ date, ghi, dif: dif.every((v) => v == null) ? null : dif, temp, cloud, kind: "forecast" });
    });
    return { tz: (json.utc_offset_seconds || 0) / 3600, days };
  }

  /* ---------------- configuration ---------------- */
  function normalise(cfg) {
    const c = JSON.parse(JSON.stringify(cfg || {}));
    c.site = Object.assign({ lat: 0, lon: 0, tz: null, name: "" }, c.site);
    if (c.site.tz == null) c.site.tz = Math.round(num(c.site.lon, 0) / 15);
    c.pv = Object.assign({ kwp: 0, tilt: null, azimuth: null, losses: 14, shading: 0, age: 0, degr: 0.5, tempCoeff: -0.4, noct: 45, dcLimit: null }, c.pv);
    if (c.pv.tilt == null || c.pv.tilt === "") c.pv.tilt = Math.max(10, Math.abs(num(c.site.lat, 0)));
    if (c.pv.azimuth == null || c.pv.azimuth === "") c.pv.azimuth = num(c.site.lat, 0) >= 0 ? 180 : 0;
    c.inverter = Object.assign({ type: "hybrid", kw: null, kva: null, units: 1, eff: 96, surge: 2 }, c.inverter);
    c.battery = Object.assign({ kwh: 0, units: 1, chem: "lfp", minSoc: 20, chargeKw: null, dischargeKw: null, rte: null, soh: 100, startSoc: 50 }, c.battery);
    if (c.battery.rte == null || c.battery.rte === "") c.battery.rte = c.battery.chem === "lead" ? 80 : 92;
    c.gens = (c.gens || []).filter((g) => g && num(g.kw, 0) > 0).map((g) => Object.assign({ name: "Generator", kw: 0, fuel: "diesel", price: 0, a: FUEL_A, b: FUEL_B, minLoad: 30, avail: "always" }, g));
    c.grid = Object.assign({ enabled: false, importKw: null, price: 0, tou: [], exportAllowed: false, exportPrice: 0, exportKw: null, outFrom: null, outTo: null, gridCharge: false }, c.grid);
    c.strategy = STRATEGIES[c.strategy] ? c.strategy : "cost";
    c.reserveTarget = num(c.reserveTarget, 60);
    c.emis = Object.assign({ gridEF: null }, c.emis);
    c.loads = (c.loads || []).map((l, i) => Object.assign({ id: "l" + i, name: "Load", qty: 1, w: 0, pf: 1, hours: null, from: 0, to: 0, days: "all", months: [], surge: 1, priority: "important" }, l));
    if (c.inverter.type === "gridtied") c.battery.kwh = 0;
    if (c.inverter.type === "offgrid") c.grid.enabled = false;
    return c;
  }
  function derived(c) {
    const pvKw = num(c.pv.kwp, 0);
    const invKw = num(c.inverter.kw, 0) > 0 ? num(c.inverter.kw, 0) * Math.max(1, num(c.inverter.units, 1)) : pvKw; // assumption if blank
    const cap = num(c.battery.kwh, 0) * Math.max(1, num(c.battery.units, 1)) * clamp(num(c.battery.soh, 100), 1, 100) / 100;
    const chargeKw = num(c.battery.chargeKw, 0) > 0 ? +c.battery.chargeKw : cap * 0.5; // assumption: 0.5C if unknown
    const dischargeKw = num(c.battery.dischargeKw, 0) > 0 ? +c.battery.dischargeKw : Math.max(cap * 0.5, 0);
    const eff = clamp(num(c.inverter.eff, 96), 50, 100) / 100;
    const etaB = Math.sqrt(clamp(num(c.battery.rte, 92), 30, 100) / 100);
    return { pvKw, invKw, cap, chargeKw, dischargeKw, eff, etaB, Emin: cap * clamp(num(c.battery.minSoc, 20), 0, 95) / 100 };
  }

  /* ---------------- PV ---------------- */
  function pvHour(c, day, h, dayIndex) {
    const n = doy(day.date);
    const sun = sunAt(c.site.lat, c.site.lon, c.site.tz, n, h + 0.5);
    const p = poa(day.ghi[h], day.dif ? day.dif[h] : null, sun, c.site.lat, num(c.pv.tilt, 10), num(c.pv.azimuth, 180));
    const tAmb = day.temp ? num(day.temp[h], 25) : 25;
    const tCell = tAmb + p.poa * (num(c.pv.noct, 45) - 20) / 800;
    const tempF = 1 + (num(c.pv.tempCoeff, -0.4) / 100) * (tCell - 25);
    const lossF = (1 - clamp(num(c.pv.losses, 14), 0, 60) / 100) * (1 - clamp(num(c.pv.shading, 0), 0, 90) / 100);
    const degF = Math.pow(1 - clamp(num(c.pv.degr, 0.5), 0, 5) / 100, Math.max(0, num(c.pv.age, 0)));
    let dc = Math.max(0, num(c.pv.kwp, 0) * (p.poa / 1000) * tempF * lossF * degF);
    let dcClip = 0;
    const lim = num(c.pv.dcLimit, 0);
    if (lim > 0 && dc > lim) { dcClip = dc - lim; dc = lim; }
    return { dc, poa: p.poa, tCell, dcClip };
  }

  /* ---------------- loads ---------------- */
  function loadActive(l, dateStr) {
    const wd = weekday(dateStr), we = wd === 0 || wd === 6;
    if (l.days === "wd" && we) return false;
    if (l.days === "we" && !we) return false;
    if (l.months && l.months.length && !l.months.includes(month(dateStr))) return false;
    return true;
  }
  function loadKw(l) { return Math.max(0, num(l.qty, 1)) * Math.max(0, num(l.w, 0)) / 1000; }
  function loadHourKw(l, dateStr, h) {
    if (!loadActive(l, dateStr)) return 0;
    const f = num(l.from, 0) | 0, t = num(l.to, 0) | 0, s = span(f, t);
    if (!inWindow(h, f, t)) return 0;
    const hours = l.hours == null || l.hours === "" ? s : clamp(num(l.hours, s), 0, s);
    return loadKw(l) * (hours / s); // duty cycle spread over the operating window
  }
  function demandHour(c, dateStr, h, measured) {
    const out = { critical: 0, important: 0, flexible: 0, nonessential: 0 };
    c.loads.forEach((l) => { out[PRI.includes(l.priority) ? l.priority : "important"] += loadHourKw(l, dateStr, h); });
    if (measured) {
      // scale modelled split to the measured hourly total (keeps priority shares)
      const tot = sum(Object.values(out));
      const wd = weekday(dateStr), we = wd === 0 || wd === 6;
      const m = (we ? measured.we : measured.wd)[h];
      if (m != null && isFinite(m)) {
        if (tot > EPS) PRI.forEach((k) => { out[k] *= m / tot; });
        else out.important = m;
      }
    }
    return out;
  }
  function loadStats(c, dateStr) {
    const hours = Array.from({ length: 24 }, (_, h) => sum(Object.values(demandHour(c, dateStr, h))));
    const connected = sum(c.loads.map(loadKw));
    const connectedKva = sum(c.loads.map((l) => loadKw(l) / clamp(num(l.pf, 1), 0.3, 1)));
    const energy = sum(hours), peak = Math.max(0, ...hours);
    let surge = 0;
    for (let h = 0; h < 24; h++) {
      const running = hours[h];
      const extra = Math.max(0, ...c.loads.filter((l) => loadHourKw(l, dateStr, h) > 0).map((l) => (Math.max(1, num(l.surge, 1)) - 1) * num(l.w, 0) / 1000));
      surge = Math.max(surge, running + extra);
    }
    const peakHour = hours.indexOf(peak);
    return { hours, connected, connectedKva, energy, peak, peakHour, loadFactor: peak > 0 ? energy / 24 / peak : 0, surge, diversity: connected > 0 ? peak / connected : 0 };
  }

  /* ---------------- tariffs & generators ---------------- */
  function gridPrice(c, h) {
    const bands = (c.grid.tou || []).filter((b) => b && isFinite(+b.price));
    for (const b of bands) if (inWindow(h, num(b.from, 0) | 0, num(b.to, 0) | 0)) return +b.price;
    return num(c.grid.price, 0);
  }
  function gridAvailable(c, h, absHour, opts) {
    if (!c.grid.enabled) return false;
    if (opts.gridOff === true) return false;
    if (opts.outage && absHour >= opts.outage[0] && absHour < opts.outage[1]) return false;
    if (c.grid.outFrom != null && c.grid.outFrom !== "" && c.grid.outTo != null && c.grid.outTo !== "" && +c.grid.outFrom !== +c.grid.outTo && inWindow(h, +c.grid.outFrom, +c.grid.outTo)) return false;
    return true;
  }
  function genAvailable(g, opts) { return !(opts.genOff === true) && g.avail !== "none"; }
  function fuelLph(g, p) { return p > 0 ? num(g.a, FUEL_A) * num(g.kw, 0) + num(g.b, FUEL_B) * p : 0; }
  function genCostPerKwh(g, p) { return p > 0 ? num(g.price, 0) * fuelLph(g, p) / p : Infinity; }

  /* ---------------- hourly dispatch simulation ---------------- */
  function simulate(cfg, wx, opts = {}) {
    const c = normalise(cfg);
    const D = derived(c);
    const strategy = opts.strategy || c.strategy;
    const days = (wx && wx.days ? wx.days : []).slice(0, opts.days || 99);
    const pvScale = opts.pvScale == null ? 1 : opts.pvScale;
    const hasBat = D.cap > EPS;
    let E = hasBat ? D.cap * clamp(num(opts.startSoc != null ? opts.startSoc : c.battery.startSoc, 50), 0, 100) / 100 : 0;
    let fracSolar = 0.5; // share of stored energy that came from PV (initial assumption)
    const E0 = E;
    const ACcap = D.invKw;
    const importKw = num(c.grid.importKw, 0) > 0 ? +c.grid.importKw : Infinity;
    const exportKw = num(c.grid.exportKw, 0) > 0 ? +c.grid.exportKw : Infinity;
    const prices = Array.from({ length: 24 }, (_, h) => gridPrice(c, h));
    const minPrice = Math.min(...prices), maxPrice = Math.max(...prices);
    const rows = [];
    const reserveE = Math.max(D.Emin, D.cap * clamp(c.reserveTarget, 0, 100) / 100);
    days.forEach((day, di) => {
      for (let h = 0; h < 24; h++) {
        const abs = di * 24 + h;
        const dem = opts.criticalOnly ? Object.assign(demandHour(c, day.date, h, opts.measured), { important: 0, flexible: 0, nonessential: 0 }) : demandHour(c, day.date, h, opts.measured);
        const demand = sum(Object.values(dem));
        const pv = pvHour(c, day, h, di);
        const pvDC = pv.dc * pvScale;
        const gAv = gridAvailable(c, h, abs, opts);
        const price = gAv ? prices[h] : 0;
        const r = { d: di, h, date: day.date, demand, dem, pvDC, poa: pv.poa, pv2load: 0, pv2bat: 0, pvExport: 0, curtail: 0, bat2load: 0, grid2load: 0, grid2bat: 0, gen2load: 0, gen2bat: 0, genSpill: 0, genKw: 0, genOn: false, fuel: 0, unmet: 0, unmetPri: {}, price, cost: 0, emis: 0, gridOn: gAv, batIn: 0, batOut: 0, Estart: E };
        // 1) PV → load (through inverter, AC-limited)
        r.pv2load = Math.min(demand, pvDC * D.eff, ACcap);
        let remDC = pvDC - r.pv2load / D.eff;
        let deficit = demand - r.pv2load;
        // 2) PV surplus → battery (DC-coupled, charge-limited)
        if (hasBat && remDC > EPS) {
          const room = Math.max(0, (D.cap - E) / D.etaB);
          r.pv2bat = Math.min(remDC, D.chargeKw, room);
          remDC -= r.pv2bat;
          const stored = r.pv2bat * D.etaB;
          if (stored > EPS) { fracSolar = (fracSolar * E + stored) / (E + stored); E += stored; r.batIn += stored; }
        }
        // 3) PV surplus → export (if allowed) else curtailed
        if (remDC > EPS && gAv && c.grid.exportAllowed) {
          r.pvExport = Math.min(remDC * D.eff, Math.max(0, ACcap - r.pv2load), exportKw);
          remDC -= r.pvExport / D.eff;
        }
        r.curtail = Math.max(0, remDC);
        // 4) Cover deficit
        let acRoom = Math.max(0, ACcap - r.pv2load); // inverter AC headroom for battery discharge
        let batDisToday = 0;
        const batTo = (floor, want) => {
          if (!hasBat || want <= EPS) return 0;
          const avail = Math.max(0, E - floor) * D.etaB * D.eff; // AC deliverable
          const out = Math.min(want, avail, D.dischargeKw * D.eff, acRoom);
          if (out <= EPS) return 0;
          const drawn = out / D.eff / D.etaB;
          E -= drawn; r.batOut += drawn; acRoom -= out; batDisToday += out;
          r.bat2load += out; return out;
        };
        const lowPri = dem.flexible + dem.nonessential;
        const gridTo = (want) => {
          if (!gAv || want <= EPS) return 0;
          const out = Math.min(want, Math.max(0, importKw - r.grid2load - r.grid2bat));
          r.grid2load += out; return out;
        };
        const gensTo = (want, highOnly) => {
          let served = 0;
          if (highOnly) want = Math.max(0, want - lowPri);
          if (want <= EPS) return 0;
          const list = c.gens.filter((g) => genAvailable(g, opts)).sort((a, b) => genCostPerKwh(a, a.kw * 0.75) - genCostPerKwh(b, b.kw * 0.75));
          for (const g of list) {
            if (want - served <= EPS) break;
            const need = want - served;
            const minP = num(g.kw, 0) * clamp(num(g.minLoad, 30), 0, 100) / 100;
            const toLoad = Math.min(need, g.kw);
            let out = Math.max(toLoad, minP);
            out = Math.min(out, g.kw);
            let spare = out - toLoad;
            // spare generator output → battery (via inverter-charger), rest is spilled
            if (spare > EPS && hasBat) {
              const room = Math.max(0, (D.cap - E) / D.etaB / D.eff);
              const toBat = Math.min(spare, room, D.chargeKw / D.eff);
              if (toBat > EPS) { const st = toBat * D.eff * D.etaB; fracSolar = (fracSolar * E) / (E + st); E += st; r.batIn += st; r.gen2bat += toBat; spare -= toBat; }
            }
            r.genSpill += Math.max(0, spare);
            r.gen2load += toLoad; served += toLoad;
            r.genKw += out; r.genOn = true;
            const L = fuelLph(g, out); r.fuel += L; r.cost += L * num(g.price, 0); r.emis += L * (CO2[g.fuel] || CO2.diesel);
          }
          return served;
        };
        const cheapNow = gAv && prices[h] <= minPrice + EPS && maxPrice > minPrice + EPS;
        const laterDear = (() => { for (let k = h + 1; k < 24; k++) if (prices[k] > prices[h] + EPS) return true; return false; })();
        const genCheaper = () => { const g = c.gens.find((x) => genAvailable(x, opts)); if (!g) return false; if (!gAv) return true; return genCostPerKwh(g, Math.min(g.kw, Math.max(deficit, g.kw * 0.3))) < prices[h]; };
        if (deficit > EPS) {
          const steps = [];
          if (strategy === "self") steps.push(["bat", D.Emin], ["grid"], ["gen"]);
          else if (strategy === "gen") steps.push(["bat", D.Emin], ["grid"], ["genHigh"]);
          else if (strategy === "reserve") steps.push(["bat", (gAv || c.gens.some((g) => genAvailable(g, opts))) ? reserveE : D.Emin], ["grid"], ["gen"], ["bat", D.Emin]);
          else { // cost
            const preserve = cheapNow && laterDear;
            const backups = genCheaper() ? [["gen"], ["grid"]] : [["grid"], ["gen"]];
            if (preserve) steps.push(...backups, ["bat", D.Emin]); else steps.push(["bat", D.Emin], ...backups);
          }
          for (const s of steps) {
            if (deficit <= EPS) break;
            if (s[0] === "bat") deficit -= batTo(s[1], deficit);
            else if (s[0] === "grid") deficit -= gridTo(deficit);
            else if (s[0] === "gen") deficit -= gensTo(deficit, false);
            else if (s[0] === "genHigh") deficit -= gensTo(deficit, true);
          }
        }
        // 5) Optional grid charging in cheapest tariff hours (cost strategy, user-enabled)
        if (hasBat && gAv && c.grid.gridCharge && strategy === "cost" && cheapNow && laterDear && E < reserveE) {
          const room = Math.max(0, (reserveE - E) / D.etaB / D.eff);
          const ac = Math.min(room, D.chargeKw / D.eff, Math.max(0, importKw - r.grid2load));
          if (ac > EPS) { const st = ac * D.eff * D.etaB; fracSolar = (fracSolar * E) / (E + st); E += st; r.batIn += st; r.grid2bat = ac; }
        }
        // 6) Unmet demand, shed lowest priority first (never silently created)
        r.unmet = Math.max(0, deficit);
        let left = r.unmet;
        SHED_ORDER.forEach((k) => { const x = Math.min(left, dem[k]); r.unmetPri[k] = x; left -= x; });
        r.batSolar = r.bat2load * fracSolar;
        r.cost += (r.grid2load + r.grid2bat) * price - r.pvExport * num(c.grid.exportPrice, 0);
        r.emis += (r.grid2load + r.grid2bat) * num(c.emis.gridEF, 0);
        E = clamp(E, 0, D.cap);
        r.E = E; r.soc = hasBat ? (E / D.cap) * 100 : null;
        r.action = !hasBat ? "none" : r.batIn > r.batOut + 1e-6 ? "charge" : r.batOut > r.batIn + 1e-6 ? "discharge" : "hold";
        rows.push(r);
      }
    });
    return { cfg: c, D, strategy, rows, E0, wxKind: days.map((d) => d.kind) };
  }

  /* ---------------- summaries ---------------- */
  function windows(hoursList) {
    // list of absolute hour indexes → [[start,endExclusive],...]
    const out = []; let s = null, p = null;
    hoursList.forEach((x) => { if (s == null) { s = x; p = x; } else if (x === p + 1) p = x; else { out.push([s, p + 1]); s = x; p = x; } });
    if (s != null) out.push([s, p + 1]);
    return out;
  }
  const fmtWin = (w) => `${hh(w[0] % 24)}–${hh(w[1] % 24)}`;
  function summarise(sim, fromDay = 0, toDay = 9999) {
    const R = sim.rows.filter((r) => r.d >= fromDay && r.d <= toDay);
    const S = (k) => sum(R.map((r) => r[k]));
    const served = S("pv2load") + S("bat2load") + S("grid2load") + S("gen2load");
    const renew = S("pv2load") + S("batSolar");
    const socs = R.map((r) => r.soc).filter((v) => v != null);
    const short = R.filter((r) => r.unmet > 1e-3);
    const surplus = R.filter((r) => r.curtail + r.pvExport > 1e-3);
    return {
      hours: R.length, pvDC: S("pvDC"), pvUsed: S("pv2load") + S("pv2bat"), demand: S("demand"), served, unmet: S("unmet"),
      unmetCritical: sum(R.map((r) => r.unmetPri.critical || 0)), gridImport: S("grid2load") + S("grid2bat"), export: S("pvExport"), curtail: S("curtail"),
      gen: S("gen2load") + S("gen2bat"), genHours: R.filter((r) => r.genOn).length, fuel: S("fuel"), cost: S("cost"), emis: S("emis"),
      renewShare: served > 0 ? renew / served : 0, selfSufficiency: S("demand") > 0 ? (S("pv2load") + S("bat2load")) / S("demand") : 0,
      peakDemand: Math.max(0, ...R.map((r) => r.demand)), minSoc: socs.length ? Math.min(...socs) : null, endSoc: socs.length ? socs[socs.length - 1] : null,
      shortWins: windows(short.map((r) => r.d * 24 + r.h)), surplusWins: windows(surplus.map((r) => r.d * 24 + r.h)),
      batIn: S("batIn"), batOut: S("batOut"), genSpill: S("genSpill"), batLoss: 0
    };
  }

  /* ---------------- engineering checks (conservation + limits) ---------------- */
  function check(sim) {
    const { rows, D } = sim; const c = sim.cfg;
    const importKw = num(c.grid.importKw, 0) > 0 ? +c.grid.importKw : Infinity;
    let worst = 0; const issues = [];
    let E = sim.E0;
    rows.forEach((r) => {
      const pvBal = r.pvDC - (r.pv2load / D.eff + r.pv2bat + r.pvExport / D.eff + r.curtail);
      const loadBal = r.demand - (r.pv2load + r.bat2load + r.grid2load + r.gen2load + r.unmet);
      const batBal = (r.E - E) - (r.batIn - r.batOut);
      worst = Math.max(worst, Math.abs(pvBal), Math.abs(loadBal), Math.abs(batBal));
      if (r.pv2load + r.bat2load > D.invKw + 1e-6) issues.push(`Inverter limit exceeded at day ${r.d} ${hh(r.h)}`);
      if (r.grid2load + r.grid2bat > importKw + 1e-6) issues.push(`Grid import limit exceeded at day ${r.d} ${hh(r.h)}`);
      if (r.E < -1e-6 || r.E > D.cap + 1e-6) issues.push(`Battery out of range at day ${r.d} ${hh(r.h)}`);
      if (r.pv2bat > D.chargeKw + 1e-6) issues.push(`Battery charge limit exceeded at day ${r.d} ${hh(r.h)}`);
      if (r.batOut * D.etaB > D.dischargeKw + 1e-6) issues.push(`Battery discharge limit exceeded at day ${r.d} ${hh(r.h)}`);
      c.gens.forEach(() => {});
      if (r.genKw > sum(c.gens.map((g) => +g.kw)) + 1e-6) issues.push(`Generator capacity exceeded at day ${r.d} ${hh(r.h)}`);
      if (r.unmet < -1e-9 || r.curtail < -1e-9) issues.push(`Negative flow at day ${r.d} ${hh(r.h)}`);
      E = r.E;
    });
    return { ok: worst < 1e-6 && !issues.length, worstResidual: worst, issues };
  }

  /* ---------------- strategies, objective ---------------- */
  function basePrice(c) {
    const prices = Array.from({ length: 24 }, (_, h) => (c.grid.enabled ? gridPrice(c, h) : 0));
    const g = c.gens[0];
    return Math.max(1e-6, ...prices, g ? genCostPerKwh(g, g.kw * 0.75) : 0) || 1;
  }
  function objective(sim, s) {
    const p0 = basePrice(sim.cfg) || 1;
    const endE = sim.rows.length ? sim.rows[sim.rows.length - 1].E : 0;
    return s.cost + 5 * p0 * s.unmet + 20 * p0 * s.unmetCritical - 0.8 * p0 * (endE - sim.E0) + 0.01 * p0 * s.curtail;
  }
  function compareStrategies(cfg, wx, opts = {}) {
    return Object.keys(STRATEGIES).map((k) => { const sim = simulate(cfg, wx, Object.assign({}, opts, { strategy: k })); const s = summarise(sim); return { key: k, name: STRATEGIES[k], s, score: objective(sim, s) }; });
  }

  /* ---------------- data quality / confidence ---------------- */
  function dataQuality(cfg, wx, meter) {
    const c = normalise(cfg); const miss = []; let score = 100;
    const kinds = (wx && wx.days ? wx.days.map((d) => d.kind) : []);
    if (!(cfg.site && isFinite(+cfg.site.lat) && isFinite(+cfg.site.lon) && (+cfg.site.lat || +cfg.site.lon))) { score -= 40; miss.push(["Site location", "Needed for sun position and weather. Without it nothing can be estimated reliably."]); }
    if (!kinds.length || kinds[0] === "rough") { score -= 30; miss.push(["Weather data", "No forecast or long-term data: generation uses a rough clear-sky estimate."]); }
    else if (kinds[0] === "climatology") { score -= 12; miss.push(["Live weather forecast", "Using long-term averages: day-to-day cloud changes are not captured."]); }
    if (!(num(cfg.pv && cfg.pv.kwp, 0) > 0)) { score -= 25; miss.push(["PV capacity (kWp)", "Required to estimate generation."]); }
    if (cfg.pv && (cfg.pv.tilt == null || cfg.pv.tilt === "")) { score -= 3; miss.push(["Panel tilt and direction", "Assumed from latitude; real orientation can change output by 5–15%."]); }
    if (!(num(cfg.inverter && cfg.inverter.kw, 0) > 0)) { score -= 8; miss.push(["Inverter rating (kW)", "Assumed equal to PV size; inverter limits and clipping may be wrong."]); }
    if (c.inverter.type !== "gridtied" && num(cfg.battery && cfg.battery.kwh, 0) > 0) {
      if (!(num(cfg.battery.chargeKw, 0) > 0) || !(num(cfg.battery.dischargeKw, 0) > 0)) { score -= 5; miss.push(["Battery charge/discharge limits", "Assumed 0.5C; check the battery datasheet."]); }
    }
    if (!(cfg.loads && cfg.loads.length)) { score -= 25; miss.push(["Loads", "Add equipment and schedules to forecast demand."]); }
    if (c.grid.enabled && !(num(c.grid.price, 0) > 0) && !(c.grid.tou || []).length) { score -= 5; miss.push(["Grid tariff", "Costs cannot be compared without a tariff."]); }
    if (c.gens.length && !(num(c.gens[0].price, 0) > 0)) { score -= 5; miss.push(["Fuel price", "Generator cost is unknown without the fuel price."]); }
    if (meter && meter.days >= 7) { score += 10; if (meter.stale) { score -= 8; miss.push(["Recent meter data", `Latest meter record is ${meter.ageDays} days old.`]); } }
    else { score -= 5; miss.push(["Meter history (CSV)", "Demand is modelled from your equipment list; uploading meter data lets IntelliGrid learn your real pattern."]); }
    score = clamp(Math.round(score), 0, 100);
    return { score, level: score >= 75 ? "High" : score >= 50 ? "Medium" : "Low", missing: miss };
  }
  function bandFrac(kind, dayIndex, cloud) {
    if (kind === "rough") return 0.5;
    if (kind === "climatology") return 0.35;
    const base = [0.12, 0.18, 0.24, 0.28, 0.32, 0.36, 0.4][Math.min(6, dayIndex)];
    const cl = cloud && cloud.length ? sum(cloud.filter((v) => v != null)) / Math.max(1, cloud.filter((v) => v != null).length) : 50;
    return base + 0.1 * cl / 100;
  }

  /* ---------------- advisor ---------------- */
  function bestWindow(sim, dayIdx, len) {
    // window of `len` hours with the most PV surplus (curtail + export + pv2bat) on a given day
    const R = sim.rows.filter((r) => r.d === dayIdx);
    let best = null;
    for (let s = 0; s < 24; s++) {
      let v = 0; for (let k = 0; k < len; k++) { const r = R[(s + k) % 24]; if (r) v += Math.max(0, Math.min(r.pvDC * sim.D.eff, sim.D.invKw) - r.demand) + r.curtail; }
      if (!best || v > best.v) best = { s, v };
    }
    return best;
  }
  function optimiseShifts(cfg, wx, opts = {}) {
    const c = normalise(cfg);
    const horizon = opts.days || Math.min(2, (wx.days || []).length);
    const base = simulate(c, wx, { days: horizon, measured: opts.measured });
    const baseS = summarise(base); const baseObj = objective(base, baseS);
    const out = [];
    c.loads.forEach((l, i) => {
      if (l.priority !== "flexible" || !(loadKw(l) > 0)) return;
      const f = num(l.from, 0) | 0, t = num(l.to, 0) | 0, len = span(f, t);
      if (len >= 24) return;
      let best = null;
      for (let s = 0; s < 24; s++) {
        if (s === f) continue;
        const c2 = JSON.parse(JSON.stringify(c)); c2.loads[i].from = s; c2.loads[i].to = (s + len) % 24;
        const sim = simulate(c2, wx, { days: horizon, measured: opts.measured }); const ss = summarise(sim); const ob = objective(sim, ss);
        if (!best || ob < best.ob - 1e-9) best = { s, ob, ss };
      }
      if (best && best.ob < baseObj - Math.max(1e-6, Math.abs(baseObj) * 0.005)) {
        out.push({ index: i, id: l.id, name: l.name, from: f, to: t, newFrom: best.s, newTo: (best.s + len) % 24,
          dUnmet: baseS.unmet - best.ss.unmet, dCost: baseS.cost - best.ss.cost, dGen: baseS.genHours - best.ss.genHours,
          dSolar: best.ss.pvUsed - baseS.pvUsed, dCurtail: baseS.curtail - best.ss.curtail, horizon });
      }
    });
    return out;
  }
  function advise(cfg, wx, opts = {}) {
    const c = normalise(cfg);
    const sim = opts.sim || simulate(c, wx, { measured: opts.measured });
    const q = opts.quality || dataQuality(cfg, wx, opts.meter);
    const conf = (d) => (q.level === "Low" ? "Low" : d >= 2 ? (q.level === "High" ? "Medium" : "Low") : q.level);
    const cur = opts.currency || "";
    const money = (v) => `${cur ? cur + " " : ""}${Math.round(v).toLocaleString("en")}`;
    const recs = [];
    const days = [...new Set(sim.rows.map((r) => r.d))];
    const dname = (d) => (opts.dayNames && opts.dayNames[d]) || (d === 0 ? "today" : d === 1 ? "tomorrow" : `day ${d + 1}`);
    // 1) Shortfalls ahead
    days.slice(0, 3).forEach((d) => {
      const s = summarise(sim, d, d);
      if (s.unmet > 0.01) {
        const crit = s.unmetCritical > 0.01;
        recs.push({ kind: crit ? "alert" : "warn", prio: crit ? 1 : 2, title: `Possible shortfall ${dname(d)}: about ${s.unmet.toFixed(1)} kWh`,
          what: `Expect demand that cannot be met ${s.shortWins.map(fmtWin).join(", ")}.${crit ? " Critical loads are affected." : ""}`,
          when: s.shortWins.map(fmtWin).join(", "),
          why: `Forecast generation, battery energy${c.grid.enabled ? ", grid" : ""}${c.gens.length ? " and generator" : ""} do not cover the forecast demand in these hours.`,
          benefit: "Acting early (shifting flexible loads, keeping a battery reserve, preparing backup) reduces or avoids outages.",
          tradeoff: "Some flexible or non-essential use may need to move or pause.",
          ifIgnored: `${s.unmet.toFixed(1)} kWh of demand is likely to go unserved${crit ? ", including critical equipment" : ""}.`, confidence: conf(d) });
      }
    });
    // 2) Flexible load shifting (computed by re-simulation)
    optimiseShifts(c, wx, { measured: opts.measured }).forEach((x) => {
      const gains = [];
      if (x.dUnmet > 0.01) gains.push(`${x.dUnmet.toFixed(1)} kWh less unmet demand`);
      if (x.dCost > 0.5) gains.push(`about ${money(x.dCost)} lower cost`);
      if (x.dGen > 0) gains.push(`${x.dGen} fewer generator hours`);
      if (x.dSolar > 0.05) gains.push(`${x.dSolar.toFixed(1)} kWh more solar used`);
      if (x.dCurtail > 0.05 && x.dSolar <= 0.05) gains.push(`${x.dCurtail.toFixed(1)} kWh less solar wasted`);
      if (!gains.length) gains.push("a better match with solar production and a fuller battery afterwards");
      recs.push({ kind: "action", prio: 2, shift: x, title: `Move "${x.name}" to ${hh(x.newFrom)}–${hh(x.newTo)}`,
        what: `Run ${x.name} ${hh(x.newFrom)}–${hh(x.newTo)} instead of ${hh(x.from)}–${hh(x.to)}.`, when: `${hh(x.newFrom)}–${hh(x.newTo)}`,
        why: "This window has more solar energy available, so less battery, grid or generator energy is needed.",
        benefit: `Over the next ${x.horizon === 1 ? "day" : x.horizon + " days"}: ${gains.join(", ")}.`,
        tradeoff: "The equipment runs at a different time; check that this suits staff, customers and the process.",
        ifIgnored: "The load keeps drawing on stored or bought energy when solar is low.", confidence: conf(1) });
    });
    // 3) Surplus solar
    const s1 = summarise(sim, 0, Math.min(1, days.length - 1));
    if (s1.curtail > 0.3 && s1.surplusWins.length) {
      const w = s1.surplusWins.slice().sort((a, b) => (b[1] - b[0]) - (a[1] - a[0]))[0];
      recs.push({ kind: "info", prio: 3, title: `About ${s1.curtail.toFixed(1)} kWh of solar may go unused`, what: `Use surplus solar around ${fmtWin(w)} ${dname(Math.floor(w[0] / 24))} for flexible tasks: pumping, washing, ironing, charging, processing.`,
        when: fmtWin(w), why: "The battery is expected to be full and the inverter cannot export the extra energy.", benefit: "Free energy that otherwise goes to waste.", tradeoff: "Only useful if tasks can be moved.", ifIgnored: "The surplus is curtailed (lost).", confidence: conf(0) });
    }
    // 4) Battery strategy
    if (sim.D.cap > 0) {
      const R = sim.rows.filter((r) => r.d <= 1);
      const lowest = R.reduce((m, r) => (r.soc != null && (m == null || r.soc < m.soc) ? r : m), null);
      const full = R.find((r) => r.soc != null && r.soc >= 99.5);
      const ev = R.filter((r) => r.h >= 18 && r.h <= 23 && r.d === 0);
      const evCrit = sum(ev.map((r) => r.dem.critical));
      recs.push({ kind: "info", prio: 3, title: "Battery plan", what: `${full ? `Battery expected full by ${hh(full.h)} ${dname(full.d)}. ` : "Battery is not expected to reach full charge. "}${lowest ? `Lowest level about ${Math.round(lowest.soc)}% at ${hh(lowest.h)} ${dname(lowest.d)}.` : ""} Keep at least ${Math.max(+c.battery.minSoc, evCrit > 0 ? Math.min(90, Math.round(+c.battery.minSoc + (evCrit / Math.max(sim.D.cap, 1e-9)) * 100)) : +c.battery.minSoc)}% for evening critical loads.`,
        when: "Charge from solar in the day; discharge in the evening", why: `Respects your minimum reserve (${c.battery.minSoc}%) and the battery's charge/discharge limits.`,
        benefit: "Longer battery life and power for critical loads at night.", tradeoff: "A higher reserve leaves less energy for non-essential use.", ifIgnored: "Deep discharges shorten battery life and can leave critical loads without power.", confidence: conf(0) });
    }
    // 5) Backup sources
    const s2 = summarise(sim, 0, 1);
    if (s2.genHours > 0) recs.push({ kind: "warn", prio: 2, title: `Generator likely needed for about ${s2.genHours} h`, what: `Plan fuel and staff for about ${s2.genHours} generator hours (≈${s2.fuel.toFixed(1)} L) over the next two days.`, when: windows(sim.rows.filter((r) => r.d <= 1 && r.genOn).map((r) => r.d * 24 + r.h)).map(fmtWin).join(", "), why: "Solar and battery cannot cover demand in these hours" + (c.grid.enabled ? " and the grid is unavailable or more expensive." : "."), benefit: "Keeps supply reliable.", tradeoff: `Fuel cost about ${money(s2.fuel * num(c.gens[0] && c.gens[0].price, 0))} and emissions of about ${s2.emis.toFixed(0)} kg CO₂.`, ifIgnored: "Those hours may have unmet demand.", confidence: conf(1) });
    if (s2.gridImport > 0.1 && c.grid.enabled) recs.push({ kind: "info", prio: 3, title: `Grid supplies about ${s2.gridImport.toFixed(1)} kWh over two days`, what: "Grid backup covers the hours solar and battery cannot.", when: windows(sim.rows.filter((r) => r.d <= 1 && r.grid2load + r.grid2bat > 0.01).map((r) => r.d * 24 + r.h)).map(fmtWin).join(", "), why: "Recommended only after solar and stored energy, considering tariff and your strategy.", benefit: "Reliable supply.", tradeoff: `Cost about ${money(sum(sim.rows.filter((r) => r.d <= 1).map((r) => (r.grid2load + r.grid2bat) * r.price)))}.`, ifIgnored: "Shortfalls in those hours.", confidence: conf(1) });
    // 6) Non-essential loads during shortages
    const neShort = sim.rows.filter((r) => r.d <= 1 && r.unmet > 0.01 && r.dem.nonessential > 0.01);
    if (neShort.length) recs.push({ kind: "action", prio: 2, title: "Avoid non-essential loads during shortage hours", what: "Switch off non-essential equipment in the hours shown.", when: windows(neShort.map((r) => r.d * 24 + r.h)).map(fmtWin).join(", "), why: "These hours are short of energy; non-essential use competes with important and critical loads.", benefit: `Up to ${sum(neShort.map((r) => r.dem.nonessential)).toFixed(1)} kWh freed for higher-priority loads.`, tradeoff: "Less comfort or convenience during those hours.", ifIgnored: "Higher-priority loads may be cut first by protection or low battery.", confidence: conf(1) });
    // 7) Inverter / surge
    const ls = loadStats(c, sim.rows[0] ? sim.rows[0].date : "2026-01-05");
    if (sim.D.invKw > 0 && ls.peak > sim.D.invKw && c.inverter.type !== "gridtied") recs.push({ kind: "warn", prio: 2, title: "Peak demand is above the inverter rating", what: `Peak demand ≈ ${ls.peak.toFixed(2)} kW vs inverter ${sim.D.invKw.toFixed(2)} kW. Stagger large loads.`, when: `Around ${hh(ls.peakHour)}`, why: "The inverter cannot deliver more than its rated power; excess demand trips or must come from grid/generator.", benefit: "Avoids overload trips.", tradeoff: "Some equipment must run at different times.", ifIgnored: "Overload shutdowns.", confidence: "High" });
    const surgeCap = sim.D.invKw * num(c.inverter.surge, 2);
    if (sim.D.invKw > 0 && ls.surge > surgeCap) recs.push({ kind: "warn", prio: 2, title: "Motor starting surge may exceed the inverter", what: `Estimated worst-case running + starting load ${ls.surge.toFixed(2)} kW vs about ${surgeCap.toFixed(2)} kW short-time inverter capability (assumed ${num(c.inverter.surge, 2)}× rating).`, when: "When pumps, compressors or motors start", why: "Motors draw several times their running power for a few seconds.", benefit: "Prevents nuisance trips.", tradeoff: "May need soft starters or staggered starts.", ifIgnored: "Inverter trips when motors start.", confidence: "Medium" });
    recs.sort((a, b) => a.prio - b.prio);
    return { recs, sim, quality: q };
  }

  /* ---------------- what-if ---------------- */
  function applyScenario(cfg, sc) {
    const c = normalise(cfg);
    if (num(sc.pvAdd, 0)) c.pv.kwp = Math.max(0, num(c.pv.kwp, 0) + +sc.pvAdd);
    if (num(sc.batAdd, 0)) { c.battery.kwh = Math.max(0, num(c.battery.kwh, 0) * Math.max(1, num(c.battery.units, 1)) + +sc.batAdd); c.battery.units = 1; if (num(c.battery.chargeKw, 0) > 0) c.battery.chargeKw = null; if (num(c.battery.dischargeKw, 0) > 0) c.battery.dischargeKw = null; if (c.inverter.type === "gridtied" && c.battery.kwh > 0) c.inverter.type = "hybrid"; }
    if (num(sc.invAdd, 0)) { const base = num(c.inverter.kw, 0) > 0 ? +c.inverter.kw * Math.max(1, num(c.inverter.units, 1)) : num(c.pv.kwp, 0); c.inverter.kw = base + +sc.invAdd; c.inverter.units = 1; }
    if (sc.addLoad && num(sc.addLoad.kw, 0) > 0) c.loads.push({ id: "what-if", name: sc.addLoad.name || "New load", qty: 1, w: +sc.addLoad.kw * 1000, pf: 0.85, from: num(sc.addLoad.from, 9) | 0, to: num(sc.addLoad.to, 15) | 0, hours: sc.addLoad.hours != null ? +sc.addLoad.hours : null, days: "all", surge: num(sc.addLoad.surge, 1), priority: sc.addLoad.priority || "flexible" });
    if (num(sc.genAdd, 0)) c.gens.push({ name: "Added generator", kw: +sc.genAdd, fuel: "diesel", price: num(sc.fuelPrice, num(c.gens[0] && c.gens[0].price, 0)), minLoad: 30 });
    if (num(sc.tariffMult, 0) && +sc.tariffMult !== 1) { c.grid.price = num(c.grid.price, 0) * +sc.tariffMult; c.grid.tou = (c.grid.tou || []).map((b) => Object.assign({}, b, { price: +b.price * +sc.tariffMult })); }
    if (num(sc.extendHours, 0)) c.loads.forEach((l) => { if (l.priority === "important" || l.priority === "flexible") { const f = num(l.from, 0) | 0, t = num(l.to, 0) | 0; if (span(f, t) < 24) { l.to = (t + +sc.extendHours) % 24; if (l.hours != null && l.hours !== "") l.hours = Math.min(24, +l.hours + +sc.extendHours); } } });
    if (sc.grid === "off") c.grid.enabled = false;
    return c;
  }
  function whatIf(cfg, wx, sc, opts = {}) {
    const base = simulate(cfg, wx, opts), alt = simulate(applyScenario(cfg, sc), wx, opts);
    return { base: summarise(base), alt: summarise(alt), baseSim: base, altSim: alt };
  }

  /* ---------------- sizing advisor ---------------- */
  function sizing(cfg, wx, opts = {}) {
    const c = normalise(cfg); const D = derived(c);
    const sim = simulate(c, wx, opts); const s = summarise(sim);
    const nDays = Math.max(1, new Set(sim.rows.map((r) => r.d)).size);
    const daily = s.demand / nDays, pvDaily = s.pvDC / nDays;
    const yieldPerKwp = num(c.pv.kwp, 0) > 0 ? pvDaily / c.pv.kwp : 0;
    const ls = loadStats(c, sim.rows[0] ? sim.rows[0].date : "2026-01-05");
    const night = sum(sim.rows.filter((r) => r.d === 0 && r.pvDC < 0.01).map((r) => r.demand));
    const nightCrit = sum(sim.rows.filter((r) => r.d === 0 && r.pvDC < 0.01).map((r) => r.dem.critical));
    const usable = Math.max(0, D.cap - D.Emin);
    const out = [];
    const peakKva = ls.peak / Math.max(0.5, ls.connected > 0 ? ls.connected / Math.max(ls.connectedKva, 1e-9) : 0.9);
    out.push({ part: "Inverter", status: D.invKw >= ls.peak * 1.1 ? "ok" : D.invKw >= ls.peak ? "tight" : "short", detail: `Rating ${D.invKw.toFixed(2)} kW${num(c.inverter.kva, 0) ? ` / ${(+c.inverter.kva * Math.max(1, num(c.inverter.units, 1))).toFixed(2)} kVA` : ""} vs estimated peak ${ls.peak.toFixed(2)} kW (≈${peakKva.toFixed(2)} kVA) and worst-case starting load ${ls.surge.toFixed(2)} kW.`, suggest: D.invKw >= ls.peak * 1.1 ? "Adequate for the modelled loads." : `Indicative: at least ${Math.ceil(ls.peak * 1.25 * 2) / 2} kW continuous, with surge capability above ${ls.surge.toFixed(1)} kW.` });
    if (c.inverter.type !== "gridtied") out.push({ part: "Battery", status: usable >= night ? "ok" : usable >= nightCrit ? "tight" : "short", detail: `Usable ${usable.toFixed(1)} kWh (above ${c.battery.minSoc}% reserve) vs about ${night.toFixed(1)} kWh needed when there is no sun (critical: ${nightCrit.toFixed(1)} kWh).`, suggest: usable >= night ? "Covers the night-time demand modelled." : `Indicative: about ${Math.ceil((night / Math.max(0.05, 1 - c.battery.minSoc / 100)) / D.etaB / D.etaB)} kWh nominal to cover night demand${night > nightCrit ? `, or ${Math.ceil((nightCrit / Math.max(0.05, 1 - c.battery.minSoc / 100)) / D.etaB / D.etaB)} kWh for critical loads only` : ""}.` });
    const needPv = yieldPerKwp > 0 ? (daily / (D.eff * (D.cap > 0 ? D.etaB * D.etaB * 0.6 + 0.4 : 1))) / yieldPerKwp : 0;
    out.push({ part: "PV array", status: !yieldPerKwp ? "short" : c.pv.kwp >= needPv * 1.1 ? "ok" : c.pv.kwp >= needPv * 0.9 ? "tight" : "short", detail: `${num(c.pv.kwp, 0).toFixed(2)} kWp produces about ${pvDaily.toFixed(1)} kWh/day (DC) in this period vs about ${daily.toFixed(1)} kWh/day demand.`, suggest: yieldPerKwp ? (c.pv.kwp >= needPv * 1.1 ? "Enough energy on average in this period." : `Indicative: about ${(Math.ceil(needPv * 1.15 * 2) / 2).toFixed(1)} kWp for this period's weather.`) : "Enter the PV size and a location." });
    if (s.unmet > 0.01) out.push({ part: "Backup", status: "short", detail: `${s.unmet.toFixed(1)} kWh unmet over ${nDays} day(s) (critical ${s.unmetCritical.toFixed(1)} kWh).`, suggest: c.grid.enabled || c.gens.length ? "Check grid/generator availability and capacity in the shortage hours." : "Consider a backup source or more storage for poor-solar days." });
    return { items: out, ls, s, daily, pvDaily, yieldPerKwp, note: "Preliminary sizing guidance only — not a substitute for a detailed electrical design by a qualified engineer." };
  }

  /* ---------------- resilience / outage planning ---------------- */
  function resilience(cfg, wx, o = {}) {
    const c = normalise(cfg);
    const startSoc = o.startSoc != null ? o.startSoc : c.battery.startSoc;
    const opts = { startSoc, pvScale: o.solarFactor != null ? o.solarFactor : 1, genOff: !o.genOn, gridOff: true, criticalOnly: true, strategy: "self" };
    const sim = simulate(c, wx, opts);
    const startAbs = o.startHour || 0;
    let hours = 0;
    for (const r of sim.rows) { const abs = r.d * 24 + r.h; if (abs < startAbs) continue; if (r.unmetPri.critical > 1e-3) break; hours++; }
    const want = o.backupHours || 12;
    const critKw = sum(sim.rows.slice(startAbs, startAbs + want).map((r) => r.dem.critical)) / Math.max(1, Math.min(want, sim.rows.length - startAbs));
    const D = sim.D;
    const needE = critKw * want / D.eff / D.etaB;
    const reserveSoc = D.cap > 0 ? clamp(Math.ceil(((needE + D.Emin) / D.cap) * 100), 0, 100) : null;
    return { hours, limited: hours >= sim.rows.length - startAbs, critKw, reserveSoc, sim, want };
  }

  /* ---------------- meter history (CSV) ---------------- */
  function parseCSV(text) {
    const lines = String(text || "").replace(/\r/g, "").split("\n").filter((l) => l.trim());
    if (lines.length < 2) return { error: "The file needs a header row and at least one data row." };
    const sep = (lines[0].match(/;/g) || []).length > (lines[0].match(/,/g) || []).length ? ";" : ",";
    const head = lines[0].split(sep).map((h) => h.trim().toLowerCase().replace(/^"|"$/g, ""));
    const ti = head.findIndex((h) => /time|date|stamp/.test(h));
    const li = head.findIndex((h) => /load|consum|demand|import|usage|kwh/.test(h) && !/pv|solar|gen/.test(h));
    const pi = head.findIndex((h) => /pv|solar|generation|yield/.test(h));
    if (ti < 0 || (li < 0 && pi < 0)) return { error: "Columns not recognised. Use a header like: timestamp, consumption_kwh, pv_kwh" };
    const recs = []; let bad = 0;
    for (let i = 1; i < lines.length; i++) {
      const cells = lines[i].split(sep).map((x) => x.trim().replace(/^"|"$/g, ""));
      const t = Date.parse(cells[ti].replace(" ", "T"));
      const kwh = li >= 0 ? parseFloat(cells[li]) : NaN, pv = pi >= 0 ? parseFloat(cells[pi]) : NaN;
      if (!isFinite(t) || (!isFinite(kwh) && !isFinite(pv)) || kwh < 0 || pv < 0) { bad++; continue; }
      recs.push({ t, kwh: isFinite(kwh) ? kwh : null, pv: isFinite(pv) ? pv : null, local: cells[ti] });
    }
    if (!recs.length) return { error: "No valid rows found." };
    recs.sort((a, b) => a.t - b.t);
    // hourly buckets keyed by local "YYYY-MM-DDTHH" taken from the text (keeps the site's local time)
    const hourly = {};
    recs.forEach((r) => {
      const s = r.local.replace(" ", "T"); const key = s.slice(0, 13);
      if (!/^\d{4}-\d{2}-\d{2}T\d{2}$/.test(key)) return;
      const b = hourly[key] || (hourly[key] = { kwh: 0, pv: 0, nk: 0, np: 0 });
      if (r.kwh != null) { b.kwh += r.kwh; b.nk++; } if (r.pv != null) { b.pv += r.pv; b.np++; }
    });
    return { hourly, rows: recs.length, bad, first: recs[0].local, last: recs[recs.length - 1].local, lastT: recs[recs.length - 1].t, hasLoad: li >= 0, hasPv: pi >= 0 };
  }
  function learnProfile(parsed, nowMs) {
    const days = {}; const wd = Array.from({ length: 24 }, () => []), we = Array.from({ length: 24 }, () => []);
    Object.entries(parsed.hourly).forEach(([k, b]) => {
      if (!b.nk) return;
      const date = k.slice(0, 10), h = +k.slice(11, 13);
      (days[date] || (days[date] = Array(24).fill(null)))[h] = b.kwh;
    });
    const complete = Object.entries(days).filter(([, a]) => a.filter((v) => v != null).length >= 20);
    complete.forEach(([date, a]) => { const w = weekday(date); a.forEach((v, h) => { if (v != null) ((w === 0 || w === 6) ? we : wd)[h].push(v); }); });
    const avg = (arr) => arr.map((x) => (x.length ? sum(x) / x.length : null));
    let pWd = avg(wd), pWe = avg(we);
    if (pWe.every((v) => v == null)) pWe = pWd; if (pWd.every((v) => v == null)) pWd = pWe;
    const totals = complete.map(([date, a]) => ({ date, kwh: sum(a.filter((v) => v != null)), hours: a }));
    const mean = totals.length ? sum(totals.map((t) => t.kwh)) / totals.length : 0;
    const sd = totals.length > 1 ? Math.sqrt(sum(totals.map((t) => (t.kwh - mean) ** 2)) / (totals.length - 1)) : 0;
    const anomalies = sd > 0 ? totals.filter((t) => Math.abs(t.kwh - mean) > 2.5 * sd).map((t) => {
      const prof = (weekday(t.date) % 6 === 0 ? pWe : pWd);
      const diffs = t.hours.map((v, h) => ({ h, d: v != null && prof[h] != null ? v - prof[h] : 0 })).sort((a, b) => Math.abs(b.d) - Math.abs(a.d)).slice(0, 3);
      return { date: t.date, kwh: t.kwh, mean, dir: t.kwh > mean ? "high" : "low", topHours: diffs };
    }) : [];
    const ageDays = nowMs && parsed.lastT ? Math.floor((nowMs - parsed.lastT) / 864e5) : 0;
    return { wd: pWd, we: pWe, days: complete.length, mean, sd, anomalies, ageDays, stale: ageDays > 3 };
  }
  /* compare measured PV with expected PV computed from archived weather for the same dates */
  function pvPerformance(cfg, parsed, wxPast) {
    const c = normalise(cfg); const out = [];
    (wxPast.days || []).forEach((day, di) => {
      let exp = 0, meas = 0, n = 0;
      for (let h = 0; h < 24; h++) {
        const b = parsed.hourly[`${day.date}T${hh(h).slice(0, 2)}`];
        const e = pvHour(c, day, h, di).dc * derived(c).eff;
        if (b && b.np) { meas += b.pv; exp += e; n++; }
      }
      if (n >= 10 && exp > 0.05 * num(c.pv.kwp, 0)) out.push({ date: day.date, expected: exp, measured: meas, ratio: meas / exp });
    });
    const alerts = []; let run = [];
    out.forEach((d) => { if (d.ratio < 0.8) run.push(d); else { if (run.length >= 3) alerts.push(run.slice()); run = []; } });
    if (run.length >= 3) alerts.push(run.slice());
    const median = out.length ? out.map((d) => d.ratio).sort((a, b) => a - b)[Math.floor(out.length / 2)] : null;
    return { daily: out, alerts, median };
  }

  /* ---------------- carbon ---------------- */
  function carbon(sim, cfg) {
    const c = normalise(cfg); const s = summarise(sim);
    const solarUsed = sum(sim.rows.map((r) => r.pv2load + r.batSolar)) + s.export;
    const g = c.gens[0] || { kw: Math.max(1, s.peakDemand * 1.25), fuel: "diesel", a: FUEL_A, b: FUEL_B };
    const avgP = Math.max(0.3 * g.kw, Math.min(g.kw, s.peakDemand * 0.6 || g.kw * 0.5));
    const lPerKwh = fuelLph(g, avgP) / avgP;
    const vsDiesel = solarUsed * lPerKwh * (CO2[g.fuel] || CO2.diesel);
    const vsGrid = c.emis.gridEF != null && c.emis.gridEF !== "" ? solarUsed * +c.emis.gridEF : null;
    return { solarUsed, lPerKwh, vsDiesel, vsGrid, actual: s.emis, fuel: s.fuel };
  }

  return { STRATEGIES, PRI, normalise, derived, sunAt, poa, erbs, climatologyDay, roughDay, fromOpenMeteo, pvHour, loadHourKw, demandHour, loadStats, gridPrice,
    simulate, summarise, check, compareStrategies, objective, dataQuality, bandFrac, advise, optimiseShifts, bestWindow, applyScenario, whatIf, sizing, resilience,
    parseCSV, learnProfile, pvPerformance, carbon, windows, fmtWin, hh, addDays, doy, span, fuelLph, CO2 };
});
