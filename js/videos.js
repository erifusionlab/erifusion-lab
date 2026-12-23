/* ==========================================================
   ERIFUSION LAB — Free video lessons on YouTube
   Lessons are scheduled on the channel; each one becomes a link
   automatically once its publish time (UTC) has passed.
   ========================================================== */
(function () {
  "use strict";
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const CH = "https://www.youtube.com/@erifusionlab";
  const PL = (id) => "https://www.youtube.com/playlist?list=" + id;

  /* Playlists on the channel */
  const PLAYLISTS = [
    { id: "PLBg2xOsCwLcw", t: "Solar PV Design Masterclass", d: "Free step-by-step course: from load assessment to a complete solar PV design.", n: "7 lessons", icon: "fa-solar-panel", star: true },
    { id: "PLJzOfM98F_po", t: "Solar in 60 Seconds", d: "Quick Shorts — one solar idea, mistake or tip per minute.", n: "Shorts", icon: "fa-bolt" },
    { id: "PLTI2sDC9y2rI", t: "Solar Power Made Simple", d: "A plain-language full course on how solar systems work.", n: "Full course", icon: "fa-sun" },
    { id: "PLeRJ8jW7G_Lg", t: "Electricity Made Simple", d: "The electrical basics every energy user and installer needs.", n: "Video series", icon: "fa-plug" },
    { id: "PLfCWPc9fWX4c", t: "Energy", d: "Energy explainers: power, storage, efficiency and the energy transition.", n: "Videos", icon: "fa-leaf" },
    { id: "PLewtiN-AAmQU", t: "Technical Insight", d: "Deeper technical looks at real energy equipment and problems.", n: "Videos", icon: "fa-microscope" }
  ];

  /* Learning paths: the Masterclass is live; the others are coming soon */
  const COURSES = [
    { live: true, pl: "PLBg2xOsCwLcw", t: "Solar PV Design Masterclass", d: "From how sunlight becomes electricity to a complete solar PV design.", icon: "fa-solar-panel", level: "Beginner → intermediate",
      topics: ["Solar energy & sun resource", "Modules & datasheets", "Voltage, current & power", "Series & parallel", "Site assessment"] },
    { t: "Battery Storage Basics", d: "How batteries store solar energy, and how to choose and size them safely.", icon: "fa-car-battery", level: "Beginner",
      topics: ["Lithium vs lead-acid", "Ah, Wh and depth of discharge", "Sizing for backup", "Charge controllers", "Battery safety & lifespan"] },
    { t: "Mini-grids Explained", d: "How shared solar systems power trading centres and villages.", icon: "fa-tower-broadcast", level: "Intermediate",
      topics: ["Measuring demand", "Generation & storage design", "Distribution & metering", "Tariffs & payments", "Operation & maintenance"] },
    { t: "Clean Cooking", d: "Cleaner, cheaper and healthier ways to cook at home and in institutions.", icon: "fa-fire-burner", level: "Beginner",
      topics: ["Improved stoves", "LPG & biogas", "Electric pressure cookers", "Cost comparison", "Health & forests"] },
    { t: "Productive Use of Energy", d: "Using solar power to earn income: milling, cooling, pumping and processing.", icon: "fa-industry", level: "Beginner",
      topics: ["Solar milling", "Cold storage", "Solar water pumping", "Welding & workshops", "Simple business cases"] },
    { t: "Energy Efficiency & Audits", d: "Find where energy and money are lost, and how to save them.", icon: "fa-gauge-high", level: "Beginner",
      topics: ["Reading your bill & meter", "Efficient appliances", "Simple energy audit", "Load shifting", "Measuring savings"] },
    { t: "Electricity Basics for Energy Users", d: "The electrical basics every energy user and installer needs.", icon: "fa-plug", level: "Beginner",
      topics: ["AC vs DC", "Watts, volts & amps", "Cables & breakers", "Earthing & safety", "Using a multimeter"] },
    { t: "Energy Business & Finance", d: "The money side of energy: costs, payback and business models.", icon: "fa-sack-dollar", level: "Intermediate",
      topics: ["Costing a system", "Payback & savings", "Pay-as-you-go", "Energy-as-a-service", "Reducing project risk"] },
    { t: "HOMER Pro", d: "Design and optimise hybrid systems and mini-grids: solar, batteries, generators and the grid.", icon: "fa-tower-broadcast", level: "Intermediate → advanced", topics: [] },
    { t: "PVsyst", d: "Simulate solar PV systems in detail: energy yield, losses, shading and performance ratio.", icon: "fa-solar-panel", level: "Intermediate → advanced", topics: [] },
    { t: "MATLAB & Simulink", d: "Model and simulate PV arrays, batteries, inverters and their control systems.", icon: "fa-wave-square", level: "Advanced", topics: [] },
    { t: "AI for Smart Energy", d: "How data and artificial intelligence make energy systems smarter, cheaper and more reliable.", icon: "fa-microchip", level: "Intermediate → advanced",
      topics: ["Python for energy data", "Load & solar forecasting", "Predictive maintenance & fault detection", "Smart meters, IoT & monitoring", "Smart grids & energy management"] }
  ];

  /* Solar PV Design Masterclass — publish times in UTC */
  const LESSONS = [
    { n: 1, id: "E-U5_kLGR8w", t: "Lesson 1 — Introduction to Solar Energy: How Sunlight Becomes Electricity", at: "2026-12-22T17:00:00Z" },
    { n: 2, id: "CEmyz5EWyH0", t: "Lesson 2 — Solar Radiation & Solar Resources: How Much Sun Does Your Site Really Get?", at: "2026-12-23T17:00:00Z" },
    { n: 3, id: "Bgl0IflLF7Q", t: "Lesson 3 — Inside a Solar Module + How to Read Its Datasheet", at: "2026-12-24T17:00:00Z" },
    { n: 4, id: "2924pohqrXA", t: "Lesson 4 — Voltage, Current & Power for Solar PV (I-V Curve, MPP)", at: "2026-12-25T17:00:00Z" },
    { n: 5, id: "pNCA3swsoVE", t: "Lesson 5 — Series vs Parallel Connections Explained", at: "2026-12-26T17:00:00Z" },
    { n: 6, id: "v1wTYL0hWZA", t: "Lesson 6 — Solar Site Assessment: Where Should Your Panels Go?", at: "2026-12-27T17:00:00Z" },
    { n: 7, id: "csrfLLKxfIY", t: "Lesson 7 — Solar PV System Sizing: How Many Solar Panels Do You Need?", at: "2026-12-28T17:00:00Z" }
  ];
  window.EF_VIDEOS = { CH, PLAYLISTS, LESSONS, COURSES };

  const now = Date.now();
  const live = (l) => now >= Date.parse(l.at);
  const when = (l) => new Date(l.at).toLocaleString(undefined, { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

  /* Lesson list: [data-yt-lessons] */
  document.querySelectorAll("[data-yt-lessons]").forEach((host) => {
    host.innerHTML = LESSONS.map((l) => live(l) && !l.id
      ? `<a class="vl vl-live" href="${PL(PLAYLISTS[0].id)}" target="_blank" rel="noopener">
          <span class="vl-thumb vl-num">${l.n}</span>
          <span class="vl-txt"><b>${esc(l.t)}</b><small><i class="fa-brands fa-youtube"></i> Watch free on YouTube</small></span></a>`
      : live(l)
      ? `<a class="vl vl-live" href="https://www.youtube.com/watch?v=${esc(l.id)}&list=${PLAYLISTS[0].id}" target="_blank" rel="noopener">
          <span class="vl-thumb"><img src="https://i.ytimg.com/vi/${esc(l.id)}/mqdefault.jpg" alt="" loading="lazy" width="320" height="180" /><i class="fa-solid fa-play"></i></span>
          <span class="vl-txt"><b>${esc(l.t)}</b><small><i class="fa-brands fa-youtube"></i> Watch free on YouTube</small></span></a>`
      : `<div class="vl vl-soon">
          <span class="vl-thumb vl-num">${l.n}</span>
          <span class="vl-txt"><b>${esc(l.t)}</b><small><i class="fa-regular fa-clock"></i> Premieres ${esc(when(l))}</small></span></div>`).join("");
  });

  /* Playlist cards: [data-yt-playlists] (optional value = how many) */
  document.querySelectorAll("[data-yt-playlists]").forEach((host) => {
    const n = +host.dataset.ytPlaylists || PLAYLISTS.length;
    host.innerHTML = PLAYLISTS.slice(0, n).map((p) => `<a class="vp${p.star ? " vp-star" : ""}" href="${PL(p.id)}" target="_blank" rel="noopener">
        <span class="vp-ico"><i class="fa-solid ${p.icon}"></i></span>
        <span class="vp-tag">${esc(p.n)}${p.star ? " · New" : ""}</span>
        <b>${esc(p.t)}</b><small>${esc(p.d)}</small>
        <span class="vp-go"><i class="fa-brands fa-youtube"></i> Watch free <i class="fa-solid fa-arrow-up-right-from-square"></i></span></a>`).join("");
  });
  /* Course cards: [data-courses] */
  document.querySelectorAll("[data-courses]").forEach((host) => {
    host.innerHTML = COURSES.map((c, i) => {
      const inner = `<span class="lc-top"><span class="lc-ico"><i class="fa-solid ${c.icon}"></i></span><span class="lc-tag${c.live ? " on" : ""}">${c.live ? "Available now · free" : "Coming soon"}</span></span>
        <span class="lc-no">Course ${i + 1} · ${esc(c.level)}</span>
        <b>${esc(c.t)}</b><small>${esc(c.d)}</small>
        ${c.live ? `<span class="lc-go"><i class="fa-brands fa-youtube"></i> Watch free on YouTube</span>` : `<span class="lc-go soon"><i class="fa-regular fa-clock"></i> Subscribe to be notified</span>`}`;
      return c.live
        ? `<a class="lc lc-live" href="${PL(c.pl)}" target="_blank" rel="noopener">${inner}</a>`
        : `<a class="lc lc-soon" href="${CH}?sub_confirmation=1" target="_blank" rel="noopener">${inner}</a>`;
    }).join("");
  });
})();
