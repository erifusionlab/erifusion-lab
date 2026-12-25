/* ==========================================================
   ERIFUSION LAB — Complete Solar System Designer (solar-designer.html)
   0. Project   → client, designer, project type (required)
   1. Location  → search (Open-Meteo geocoding), GPS or coordinates
   2. Sun data  → NASA POWER (22-year climatology) or Open-Meteo (ERA5,
                  last 12 months): monthly peak sun hours (kWh/m²/day)
   3. Load      → appliance list with load type (PF, surge) → energy, peak, kVA, surge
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
  /* load behaviour: power factor (pf) and starting surge (× running power) */
  const LT = {
    r: { n: "Resistive", d: "bulbs (old type), kettle, iron, heater", pf: 1, s: 1 },
    e: { n: "Electronic", d: "LED, TV, phone, computer, router", pf: 0.9, s: 1.5 },
    m: { n: "Motor", d: "fan, mill, drill, grinder", pf: 0.8, s: 3 },
    c: { n: "Compressor", d: "fridge, freezer, air conditioner", pf: 0.75, s: 5 },
    p: { n: "Pump", d: "borehole or water pump", pf: 0.8, s: 6 }
  };
  /* project types → template */
  const PROJECTS = [["home", "Home / residence"], ["shop", "Shop / small business"], ["school", "School / education"], ["clinic", "Health facility"], ["office", "Office"], ["community", "Community / mini-grid"], ["farm", "Farm / water pumping"], ["hotel", "Hotel / guest house"], ["worship", "Place of worship"], ["workshop", "Workshop / small industry"], ["other", "Other"]];
  const projName = (v) => (PROJECTS.find((p) => p[0] === v) || ["", "—"])[1];
  /* templates: 5 common appliances each — [name, watts, quantity, from, to, hours/day, load type] */
  const PRESETS = {
    home: [["LED bulbs", 10, 6, 18, 23, 5, "e"], ["TV & decoder", 80, 1, 18, 23, 5, "e"], ["Fridge", 150, 1, 0, 0, 10, "c"], ["Phone charging", 10, 3, 19, 22, 3, "e"], ["Fan", 60, 1, 12, 18, 6, "m"]],
    shop: [["Lighting", 20, 6, 8, 18, 10, "e"], ["Display fridge", 300, 1, 0, 0, 12, "c"], ["Till & computer", 120, 1, 8, 18, 10, "e"], ["Fan", 60, 2, 10, 18, 8, "m"], ["Security lights", 30, 2, 19, 6, 11, "e"]],
    school: [["Classroom lights", 15, 20, 8, 12, 4, "e"], ["Computers", 100, 10, 9, 15, 6, "e"], ["Projector", 300, 1, 9, 14, 5, "e"], ["Dormitory lights", 15, 20, 18, 23, 5, "e"], ["Security lights", 30, 4, 19, 6, 11, "e"]],
    clinic: [["Lighting", 15, 10, 8, 18, 10, "e"], ["Vaccine fridge", 100, 1, 0, 0, 14, "c"], ["Lab centrifuge", 500, 1, 9, 15, 4, "m"], ["Computers", 100, 2, 8, 16, 8, "e"], ["Night lighting", 15, 6, 19, 6, 11, "e"]],
    office: [["Lighting", 18, 10, 8, 17, 9, "e"], ["Computers", 100, 5, 8, 17, 9, "e"], ["Laser printer", 400, 1, 10, 12, 2, "r"], ["Wi-Fi & network", 50, 1, 0, 0, 24, "e"], ["Fans", 60, 3, 9, 17, 8, "m"]],
    community: [["Household lights (20 homes)", 10, 60, 18, 23, 5, "e"], ["Household TVs", 60, 10, 18, 23, 4, "e"], ["Phone charging kiosk", 10, 20, 9, 18, 6, "e"], ["Shop & salon equipment", 150, 4, 9, 19, 8, "m"], ["Street lights", 30, 8, 19, 6, 11, "e"]],
    farm: [["Borehole pump", 1100, 1, 9, 16, 6, "p"], ["Milk cooler", 500, 1, 0, 0, 12, "c"], ["Feed grinder", 2200, 1, 10, 12, 1, "m"], ["Security lights", 30, 4, 19, 6, 11, "e"], ["Phone charging", 10, 3, 19, 22, 3, "e"]],
    hotel: [["Room lights", 10, 30, 18, 23, 5, "e"], ["Fridges & freezers", 200, 3, 0, 0, 10, "c"], ["TVs", 80, 10, 18, 23, 4, "e"], ["Water pump", 750, 1, 6, 8, 1.5, "p"], ["Wi-Fi & network", 50, 1, 0, 0, 24, "e"]],
    worship: [["Lighting", 15, 20, 18, 21, 3, "e"], ["Sound system", 500, 1, 9, 13, 4, "e"], ["Fans", 60, 6, 9, 13, 4, "m"], ["Projector", 300, 1, 9, 13, 3, "e"], ["Security lights", 30, 4, 19, 6, 11, "e"]],
    workshop: [["Lighting", 20, 6, 8, 18, 10, "e"], ["Drill & grinder", 800, 2, 9, 17, 2, "m"], ["Air compressor", 1500, 1, 9, 17, 2, "c"], ["Computer", 100, 1, 8, 18, 8, "e"], ["Security lights", 30, 2, 19, 6, 11, "e"]]
  };
  const fromPreset = ([n, w, q, f, t, h, y]) => ({ n, w, q, f, t, h, y: y || "e" });
  const sel = (id, opts, def) => `<select id="${id}">${opts.map(([v, t]) => `<option value="${v}"${v === def ? " selected" : ""}>${t}</option>`).join("")}</select>`;

  /* ---------- UI ---------- */
  root.innerHTML = `
  <div class="sd-steps">
    <section class="sd-card" id="sdStep0">
      <h3><span class="sd-n">1</span> Project details</h3>
      <p class="sd-hint">These details appear on your design report. Fields marked <b class="sd-req">*</b> are required.</p>
      <div class="sd-grid sd-grid-3">
        <label><span>Client name <b class="sd-req">*</b></span><input type="text" id="sdClient" maxlength="80" placeholder="e.g. Amina Okello" required /></label>
        <label><span>Designed by <b class="sd-req">*</b></span><input type="text" id="sdDesigner" maxlength="80" placeholder="Designer's name" required /></label>
        <label><span>Project type <b class="sd-req">*</b></span><select id="sdProj" required><option value="">Choose…</option>${PROJECTS.map(([v, t]) => `<option value="${v}">${t}</option>`).join("")}</select></label>
      </div>
      <p class="sd-warn" id="sdProjWarn" hidden></p>
    </section>

    <section class="sd-card" id="sdStep1">
      <h3><span class="sd-n">2</span> Your location</h3>
      <p class="sd-hint">Type your town or use your phone's location.</p>
      <div class="sd-row"><input type="search" id="sdQ" placeholder="e.g. Arua, Kampala, Nairobi, Berlin…" aria-label="Search a town or city" /><button class="btn btn-primary btn-sm" id="sdFind" type="button"><i class="fa-solid fa-magnifying-glass"></i> Search</button><button class="btn btn-ghost btn-sm" id="sdGps" type="button"><i class="fa-solid fa-location-crosshairs"></i> My location</button></div>
      <div class="sd-results" id="sdRes"></div>
      <details class="sd-manual"><summary>Enter coordinates instead</summary>
        <div class="sd-row"><input type="number" step="0.0001" id="sdLat" placeholder="Latitude e.g. 3.02" aria-label="Latitude" /><input type="number" step="0.0001" id="sdLon" placeholder="Longitude e.g. 30.91" aria-label="Longitude" /><button class="btn btn-ghost btn-sm" id="sdSetLL" type="button">Use these</button></div></details>
      <p class="sd-loc" id="sdLoc"><i class="fa-solid fa-location-dot"></i> No location chosen yet.</p>
    </section>

    <section class="sd-card" id="sdStep2">
      <h3><span class="sd-n">3</span> Get your sunshine</h3>
      <div class="sd-src">
        <label><input type="radio" name="sdSrc" value="nasa" checked /> <span><b>NASA (recommended)</b><small>Long-term average sunshine from satellites.</small></span></label>
        <label><input type="radio" name="sdSrc" value="meteo" /> <span><b>Last 12 months</b><small>Recent sunshine data (Open-Meteo ERA5).</small></span></label>
      </div>
      <button class="btn btn-primary btn-sm" id="sdGet" type="button" disabled><i class="fa-solid fa-sun"></i> Get solar data</button>
      <p class="sd-status" id="sdStat" role="status"></p>
      <div id="sdSunChart"></div>
    </section>

    <section class="sd-card" id="sdStep3">
      <h3><span class="sd-n">4</span> Your appliances</h3>
      <p class="sd-hint">Pick a template (or add your own), then set each appliance, its <b>load type</b> and the time it is used (<b>From → To</b>). Hours fill in automatically; lower them for appliances that switch on and off, like a fridge (about 8–12 hours in a day).</p>
      <div class="sd-presets">${Object.keys(PRESETS).map((k) => `<button type="button" class="chip" data-preset="${k}">${k[0].toUpperCase() + k.slice(1)}</button>`).join("")}<button type="button" class="chip" data-preset="clear">Clear all</button></div>
      <div class="sd-table-wrap"><table class="sd-table">
        <thead><tr><th>Appliance</th><th>Load type</th><th>Power (W)</th><th>Qty</th><th>From</th><th>To</th><th>Hours/day</th><th>Wh/day</th><th></th></tr></thead>
        <tbody id="sdRows"></tbody></table></div>
      <p class="sd-empty" id="sdEmpty"><i class="fa-solid fa-plug-circle-plus"></i> No appliances yet. Pick a template above or click <b>Add appliance</b>. Your load profile appears here as you enter loads.</p>
      <button class="btn btn-ghost btn-sm" id="sdAdd" type="button"><i class="fa-solid fa-plus"></i> Add appliance</button>
      <details class="sd-types"><summary>What does load type mean?</summary>
        <ul>${Object.values(LT).map((t) => `<li><b>${t.n}</b> (${t.d}): power factor ${t.pf}, starting surge about ${t.s}× its running power</li>`).join("")}</ul>
        <p>Motors, compressors and pumps draw several times their power for a few seconds when they start. Ignoring this undersizes the inverter; adding up every appliance as if all run at once oversizes it. The planner uses your times and load types to size for what really happens.</p></details>
      <div class="sd-kpis" id="sdLoadKpi" hidden></div>
      <div id="sdLoadChart" hidden></div>
    </section>

    <section class="sd-card" id="sdStep4">
      <h3><span class="sd-n">5</span> Your system &amp; site</h3>
      <h4 class="sd-subh">System</h4>
      <div class="sd-grid sd-grid-3">
        <label>System type<select id="sdType"><option value="offgrid">Off-grid (solar + battery)</option><option value="hybrid">Hybrid (solar + battery + grid)</option><option value="ongrid">On-grid (no battery)</option></select></label>
        <label>Design month<select id="sdMonth"><option value="worst">Worst month (safest, off-grid)</option><option value="avg">Annual average</option></select></label>
        <label>Panel size (W)<select id="sdPanel"><option>400</option><option>450</option><option selected>550</option><option>600</option><option>650</option></select></label>
        <label>Battery type<select id="sdBat"><option value="lfp">Lithium (LiFePO4) — 90% usable</option><option value="lead">Lead-acid / gel — 50% usable</option></select></label>
        <label>Days of backup<select id="sdAut"><option value="1">1 day</option><option value="1.5">1.5 days</option><option value="2">2 days</option><option value="3">3 days</option></select></label>
        <label>System voltage<select id="sdVolt"><option value="auto">Automatic</option><option value="12">12 V</option><option value="24">24 V</option><option value="48">48 V</option></select></label>
      </div>
      <h4 class="sd-subh">Site &amp; design factors</h4>
      <div class="sd-grid sd-grid-3">
        <label>Future load growth${sel("sdGrow", [["0", "None"], ["0.1", "10% (recommended)"], ["0.2", "20%"], ["0.3", "30%"]], "0.1")}</label>
        <label>Site temperature${sel("sdTemp", [["0.05", "Cool (below 25 °C)"], ["0.08", "Warm (25–32 °C)"], ["0.12", "Hot (above 32 °C)"]], "0.08")}</label>
        <label>Shading on panels${sel("sdShade", [["0", "None"], ["0.05", "Light (early / late only)"], ["0.12", "Moderate (trees, buildings)"]], "0")}</label>
        <label>Panel cleaning (dust)${sel("sdDust", [["0.02", "Weekly"], ["0.05", "Monthly"], ["0.1", "Rarely"]], "0.05")}</label>
        <label>Panels to batteries distance${sel("sdDist", [["0.02", "Short (under 10 m)"], ["0.03", "Medium (10–30 m)"], ["0.05", "Long (over 30 m)"]], "0.03")}</label>
        <label>Mounting${sel("sdMount", [["Roof", "Roof"], ["Ground", "Ground"], ["Pole / carport", "Pole / carport"]], "Roof")}</label>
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

  /* ---------- Step 4: loads ---------- */
  const guessType = (n) => {
    n = n.toLowerCase();
    if (/fridge|freez|cooler|cold room|air ?con|\ba\/?c\b|compressor/.test(n)) return "c";
    if (/pump|borehole/.test(n)) return "p";
    if (/fan|motor|mill|drill|grind|blender|washing|saw|weld|chopper|hulle?r|lathe/.test(n)) return "m";
    if (/kettle|iron|heater|cooker|oven|boil|toaster|geyser|hair ?dryer|incandescent|hot plate/.test(n)) return "r";
    if (/led|bulb|light|tv|phone|laptop|computer|router|wi-?fi|radio|decoder|printer|projector|sound|charg/.test(n)) return "e";
    return "";
  };
  const rowHTML = (l, i) => `<tr data-i="${i}">
    <td data-label="Appliance" class="sd-c-name"><input type="text" value="${esc(l.n)}" data-k="n" aria-label="Appliance name" /></td>
    <td data-label="Load type" class="sd-c-type"><select data-k="y" aria-label="Load type">${Object.entries(LT).map(([k, t]) => `<option value="${k}"${k === l.y ? " selected" : ""}>${t.n}</option>`).join("")}</select></td>
    <td data-label="Watts" class="sd-c-w"><input type="number" min="0" step="1" value="${l.w}" data-k="w" aria-label="Power in watts" /></td>
    <td data-label="Qty" class="sd-c-q"><input type="number" min="0" step="1" value="${l.q}" data-k="q" aria-label="Quantity" /></td>
    <td data-label="From" class="sd-c-from"><select data-k="f" aria-label="Used from">${[...Array(24).keys()].map((h) => `<option value="${h}"${h === l.f ? " selected" : ""}>${HH(h)}</option>`).join("")}</select></td>
    <td data-label="To" class="sd-c-to"><select data-k="t" aria-label="Used until">${[...Array(24).keys()].map((h) => `<option value="${h}"${h === l.t ? " selected" : ""}>${h === 0 ? "24:00" : HH(h)}</option>`).join("")}</select></td>
    <td data-label="Hours" class="sd-c-h"><input type="number" min="0" max="${span(l.f, l.t)}" step="0.5" value="${l.h}" data-k="h" aria-label="Hours per day" /></td>
    <td class="sd-wh" data-label="Wh/day">${fmt(l.w * l.q * l.h, 0)}</td>
    <td class="sd-c-del"><button type="button" class="sd-del" aria-label="Remove"><i class="fa-solid fa-xmark"></i></button></td></tr>`;
  const renderRows = () => { $("#sdRows").innerHTML = S.loads.map(rowHTML).join(""); loadSummary(); };

  /* 24-hour profile: each appliance runs inside its From → To window;
     if it runs fewer hours than the window, its energy is spread evenly across it */
  /* hourly running power (W), apparent power (VA) and worst-case starting power:
     the largest single motor/compressor/pump starting while everything else at that hour runs */
  function profile() {
    const prof = Array(24).fill(0), va = Array(24).fill(0), extra = Array(24).fill(0);
    S.loads.forEach((l) => {
      if (!l.h || !l.w || !l.q) return;
      const t = LT[l.y] || LT.e, hrs = windowHours(l.f, l.t), duty = Math.min(1, l.h / hrs.length);
      hrs.forEach((h) => { prof[h] += l.w * l.q * duty; va[h] += l.w * l.q * duty / t.pf; extra[h] = Math.max(extra[h], l.w * (t.s - 1)); });
    });
    return { prof, va, surge: prof.map((p, h) => p + extra[h]) };
  }
  function loadSummary() {
    const daily = S.loads.reduce((a, l) => a + l.w * l.q * l.h, 0);
    const { prof, va, surge } = profile(), peak = Math.max(0, ...prof), peakVA = Math.max(0, ...va), surgeW = Math.max(0, ...surge);
    const connected = S.loads.reduce((a, l) => a + l.w * l.q, 0);
    const night = prof.reduce((a, v, h) => a + ((h < 7 || h >= 18) ? v : 0), 0);
    S.calc = { daily, peak, peakVA, surgeW, connected, night, prof };
    const has = daily > 0;
    $("#sdEmpty").hidden = S.loads.length > 0; root.querySelector(".sd-table-wrap").hidden = !S.loads.length;
    $("#sdLoadKpi").hidden = !has; $("#sdLoadChart").hidden = !has;
    $("#sdLoadKpi").innerHTML = has ? `<div><b>${fmt(daily / 1000, 2)} kWh</b><span>energy per day</span></div><div><b>${fmt(peak / 1000, 2)} kW</b><span>peak running demand</span></div><div><b>${fmt(surgeW / 1000, 2)} kW</b><span>starting surge (motors)</span></div><div><b>${fmt(daily ? night / daily * 100 : 0, 0)}%</b><span>used at night</span></div>` : "";
    $("#sdLoadChart").innerHTML = has ? chart(prof.map((v) => v / 1000), [...Array(24).keys()].map((h) => String(h).padStart(2, "0") + "h"), { title: "Your 24-hour load profile", unit: "kW", legend: [["lg-bar", "Load demand"]] }) : "";
  }
  $("#sdRows").addEventListener("input", (e) => {
    const tr = e.target.closest("tr"), k = e.target.dataset.k; if (!tr || !k) return;
    const l = S.loads[+tr.dataset.i];
    if (k === "n") {
      l.n = e.target.value;
      const g = guessType(l.n);
      if (g && !l.ym && g !== l.y) { l.y = g; tr.querySelector('[data-k="y"]').value = g; }
    } else if (k === "y") { l.y = e.target.value; l.ym = true; }
    else if (k === "f" || k === "t") {
      l[k] = +e.target.value; l.h = span(l.f, l.t);
      const hi = tr.querySelector('[data-k="h"]'); hi.max = l.h; hi.value = l.h;
    } else l[k] = Math.max(0, +e.target.value || 0);
    if (k === "h") l.h = Math.min(span(l.f, l.t), l.h);
    tr.querySelector(".sd-wh").textContent = fmt(l.w * l.q * l.h, 0); loadSummary();
  });
  $("#sdRows").addEventListener("click", (e) => { const b = e.target.closest(".sd-del"); if (!b) return; S.loads.splice(+b.closest("tr").dataset.i, 1); renderRows(); });
  $("#sdAdd").onclick = () => { S.loads.push({ n: "New appliance", w: 100, q: 1, f: 18, t: 20, h: 2, y: "e" }); renderRows(); };
  const markChip = (k) => root.querySelectorAll(".sd-presets [data-preset]").forEach((c) => c.classList.toggle("on", c.dataset.preset === k));
  root.querySelector(".sd-presets").addEventListener("click", (e) => {
    const b = e.target.closest("[data-preset]"); if (!b) return;
    S.loads = b.dataset.preset === "clear" ? [] : PRESETS[b.dataset.preset].map(fromPreset);
    markChip(b.dataset.preset === "clear" ? "" : b.dataset.preset);
    renderRows();
  });
  /* project details: required; choosing a project type loads its template if the table is empty */
  ["#sdClient", "#sdDesigner", "#sdProj"].forEach((id) => $(id).addEventListener(id === "#sdProj" ? "change" : "input", (e) => { e.target.classList.remove("sd-invalid"); }));
  $("#sdProj").addEventListener("change", (e) => {
    const v = e.target.value;
    if (PRESETS[v] && !S.loads.length) { S.loads = PRESETS[v].map(fromPreset); markChip(v); renderRows(); }
  });
  renderRows();

  /* ---------- Step 4: sizing ---------- */
  const STD_INV = [0.5, 1, 1.5, 2, 3, 3.5, 5, 6, 8, 10, 12, 15, 20, 25, 30, 40, 50, 60, 80, 100];
  const STD_MPPT = [10, 20, 30, 40, 50, 60, 80, 100, 150, 200, 250];
  const up = (v, list) => list.find((x) => x >= v) || Math.ceil(v);
  $("#sdCalc").onclick = () => {
    const out = $("#sdOut");
    const warn = (html, focus) => { out.hidden = false; out.innerHTML = `<p class="sd-warn"><i class="fa-solid fa-triangle-exclamation"></i> ${html}</p>`; (focus || out).scrollIntoView({ behavior: "smooth", block: "center" }); };
    /* required project details */
    const miss = [["#sdClient", "client name"], ["#sdDesigner", "designer's name"], ["#sdProj", "project type"]].filter(([id]) => !$(id).value.trim());
    miss.forEach(([id]) => $(id).classList.add("sd-invalid"));
    const pw = $("#sdProjWarn");
    if (miss.length) {
      pw.hidden = false; pw.innerHTML = `<i class="fa-solid fa-triangle-exclamation"></i> Please enter the ${miss.map((m) => m[1]).join(", ")} before creating the report.`;
      out.hidden = true; $("#sdStep0").scrollIntoView({ behavior: "smooth", block: "center" }); $(miss[0][0]).focus({ preventScroll: true }); return;
    }
    pw.hidden = true;
    if (!S.psh) return warn(`First choose a location and click <b>Get solar data</b> (steps 2–3).`, $("#sdStep1"));
    const c = S.calc; if (!c || !c.daily) return warn(`Add at least one appliance in step 4.`, $("#sdStep3"));
    const client = $("#sdClient").value.trim(), designer = $("#sdDesigner").value.trim(), proj = projName($("#sdProj").value);
    const today = new Date().toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" });
    const repNo = "EF-SP-" + new Date().toISOString().slice(2, 10).replace(/-/g, "") + "-" + String(Math.floor(Math.random() * 900 + 100));
    const type = $("#sdType").value, panelW = +$("#sdPanel").value, bat = $("#sdBat").value, aut = +$("#sdAut").value;
    const avg = S.psh.reduce((a, b) => a + b, 0) / 12, worst = Math.min(...S.psh);
    const pshD = $("#sdMonth").value === "worst" ? worst : avg;
    /* design factors */
    const g = +$("#sdGrow").value, lT = +$("#sdTemp").value, lS = +$("#sdShade").value, lD = +$("#sdDust").value, lW = +$("#sdDist").value, mount = $("#sdMount").value;
    const optTxt = (id) => $(id).selectedOptions[0].textContent;
    const E = c.daily * (1 + g), peakW = c.peak * (1 + g), peakVA = c.peakVA * (1 + g), surgeW = c.surgeW * (1 + g);
    const pf = c.peakVA ? c.peak / c.peakVA : 1;
    const invEff = 0.93, mpptEff = 0.98, misc = 0.97;                 // misc = module mismatch, ageing, connections
    const rte = bat === "lfp" ? 0.95 : 0.85;                           // battery round-trip efficiency
    const conv = type === "ongrid" ? 0.97 : mpptEff * invEff;
    const PRpv = misc * (1 - lT) * (1 - lS) * (1 - lD) * (1 - lW) * conv;
    const nf = type === "ongrid" ? 0 : c.night / c.daily;              // share of energy that passes through the battery
    const PR = PRpv / ((1 - nf) + nf / rte);                           // overall performance ratio
    const kWp = E / 1000 / (pshD * PR);
    const nPan = Math.max(1, Math.ceil(kWp * 1000 / panelW)), arrayW = nPan * panelW;
    const sysV = $("#sdVolt").value !== "auto" ? +$("#sdVolt").value : (E < 1500 && peakW < 1200 ? 12 : E < 5000 && peakW < 3000 ? 24 : 48);
    const dod = bat === "lfp" ? 0.9 : 0.5;
    const batE = type === "offgrid" ? E * aut : type === "hybrid" ? c.night * (1 + g) * aut : 0;  // Wh to store
    let batKWh = batE / (dod * invEff) / 1000, batAh = batKWh * 1000 / sysV;
    /* the battery must also deliver the peak current safely (LiFePO4 ≈ 0.5C, lead-acid ≈ 0.2C continuous) */
    const peakI = peakW / sysV / invEff, cRate = bat === "lfp" ? 0.5 : 0.2;
    let batBoost = false;
    if (type !== "ongrid" && batAh < peakI / cRate) { batAh = peakI / cRate; batKWh = batAh * sysV / 1000; batBoost = true; }
    /* inverter: continuous ≥ 1.25 × peak apparent power; surge (≈ 2× rating for a few seconds) ≥ worst starting power */
    const invCont = peakVA * 1.25 / 1000, invSurge = surgeW / 2 / 1000;
    const invKW = up(Math.max(invCont, invSurge), STD_INV);
    const surgeLed = invSurge > invCont;
    const needA = arrayW / sysV * 1.25;                        // charge current incl. 25% safety margin
    const nMppt = Math.max(1, Math.ceil(needA / 150));          // split above 150 A into parallel controllers
    const mpptA = up(needA / nMppt, STD_MPPT);
    const mpptTxt = (nMppt > 1 ? nMppt + " × " : "") + mpptA + " A";
    const prodM = S.psh.map((p, m) => arrayW / 1000 * p * PR * DAYS[m]);
    const demM = DAYS.map((d) => E / 1000 * d);
    const yearProd = prodM.reduce((a, b) => a + b, 0), yearDem = demM.reduce((a, b) => a + b, 0);
    /* average-day solar curve (bell shape over 6am–6pm) vs load */
    const shape = [...Array(24).keys()].map((h) => Math.max(0, Math.sin(Math.PI * (h + 0.5 - 6) / 12))); const st = shape.reduce((a, b) => a + b, 0);
    const solarDay = shape.map((s) => arrayW / 1000 * avg * PRpv * s / st);
    const summary = `Client: ${client}. Project: ${proj}. ${S.loc.name}: ${fmt(E / 1000, 2)} kWh/day load (incl. ${Math.round(g * 100)}% growth), peak ${fmt(peakW / 1000, 2)} kW, surge ${fmt(surgeW / 1000, 2)} kW. ${nPan} × ${panelW} W panels (${fmt(arrayW / 1000, 2)} kWp), ${type === "ongrid" ? "no battery" : fmt(batKWh, 1) + " kWh battery"}, ${invKW} kVA inverter. Designed by ${designer}.`;
    /* sizing checks: load behaviour that leads to over- or undersizing */
    const used = (y) => S.loads.filter((l) => l.y === y && l.w * l.q * l.h > 0);
    const big = S.loads.filter((l) => (LT[l.y] || LT.e).s >= 3).sort((x, y) => y.w * (LT[y.y].s) - x.w * (LT[x.y].s))[0];
    const checks = [];
    if (c.connected > c.peak * 1.15) checks.push(["ok", `Not everything runs at the same time: the connected load is ${fmt(c.connected / 1000, 2)} kW but the real peak from your schedule is ${fmt(c.peak / 1000, 2)} kW. The inverter is sized on the real peak, which avoids oversizing.`]);
    if (big) checks.push([surgeLed ? "warn" : "ok", `${esc(big.n)} (a ${LT[big.y].n.toLowerCase()} load) can draw about ${fmt(big.w * LT[big.y].s / 1000, 2)} kW for a few seconds when it starts. ${surgeLed ? "This starting surge, not the running load, decides the inverter size." : "The inverter's surge rating covers this."} A soft starter or an inverter-type (variable-speed) model reduces the surge.`]);
    if (used("p").some((l) => l.w >= 750)) checks.push(["tip", "For a large pump, a DC solar pump with its own controller (VFD) can run straight from the panels in the day and avoid the battery and inverter surge."]);
    if (pf < 0.88) checks.push(["warn", `The loads have a low power factor (${fmt(pf, 2)}), so the inverter is rated in kVA: ${fmt(c.peakVA * (1 + g) / 1000, 2)} kVA for ${fmt(peakW / 1000, 2)} kW.`]);
    const heat = used("r").filter((l) => l.w >= 1000);
    if (heat.length) checks.push(["tip", `Heating appliances (${heat.map((l) => esc(l.n)).join(", ")}) use a lot of energy. Use them around midday when the sun is strongest, or use LPG or improved cookstoves instead to cut the system size.`]);
    if (batBoost) checks.push(["warn", `The battery bank was increased to ${fmt(batAh, 0)} Ah so it can safely supply the peak current of about ${fmt(peakI, 0)} A (${bat === "lfp" ? "0.5C for LiFePO4" : "0.2C for lead-acid"}).`]);
    if (type !== "ongrid" && nf > 0.5) checks.push(["tip", `${fmt(nf * 100, 0)}% of the energy is used at night and must pass through the battery. Moving some loads to the daytime makes the battery smaller and cheaper.`]);
    if (type !== "ongrid" && bat === "lead" && nf > 0.4) checks.push(["tip", "With this much night use, a lithium (LiFePO4) battery usually lasts 3–4 times longer than lead-acid."]);
    if (g > 0) checks.push(["ok", `A ${Math.round(g * 100)}% margin is included for future loads.`]);
    if (lS >= 0.12) checks.push(["warn", "Moderate shading cuts output a lot. Check whether panels can be moved or trees trimmed before buying more panels."]);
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
      ["Mounting structure", `${mount} · tilt about ${Math.max(10, Math.round(Math.abs(S.loc.lat)))}°, facing ${S.loc.lat >= 0 ? "south" : "north"}`, "Roof or ground racking", `for ${nPan} panels`],
      ...(type !== "ongrid" ? [
        ["Battery bank", `${bat === "lfp" ? "LiFePO4 with BMS" : "Deep-cycle lead-acid / gel"} · ${aut} day(s) backup`, `${fmt(batKWh, 1)} kWh · ${fmt(batAh, 0)} Ah @ ${sysV} V`, `${ser * par} × 12 V ${unitAh} Ah (${ser} in series × ${par} parallel)`],
        ["MPPT charge controller", "Or built into a hybrid inverter", `${mpptA} A @ ${sysV} V`, `${nMppt}`]] : []),
      ["Inverter", `${type === "ongrid" ? "Grid-tied" : type === "hybrid" ? "Hybrid" : "Off-grid"}, pure sine wave · surge ≥ ${fmt(Math.max(surgeW / 1000, invKW * 1.5), 1)} kW for 5 s`, `${invKW} kVA continuous`, "1"],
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
          <dl><dt>Client</dt><dd>${esc(client)}</dd><dt>Project</dt><dd>${esc(proj)}</dd><dt>Designed by</dt><dd>${esc(designer)}</dd><dt>Date</dt><dd>${esc(today)}</dd><dt>Report no.</dt><dd>${esc(repNo)}</dd></dl></div>
      </div>
      <h4 class="sd-tbl-h"><i class="fa-solid fa-location-dot"></i> Project &amp; location</h4>
      <div class="sd-tbl-wrap"><table class="sd-tbl sd-kv"><tbody>
        <tr><td><b>Client</b></td><td>${esc(client)}</td><td><b>Project type</b></td><td>${esc(proj)}</td></tr>
        <tr><td><b>Location</b></td><td>${esc(S.loc.name)}</td><td><b>Coordinates</b></td><td>${S.loc.lat}, ${S.loc.lon}</td></tr>
        <tr><td><b>System type</b></td><td>${type === "offgrid" ? "Off-grid (solar + battery)" : type === "hybrid" ? "Hybrid (solar + battery + grid)" : "On-grid (no battery)"}</td><td><b>Design month</b></td><td>${$("#sdMonth").value === "worst" ? "Worst month" : "Annual average"} (${fmt(pshD, 2)} peak sun hours)</td></tr>
        <tr><td><b>Solar data</b></td><td colspan="3">${esc(S.srcLabel)}</td></tr>
        <tr><td><b>Battery type</b></td><td>${bat === "lfp" ? "Lithium (LiFePO4), 90% usable" : "Lead-acid / gel, 50% usable"}</td><td><b>Days of backup</b></td><td>${aut}</td></tr>
        <tr><td><b>Mounting</b></td><td>${esc(mount)}</td><td><b>System voltage</b></td><td>${sysV} V DC</td></tr>
      </tbody></table></div>
      <h4 class="sd-tbl-h"><i class="fa-solid fa-sun"></i> Solar resource (peak sun hours per day)</h4>
      <div class="sd-tbl-wrap"><table class="sd-tbl sd-months"><thead><tr>${MONTHS.map((m) => `<th>${m}</th>`).join("")}<th>Avg</th></tr></thead><tbody><tr>${S.psh.map((v) => `<td${v === worst ? ' class="lo"' : ""}>${fmt(v, 2)}</td>`).join("")}<td><b>${fmt(avg, 2)}</b></td></tr></tbody></table></div>
      <h4 class="sd-tbl-h"><i class="fa-solid fa-plug"></i> Load schedule</h4>
      <div class="sd-tbl-wrap"><table class="sd-tbl"><thead><tr><th>Appliance</th><th>Load type</th><th>Power</th><th>Qty</th><th>Used</th><th>Hours/day</th><th>Wh/day</th></tr></thead><tbody>
        ${S.loads.map((l) => `<tr><td><b>${esc(l.n)}</b></td><td>${LT[l.y].n}<small>PF ${LT[l.y].pf} · surge ${LT[l.y].s}×</small></td><td>${fmt(l.w, 0)} W</td><td>${l.q}</td><td>${HH(l.f)} – ${l.t === 0 ? "24:00" : HH(l.t)}</td><td>${l.h}</td><td>${fmt(l.w * l.q * l.h, 0)}</td></tr>`).join("")}
        <tr class="tot"><td><b>Total</b></td><td colspan="5">Peak demand ${fmt(c.peak / 1000, 2)} kW · connected load ${fmt(c.connected / 1000, 2)} kW · ${fmt(c.daily ? c.night / c.daily * 100 : 0, 0)}% used at night</td><td><b>${fmt(c.daily, 0)}</b></td></tr>
      </tbody></table></div>
      ${chart(c.prof.map((v) => v / 1000), [...Array(24).keys()].map((h) => String(h).padStart(2, "0") + "h"), { title: "24-hour load profile", unit: "kW", legend: [["lg-bar", "Load demand"]] })}
      <h4 class="sd-tbl-h"><i class="fa-solid fa-wave-square"></i> Load behaviour &amp; design factors</h4>
      <div class="sd-tbl-wrap"><table class="sd-tbl sd-kv"><tbody>
        <tr><td><b>Daily energy</b></td><td>${fmt(c.daily / 1000, 2)} kWh → <b>${fmt(E / 1000, 2)} kWh</b> with ${Math.round(g * 100)}% growth</td><td><b>Peak running power</b></td><td>${fmt(peakW / 1000, 2)} kW</td></tr>
        <tr><td><b>Apparent power</b></td><td>${fmt(peakVA / 1000, 2)} kVA (power factor ${fmt(pf, 2)})</td><td><b>Starting surge</b></td><td>${fmt(surgeW / 1000, 2)} kW for a few seconds</td></tr>
        <tr><td><b>Connected load</b></td><td>${fmt(c.connected / 1000, 2)} kW (all appliances on together)</td><td><b>Night share</b></td><td>${fmt(nf * 100 || c.night / c.daily * 100, 0)}% of daily energy</td></tr>
        <tr><td><b>Site temperature</b></td><td>${optTxt("#sdTemp")} · ${Math.round(lT * 100)}% loss</td><td><b>Shading</b></td><td>${optTxt("#sdShade")} · ${Math.round(lS * 100)}% loss</td></tr>
        <tr><td><b>Dust / cleaning</b></td><td>${optTxt("#sdDust")} · ${Math.round(lD * 100)}% loss</td><td><b>Cable distance</b></td><td>${optTxt("#sdDist")} · ${Math.round(lW * 100)}% loss</td></tr>
        <tr><td><b>Efficiencies</b></td><td>${type === "ongrid" ? "Inverter 97%" : `MPPT 98% · inverter 93% · battery round trip ${Math.round(rte * 100)}%`}</td><td><b>Performance ratio</b></td><td><b>${fmt(PR, 2)}</b> overall</td></tr>
      </tbody></table></div>
      ${checks.length ? `<h4 class="sd-tbl-h"><i class="fa-solid fa-list-check"></i> Sizing checks</h4><ul class="sd-checks">${checks.map(([k, t]) => `<li class="${k}"><i class="fa-solid ${k === "warn" ? "fa-triangle-exclamation" : k === "tip" ? "fa-lightbulb" : "fa-circle-check"}"></i><span>${t}</span></li>`).join("")}</ul>` : ""}
      <h3 class="sd-res-h"><i class="fa-solid fa-solar-panel"></i> Recommended solar system</h3>
      <p class="sd-hint">${esc(S.loc.name)} · ${type === "offgrid" ? "Off-grid" : type === "hybrid" ? "Hybrid" : "On-grid"} · designed on ${fmt(pshD, 2)} peak sun hours (${$("#sdMonth").value === "worst" ? "worst month" : "annual average"}) · ${esc(S.srcLabel)}</p>
      <div class="sd-res">
        <div class="sd-big"><i class="fa-solid fa-solar-panel"></i><b>${fmt(arrayW / 1000, 2)} kWp</b><span>Solar array: <strong>${nPan} × ${panelW} W</strong> panels</span></div>
        ${type !== "ongrid" ? `<div class="sd-big"><i class="fa-solid fa-car-battery"></i><b>${fmt(batKWh, 1)} kWh</b><span>Battery bank: <strong>${fmt(batAh, 0)} Ah @ ${sysV} V</strong> ${bat === "lfp" ? "LiFePO4" : "lead-acid"}</span></div>` : ""}
        <div class="sd-big"><i class="fa-solid fa-plug"></i><b>${invKW} kVA</b><span>${type === "ongrid" ? "Grid-tied inverter" : type === "hybrid" ? "Hybrid inverter" : "Off-grid inverter"} (pure sine wave)</span></div>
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
      <p class="sd-note"><i class="fa-solid fa-circle-info"></i> Indicative sizing using an overall performance ratio of ${fmt(PR, 2)} (temperature, dust, shading, cable, MPPT, inverter and battery losses) and ${Math.round(dod * 100)}% usable battery capacity. A professional design also checks shading, roof space, cable voltage drop, string voltages and local regulations.</p>
      <div class="sd-cost">
        <div class="sd-cost-txt"><h4><i class="fa-solid fa-file-invoice-dollar"></i> Costing &amp; installation</h4>
          <p>Prices depend on equipment brands, your site and transport, so we don't show them here. Our engineers will check this design, send a full costed quotation (equipment, installation and commissioning), and can install and manage the system for you.</p>
          <ul><li>Design check by an engineer</li><li>Itemised quotation</li><li>Installation &amp; commissioning</li><li>Monitoring &amp; maintenance</li></ul></div>
        <div class="sd-cost-btns"><a class="btn btn-primary" href="support.html?msg=${encodeURIComponent("Please check my solar plan and send a costed quotation for installation.\n\n" + summary)}"><i class="fa-solid fa-user-gear"></i> Consult our experts</a><button type="button" class="btn btn-ghost" id="sdPrint"><i class="fa-solid fa-print"></i> Print / save as PDF</button><button type="button" class="btn btn-ghost" id="sdToIg"><i class="fa-solid fa-brain"></i> Optimise in IntelliGrid</button></div>
      </div>
      <p class="sd-rep-foot">Designed by <b>${esc(designer)}</b> for <b>${esc(client)}</b> with the <b>Erifusion Lab Solar Planner</b> · Discover · Innovate · Transform · erifusionlab@gmail.com · Preliminary estimate: have it checked by an engineer before buying or installing equipment.</p>`;
    out.querySelector("#sdPrint").onclick = () => window.print();
    out.querySelector("#sdToIg").onclick = () => {
      try {
        sessionStorage.setItem("ef.ig.handoff", JSON.stringify({ at: Date.now(), name: client + " (from Solar Planner)", lat: S.loc.lat, lon: S.loc.lon, place: S.loc.name, type: $("#sdProj").value,
          kwp: +(arrayW / 1000).toFixed(2), invKw: +(invKW * pf).toFixed(2), invKva: invKW, batKwh: type === "ongrid" ? 0 : +(+batKWh).toFixed(1), chem: bat, sysType: type,
          loads: S.loads.map((l) => ({ name: l.n, qty: l.q, w: l.w, from: l.f, to: l.t, hours: l.h, surge: LT[l.y].s })) }));
      } catch (e) { /* storage blocked: open IntelliGrid empty */ }
      location.href = "intelligrid.html";
    };
    out.scrollIntoView({ behavior: "smooth", block: "start" });
  };
})();
