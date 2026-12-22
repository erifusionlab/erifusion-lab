/* ==========================================================
   ERIFUSION LAB — Complete Solar System Designer (solar-designer.html)
   1. Location  → search (Open-Meteo geocoding), GPS or coordinates
   2. Sun data  → NASA POWER (22-year climatology) or Open-Meteo (ERA5,
                  last 12 months): monthly peak sun hours (kWh/m²/day)
   3. Load      → appliance list → daily energy + 24-hour profile
   4. Sizing    → PV array, panels, battery, inverter, charge controller,
                  protection — with charts. Results are indicative.
   ========================================================== */
(() => {
  "use strict";
  const root = document.getElementById("solarDesigner");
  if (!root) return;
  const $ = (s) => root.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmt = (n, d = 1) => (isFinite(n) ? Number(n).toLocaleString(undefined, { maximumFractionDigits: d }) : "–");
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

  /* ---------- state ---------- */
  const S = { loc: null, src: "nasa", psh: null, srcLabel: "", loads: [] };

  /* time-of-use → which hours an appliance runs */
  /* time window helpers: an appliance runs From → To (24-hour clock; same hour = all day) */
  const HH = (h) => String(h).padStart(2, "0") + ":00";
  const span = (f, t) => ((t - f + 24) % 24) || 24;
  const windowHours = (f, t) => Array.from({ length: span(f, t) }, (_, k) => (f + k) % 24);
  /* templates: 5 common appliances each — [name, watts, quantity, from, to, hours/day] */
  const PRESETS = {
    home: [["LED bulbs", 10, 6, 18, 23, 5], ["TV & decoder", 80, 1, 18, 23, 5], ["Fridge", 150, 1, 0, 0, 10], ["Phone charging", 10, 3, 19, 22, 3], ["Fan", 60, 1, 12, 18, 6]],
    shop: [["Lighting", 20, 6, 8, 18, 10], ["Display fridge", 300, 1, 0, 0, 12], ["Till & computer", 120, 1, 8, 18, 10], ["Fan", 60, 2, 10, 18, 8], ["Security lights", 30, 2, 19, 6, 11]],
    school: [["Classroom lights", 15, 20, 8, 12, 4], ["Computers", 100, 10, 9, 15, 6], ["Projector", 300, 1, 9, 14, 5], ["Dormitory lights", 15, 20, 18, 23, 5], ["Security lights", 30, 4, 19, 6, 11]],
    clinic: [["Lighting", 15, 10, 8, 18, 10], ["Vaccine fridge", 100, 1, 0, 0, 24], ["Lab equipment", 500, 1, 9, 15, 6], ["Computers", 100, 2, 8, 16, 8], ["Night lighting", 15, 6, 19, 6, 11]],
    office: [["Lighting", 18, 10, 8, 17, 9], ["Computers", 100, 5, 8, 17, 9], ["Printer", 400, 1, 10, 12, 2], ["Wi-Fi & network", 50, 1, 0, 0, 24], ["Fans", 60, 3, 9, 17, 8]]
  };
  const fromPreset = ([n, w, q, f, t, h]) => ({ n, w, q, f, t, h });

  /* ---------- UI ---------- */
  root.innerHTML = `
  <div class="sd-steps">
    <section class="sd-card" id="sdStep1">
      <h3><span class="sd-n">1</span> Your location</h3>
      <p class="sd-hint">Type your town or use your phone's location.</p>
      <div class="sd-row"><input type="search" id="sdQ" placeholder="e.g. Arua, Kampala, Nairobi, Berlin…" aria-label="Search a town or city" /><button class="btn btn-primary btn-sm" id="sdFind" type="button"><i class="fa-solid fa-magnifying-glass"></i> Search</button><button class="btn btn-ghost btn-sm" id="sdGps" type="button"><i class="fa-solid fa-location-crosshairs"></i> My location</button></div>
      <div class="sd-results" id="sdRes"></div>
      <details class="sd-manual"><summary>Enter coordinates instead</summary>
        <div class="sd-row"><input type="number" step="0.0001" id="sdLat" placeholder="Latitude e.g. 3.02" aria-label="Latitude" /><input type="number" step="0.0001" id="sdLon" placeholder="Longitude e.g. 30.91" aria-label="Longitude" /><button class="btn btn-ghost btn-sm" id="sdSetLL" type="button">Use these</button></div></details>
      <p class="sd-loc" id="sdLoc"><i class="fa-solid fa-location-dot"></i> No location chosen yet.</p>
    </section>

    <section class="sd-card" id="sdStep2">
      <h3><span class="sd-n">2</span> Get your sunshine</h3>
      <div class="sd-src">
        <label><input type="radio" name="sdSrc" value="nasa" checked /> <span><b>NASA (recommended)</b><small>Long-term average sunshine from satellites.</small></span></label>
        <label><input type="radio" name="sdSrc" value="meteo" /> <span><b>Last 12 months</b><small>Recent sunshine data (Open-Meteo ERA5).</small></span></label>
      </div>
      <button class="btn btn-primary btn-sm" id="sdGet" type="button" disabled><i class="fa-solid fa-sun"></i> Get solar data</button>
      <p class="sd-status" id="sdStat" role="status"></p>
      <div id="sdSunChart"></div>
    </section>

    <section class="sd-card" id="sdStep3">
      <h3><span class="sd-n">3</span> Your appliances</h3>
      <p class="sd-hint">Pick a template, then set each appliance and the time it is used (<b>From → To</b>). The graph follows your times exactly. Hours fill in automatically; lower them for appliances that switch on and off, like a fridge.</p>
      <div class="sd-presets">${Object.keys(PRESETS).map((k) => `<button type="button" class="chip" data-preset="${k}">${k[0].toUpperCase() + k.slice(1)}</button>`).join("")}<button type="button" class="chip" data-preset="clear">Clear all</button></div>
      <div class="sd-table-wrap"><table class="sd-table">
        <thead><tr><th>Appliance</th><th>Power (W)</th><th>Qty</th><th>From</th><th>To</th><th>Hours/day</th><th>Wh/day</th><th></th></tr></thead>
        <tbody id="sdRows"></tbody></table></div>
      <button class="btn btn-ghost btn-sm" id="sdAdd" type="button"><i class="fa-solid fa-plus"></i> Add appliance</button>
      <div class="sd-kpis" id="sdLoadKpi"></div>
      <div id="sdLoadChart"></div>
    </section>

    <section class="sd-card" id="sdStep4">
      <h3><span class="sd-n">4</span> Your system</h3>
      <div class="sd-grid">
        <label>System type<select id="sdType"><option value="offgrid">Off-grid (solar + battery)</option><option value="hybrid">Hybrid (solar + battery + grid)</option><option value="ongrid">On-grid (no battery)</option></select></label>
        <label>Design month<select id="sdMonth"><option value="worst">Worst month (safest, off-grid)</option><option value="avg">Annual average</option></select></label>
        <label>Panel size (W)<select id="sdPanel"><option>400</option><option>450</option><option selected>550</option><option>600</option><option>650</option></select></label>
        <label>Battery type<select id="sdBat"><option value="lfp">Lithium (LiFePO4) — 90% usable</option><option value="lead">Lead-acid / gel — 50% usable</option></select></label>
        <label>Days of backup<select id="sdAut"><option value="1">1 day</option><option value="1.5">1.5 days</option><option value="2">2 days</option><option value="3">3 days</option></select></label>
        <label>Client name<input type="text" id="sdClient" maxlength="80" placeholder="e.g. Amina Okello" /></label>
        <label>Designed by<input type="text" id="sdDesigner" maxlength="80" placeholder="Your name" /></label>
        <label>System voltage<select id="sdVolt"><option value="auto">Automatic</option><option value="12">12 V</option><option value="24">24 V</option><option value="48">48 V</option></select></label>
      </div>
      <button class="btn btn-primary" id="sdCalc" type="button"><i class="fa-solid fa-calculator"></i> Show my solar plan</button>
    </section>
  </div>
  <section class="sd-card sd-out" id="sdOut" hidden></section>`;

  /* ---------- helpers ---------- */
  const status = (m, bad) => { const p = $("#sdStat"); p.textContent = m; p.classList.toggle("bad", !!bad); };
  const setLoc = (lat, lon, name) => {
    S.loc = { lat: +(+lat).toFixed(4), lon: +(+lon).toFixed(4), name: name || `${(+lat).toFixed(3)}, ${(+lon).toFixed(3)}` };
    $("#sdLoc").innerHTML = `<i class="fa-solid fa-location-dot"></i> <b>${esc(S.loc.name)}</b> <small>(${S.loc.lat}, ${S.loc.lon})</small>`;
    $("#sdRes").innerHTML = ""; $("#sdGet").disabled = false; S.psh = null; $("#sdSunChart").innerHTML = ""; status("");
  };

  /* SVG bar chart; opts.line = second series drawn as a line */
  function chart(vals, labels, o = {}) {
    const W = 720, H = 260, P = { l: 48, r: 14, t: 18, b: 34 };
    const all = vals.concat(o.line || []); const max = Math.max(1e-9, ...all) * 1.15;
    const iw = W - P.l - P.r, ih = H - P.t - P.b, bw = iw / vals.length;
    const y = (v) => P.t + ih - (v / max) * ih;
    let g = "";
    for (let i = 0; i <= 4; i++) { const v = (max / 4) * i, yy = y(v); g += `<line x1="${P.l}" x2="${W - P.r}" y1="${yy}" y2="${yy}" class="sd-gl"/><text x="${P.l - 6}" y="${yy + 4}" text-anchor="end" class="sd-ax">${fmt(v, max < 2 ? 2 : v < 10 ? 1 : 0)}</text>`; }
    const bars = vals.map((v, i) => `<rect x="${P.l + i * bw + bw * 0.15}" y="${y(v)}" width="${bw * 0.7}" height="${Math.max(0, P.t + ih - y(v))}" rx="3" class="${o.hi && o.hi(i) ? "sd-bar hi" : "sd-bar"}"><title>${esc(labels[i])}: ${fmt(v, 2)} ${esc(o.unit || "")}</title></rect>`).join("");
    const lab = labels.map((t, i) => (vals.length > 12 && i % 2) ? "" : `<text x="${P.l + i * bw + bw / 2}" y="${H - 12}" text-anchor="middle" class="sd-ax">${esc(t)}</text>`).join("");
    const line = o.line ? `<polyline class="sd-line" points="${o.line.map((v, i) => `${P.l + i * bw + bw / 2},${y(v)}`).join(" ")}"/>${o.line.map((v, i) => `<circle cx="${P.l + i * bw + bw / 2}" cy="${y(v)}" r="3" class="sd-dot"><title>${esc(labels[i])}: ${fmt(v, 2)}</title></circle>`).join("")}` : "";
    const leg = o.legend ? `<div class="sd-leg">${o.legend.map(([c, t]) => `<span><i class="${c}"></i>${esc(t)}</span>`).join("")}</div>` : "";
    return `<figure class="sd-chart"><figcaption>${esc(o.title || "")}</figcaption><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.title || "chart")}">${g}${bars}${line}${lab}<text x="12" y="${P.t + ih / 2}" transform="rotate(-90 12 ${P.t + ih / 2})" text-anchor="middle" class="sd-ax">${esc(o.unit || "")}</text></svg>${leg}</figure>`;
  }

  /* ---------- Step 1: location ---------- */
  async function search() {
    const q = $("#sdQ").value.trim(); if (q.length < 2) return;
    $("#sdRes").innerHTML = `<p class="sd-hint">Searching…</p>`;
    try {
      const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=6&language=en&format=json`);
      const d = await r.json();
      const list = d.results || [];
      $("#sdRes").innerHTML = list.length ? list.map((x, i) => `<button type="button" data-i="${i}"><i class="fa-solid fa-location-dot"></i> ${esc(x.name)}${x.admin1 ? ", " + esc(x.admin1) : ""} — ${esc(x.country || "")}</button>`).join("") : `<p class="sd-hint">No place found. Try a nearby bigger town or enter coordinates.</p>`;
      $("#sdRes").onclick = (e) => { const b = e.target.closest("[data-i]"); if (!b) return; const x = list[+b.dataset.i]; setLoc(x.latitude, x.longitude, `${x.name}${x.country ? ", " + x.country : ""}`); };
    } catch (e) { $("#sdRes").innerHTML = `<p class="sd-hint bad">Search is unavailable right now. Please enter coordinates.</p>`; }
  }
  $("#sdFind").onclick = search;
  $("#sdQ").addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); search(); } });
  $("#sdGps").onclick = () => {
    if (!navigator.geolocation) return status("Your browser cannot share its location. Search your town instead.", true);
    $("#sdLoc").textContent = "Getting your location…";
    navigator.geolocation.getCurrentPosition((p) => setLoc(p.coords.latitude, p.coords.longitude, "My location"),
      () => { $("#sdLoc").innerHTML = `<i class="fa-solid fa-location-dot"></i> Location permission was refused — search your town instead.`; }, { timeout: 15000 });
  };
  $("#sdSetLL").onclick = () => {
    const la = +$("#sdLat").value, lo = +$("#sdLon").value;
    if (!$("#sdLat").value || !$("#sdLon").value || Math.abs(la) > 90 || Math.abs(lo) > 180) return alertBox("Enter a latitude between -90 and 90 and a longitude between -180 and 180.");
    setLoc(la, lo);
  };
  function alertBox(m) { $("#sdLoc").innerHTML = `<i class="fa-solid fa-triangle-exclamation"></i> ${esc(m)}`; }

  /* ---------- Step 2: solar data ---------- */
  async function getSun() {
    if (!S.loc) return;
    S.src = root.querySelector('input[name="sdSrc"]:checked').value;
    $("#sdGet").disabled = true; status("Downloading solar data…");
    try {
      let psh;
      if (S.src === "nasa") {
        const r = await fetch(`https://power.larc.nasa.gov/api/temporal/climatology/point?parameters=ALLSKY_SFC_SW_DWN&community=RE&longitude=${S.loc.lon}&latitude=${S.loc.lat}&format=JSON`);
        const d = await r.json();
        const p = d.properties && d.properties.parameter && d.properties.parameter.ALLSKY_SFC_SW_DWN;
        if (!p) throw new Error("no data");
        psh = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"].map((k) => +p[k]);
        S.srcLabel = "NASA POWER — 22-year climatology (all-sky surface irradiance)";
      } else {
        const end = new Date(Date.now() - 6 * 864e5), start = new Date(end.getTime() - 364 * 864e5);
        const iso = (x) => x.toISOString().slice(0, 10);
        const r = await fetch(`https://archive-api.open-meteo.com/v1/archive?latitude=${S.loc.lat}&longitude=${S.loc.lon}&start_date=${iso(start)}&end_date=${iso(end)}&daily=shortwave_radiation_sum&timezone=auto`);
        const d = await r.json();
        if (!d.daily) throw new Error("no data");
        const sum = Array(12).fill(0), cnt = Array(12).fill(0);
        d.daily.time.forEach((t, i) => { const v = d.daily.shortwave_radiation_sum[i]; if (v == null) return; const m = +t.slice(5, 7) - 1; sum[m] += v / 3.6; cnt[m]++; });
        psh = sum.map((s, m) => (cnt[m] ? s / cnt[m] : NaN));
        S.srcLabel = `Open-Meteo — ERA5 reanalysis, ${iso(start)} to ${iso(end)}`;
      }
      if (psh.some((v) => !isFinite(v) || v < 0)) throw new Error("incomplete");
      S.psh = psh;
      const avg = psh.reduce((a, b) => a + b, 0) / 12, min = Math.min(...psh);
      status(`Solar data loaded: average ${fmt(avg, 2)} and worst month ${fmt(min, 2)} peak sun hours per day.`);
      $("#sdSunChart").innerHTML = chart(psh, MONTHS, { title: `Monthly solar resource — ${S.loc.name}`, unit: "kWh/m²/day", hi: (i) => psh[i] === min, legend: [["lg-bar", "Peak sun hours"], ["lg-hi", "Worst month"]] }) + `<p class="sd-src-note">Source: ${esc(S.srcLabel)}.</p>`;
    } catch (e) { status("Could not download solar data. Check your internet connection or try the other source.", true); }
    $("#sdGet").disabled = false;
  }
  $("#sdGet").onclick = getSun;

  /* ---------- Step 3: loads ---------- */
  const rowHTML = (l, i) => `<tr data-i="${i}">
    <td data-label="Appliance" class="sd-c-name"><input type="text" value="${esc(l.n)}" data-k="n" aria-label="Appliance name" /></td>
    <td data-label="Watts"><input type="number" min="0" step="1" value="${l.w}" data-k="w" aria-label="Power in watts" /></td>
    <td data-label="Qty"><input type="number" min="0" step="1" value="${l.q}" data-k="q" aria-label="Quantity" /></td>
    <td data-label="From" class="sd-c-from"><select data-k="f" aria-label="Used from">${[...Array(24).keys()].map((h) => `<option value="${h}"${h === l.f ? " selected" : ""}>${HH(h)}</option>`).join("")}</select></td>
    <td data-label="To" class="sd-c-to"><select data-k="t" aria-label="Used until">${[...Array(24).keys()].map((h) => `<option value="${h}"${h === l.t ? " selected" : ""}>${h === 0 ? "24:00" : HH(h)}</option>`).join("")}</select></td>
    <td data-label="Hours" class="sd-c-h"><input type="number" min="0" max="${span(l.f, l.t)}" step="0.5" value="${l.h}" data-k="h" aria-label="Hours per day" /></td>
    <td class="sd-wh" data-label="Wh/day">${fmt(l.w * l.q * l.h, 0)}</td>
    <td class="sd-c-del"><button type="button" class="sd-del" aria-label="Remove"><i class="fa-solid fa-xmark"></i></button></td></tr>`;
  const renderRows = () => { $("#sdRows").innerHTML = S.loads.map(rowHTML).join(""); loadSummary(); };

  /* 24-hour profile: each appliance runs inside its From → To window;
     if it runs fewer hours than the window, its energy is spread evenly across it */
  function profile() {
    const prof = Array(24).fill(0);
    S.loads.forEach((l) => {
      if (!l.h || !l.w || !l.q) return;
      const hrs = windowHours(l.f, l.t), duty = Math.min(1, l.h / hrs.length);
      hrs.forEach((h) => { prof[h] += l.w * l.q * duty; });
    });
    return prof;
  }
  function loadSummary() {
    const daily = S.loads.reduce((a, l) => a + l.w * l.q * l.h, 0);
    const prof = profile(), peak = Math.max(0, ...prof);
    const connected = S.loads.reduce((a, l) => a + l.w * l.q, 0);
    const night = prof.reduce((a, v, h) => a + ((h < 7 || h >= 18) ? v : 0), 0);
    S.calc = { daily, peak, connected, night, prof };
    $("#sdLoadKpi").innerHTML = `<div><b>${fmt(daily / 1000, 2)} kWh</b><span>energy per day</span></div><div><b>${fmt(peak / 1000, 2)} kW</b><span>peak demand</span></div><div><b>${fmt(connected / 1000, 2)} kW</b><span>total connected load</span></div><div><b>${fmt(daily ? night / daily * 100 : 0, 0)}%</b><span>used at night</span></div>`;
    $("#sdLoadChart").innerHTML = daily ? chart(prof.map((v) => v / 1000), [...Array(24).keys()].map((h) => String(h).padStart(2, "0") + "h"), { title: "Your 24-hour load profile", unit: "kW", legend: [["lg-bar", "Load demand"]] }) : "";
  }
  $("#sdRows").addEventListener("input", (e) => {
    const tr = e.target.closest("tr"), k = e.target.dataset.k; if (!tr || !k) return;
    const l = S.loads[+tr.dataset.i];
    if (k === "n") l.n = e.target.value;
    else if (k === "f" || k === "t") {
      l[k] = +e.target.value; l.h = span(l.f, l.t);
      const hi = tr.querySelector('[data-k="h"]'); hi.max = l.h; hi.value = l.h;
    } else l[k] = Math.max(0, +e.target.value || 0);
    if (k === "h") l.h = Math.min(span(l.f, l.t), l.h);
    tr.querySelector(".sd-wh").textContent = fmt(l.w * l.q * l.h, 0); loadSummary();
  });
  $("#sdRows").addEventListener("click", (e) => { const b = e.target.closest(".sd-del"); if (!b) return; S.loads.splice(+b.closest("tr").dataset.i, 1); renderRows(); });
  $("#sdAdd").onclick = () => { S.loads.push({ n: "New appliance", w: 100, q: 1, f: 18, t: 20, h: 2 }); renderRows(); };
  root.querySelector(".sd-presets").addEventListener("click", (e) => {
    const b = e.target.closest("[data-preset]"); if (!b) return;
    S.loads = b.dataset.preset === "clear" ? [] : PRESETS[b.dataset.preset].map(fromPreset);
    renderRows();
  });
  S.loads = PRESETS.home.map(fromPreset); renderRows();

  /* ---------- Step 4: sizing ---------- */
  const STD_INV = [0.5, 1, 1.5, 2, 3, 3.5, 5, 6, 8, 10, 12, 15, 20, 25, 30, 40, 50, 60, 80, 100];
  const STD_MPPT = [10, 20, 30, 40, 50, 60, 80, 100, 150, 200, 250];
  const up = (v, list) => list.find((x) => x >= v) || Math.ceil(v);
  $("#sdCalc").onclick = () => {
    const out = $("#sdOut");
    if (!S.psh) { out.hidden = false; out.innerHTML = `<p class="sd-warn"><i class="fa-solid fa-triangle-exclamation"></i> First choose a location and click <b>Get solar data</b> (steps 1–2).</p>`; out.scrollIntoView({ behavior: "smooth", block: "start" }); return; }
    const c = S.calc; if (!c || !c.daily) { out.hidden = false; out.innerHTML = `<p class="sd-warn"><i class="fa-solid fa-triangle-exclamation"></i> Add at least one appliance in step 3.</p>`; return; }
    const client = $("#sdClient").value.trim(), designer = $("#sdDesigner").value.trim();
    const today = new Date().toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" });
    const repNo = "EF-SP-" + new Date().toISOString().slice(2, 10).replace(/-/g, "") + "-" + String(Math.floor(Math.random() * 900 + 100));
    const type = $("#sdType").value, panelW = +$("#sdPanel").value, bat = $("#sdBat").value, aut = +$("#sdAut").value;
    const avg = S.psh.reduce((a, b) => a + b, 0) / 12, worst = Math.min(...S.psh);
    const pshD = $("#sdMonth").value === "worst" ? worst : avg;
    const PR = type === "ongrid" ? 0.8 : 0.72;            // performance ratio incl. temperature, dust, wiring, battery losses
    const kWp = c.daily / 1000 / (pshD * PR);
    const nPan = Math.max(1, Math.ceil(kWp * 1000 / panelW)), arrayW = nPan * panelW;
    const sysV = $("#sdVolt").value !== "auto" ? +$("#sdVolt").value : (c.daily < 1500 && c.peak < 1200 ? 12 : c.daily < 5000 && c.peak < 3000 ? 24 : 48);
    const dod = bat === "lfp" ? 0.9 : 0.5, invEff = 0.93;
    const batE = type === "offgrid" ? c.daily * aut : type === "hybrid" ? c.night * aut : 0;  // Wh to store
    const batKWh = batE / (dod * invEff) / 1000, batAh = batKWh * 1000 / sysV;
    const invKW = up(Math.max(c.peak * 1.25, c.connected * 0.6) / 1000, STD_INV);
    const needA = arrayW / sysV * 1.25;                        // charge current incl. 25% safety margin
    const nMppt = Math.max(1, Math.ceil(needA / 150));          // split above 150 A into parallel controllers
    const mpptA = up(needA / nMppt, STD_MPPT);
    const mpptTxt = (nMppt > 1 ? nMppt + " × " : "") + mpptA + " A";
    const prodM = S.psh.map((p, m) => arrayW / 1000 * p * PR * DAYS[m]);
    const demM = DAYS.map((d) => c.daily / 1000 * d);
    const yearProd = prodM.reduce((a, b) => a + b, 0), yearDem = demM.reduce((a, b) => a + b, 0);
    /* average-day solar curve (bell shape over 6am–6pm) vs load */
    const shape = [...Array(24).keys()].map((h) => Math.max(0, Math.sin(Math.PI * (h + 0.5 - 6) / 12))); const st = shape.reduce((a, b) => a + b, 0);
    const solarDay = shape.map((s) => arrayW / 1000 * avg * PR * s / st);
    const summary = `${client ? "Client: " + client + ". " : ""}${S.loc.name}: ${fmt(c.daily / 1000, 2)} kWh/day load, ${nPan} × ${panelW} W panels (${fmt(arrayW / 1000, 2)} kWp), ${type === "ongrid" ? "no battery" : fmt(batKWh, 1) + " kWh battery"}, ${invKW} kW inverter`;
    /* component sizing table */
    const STD_A = [6, 10, 16, 20, 25, 32, 40, 50, 63, 80, 100, 125, 160, 200, 250, 315, 400];
    const batI = invKW * 1000 / sysV / 0.9;                       // max DC current from the battery
    const fuseA = up(batI * 1.25, STD_A);
    const cable = batI <= 50 ? "16 mm²" : batI <= 90 ? "25 mm²" : batI <= 120 ? "35 mm²" : batI <= 160 ? "50 mm²" : batI <= 220 ? "70 mm²" : batI <= 280 ? "95 mm²" : "120 mm² (or parallel runs)";
    const acA = up(invKW * 1000 / 230 * 1.25, STD_A);
    const unitAh = bat === "lfp" ? 200 : 200, ser = Math.max(1, sysV / 12), par = Math.max(1, Math.ceil(batAh / unitAh));
    const rows = [
      ["Solar panels", "Monocrystalline modules", `${panelW} W each`, `${nPan}`],
      ["Solar array (total)", `Designed on ${fmt(pshD, 2)} peak sun hours`, `${fmt(arrayW / 1000, 2)} kWp`, "1 array"],
      ["Mounting structure", `Tilt about ${Math.max(10, Math.round(Math.abs(S.loc.lat)))}°, facing ${S.loc.lat >= 0 ? "south" : "north"}`, "Roof or ground racking", `for ${nPan} panels`],
      ...(type !== "ongrid" ? [
        ["Battery bank", `${bat === "lfp" ? "LiFePO4 with BMS" : "Deep-cycle lead-acid / gel"} · ${aut} day(s) backup`, `${fmt(batKWh, 1)} kWh · ${fmt(batAh, 0)} Ah @ ${sysV} V`, `${ser * par} × 12 V ${unitAh} Ah (${ser} in series × ${par} parallel)`],
        ["MPPT charge controller", "Or built into a hybrid inverter", `${mpptA} A @ ${sysV} V`, `${nMppt}`]] : []),
      ["Inverter", `${type === "ongrid" ? "Grid-tied" : type === "hybrid" ? "Hybrid" : "Off-grid"}, pure sine wave`, `${invKW} kW`, "1"],
      ["System voltage", "DC bus voltage", `${sysV} V`, "—"],
      ...(type !== "ongrid" ? [
        ["Battery fuse / DC breaker", "Between battery and inverter", `${fuseA} A`, "1"],
        ["Battery cables", `For about ${fmt(batI, 0)} A, short runs`, cable, "1 set"]] : []),
      ["PV cable", "UV-rated solar cable", "4–6 mm²", "As per layout"],
      ["DC isolator & surge protection", "PV side", `≥ ${sysV === 12 ? 150 : sysV === 24 ? 250 : 500} V DC`, "1 each"],
      ["AC breaker & surge protection", "Inverter output", `${acA} A, 230 V`, "1 each"],
      ["Earthing & lightning protection", "Earth rod, bonding", "—", "1 set"],
      ["Monitoring", "Wi-Fi / GSM", "Inverter app", "1"]
    ];
    out.hidden = false;
    out.innerHTML = `
      <div class="sd-rep-head">
        <div class="sd-rep-brand"><img src="assets/img/logo-mark.png" alt="Erifusion Lab logo" width="54" height="54" /><div><b>ERI<span>FUSION</span> <small>LAB</small></b><em>Discover · Innovate · Transform</em><a href="mailto:erifusionlab@gmail.com">erifusionlab@gmail.com</a></div></div>
        <div class="sd-rep-meta"><h2>Solar System Design Report</h2>
          <dl><dt>Client</dt><dd>${esc(client || "—")}</dd><dt>Designed by</dt><dd>${esc(designer || "—")}</dd><dt>Date</dt><dd>${esc(today)}</dd><dt>Report no.</dt><dd>${esc(repNo)}</dd></dl></div>
      </div>
      <h4 class="sd-tbl-h"><i class="fa-solid fa-location-dot"></i> Project &amp; location</h4>
      <div class="sd-tbl-wrap"><table class="sd-tbl sd-kv"><tbody>
        <tr><td><b>Location</b></td><td>${esc(S.loc.name)}</td><td><b>Coordinates</b></td><td>${S.loc.lat}, ${S.loc.lon}</td></tr>
        <tr><td><b>System type</b></td><td>${type === "offgrid" ? "Off-grid (solar + battery)" : type === "hybrid" ? "Hybrid (solar + battery + grid)" : "On-grid (no battery)"}</td><td><b>Design month</b></td><td>${$("#sdMonth").value === "worst" ? "Worst month" : "Annual average"} (${fmt(pshD, 2)} peak sun hours)</td></tr>
        <tr><td><b>Solar data</b></td><td colspan="3">${esc(S.srcLabel)}</td></tr>
        <tr><td><b>Battery type</b></td><td>${bat === "lfp" ? "Lithium (LiFePO4), 90% usable" : "Lead-acid / gel, 50% usable"}</td><td><b>Days of backup</b></td><td>${aut}</td></tr>
      </tbody></table></div>
      <h4 class="sd-tbl-h"><i class="fa-solid fa-sun"></i> Solar resource (peak sun hours per day)</h4>
      <div class="sd-tbl-wrap"><table class="sd-tbl sd-months"><thead><tr>${MONTHS.map((m) => `<th>${m}</th>`).join("")}<th>Avg</th></tr></thead><tbody><tr>${S.psh.map((v) => `<td${v === worst ? ' class="lo"' : ""}>${fmt(v, 2)}</td>`).join("")}<td><b>${fmt(avg, 2)}</b></td></tr></tbody></table></div>
      <h4 class="sd-tbl-h"><i class="fa-solid fa-plug"></i> Load schedule</h4>
      <div class="sd-tbl-wrap"><table class="sd-tbl"><thead><tr><th>Appliance</th><th>Power</th><th>Qty</th><th>Used</th><th>Hours/day</th><th>Wh/day</th></tr></thead><tbody>
        ${S.loads.map((l) => `<tr><td><b>${esc(l.n)}</b></td><td>${fmt(l.w, 0)} W</td><td>${l.q}</td><td>${HH(l.f)} – ${l.t === 0 ? "24:00" : HH(l.t)}</td><td>${l.h}</td><td>${fmt(l.w * l.q * l.h, 0)}</td></tr>`).join("")}
        <tr class="tot"><td><b>Total</b></td><td colspan="4">Peak demand ${fmt(c.peak / 1000, 2)} kW · connected load ${fmt(c.connected / 1000, 2)} kW · ${fmt(c.daily ? c.night / c.daily * 100 : 0, 0)}% used at night</td><td><b>${fmt(c.daily, 0)}</b></td></tr>
      </tbody></table></div>
      ${chart(c.prof.map((v) => v / 1000), [...Array(24).keys()].map((h) => String(h).padStart(2, "0") + "h"), { title: "24-hour load profile", unit: "kW", legend: [["lg-bar", "Load demand"]] })}
      <h3 class="sd-res-h"><i class="fa-solid fa-solar-panel"></i> Recommended solar system</h3>
      <p class="sd-hint">${esc(S.loc.name)} · ${type === "offgrid" ? "Off-grid" : type === "hybrid" ? "Hybrid" : "On-grid"} · designed on ${fmt(pshD, 2)} peak sun hours (${$("#sdMonth").value === "worst" ? "worst month" : "annual average"}) · ${esc(S.srcLabel)}</p>
      <div class="sd-res">
        <div class="sd-big"><i class="fa-solid fa-solar-panel"></i><b>${fmt(arrayW / 1000, 2)} kWp</b><span>Solar array: <strong>${nPan} × ${panelW} W</strong> panels</span></div>
        ${type !== "ongrid" ? `<div class="sd-big"><i class="fa-solid fa-car-battery"></i><b>${fmt(batKWh, 1)} kWh</b><span>Battery bank: <strong>${fmt(batAh, 0)} Ah @ ${sysV} V</strong> ${bat === "lfp" ? "LiFePO4" : "lead-acid"}</span></div>` : ""}
        <div class="sd-big"><i class="fa-solid fa-plug"></i><b>${invKW} kW</b><span>${type === "ongrid" ? "Grid-tied inverter" : type === "hybrid" ? "Hybrid inverter" : "Off-grid inverter"} (pure sine wave)</span></div>
        ${type !== "ongrid" ? `<div class="sd-big"><i class="fa-solid fa-microchip"></i><b>${mpptTxt}</b><span>MPPT charge controller${nMppt > 1 ? "s" : ""} @ ${sysV} V</span></div>` : ""}
        <div class="sd-big"><i class="fa-solid fa-bolt"></i><b>${fmt(yearProd, 0)} kWh</b><span>Solar energy per year (${fmt(yearProd / yearDem * 100, 0)}% of your demand)</span></div>
      </div>
      ${chart(demM, MONTHS, { title: "Monthly energy: solar production vs your demand", unit: "kWh/month", line: prodM, legend: [["lg-bar", "Your demand"], ["lg-line", "Solar production"]] })}
      ${chart(c.prof.map((v) => v / 1000), [...Array(24).keys()].map((h) => String(h).padStart(2, "0") + "h"), { title: "Average day: load vs solar generation", unit: "kW", line: solarDay, legend: [["lg-bar", "Load"], ["lg-line", "Solar output"]] })}
      <h4 class="sd-tbl-h"><i class="fa-solid fa-table-list"></i> Component sizing</h4>
      <div class="sd-tbl-wrap"><table class="sd-tbl">
        <thead><tr><th>Component</th><th>Size / rating</th><th>Quantity</th></tr></thead>
        <tbody>${rows.map(([n, note, size, qty]) => `<tr><td><b>${n}</b>${note ? `<small>${note}</small>` : ""}</td><td>${size}</td><td>${qty}</td></tr>`).join("")}</tbody>
      </table></div>
      <p class="sd-note"><i class="fa-solid fa-circle-info"></i> Indicative sizing using a performance ratio of ${PR} and ${Math.round(dod * 100)}% usable battery capacity. A professional design also checks shading, roof space, cable voltage drop, string voltages and local regulations.</p>
      <div class="sd-cost">
        <div class="sd-cost-txt"><h4><i class="fa-solid fa-file-invoice-dollar"></i> Costing &amp; installation</h4>
          <p>Prices depend on equipment brands, your site and transport, so we don't show them here. Our engineers will check this design, send a full costed quotation (equipment, installation and commissioning), and can install and manage the system for you.</p>
          <ul><li>Design check by an engineer</li><li>Itemised quotation</li><li>Installation &amp; commissioning</li><li>Monitoring &amp; maintenance</li></ul></div>
        <div class="sd-cost-btns"><a class="btn btn-primary" href="support.html?msg=${encodeURIComponent("Please check my solar plan and send a costed quotation for installation.\n\n" + summary)}"><i class="fa-solid fa-user-gear"></i> Consult our experts</a><button type="button" class="btn btn-ghost" id="sdPrint"><i class="fa-solid fa-print"></i> Print / save as PDF</button></div>
      </div>
      <p class="sd-rep-foot">Designed ${designer ? `by <b>${esc(designer)}</b> ` : ""}with the <b>Erifusion Lab Solar Planner</b> · Discover · Innovate · Transform · erifusionlab@gmail.com · Preliminary estimate: have it checked by an engineer before buying or installing equipment.</p>`;
    out.querySelector("#sdPrint").onclick = () => window.print();
    out.scrollIntoView({ behavior: "smooth", block: "start" });
  };
})();
