/* ==========================================================
   ERIFUSION LAB (EF) — Virtual Energy Meter (energy.html#meter)
   A simulated prepaid smart meter: switch appliances on and off,
   watch power, kWh, credit and cost change live, add rooftop
   solar, buy units with a token, and see the breaker trip on
   overload. Everything runs in the browser; numbers are indicative.
   ========================================================== */
(() => {
  "use strict";
  const host = document.getElementById("energyMeter");
  if (!host) return;
  const EF = window.EF || {};
  const el = (id) => document.getElementById(id);
  const fmt = (n, d = 1) => (isFinite(n) ? Number(n).toLocaleString(undefined, { minimumFractionDigits: d, maximumFractionDigits: d }) : "–");
  const pad = (n) => String(Math.floor(n)).padStart(2, "0");

  /* use: power | cooking | transport · duty: share of time a thermostat / compressor is on */
  const APPS = [
    { id: "lights", n: "LED lights (10)", ic: "fa-lightbulb", w: 80, use: "power" },
    { id: "tv", n: "TV & decoder", ic: "fa-tv", w: 90, use: "power" },
    { id: "fridge", n: "Fridge", ic: "fa-snowflake", w: 150, use: "power", duty: 0.4, on: true },
    { id: "fan", n: "Fan", ic: "fa-fan", w: 60, use: "power" },
    { id: "laptop", n: "Laptop & phones", ic: "fa-laptop", w: 70, use: "power" },
    { id: "router", n: "Wi-Fi router", ic: "fa-wifi", w: 12, use: "power", on: true },
    { id: "pump", n: "Water pump", ic: "fa-faucet-drip", w: 750, use: "power" },
    { id: "iron", n: "Electric iron", ic: "fa-shirt", w: 1000, use: "power", duty: 0.6 },
    { id: "ac", n: "Air conditioner", ic: "fa-wind", w: 1200, use: "power", duty: 0.7 },
    { id: "heater", n: "Water heater", ic: "fa-shower", w: 3000, use: "power", duty: 0.5 },
    { id: "kettle", n: "Electric kettle", ic: "fa-mug-hot", w: 2000, use: "cooking" },
    { id: "epc", n: "Electric pressure cooker", ic: "fa-kitchen-set", w: 900, use: "cooking", duty: 0.35 },
    { id: "induction", n: "Induction hob", ic: "fa-fire-burner", w: 1800, use: "cooking", duty: 0.7 },
    { id: "eboda", n: "E-boda charger", ic: "fa-motorcycle", w: 1000, use: "transport", battery: 3 },
    { id: "ev", n: "Electric car charger", ic: "fa-charging-station", w: 3600, use: "transport", battery: 40 }
  ];
  const USES = { power: ["Power", "fa-plug"], cooking: ["Cooking", "fa-fire-burner"], transport: ["Transport", "fa-motorcycle"] };
  const BREAKERS = [[16, "16 A"], [20, "20 A"], [32, "32 A"], [40, "40 A"]];
  const VOLTS = 240, GRID_CO2 = 0.5, HISTORY = 120;

  host.innerHTML = `
  <div class="mtr">
    <div class="mtr-device" aria-label="Virtual prepaid energy meter">
      <div class="mtr-top"><span class="mtr-brand">EF<b>METER</b> <small>prepaid · single-phase</small></span><span class="mtr-pulse" id="mPulse" title="Pulse LED — blinks faster as you use more power"></span></div>
      <div class="mtr-lcd" aria-live="polite">
        <div class="mtr-lcd-main"><b id="mKw">0.000</b><span>kW</span></div>
        <div class="mtr-lcd-row"><span>Credit</span><b id="mCredit">–</b></div>
        <div class="mtr-lcd-row"><span>Total import</span><b id="mReg">–</b></div>
        <div class="mtr-lcd-row"><span>Time</span><b id="mClock">–</b></div>
        <div class="mtr-lcd-msg" id="mMsg"></div>
      </div>
      <div class="mtr-relay"><span id="mRelay" class="on"><i class="fa-solid fa-power-off"></i> Supply ON</span><span id="mSource"></span></div>
      <div class="mtr-buy">
        <label for="mAmt">Buy units ($)</label>
        <div><input type="number" id="mAmt" min="1" max="500" step="1" value="5" /><button type="button" class="btn btn-primary btn-sm" id="mBuy"><i class="fa-solid fa-bolt"></i> Buy</button></div>
        <p class="mtr-token" id="mToken"></p>
      </div>
      <button type="button" class="btn btn-ghost btn-sm mtr-reset" id="mReset" hidden><i class="fa-solid fa-rotate-left"></i> Reset breaker</button>
    </div>

    <div class="mtr-panel">
      <div class="mtr-set">
        <div class="lf"><label for="mSpeed">Clock speed</label><select id="mSpeed"><option value="1">Real time</option><option value="60" selected>1 minute per second</option><option value="600">10 minutes per second</option><option value="3600">1 hour per second</option></select></div>
        <div class="lf"><label for="mJump">Jump to</label><select id="mJump"><option value="">Choose a time…</option><option value="390">Morning 06:30</option><option value="720">Midday 12:00 (solar peak)</option><option value="1140">Evening 19:00 (peak demand)</option><option value="1380">Night 23:00</option></select></div>
        <div class="lf"><label for="mTariff">Tariff <span><output id="oTariff">0.20</output> $/kWh</span></label><input type="range" id="mTariff" min="0.05" max="0.5" step="0.01" value="0.2" /></div>
        <div class="lf"><label for="mBreaker">Main breaker</label><select id="mBreaker">${BREAKERS.map(([a, t]) => `<option value="${a}"${a === 20 ? " selected" : ""}>${t} · ${fmt((a * VOLTS) / 1000, 1)} kW max</option>`).join("")}</select></div>
        <div class="lf"><label for="mSolar">Rooftop solar <span><output id="oSolar">0</output> kWp</span></label><input type="range" id="mSolar" min="0" max="10" step="0.5" value="0" /></div>
      </div>
      <p class="mtr-hint">Tap appliances to switch them on or off.</p>
      ${Object.entries(USES).map(([u, [t, ic]]) => `<div class="mtr-group"><p class="mtr-gh"><i class="fa-solid ${ic}"></i> ${t}</p><div class="mtr-apps">${APPS.filter((a) => a.use === u).map((a) =>
        `<button type="button" class="mtr-app" data-app="${a.id}" aria-pressed="false"><i class="fa-solid ${a.ic}"></i><span>${a.n}</span><small>${a.w >= 1000 ? fmt(a.w / 1000, 1) + " kW" : a.w + " W"}${a.battery ? ' · <em data-soc="' + a.id + '">20%</em>' : ""}</small></button>`).join("")}</div></div>`).join("")}
    </div>
  </div>

  <div class="mtr-stats">
    <div class="kpi"><span>Used today</span><b id="mToday">–</b><small id="mToday-s"></small></div>
    <div class="kpi"><span>Cost today</span><b id="mCost">–</b><small id="mCost-s"></small></div>
    <div class="kpi"><span>Credit lasts</span><b id="mLasts">–</b><small id="mLasts-s"></small></div>
    <div class="kpi"><span>Solar today</span><b id="mSun">–</b><small id="mSun-s"></small></div>
  </div>

  <div class="mtr-bottom">
    <div class="lab-chart"><div class="lab-chart-h"><b>Live power</b><span><i class="sw sw-load"></i>From grid <i class="sw sw-pv"></i>Solar</span></div><div id="mChart"></div></div>
    <div class="mtr-split"><p class="eyebrow">Today by use</p><div id="mSplit"></div><p class="lab-note" id="mTip"></p></div>
  </div>
  <div class="mtr-act">
    <button type="button" class="btn btn-primary" id="mSend"><i class="fa-solid fa-paper-plane"></i> Send my readings to an engineer</button>
    <button type="button" class="btn btn-ghost btn-sm" id="mClear"><i class="fa-solid fa-power-off"></i> Switch everything off</button>
  </div>
  <p class="lab-note">A simulation for learning and planning — real readings come from a smart meter. Ask us about installing smart meters and monitoring.</p>`;

  /* ---------- State ---------- */
  const now = new Date();
  const S = {
    min: now.getHours() * 60 + now.getMinutes(), // simulated minute of the day
    credit: 25, reg: 1234.5, today: 0, todayCost: 0, sun: 0, peak: 0,
    byUse: { power: 0, cooking: 0, transport: 0 }, tripped: false, hist: [],
    on: new Set(APPS.filter((a) => a.on).map((a) => a.id)),
    soc: Object.fromEntries(APPS.filter((a) => a.battery).map((a) => [a.id, 0.2])),
    phase: {} // per-appliance thermostat phase (minutes)
  };

  /* ---------- Model ---------- */
  const solarKw = (min) => { const h = min / 60; return h <= 6 || h >= 18 ? 0 : +el("mSolar").value * 0.78 * Math.sin((Math.PI * (h - 6)) / 12); };
  function appKw(a) {
    if (!S.on.has(a.id)) return 0;
    if (a.battery) return S.soc[a.id] >= 1 ? 0.005 : a.w / 1000; // stops when full
    if (a.duty) { const cyc = 20, ph = (S.phase[a.id] || 0) % cyc; return ph < cyc * a.duty ? a.w / 1000 : 0.003; }
    return a.w / 1000;
  }
  function step(dtMin) {
    S.min += dtMin;
    if (S.min >= 1440) { S.min -= 1440; S.today = 0; S.todayCost = 0; S.sun = 0; S.peak = 0; S.byUse = { power: 0, cooking: 0, transport: 0 }; }
    const supply = !S.tripped && S.credit > 0;
    let load = 0;
    const per = {};
    APPS.forEach((a) => { S.phase[a.id] = (S.phase[a.id] || 0) + dtMin; const k = supply ? appKw(a) : 0; per[a.id] = k; load += k; });
    const limit = (+el("mBreaker").value * VOLTS) / 1000;
    const sun = solarKw(S.min), fromSolar = Math.min(sun, load), grid = load - fromSolar;
    // the main breaker carries only what comes from the grid — solar takes part of the load off it
    if (supply && grid > limit) { S.tripped = true; S.tripMsg = `Breaker tripped: ${fmt(grid, 2)} kW from the grid is above the ${fmt(limit, 1)} kW limit. Switch something off, then reset.`; return step0(); }
    const hrs = dtMin / 60, gridKwh = grid * hrs;
    S.credit = Math.max(0, S.credit - gridKwh);
    S.reg += gridKwh; S.today += load * hrs; S.todayCost += gridKwh * +el("mTariff").value; S.sun += fromSolar * hrs;
    S.peak = Math.max(S.peak, load);
    // rolling 1-hour average of recent use, for "per month" and "credit lasts" estimates
    const k = Math.min(1, dtMin / 60);
    S.avgLoad = S.avgLoad == null ? load : S.avgLoad + (load - S.avgLoad) * k;
    S.avgGrid = S.avgGrid == null ? grid : S.avgGrid + (grid - S.avgGrid) * k;
    APPS.forEach((a) => { S.byUse[a.use] += per[a.id] * hrs; if (a.battery && per[a.id] > 0.01) S.soc[a.id] = Math.min(1, S.soc[a.id] + (per[a.id] * hrs * 0.9) / a.battery); });
    S.load = load; S.grid = grid; S.solar = sun; S.fromSolar = fromSolar;
  }
  function step0() { S.load = 0; S.grid = 0; S.solar = solarKw(S.min); S.fromSolar = 0; }

  /* ---------- View ---------- */
  function render() {
    const supply = !S.tripped && S.credit > 0, t = +el("mTariff").value;
    el("mKw").textContent = fmt(S.grid || 0, 3);
    el("mCredit").textContent = fmt(S.credit, 1) + " kWh";
    el("mReg").textContent = fmt(S.reg, 1).padStart(8, "0") + " kWh";
    el("mClock").textContent = `${pad(S.min / 60)}:${pad(S.min % 60)}`;
    const msg = S.tripped ? S.tripMsg : S.credit <= 0 ? "NO CREDIT — supply disconnected. Buy units to restore power." : S.credit < 5 ? "LOW CREDIT — buy units soon." : S.solar > 0.05 ? `Solar is supplying ${fmt(S.fromSolar, 2)} kW` : "";
    el("mMsg").textContent = msg;
    el("mMsg").className = "mtr-lcd-msg" + (S.tripped || S.credit < 5 ? " warn" : "");
    el("mRelay").className = supply ? "on" : "off";
    el("mRelay").innerHTML = `<i class="fa-solid fa-power-off"></i> Supply ${supply ? "ON" : "OFF"}`;
    el("mSource").textContent = supply ? `Load ${fmt(S.load, 2)} kW` : "";
    el("mReset").hidden = !S.tripped;
    host.querySelectorAll("[data-app]").forEach((b) => { const on = S.on.has(b.dataset.app); b.setAttribute("aria-pressed", on); b.classList.toggle("live", on && supply); });
    host.querySelectorAll("[data-soc]").forEach((s) => { const v = S.soc[s.dataset.soc]; s.textContent = v >= 1 ? "full" : Math.round(v * 100) + "%"; });
    el("oTariff").textContent = fmt(t, 2); el("oSolar").textContent = el("mSolar").value;

    const mLoad = (S.avgLoad || 0) * 24 * 30, mGrid = (S.avgGrid || 0) * 24 * 30; // kWh per month at the recent rate
    el("mToday").textContent = fmt(S.today, 2) + " kWh";
    el("mToday-s").textContent = `peak ${fmt(S.peak, 2)} kW · ≈ ${fmt(mLoad, 0)} kWh / month at the current rate`;
    el("mCost").textContent = "$" + fmt(S.todayCost, 2);
    el("mCost-s").textContent = `≈ $${fmt(mGrid * t, 0)} / month at the current rate · ${fmt((S.today - S.sun) * GRID_CO2, 1)} kg CO₂`;
    const perDay = mGrid / 30;
    el("mLasts").textContent = perDay > 0.05 ? fmt(S.credit / perDay, 1) + " days" : "—";
    el("mLasts-s").textContent = perDay > 0.05 ? `using ≈ ${fmt(perDay, 1)} kWh a day from the grid` : "switch something on";
    el("mSun").textContent = fmt(S.sun, 2) + " kWh";
    el("mSun-s").textContent = +el("mSolar").value ? `saved ≈ $${fmt(S.sun * t, 2)} today` : "add rooftop solar above";

    const tot = S.byUse.power + S.byUse.cooking + S.byUse.transport || 1;
    el("mSplit").innerHTML = Object.entries(USES).map(([u, [n, ic]]) => `<div class="mtr-bar"><span><i class="fa-solid ${ic}"></i>${n}</span><div><i style="width:${(S.byUse[u] / tot) * 100}%"></i></div><b>${fmt(S.byUse[u], 2)} kWh</b></div>`).join("");
    el("mTip").textContent = tip(supply);

    // pulse LED: real meters blink 1,000 times per kWh — scaled so you can see it
    const p = el("mPulse"), hz = Math.min(6, (S.grid || 0) * 1.5);
    p.style.animationDuration = hz > 0.02 ? (1 / hz).toFixed(2) + "s" : "0s";
    p.classList.toggle("blink", hz > 0.02);
    drawChart();
  }
  function tip(supply) {
    const on = (id) => S.on.has(id), h = S.min / 60, sun = S.solar > 0.3;
    if (S.tripped) return "Too many big loads at once. Kettles, irons, heaters, cookers and chargers each draw 1–3.6 kW — run them one after another.";
    if (!supply) return "Prepaid meters cut the supply at zero credit. Buy units to switch back on.";
    if (sun && S.fromSolar < S.solar - 0.5) return "Solar is producing more than you use right now — a good time to cook, pump water or charge the e-boda for free.";
    if (on("heater")) return "The water heater is one of the biggest bills in a home. A solar water heater or a timer can cut it by over 70%.";
    if (on("induction") || on("kettle")) return "Tip: an electric pressure cooker uses about half the energy of a hotplate or induction hob for beans and stews.";
    if ((on("ev") || on("eboda")) && h >= 18 && h < 23) return "Charging at the evening peak strains the grid. Charge in the daytime on solar or after 23:00 if your tariff allows.";
    if (on("ac")) return "Each 1 °C higher on the AC setpoint saves about 6% of its energy.";
    if (S.load > 0 && S.load < 0.3) return "Low load. The fridge and router run all day — standby use adds up over a month.";
    return "Switch appliances on to see how each one changes your power, credit and monthly bill.";
  }
  function drawChart() {
    const H = S.hist, W = 720, Hh = 170, max = Math.max(0.5, ...H.map((x) => Math.max(x[0] + x[1], x[1]))) * 1.15;
    const bw = W / HISTORY, y = (v) => Hh - 18 - (v / max) * (Hh - 30);
    const bars = H.map(([g, s], i) => `<rect x="${i * bw}" y="${y(g)}" width="${Math.max(1, bw - 1)}" height="${Hh - 18 - y(g)}" class="b-load"/>`).join("");
    const line = H.map(([, s], i) => `${i ? "L" : "M"}${i * bw + bw / 2},${y(s)}`).join(" ");
    el("mChart").innerHTML = `<svg viewBox="0 0 ${W} ${Hh}" role="img" aria-label="Live power from grid and solar"><line x1="0" x2="${W}" y1="${y(max / 1.15)}" y2="${y(max / 1.15)}" class="g"/><text x="4" y="${y(max / 1.15) - 4}">${fmt(max / 1.15, 1)} kW</text>${bars}${H.length > 1 ? `<path d="${line}" class="l-pv"/>` : ""}<text x="${W - 4}" y="${Hh - 4}" text-anchor="end">now</text></svg>`;
  }

  /* ---------- Loop ---------- */
  let last = performance.now(), acc = 0;
  function tick() {
    const t = performance.now(), dt = Math.min(1, (t - last) / 1000); last = t;
    if (document.hidden) return;
    const speed = +el("mSpeed").value;
    let dtMin = (dt * speed) / 60;
    while (dtMin > 0) { const d = Math.min(dtMin, 2); step(d); dtMin -= d; } // small steps keep thermostats smooth
    acc += dt;
    if (acc >= 0.5) { acc = 0; S.hist.push([S.grid || 0, S.solar || 0]); if (S.hist.length > HISTORY) S.hist.shift(); }
    render();
  }
  setInterval(tick, 250);

  /* ---------- Controls ---------- */
  host.addEventListener("click", (e) => {
    const b = e.target.closest("[data-app]");
    if (b) { const id = b.dataset.app; S.on.has(id) ? S.on.delete(id) : S.on.add(id); S.phase[id] = 0; render(); }
  });
  el("mReset").addEventListener("click", () => { S.tripped = false; render(); });
  el("mClear").addEventListener("click", () => { S.on.clear(); render(); });
  el("mBuy").addEventListener("click", () => {
    const amt = Math.min(500, Math.max(1, +el("mAmt").value || 0)), kwh = amt / +el("mTariff").value;
    const digits = Array.from({ length: 20 }, () => Math.floor(Math.random() * 10)).join("");
    S.credit += kwh;
    el("mToken").innerHTML = `Token <b>${digits.replace(/(\d{4})(?=\d)/g, "$1 ")}</b> accepted · +${fmt(kwh, 1)} kWh`;
    if (EF.toast) EF.toast(`$${amt} bought ${fmt(kwh, 1)} kWh`);
    render();
  });
  host.addEventListener("input", (e) => { if (e.target.type === "range") render(); });
  el("mJump").addEventListener("change", (e) => {
    if (!e.target.value) return;
    const to = +e.target.value; if (to < S.min) { S.today = 0; S.todayCost = 0; S.sun = 0; S.peak = 0; S.byUse = { power: 0, cooking: 0, transport: 0 }; } // a new day
    S.min = to; e.target.value = ""; step0(); render();
  });
  el("mSend").addEventListener("click", () => {
    const on = APPS.filter((a) => S.on.has(a.id)).map((a) => a.n).join(", ") || "none";
    const line = `Virtual meter: ${fmt(S.today, 1)} kWh today (peak ${fmt(S.peak, 1)} kW), ≈ $${fmt((S.avgGrid || 0) * 24 * 30 * +el("mTariff").value, 0)}/month at $${fmt(+el("mTariff").value, 2)}/kWh; appliances: ${on}; solar ${el("mSolar").value} kWp`;
    if (EF.cart && EF.add) { [...EF.cart].filter((x) => x.startsWith("Virtual meter:")).forEach((x) => EF.cart.delete(x)); EF.add(line); }
    setTimeout(() => { location.href = "support.html?sector=energy&type=project"; }, 400);
  });

  step0(); render();
})();
