/* IntelliGrid engine tests — run with:  node tests/intelligrid.test.js
   Covers the 10 validation scenarios of the implementation brief, hand-checked
   engineering examples, energy conservation and power limits on every simulation. */
"use strict";
const assert = require("assert");
const E = require("../js/intelligrid-engine.js");

let passed = 0, failed = 0;
function test(name, fn) {
  try { fn(); passed++; console.log("  ✓ " + name); }
  catch (e) { failed++; console.log("  ✗ " + name + "\n      " + (e && e.message)); }
}
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg || ""} expected ${b} ± ${tol}, got ${a}`);
const sum = (a) => a.reduce((s, x) => s + x, 0);

/* Site: Arua, Uganda (approx.) */
const SITE = { lat: 3.02, lon: 30.91, tz: 3, name: "Arua" };
const H_GOOD = Array(12).fill(5.6), H_POOR = Array(12).fill(1.5), T = Array(12).fill(26);
function wxDays(n, H, start = "2026-03-02") {
  return { days: Array.from({ length: n }, (_, i) => E.climatologyDay(E.addDays(start, i), SITE.lat, SITE.lon, SITE.tz, H, T)) };
}
function base(extra) {
  return Object.assign({ site: SITE, pv: { kwp: 3, tilt: 10, azimuth: 180, losses: 14 }, inverter: { type: "offgrid", kw: 3, eff: 96 },
    battery: { kwh: 0 }, gens: [], grid: { enabled: false }, loads: [], strategy: "self" }, extra);
}
function mustBalance(sim) {
  const c = E.check(sim);
  assert.ok(c.ok, "energy balance/limits failed: residual " + c.worstResidual + " " + c.issues.slice(0, 3).join("; "));
  return c;
}

console.log("\nHand-checked engineering examples");
test("PV at STC-equivalent conditions gives rated DC power (1 kWp → 1.000 kW)", () => {
  const day = { date: "2026-03-21", ghi: Array(24).fill(1000), dif: Array(24).fill(1000), temp: Array(24).fill(25 - 1000 * 25 / 800) };
  const c = E.normalise({ site: { lat: 0, lon: 0, tz: 0 }, pv: { kwp: 1, tilt: 0, azimuth: 180, losses: 0, shading: 0, degr: 0 } });
  const p = E.pvHour(c, day, 12, 0);
  near(p.poa, 1000, 1e-6, "POA on horizontal = GHI"); near(p.dc, 1.0, 1e-6, "DC power");
});
test("Temperature derating: cell 25 °C hotter → −10% with −0.4 %/°C", () => {
  const day = { date: "2026-03-21", ghi: Array(24).fill(1000), dif: Array(24).fill(1000), temp: Array(24).fill(25 - 1000 * 25 / 800 + 25) };
  const c = E.normalise({ site: { lat: 0, lon: 0, tz: 0 }, pv: { kwp: 1, tilt: 0, losses: 0, degr: 0, tempCoeff: -0.4 } });
  near(E.pvHour(c, day, 12, 0).dc, 0.9, 1e-6);
});
test("Climatology day reproduces the monthly daily irradiation (sum of hours = H)", () => {
  const d = E.climatologyDay("2026-06-15", 3.02, 30.91, 3, Array(12).fill(5.2), T);
  near(sum(d.ghi) / 1000, 5.2, 1e-9); assert.ok(d.ghi[2] === 0 && d.ghi[22] === 0, "night is zero");
  const peakH = d.ghi.indexOf(Math.max(...d.ghi)); assert.ok(peakH >= 11 && peakH <= 13, "solar noon near 12–13 local, got " + peakH);
});
test("Generator fuel curve: 10 kW unit at 5 kW → 2.0715 L/h", () => { near(E.fuelLph({ kw: 10, a: 0.08415, b: 0.246 }, 5), 2.0715, 1e-9); });
test("Battery round-trip efficiency 81% → 1 kWh in stores 0.9 kWh, gives back 0.81 kWh", () => {
  const c = base({ pv: { kwp: 0 }, battery: { kwh: 10, rte: 81, minSoc: 0, startSoc: 0 } });
  const D = E.derived(E.normalise(c)); near(D.etaB, 0.9, 1e-12); near(D.etaB * D.etaB, 0.81, 1e-12);
});
test("Open-Meteo hour stamps: radiation at 13:00 belongs to the 12:00–13:00 slot", () => {
  const time = [], sw = [], df = [], t2 = [], cc = [];
  for (let d = 0; d < 2; d++) for (let h = 0; h < 24; h++) { time.push(`2026-03-0${2 + d}T${String(h).padStart(2, "0")}:00`); sw.push(h === 13 ? 900 : 0); df.push(0); t2.push(25); cc.push(10); }
  const w = E.fromOpenMeteo({ utc_offset_seconds: 10800, hourly: { time, shortwave_radiation: sw, diffuse_radiation: df, temperature_2m: t2, cloud_cover: cc } });
  assert.strictEqual(w.tz, 3); assert.strictEqual(w.days[0].ghi[12], 900); assert.strictEqual(w.days[0].ghi[13], 0);
});

console.log("\nValidation scenarios (brief §16)");
test("1. PV-only system with daytime loads", () => {
  const cfg = base({ loads: [{ name: "Shop equipment", qty: 1, w: 800, from: 9, to: 17, priority: "important" }] });
  const sim = E.simulate(cfg, wxDays(2, H_GOOD)); mustBalance(sim);
  const s = E.summarise(sim);
  assert.ok(s.pvDC > 0 && s.served > 0, "PV serves load");
  sim.rows.forEach((r) => assert.ok(r.pv2load <= r.demand + 1e-9));
  assert.ok(sim.rows.filter((r) => r.h >= 0 && r.h < 6).every((r) => r.demand === 0 && r.unmet === 0), "no night demand");
});
test("2. PV plus battery with overnight demand", () => {
  const cfg = base({ battery: { kwh: 10, minSoc: 20, startSoc: 50 }, loads: [{ name: "Lights & fridge", qty: 1, w: 300, from: 18, to: 6, priority: "critical" }] });
  const sim = E.simulate(cfg, wxDays(3, H_GOOD)); mustBalance(sim);
  const night = sim.rows.filter((r) => r.h >= 19 || r.h < 5);
  assert.ok(sum(night.map((r) => r.bat2load)) > 0, "battery supplies the night");
  sim.rows.forEach((r) => assert.ok(r.soc >= 20 - 1e-6, "never below reserve when started above it"));
  assert.ok(E.summarise(sim).unmet < 1e-6, "10 kWh battery covers 3.6 kWh night");
});
test("3. PV, battery and grid with time-of-use tariffs", () => {
  const cfg = base({ inverter: { type: "hybrid", kw: 5 }, battery: { kwh: 10, minSoc: 20, startSoc: 40 },
    grid: { enabled: true, price: 400, tou: [{ from: 18, to: 23, price: 1200 }], gridCharge: true },
    loads: [{ name: "Base load", qty: 1, w: 600, from: 0, to: 0, priority: "important" }, { name: "Evening", qty: 1, w: 1500, from: 18, to: 23, priority: "important" }], strategy: "cost", reserveTarget: 60 });
  const wx = wxDays(2, H_GOOD);
  const cost = E.simulate(cfg, wx); mustBalance(cost);
  const self = E.simulate(cfg, wx, { strategy: "self" }); mustBalance(self);
  assert.ok(E.summarise(cost).cost <= E.summarise(self).cost + 1e-6, "cost strategy is not more expensive");
  const peak = cost.rows.filter((r) => r.h >= 18 && r.h < 23);
  assert.ok(sum(peak.map((r) => r.bat2load)) > 0, "battery used in the expensive peak");
  E.compareStrategies(cfg, wx).forEach((x) => assert.ok(isFinite(x.s.cost)));
});
test("4. PV, battery and generator on a low-solar day", () => {
  const cfg = base({ battery: { kwh: 5, minSoc: 30, startSoc: 35 }, gens: [{ name: "Diesel", kw: 5, price: 5000, minLoad: 30 }],
    loads: [{ name: "Clinic", qty: 1, w: 1200, from: 0, to: 0, priority: "critical" }] });
  const sim = E.simulate(cfg, wxDays(1, H_POOR)); mustBalance(sim);
  const s = E.summarise(sim);
  assert.ok(s.genHours > 0, "generator runs"); near(s.unmet, 0, 1e-6, "generator covers 1.2 kW");
  sim.rows.filter((r) => r.genOn).forEach((r) => { assert.ok(r.genKw >= 5 * 0.3 - 1e-9 && r.genKw <= 5 + 1e-9, "min stable load and rating respected"); near(r.fuel, E.fuelLph({ kw: 5, a: 0.08415, b: 0.246 }, r.genKw), 1e-9); });
});
test("5. Off-grid system with critical and flexible loads — flexible shed first", () => {
  const cfg = base({ pv: { kwp: 1 }, battery: { kwh: 2, minSoc: 20, startSoc: 25 },
    loads: [{ name: "Vaccine fridge", qty: 1, w: 150, from: 0, to: 0, priority: "critical" }, { name: "Water pump", qty: 1, w: 750, from: 19, to: 22, priority: "flexible" }] });
  const sim = E.simulate(cfg, wxDays(2, H_GOOD)); mustBalance(sim);
  sim.rows.forEach((r) => { if (r.unmet > 1e-9 && r.unmet <= r.dem.flexible + 1e-9) near(r.unmetPri.critical, 0, 1e-9, "critical protected"); });
  assert.ok(E.summarise(sim).unmet > 0, "evening pump cannot be fully served");
  const adv = E.advise(cfg, wxDays(2, H_GOOD));
  const shift = adv.recs.find((x) => x.shift && x.shift.name === "Water pump");
  assert.ok(shift, "advisor proposes moving the pump"); assert.ok(shift.shift.newFrom >= 8 && shift.shift.newFrom <= 14, "into solar hours, got " + shift.shift.newFrom);
  assert.ok(shift.shift.dUnmet > 0, "benefit computed by re-simulation");
  ["what", "when", "why", "benefit", "tradeoff", "ifIgnored", "confidence"].forEach((k) => assert.ok(shift[k], "recommendation has " + k));
});
test("6. Inverter power limit lower than PV peak (clipping)", () => {
  const cfg = base({ pv: { kwp: 10 }, inverter: { type: "offgrid", kw: 3 }, loads: [{ name: "Big load", qty: 1, w: 8000, from: 10, to: 14, priority: "important" }] });
  const sim = E.simulate(cfg, wxDays(1, H_GOOD)); mustBalance(sim);
  sim.rows.forEach((r) => assert.ok(r.pv2load + r.bat2load <= 3 + 1e-9, "AC output ≤ 3 kW"));
  assert.ok(sim.rows.some((r) => r.curtail > 0.1 && r.unmet > 0.1), "PV clipped while demand unmet → shows inverter bottleneck");
});
test("7a. Battery at minimum reserve — no discharge below reserve", () => {
  const cfg = base({ pv: { kwp: 0 }, battery: { kwh: 10, minSoc: 30, startSoc: 30 }, loads: [{ name: "Night", qty: 1, w: 500, from: 0, to: 0, priority: "important" }] });
  const sim = E.simulate(cfg, wxDays(1, H_GOOD)); mustBalance(sim);
  sim.rows.forEach((r) => { near(r.bat2load, 0, 1e-12); near(r.soc, 30, 1e-9); });
  near(E.summarise(sim).unmet, 12, 1e-9, "all demand unmet and reported");
});
test("7b. Battery at full charge — surplus is curtailed, not created", () => {
  const cfg = base({ battery: { kwh: 5, minSoc: 20, startSoc: 100 }, loads: [{ name: "Small", qty: 1, w: 100, from: 0, to: 0, priority: "important" }] });
  const sim = E.simulate(cfg, wxDays(1, H_GOOD)); mustBalance(sim);
  sim.rows.forEach((r) => assert.ok(r.soc <= 100 + 1e-9));
  assert.ok(E.summarise(sim).curtail > 1, "surplus curtailed");
});
test("8. Load demand exceeding all available supply", () => {
  const cfg = base({ inverter: { type: "hybrid", kw: 5 }, battery: { kwh: 5, startSoc: 60 }, grid: { enabled: true, price: 500, importKw: 10 }, gens: [{ kw: 5, price: 5000 }],
    loads: [{ name: "Factory", qty: 1, w: 40000, from: 0, to: 0, priority: "important" }] });
  const sim = E.simulate(cfg, wxDays(1, H_GOOD)); mustBalance(sim);
  sim.rows.forEach((r) => { assert.ok(r.grid2load <= 10 + 1e-9); assert.ok(r.gen2load <= 5 + 1e-9); assert.ok(r.unmet > 20, "unmet shown"); });
});
test("9. Grid outage during peak demand", () => {
  const cfg = base({ inverter: { type: "hybrid", kw: 5 }, battery: { kwh: 10, minSoc: 20, startSoc: 80 }, grid: { enabled: true, price: 500, outFrom: 18, outTo: 22 },
    loads: [{ name: "Evening peak", qty: 1, w: 2500, from: 17, to: 23, priority: "important" }, { name: "Alarm", qty: 1, w: 50, from: 0, to: 0, priority: "critical" }] });
  const sim = E.simulate(cfg, wxDays(1, H_GOOD)); mustBalance(sim);
  sim.rows.filter((r) => r.h >= 18 && r.h < 22).forEach((r) => { near(r.grid2load, 0, 1e-12, "no grid in outage"); assert.ok(!r.gridOn); });
  assert.ok(sum(sim.rows.filter((r) => r.h >= 18 && r.h < 22).map((r) => r.bat2load)) > 0, "battery rides through");
  const res = E.resilience(cfg, wxDays(2, H_POOR), { startHour: 18, solarFactor: 0.3, genOn: false, startSoc: 80, backupHours: 12 });
  assert.ok(res.hours > 0 && res.reserveSoc >= 20, "outage planning returns hours and reserve");
});
test("10. Missing weather, stale meter data and incomplete inputs", () => {
  const rough = { days: [E.roughDay("2026-03-02", SITE.lat, SITE.lon, SITE.tz)] };
  const cfg = { site: SITE, pv: { kwp: 2 }, inverter: { type: "offgrid" }, battery: { kwh: 5 }, loads: [{ name: "Lights", w: 100, from: 18, to: 23 }] };
  const sim = E.simulate(cfg, rough); mustBalance(sim);
  const q = E.dataQuality(cfg, rough, null);
  assert.ok(q.level !== "High", "confidence reduced"); assert.ok(q.missing.some((m) => /Weather/.test(m[0])) && q.missing.some((m) => /Inverter/.test(m[0])));
  assert.strictEqual(E.bandFrac("rough", 0), 0.5);
  const empty = E.simulate({ site: SITE }, { days: [] }); assert.strictEqual(empty.rows.length, 0);
  const csv = "timestamp,consumption_kwh\n" + Array.from({ length: 24 * 8 }, (_, i) => `2026-01-${String(1 + Math.floor(i / 24)).padStart(2, "0")} ${String(i % 24).padStart(2, "0")}:00,${(i % 24 > 17 ? 1.2 : 0.4).toFixed(2)}`).join("\n");
  const p = E.parseCSV(csv); assert.ok(!p.error, p.error);
  const prof = E.learnProfile(p, Date.parse("2026-03-01T00:00:00Z"));
  assert.ok(prof.stale && prof.ageDays > 3, "stale meter data detected"); assert.ok(prof.days >= 7);
  assert.ok(E.parseCSV("a,b\n1,2").error, "bad columns rejected");
  const w = E.fromOpenMeteo({ hourly: { time: ["2026-03-02T00:00"], shortwave_radiation: [null] } }); assert.strictEqual(w.days.length, 0, "incomplete weather day dropped");
});

console.log("\nAdvanced tools");
test("What-if: adding PV and battery reduces unmet demand", () => {
  const cfg = base({ pv: { kwp: 1 }, battery: { kwh: 2, startSoc: 50 }, loads: [{ name: "Load", qty: 1, w: 400, from: 0, to: 0, priority: "important" }] });
  const r = E.whatIf(cfg, wxDays(3, H_GOOD), { pvAdd: 2, batAdd: 8 });
  assert.ok(r.alt.unmet < r.base.unmet); mustBalance(r.altSim);
});
test("What-if: adding a 5 kW pump increases demand by its energy", () => {
  const cfg = base({ pv: { kwp: 6 }, inverter: { type: "offgrid", kw: 8 }, loads: [] });
  const r = E.whatIf(cfg, wxDays(1, H_GOOD), { addLoad: { name: "Pump", kw: 5, from: 10, to: 13 } });
  near(r.alt.demand - r.base.demand, 15, 1e-9);
});
test("Sizing advisor flags an undersized inverter and battery", () => {
  const cfg = base({ inverter: { type: "offgrid", kw: 1 }, battery: { kwh: 1 }, loads: [{ name: "Fridge", qty: 1, w: 1500, from: 0, to: 0, surge: 3, priority: "critical" }] });
  const s = E.sizing(cfg, wxDays(1, H_GOOD));
  assert.strictEqual(s.items.find((i) => i.part === "Inverter").status, "short"); assert.strictEqual(s.items.find((i) => i.part === "Battery").status, "short");
});
test("Load statistics: duty cycle and diversity (fridge 10 h in a 24 h window)", () => {
  const c = E.normalise({ loads: [{ name: "Fridge", qty: 1, w: 120, from: 0, to: 0, hours: 10, priority: "critical" }, { name: "TV", qty: 2, w: 100, from: 19, to: 22, priority: "nonessential" }] });
  const s = E.loadStats(c, "2026-03-02");
  near(s.energy, 0.12 * 10 + 0.2 * 3, 1e-9); near(s.connected, 0.32, 1e-12); near(s.peak, 0.05 + 0.2, 1e-9);
});
test("Meter anomaly detection flags an unusual day", () => {
  let csv = "time,load_kwh\n";
  for (let d = 1; d <= 14; d++) for (let h = 0; h < 24; h++) csv += `2026-02-${String(d).padStart(2, "0")} ${String(h).padStart(2, "0")}:00,${(d === 10 && h === 20 ? 9 : 0.5).toFixed(2)}\n`;
  const prof = E.learnProfile(E.parseCSV(csv), Date.parse("2026-02-15T00:00:00Z"));
  assert.ok(prof.anomalies.some((a) => a.date === "2026-02-10" && a.dir === "high" && a.topHours[0].h === 20));
});
test("PV underperformance: persistent low ratio raises an investigation alert", () => {
  const cfg = base({ pv: { kwp: 3 } });
  const past = wxDays(5, H_GOOD, "2026-02-01");
  const c = E.normalise(cfg); const D = E.derived(c);
  let csv = "timestamp,pv_kwh\n";
  past.days.forEach((day, di) => { for (let h = 0; h < 24; h++) csv += `${day.date} ${String(h).padStart(2, "0")}:00,${(E.pvHour(c, day, h, di).dc * D.eff * 0.6).toFixed(4)}\n`; });
  const r = E.pvPerformance(cfg, E.parseCSV(csv), past);
  assert.ok(r.alerts.length === 1 && r.median < 0.65);
});
test("Carbon estimate uses transparent factors", () => {
  const cfg = base({ battery: { kwh: 5 }, loads: [{ name: "L", qty: 1, w: 300, from: 0, to: 0 }], emis: { gridEF: 0.5 } });
  const sim = E.simulate(cfg, wxDays(1, H_GOOD)); const co = E.carbon(sim, cfg);
  assert.ok(co.vsDiesel > 0 && co.vsGrid > 0); near(co.vsGrid, co.solarUsed * 0.5, 1e-9);
});
test("All four strategies balance energy on a mixed system", () => {
  const cfg = base({ inverter: { type: "hybrid", kw: 4 }, battery: { kwh: 8, startSoc: 50 }, grid: { enabled: true, price: 600, tou: [{ from: 18, to: 22, price: 1000 }], exportAllowed: true, exportPrice: 200, exportKw: 2, outFrom: 20, outTo: 21 }, gens: [{ kw: 4, price: 5200 }],
    loads: [{ name: "a", w: 700, from: 0, to: 0, priority: "critical" }, { name: "b", w: 1500, from: 8, to: 12, priority: "flexible" }, { name: "c", w: 900, from: 18, to: 23, priority: "nonessential" }] });
  Object.keys(E.STRATEGIES).forEach((k) => mustBalance(E.simulate(cfg, wxDays(3, H_POOR), { strategy: k })));
});

console.log(`\n${passed} passed, ${failed} failed\n`);
process.exit(failed ? 1 : 0);
