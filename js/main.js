/* ==========================================================
   ERIFUSION LAB (EF) — Page features (each runs only if its element exists)
   ========================================================== */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const EF = window.EF;
  const esc = EF.esc;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const root = document.documentElement;

  /* ---------- Reveal (defined first so renderers can use it) ---------- */
  const revealer = new IntersectionObserver((ents) => ents.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); revealer.unobserve(en.target); } }), { threshold: 0.1 });
  function observeReveals(scope = document) { $$(".reveal:not(.in)", scope).forEach((el) => revealer.observe(el)); }

  /* ---------- Home: service categories ---------- */
  const GROUPS = window.EF_SERVICE_GROUPS || [];
  const SCATS = window.EF_SERVICE_CATS || [];
  const gById = (id) => GROUPS.find((g) => g.id === id);
  if ($("#catGrid")) {
    $("#catGrid").innerHTML = SCATS.map((c, i) =>
      `<article class="cat reveal${i === 0 ? " cat-hot" : ""}">
        <span class="cat-ico"><i class="fa-solid ${c.icon}"></i></span>
        <h3>${esc(c.name)}</h3>
        <p>${esc(c.d)}.</p>
        <ul class="cat-list">${c.groups.map((id) => { const g = gById(id); return `<li><a href="${window.EF_GROUP_HREF(g)}"><i class="fa-solid ${g.icon}"></i>${esc(g.name)}</a></li>`; }).join("")}</ul>
        <a class="cat-more" href="${c.page || "services.html#" + c.id}">Explore <i class="fa-solid fa-arrow-right"></i></a>
      </article>`).join("");
  }

  /* ---------- Products (full on products page, compact on home) ---------- */
  const PRODUCTS = window.EF_PRODUCTS || [];
  const slug = (s) => "p-" + s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const prodCard = (p) =>
      `<article class="prod reveal${p.hot ? " hot" : ""}" id="${slug(p.name)}">
        ${p.hot ? '<span class="prod-flag">Featured</span>' : ""}
        <div class="prod-top"><span class="prod-ico"><i class="fa-solid ${p.icon}"></i></span><span class="prod-tag">${esc(p.tag)}</span></div>
        <h3>${esc(p.name)}</h3>
        <p>${esc(p.pitch)}</p>
        <ul class="ticks">${p.feats.map((f) => `<li>${esc(f)}</li>`).join("")}</ul>
        <div class="prod-cta">
          <a href="support.html?type=demo" class="btn btn-primary btn-sm" data-add="Product demo: ${esc(p.name)}" data-go="support.html?type=demo">Request a demo</a>
          <a href="support.html?type=project" class="btn btn-ghost btn-sm" data-add="Product quote: ${esc(p.name)}" data-go="support.html?type=project">Get price</a>
        </div>
      </article>`;
  if ($("#prodGrid")) {
    $("#prodGrid").innerHTML = (window.EF_PRODUCT_CATS || []).map((c, i) =>
      `<div class="pcat" id="${c.id}">
        <div class="pcat-head reveal"><span class="pcat-no">${String(i + 1).padStart(2, "0")}</span><span class="cat-ico"><i class="fa-solid ${c.icon}"></i></span><div><h2>${esc(c.name)}</h2><p>${esc(c.d)}</p></div></div>
        <div class="prod-grid">${PRODUCTS.filter((p) => p.cat === c.id.replace("cat-", "")).map(prodCard).join("")}</div>
      </div>`).join("");
  }
  $$("[data-products]").forEach((host) => {
    host.innerHTML = PRODUCTS.filter((p) => p.sector === host.dataset.products).map(prodCard).join("");
  });
  if ($("#homeProducts")) {
    $("#homeProducts").innerHTML = PRODUCTS.slice(0, 4).map((p) =>
      `<a class="mini-prod reveal" href="products.html">
        <span class="prod-ico"><i class="fa-solid ${p.icon}"></i></span>
        <div><span class="prod-tag">${esc(p.tag)}</span><h3>${esc(p.name)}</h3><p>${esc(p.pitch)}</p></div>
      </a>`).join("");
  }

  /* ---------- Services page ---------- */
  if ($("#svcGroups")) {
    const onlyCat = $("#svcGroups").dataset.sector;
    const CATS_SHOWN = onlyCat ? SCATS.filter((c) => c.id === onlyCat) : SCATS;
    if ($("#svcNav")) $("#svcNav").innerHTML = (onlyCat ? [] : SCATS).map((c) => `<a href="#${c.id}"><i class="fa-solid ${c.icon}"></i>${esc(c.name)}</a>`).join("");
    let n = 0;
    const groupCard = (g) => { n++; return `<article class="svc-group reveal${g.highlight ? " svc-hot" : ""}" id="${g.id}">
        <div class="svc-info">
          <div class="svc-head"><span class="cat-ico"><i class="fa-solid ${g.icon}"></i></span></div>
          <h2>${esc(g.name)}</h2>
          <p>${esc(g.lead)}</p>
          ${g.desc ? `<p class="svc-desc">${esc(g.desc)}</p>` : ""}
          <p class="svc-tools"><i class="fa-solid fa-toolbox"></i> ${esc(g.tools)}</p>
          <a class="btn btn-primary btn-sm" href="${g.id === "training" ? "training.html#online" : "support.html?sector=" + g.sector + "&type=" + g.support}">${g.support === "remote" ? '<i class="fa-solid fa-headset"></i> Request support' : g.id === "training" ? "View courses" : "Request this service"}</a>
        </div>
        <div class="svc-items">
          <p class="svc-hint">Tap to add to your request</p>
          <div class="svc-chips">${g.items.map((x) => `<button type="button" class="chip" aria-pressed="${EF.has(x)}" data-svc="${esc(x)}"><i class="fa-solid ${EF.has(x) ? "fa-check" : "fa-plus"}"></i>${esc(x)}</button>`).join("")}</div>
          ${g.deliver ? `<div class="svc-deliver"><p class="svc-hint">What you receive</p><ul>${g.deliver.map((d) => `<li><i class="fa-solid fa-file-circle-check"></i>${esc(d)}</li>`).join("")}</ul></div>` : ""}
        </div>
      </article>`; };
    $("#svcGroups").innerHTML = onlyCat ? CATS_SHOWN[0].groups.map((id) => groupCard(gById(id))).join("") : SCATS.map((c, i) =>
      `<section class="svc-cat" id="${c.id}">
        <div class="svc-cat-head reveal"><span class="pcat-no">${String(i + 1).padStart(2, "0")}</span><div><h2>${esc(c.name)}</h2><p>${esc(c.d)}</p></div><a class="mk-link" href="${c.page}">Open ${esc(c.name)} <i class="fa-solid fa-arrow-right"></i></a></div>
        ${c.groups.map((id) => groupCard(gById(id))).join("")}
      </section>`).join("");
    $("#svcGroups").addEventListener("click", (e) => { const b = e.target.closest("[data-svc]"); if (b) EF.toggle(b.dataset.svc); });
    const sync = () => {
      $$("#svcGroups [data-svc]").forEach((b) => {
        const on = EF.has(b.dataset.svc);
        b.setAttribute("aria-pressed", on);
        b.querySelector("i").className = "fa-solid " + (on ? "fa-check" : "fa-plus");
      });
      if ($("#selCount")) $("#selCount").textContent = EF.cart.size;
    };
    EF.onCart(sync); sync();
    const spy = new IntersectionObserver((ents) => ents.forEach((en) => {
      if (en.isIntersecting) $$("#svcNav a").forEach((a) => a.classList.toggle("on", a.getAttribute("href") === "#" + en.target.id));
    }), { rootMargin: "-35% 0px -60% 0px" });
    $$(".svc-cat").forEach((g) => spy.observe(g));
  }

  /* ---------- Training ---------- */
  if ($("#courseGrid")) {
    $("#courseGrid").innerHTML = (window.EF_COURSES || []).map((c) =>
      `<article class="card course reveal">
        <div class="c-top"><i class="fa-solid ${c.icon}"></i><span class="tag">${esc(c.tag)}</span></div>
        <h4>${esc(c.n)}</h4>
        <div class="meta"><span><i class="fa-regular fa-clock"></i>${esc(c.dur)}</span><span><i class="fa-solid fa-signal"></i>${esc(c.lvl)}</span></div>
        <a href="support.html?type=training" class="tool-add" data-add="Training: ${esc(c.n)}" data-go="support.html?type=training"><i class="fa-solid fa-user-plus"></i>Register interest</a>
      </article>`).join("");
  }

  /* ---------- FAQ ---------- */
  if ($("#faqList")) {
    $("#faqList").innerHTML = (window.EF_FAQ || []).map((f) => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join("");
  }

  /* ---------- Industries ---------- */
  if ($("#indGrid")) {
    $("#indGrid").innerHTML = (window.EF_INDUSTRIES || []).map((x) =>
      `<article class="card ind reveal"><i class="fa-solid ${x.icon}"></i><h4>${esc(x.n)}</h4><p>${esc(x.d)}</p></article>`).join("");
  }

  /* ---------- Marquee ---------- */
  if ($("#marquee")) {
    const mq = ["HOMER Pro", "PVsyst", "ETAP", "DIgSILENT PowerFactory", "MATLAB / Simulink", "AutoCAD Electrical", "Power BI", "Python",
      "TensorFlow", "Figma", "Adobe Creative Cloud", "React", "Flutter", "ESP32", "Node-RED", "KoboToolbox", "PSS®E", "RETScreen", "SAM (NREL)", "QGIS"];
    $("#marquee").innerHTML = [...mq, ...mq].map((x) => `<span>${esc(x)}</span>`).join("");
  }

  /* ---------- Hero rotator ---------- */
  const rot = $("#rotator");
  if (rot && !reduceMotion) {
    const phrases = ["design brands", "build software", "analyse data", "design solar systems", "install hardware", "repair & support systems", "train teams"];
    let i = 0, ch = phrases[0].length, del = true;
    setTimeout(function step() {
      const w = phrases[i];
      if (del) { ch--; rot.textContent = w.slice(0, ch); if (ch <= 0) { del = false; i = (i + 1) % phrases.length; } setTimeout(step, 35); }
      else { const n = phrases[i]; ch++; rot.textContent = n.slice(0, ch); if (ch >= n.length) { del = true; setTimeout(step, 1800); } else setTimeout(step, 65); }
    }, 1800);
  }

  /* ---------- Software catalogue ---------- */
  if ($("#swGrid")) {
    const TOOLS = window.EF_TOOLS || [];
    const CATS = window.EF_TOOL_CATS || [];
    const catLabel = Object.fromEntries(CATS.map((c) => [c.id, c.label]));
    const icoClass = { power: "c-navy", sim: "c-blue", dev: "c-blue", data: "c-navy", ai: "c-blue", iot: "c-navy" };
    let swCat = "all", swQ = "", swAll = false;
    $("#swFilters").innerHTML = CATS.map((c) => {
      const n = c.id === "all" ? TOOLS.length : TOOLS.filter((t) => t.c === c.id).length;
      return `<button class="sw-filter" role="tab" aria-selected="${c.id === "all"}" data-cat="${c.id}"><i class="fa-solid ${c.icon}"></i>${esc(c.label)} <small>(${n})</small></button>`;
    }).join("");
    const initials = (name) => {
      const w = name.replace(/[^A-Za-z0-9 /+*.-]/g, "").split(/[\s/]+/).filter(Boolean);
      return (w.length === 1 ? w[0].slice(0, 2) : w[0][0] + w[1][0]).toUpperCase();
    };
    const renderTools = () => {
      const q = swQ.trim().toLowerCase();
      let list = TOOLS.filter((t) => (q || swCat === "all" || t.c === swCat) && (!q || (t.n + " " + t.d + " " + catLabel[t.c]).toLowerCase().includes(q)));
      list = list.slice().sort((a, b) => (b.top ? 1 : 0) - (a.top ? 1 : 0));
      const total = list.length, LIMIT = 12;
      if (!swAll && !q) list = list.slice(0, LIMIT);
      const more = $("#swMore");
      more.hidden = swAll || !!q || total <= LIMIT;
      more.innerHTML = `<i class="fa-solid fa-chevron-down"></i> Show all ${total} tools`;
      $("#swCount").textContent = `Showing ${list.length} of ${total} tools${swCat !== "all" && !q ? " in " + catLabel[swCat] : ""}${q ? ` matching “${swQ}”` : ""}`;
      $("#swGrid").innerHTML = list.length ? list.map((t) => {
        const item = "Software support: " + t.n, on = EF.has(item);
        return `<article class="tool${t.top ? " has-badge" : ""}">
          ${t.top ? '<span class="badge-top">CORE</span>' : ""}
          <div class="tool-top"><span class="tool-ico ${icoClass[t.c] || ""}">${esc(initials(t.n))}</span><div><h4>${esc(t.n)}</h4><span class="tcat">${esc(catLabel[t.c])}</span></div></div>
          <p>${esc(t.d)}</p>
          <button type="button" class="tool-add" aria-pressed="${on}" data-tool="${esc(item)}"><i class="fa-solid ${on ? "fa-check" : "fa-plus"}"></i>${on ? "Added" : "Request support"}</button>
        </article>`;
      }).join("") : `<div class="sw-empty"><i class="fa-solid fa-magnifying-glass"></i> No match. <a href="support.html?type=general" class="link">Ask us about “${esc(swQ)}”</a></div>`;
    };
    $("#swFilters").addEventListener("click", (e) => {
      const b = e.target.closest("[data-cat]"); if (!b) return;
      swCat = b.dataset.cat; swAll = false;
      $$(".sw-filter").forEach((x) => x.setAttribute("aria-selected", x === b));
      renderTools();
    });
    let t;
    $("#swSearch").addEventListener("input", (e) => { clearTimeout(t); t = setTimeout(() => { swQ = e.target.value; renderTools(); }, 120); });
    $("#swMore").addEventListener("click", () => { swAll = true; renderTools(); });
    $("#swGrid").addEventListener("click", (e) => { const b = e.target.closest("[data-tool]"); if (b) EF.toggle(b.dataset.tool); });
    EF.onCart(renderTools);
    renderTools();
  }

  /* ---------- Solar estimator ---------- */
  if ($("#calcForm")) {
    $("#calcForm").addEventListener("submit", (e) => e.preventDefault());
    const C = (id) => document.getElementById(id);
    const fmt = (n, d = 1) => Number(n).toLocaleString(undefined, { maximumFractionDigits: d });
    let last = null;
    const calc = () => {
      const kwh = +C("c-kwh").value, peak = +C("c-peak").value, psh = +C("c-psh").value;
      const type = C("c-type").value, wp = +C("c-wp").value, auto = +C("c-auto").value;
      C("o-kwh").textContent = fmt(kwh, 0); C("o-peak").textContent = fmt(peak); C("o-psh").textContent = psh.toFixed(1); C("o-auto").textContent = fmt(auto);
      C("autoWrap").style.display = type === "grid" ? "none" : "";
      const PR = 0.75, DOD = 0.8;
      const panels = Math.ceil(((kwh / (psh * PR)) * 1000) / wp);
      const kwp = (panels * wp) / 1000;
      const usable = type === "offgrid" ? kwh * auto : type === "hybrid" ? kwh * 0.5 * auto : 0;
      const nominal = usable / DOD;
      const inv = Math.ceil(Math.max(1, peak * 1.25) * 2) / 2;
      const yieldY = kwp * psh * 365 * PR;
      C("r-kwp").textContent = fmt(kwp) + " kWp";
      C("r-panels").textContent = `${panels} × ${wp} Wp panels · ~${fmt(panels * 2.6, 0)} m² roof`;
      C("r-batt").textContent = type === "grid" ? "Not required" : fmt(nominal) + " kWh";
      C("r-battu").textContent = type === "grid" ? "grid acts as storage" : `${fmt(usable)} kWh usable`;
      C("r-inv").textContent = fmt(inv) + " kW";
      C("r-yield").textContent = fmt(yieldY / 1000) + " MWh";
      C("r-co2").textContent = `≈ ${fmt((yieldY * 0.5) / 1000)} t CO₂ avoided / year`;
      const label = { hybrid: "Hybrid", offgrid: "Off-grid", grid: "Grid-tied" }[type];
      last = `Solar design: ${label}, ${fmt(kwh, 0)} kWh/day, ${fmt(peak)} kW peak → ~${fmt(kwp)} kWp PV` + (type === "grid" ? "" : `, ~${fmt(nominal)} kWh battery`) + `, ${fmt(inv)} kW inverter`;
    };
    ["c-kwh", "c-peak", "c-psh", "c-type", "c-wp", "c-auto"].forEach((id) => C(id).addEventListener("input", () => { $$("#presets button").forEach((b) => b.classList.remove("on")); calc(); }));
    $("#presets").addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      C("c-kwh").value = b.dataset.kwh; C("c-peak").value = b.dataset.peak; calc();
      $$("#presets button").forEach((x) => x.classList.toggle("on", x === b));
    });
    C("calcSend").addEventListener("click", () => {
      [...EF.cart].filter((x) => x.startsWith("Solar design:")).forEach((x) => EF.cart.delete(x));
      EF.add(last);
      setTimeout(() => { location.href = "support.html?type=project"; }, 450);
    });
    calc();
  }

  /* ---------- Data Lab demo ---------- */
  if ($("#demoChart")) {
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const sample = {
      labels: months.map((m) => m + " 2025"),
      series: {
        "Load consumption (kWh)": [2840, 2760, 2930, 2880, 3010, 3120, 3180, 3250, 3190, 3300, 3380, 3460],
        "Solar generation (kWh)": [1920, 1980, 1870, 1650, 1580, 1610, 1700, 1820, 1940, 1880, 1760, 1850],
        "Grid import (kWh)": [920, 780, 1060, 1230, 1430, 1510, 1480, 1430, 1250, 1420, 1620, 1610],
        "Solar share (%)": [67.6, 71.7, 63.8, 57.3, 52.5, 51.6, 53.5, 56.0, 60.8, 57.0, 52.1, 53.5]
      }
    };
    let dataset = sample, metric = Object.keys(sample.series)[0], chart = null, showTable = false;
    const linreg = (y) => {
      const n = y.length; let sx = 0, sy = 0, sxy = 0, sxx = 0;
      for (let i = 0; i < n; i++) { sx += i; sy += y[i]; sxy += i * y[i]; sxx += i * i; }
      const m = (n * sxy - sx * sy) / (n * sxx - sx * sx || 1);
      return { m, b: (sy - m * sx) / n };
    };
    const nf = (v) => Number(v).toLocaleString(undefined, { maximumFractionDigits: Math.abs(v) < 100 ? 1 : 0 });
    const cssVar = (n) => getComputedStyle(root).getPropertyValue(n).trim();
    const build = () => {
      const y = dataset.series[metric].map(Number);
      const fc = $("#demoForecast").checked && y.length >= 3, H = fc ? 6 : 0;
      const labels = dataset.labels.slice(); for (let i = 1; i <= H; i++) labels.push("F+" + i);
      const actual = y.concat(Array(H).fill(null));
      let forecast = null;
      if (fc) {
        const { m, b } = linreg(y);
        forecast = Array(y.length - 1).fill(null).concat([y[y.length - 1]]);
        for (let i = 0; i < H; i++) forecast.push(+(m * (y.length + i) + b).toFixed(2));
      }
      return { y, labels, actual, forecast };
    };
    const render = () => {
      const d = build(), y = d.y, n = y.length;
      const sum = y.reduce((a, b) => a + b, 0), mean = sum / n, isPct = /%/.test(metric), trend = mean ? (linreg(y).m / mean) * 100 : 0;
      $("#demoKpis").innerHTML = `
        <div class="kpi"><span>${isPct ? "Latest" : "Total"}</span><b>${nf(isPct ? y[n - 1] : sum)}</b><small>${isPct ? "last period" : n + " periods"}</small></div>
        <div class="kpi"><span>Average</span><b>${nf(mean)}</b><small>per period</small></div>
        <div class="kpi"><span>Range</span><b>${nf(Math.min(...y))}–${nf(Math.max(...y))}</b><small>min – max</small></div>
        <div class="kpi"><span>Trend</span><b>${trend >= 0 ? "▲" : "▼"} ${nf(Math.abs(trend))}%</b><small>per period (linear)</small></div>`;
      $("#demoTable").innerHTML = `<table><thead><tr><th>Period</th><th>${esc(metric)}</th>${d.forecast ? "<th>Forecast</th>" : ""}</tr></thead><tbody>${d.labels.map((l, i) =>
        `<tr><td>${esc(l)}</td><td class="num">${d.actual[i] == null ? "—" : nf(d.actual[i])}</td>${d.forecast ? `<td class="num">${i >= n ? nf(d.forecast[i]) : "—"}</td>` : ""}</tr>`).join("")}</tbody></table>`;
      const ca = cssVar("--chart-a"), cb = cssVar("--chart-b"), grid = cssVar("--chart-grid"), txt = cssVar("--chart-text");
      $("#demoLegend").innerHTML = `<span><i style="border-color:${ca}"></i>Actual — ${esc(metric)}</span>` + (d.forecast ? `<span><i class="dash" style="border-color:${cb}"></i>Forecast (linear trend)</span>` : "");
      if (typeof Chart === "undefined") return;
      if (chart) chart.destroy();
      chart = new Chart($("#demoChart"), {
        type: "line",
        data: {
          labels: d.labels,
          datasets: [
            { label: "Actual", data: d.actual, borderColor: ca, borderWidth: 2, tension: 0.3, pointRadius: 4, pointHoverRadius: 6, pointBackgroundColor: ca, pointBorderColor: "#fff", pointBorderWidth: 2, fill: "origin",
              backgroundColor: (c) => { const a = c.chart.chartArea; if (!a) return "transparent"; const g = c.chart.ctx.createLinearGradient(0, a.top, 0, a.bottom); g.addColorStop(0, ca + "38"); g.addColorStop(1, ca + "00"); return g; } },
            ...(d.forecast ? [{ label: "Forecast", data: d.forecast, borderColor: cb, borderDash: [6, 5], borderWidth: 2, tension: 0.3, fill: false, pointRadius: 4, pointHoverRadius: 6, pointBackgroundColor: cb, pointBorderColor: "#fff", pointBorderWidth: 2 }] : [])
          ]
        },
        options: {
          responsive: true, maintainAspectRatio: false, interaction: { mode: "index", intersect: false }, animation: reduceMotion ? false : { duration: 600 },
          plugins: {
            legend: { display: false },
            tooltip: { backgroundColor: "#ffffff", titleColor: cssVar("--heading"), bodyColor: cssVar("--text"), borderColor: cssVar("--border-strong"), borderWidth: 1, padding: 12, cornerRadius: 10, usePointStyle: true,
              filter: (it) => it.raw != null && !(it.dataset.label === "Forecast" && it.dataIndex === n - 1), callbacks: { label: (it) => ` ${it.dataset.label}: ${nf(it.raw)}` } }
          },
          scales: {
            x: { grid: { display: false }, ticks: { color: txt, maxRotation: 0, autoSkip: true, autoSkipPadding: 12 }, border: { color: grid } },
            y: { grid: { color: grid }, ticks: { color: txt, callback: (v) => nf(v) }, border: { display: false }, beginAtZero: !isPct }
          }
        }
      });
    };
    const fillMetrics = () => { $("#demoMetric").innerHTML = Object.keys(dataset.series).map((k) => `<option ${k === metric ? "selected" : ""}>${esc(k)}</option>`).join(""); };
    $("#demoMetric").addEventListener("change", (e) => { metric = e.target.value; render(); });
    $("#demoForecast").addEventListener("change", render);
    $("#demoTableBtn").addEventListener("click", (e) => {
      showTable = !showTable;
      e.currentTarget.setAttribute("aria-pressed", showTable);
      e.currentTarget.innerHTML = showTable ? '<i class="fa-solid fa-chart-line"></i> Chart' : '<i class="fa-solid fa-table"></i> Table';
      $("#demoTable").hidden = !showTable; $("#chartWrap").hidden = showTable;
    });
    const parseCSV = (text) => {
      const rows = []; let row = [], cur = "", q = false;
      for (let i = 0; i < text.length; i++) {
        const c = text[i];
        if (q) { if (c === '"' && text[i + 1] === '"') { cur += '"'; i++; } else if (c === '"') q = false; else cur += c; }
        else if (c === '"') q = true;
        else if (c === "," || c === ";" || c === "\t") { row.push(cur); cur = ""; }
        else if (c === "\n" || c === "\r") { if (c === "\r" && text[i + 1] === "\n") i++; row.push(cur); cur = ""; if (row.some((x) => x.trim())) rows.push(row); row = []; }
        else cur += c;
      }
      row.push(cur); if (row.some((x) => x.trim())) rows.push(row);
      return rows;
    };
    $("#demoFile").addEventListener("change", (e) => {
      const f = e.target.files && e.target.files[0]; if (!f) return;
      if (f.size > 5 * 1024 * 1024) { EF.toast("Please choose a CSV under 5 MB"); return; }
      const r = new FileReader();
      r.onload = () => {
        const rows = parseCSV(String(r.result));
        if (rows.length < 3) { EF.toast("CSV needs a header row and at least 2 data rows"); return; }
        const head = rows[0].map((h) => h.trim()), body = rows.slice(1, 501);
        const num = (v) => { const x = parseFloat(String(v).replace(/[, ]/g, "")); return isFinite(x) ? x : null; };
        const cols = head.map((h, i) => ({ h: h || "Column " + (i + 1), i })).filter(({ i }) => body.filter((row) => num(row[i]) !== null).length >= body.length * 0.8);
        if (!cols.length) { EF.toast("No numeric columns found in that file"); return; }
        const li = head.findIndex((_, i) => !cols.some((c) => c.i === i));
        const series = {}; cols.forEach(({ h, i }) => { series[h] = body.map((row) => num(row[i]) ?? 0); });
        dataset = { labels: body.map((row, k) => (li >= 0 ? (row[li] || "").trim() : "") || "Row " + (k + 1)), series };
        metric = Object.keys(series)[0];
        $("#demoCaption").textContent = `Analysing “${f.name}” — ${body.length} rows, ${cols.length} numeric column(s), processed in your browser.`;
        fillMetrics(); render(); EF.toast("CSV loaded — choose a column to analyse");
      };
      r.readAsText(f); e.target.value = "";
    });
    const init = () => { fillMetrics(); render(); };
    if (typeof Chart !== "undefined") init(); else addEventListener("load", init);
  }

  /* ---------- Jump to #section once JS-rendered content exists ---------- */
  if (location.hash.length > 1) {
    const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (target) {
      const jump = () => target.scrollIntoView({ block: "start", behavior: "instant" });
      setTimeout(jump, 60);
      addEventListener("load", () => setTimeout(jump, 120));
    }
  }

  /* ---------- Start reveals + counters ---------- */
  observeReveals();
  const counter = new IntersectionObserver((ents) => ents.forEach((en) => {
    if (!en.isIntersecting) return;
    const el = en.target; counter.unobserve(el);
    const end = +el.dataset.count, suf = el.dataset.suffix || "";
    if (reduceMotion) { el.textContent = end + suf; return; }
    const t0 = performance.now();
    (function tick(t) { const p = Math.min(1, (t - t0) / 1300); el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))) + suf; if (p < 1) requestAnimationFrame(tick); })(t0);
  }), { threshold: 0.5 });
  $$("[data-count]").forEach((el) => counter.observe(el));
})();
