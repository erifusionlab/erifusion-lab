/* ==========================================================
   ERIFUSION LAB — Free video courses
   HOW TO UPDATE
   - Put a course online: give its lessons an id (YouTube video id) and "at"
     (publish time in UTC), and set the course's pl (playlist id).
     The page then changes by itself: "Premieres ..." before that time, a
     watch link after it. The course becomes "Available now" with its first
     live lesson.
   - stage: "production" (videos being made) or "soon" (lesson plan ready).
   ========================================================== */
(function () {
  "use strict";
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const CH = "https://www.youtube.com/@erifusionlab";
  const SUB = CH + "?sub_confirmation=1";
  const PL = (id) => "https://www.youtube.com/playlist?list=" + id;
  const IMG = "assets/courses/";

  /* Other playlists already on the channel */
  const PLAYLISTS = [
    { id: "PLJzOfM98F_po", t: "Solar in 60 Seconds", d: "Quick Shorts: one solar idea, mistake or tip per minute.", n: "Shorts", icon: "fa-bolt" },
    { id: "PLVTXtk5J2VFc", t: "Power Converters in 60 Seconds", d: "Quick Shorts on chargers, rectifiers and inverters.", n: "Shorts", icon: "fa-wave-square", from: "2026-12-27T11:00:00Z" },
    { id: "PLHIc-uD_FIbQ", t: "Batteries in 60 Seconds", d: "Quick Shorts on choosing, charging and protecting batteries.", n: "Shorts", icon: "fa-car-battery", from: "2027-01-07T06:00:00Z" },
    { id: "PLaJBMXv7tZu0", t: "Renewable Energy in 60 Seconds", d: "Quick Shorts on sun, wind, water, heat, storage and the grid.", n: "Shorts", icon: "fa-wind", from: "2027-01-21T06:00:00Z" },
    { id: "PLTI2sDC9y2rI", t: "Solar Power Made Simple", d: "A plain-language full course on how solar systems work.", n: "Full course", icon: "fa-sun" },
    { id: "PLeRJ8jW7G_Lg", t: "Electricity Made Simple", d: "The electrical basics every energy user and installer needs.", n: "Video series", icon: "fa-plug" },
    { id: "PLfCWPc9fWX4c", t: "Energy", d: "Energy explainers: power, storage, efficiency and the energy transition.", n: "Videos", icon: "fa-leaf" },
    { id: "PLewtiN-AAmQU", t: "Technical Insight", d: "Deeper technical looks at real energy equipment and problems.", n: "Videos", icon: "fa-microscope" }
  ];

  /* Lessons: t = title, s = short line under it, id + at = on YouTube, img = local thumbnail */
  const COURSES = [
    {
      key: "solar-pv", t: "Solar PV Design Masterclass", icon: "fa-solar-panel", cover: "cover-solar", thumbs: "solar", thumbsFrom: 5, level: "Beginner to intermediate",
      pl: "PLBg2xOsCwLcw", d: "From how sunlight becomes electricity to a complete solar PV design, step by step.",
      lessons: [
        { t: "Introduction to Solar Energy", s: "How sunlight becomes electricity", id: "E-U5_kLGR8w", at: "2026-12-22T17:00:00Z" },
        { t: "Solar Radiation & Solar Resources", s: "How much sun does your site really get?", id: "CEmyz5EWyH0", at: "2026-12-23T17:00:00Z" },
        { t: "Inside a Solar Module", s: "And how to read its datasheet", id: "Bgl0IflLF7Q", at: "2026-12-24T17:00:00Z" },
        { t: "Voltage, Current & Power", s: "The I-V curve and the maximum power point", id: "2924pohqrXA", at: "2026-12-25T17:00:00Z" },
        { t: "Series vs Parallel Connections", s: "How panels are joined, and why it matters", id: "pNCA3swsoVE", at: "2026-12-26T17:00:00Z" },
        { t: "Solar Site Assessment", s: "Where should your panels go?", id: "v1wTYL0hWZA", at: "2026-12-27T17:00:00Z" },
        { t: "Solar PV System Sizing", s: "How many solar panels do you need?", id: "csrfLLKxfIY", at: "2026-12-28T17:00:00Z" },
        { t: "Temperature, Shading & Performance Losses", s: "Why do solar panels lose power on hot days?", id: "VieeGf3rftk", at: "2026-12-29T17:00:00Z" },
        { t: "Mounting & Installation", s: "Will your solar panels survive a storm?", id: "JzSy0IoeZZk", at: "2026-12-30T17:00:00Z" },
        { t: "Complete Solar PV Design Project", s: "A full design in 8 steps", id: "G--dZxFhlbk", at: "2026-12-31T17:00:00Z" }
      ]
    },
    {
      key: "power-converters", t: "Power Converters Masterclass", icon: "fa-wave-square", cover: "cover-converters", thumbs: "pc", level: "Beginner to intermediate", stage: "production",
      pl: "PLaPzse-an6U4",
      d: "Rectifiers, inverters and DC-DC converters: the hidden machines inside every charger, solar system and electric car.",
      lessons: [
        { t: "Introduction to Power Converters", s: "Same socket: why does it charge a phone but burn a lamp?", id: "q-lXui7wKAI", at: "2026-12-26T14:00:00Z" },
        { t: "Power Semiconductor Switches", s: "The chips that control a train", id: "QefwifdaptI", at: "2026-12-27T14:00:00Z" },
        { t: "Single-Phase Rectifiers", s: "From a wave to a one-way current", id: "s-EO0dhcHso", at: "2026-12-28T14:00:00Z" },
        { t: "Three-Phase and Controlled Rectifiers", s: "Big power, full control", id: "8S8HKZjtMJg", at: "2026-12-29T14:00:00Z" },
        { t: "Rectifier Power Quality and Battery Chargers", s: "Clean current, healthy batteries", id: "MREgyQmbTnU", at: "2026-12-30T14:00:00Z" },
        { t: "DC-DC and AC-AC Converters", s: "How to raise a voltage", id: "vNBC4yRiCYg", at: "2026-12-31T14:00:00Z" },
        { t: "How an Inverter Works", s: "Drawing a curve with a switch", id: "13iz2taeLec", at: "2027-01-01T14:00:00Z" },
        { t: "Types of Inverter", s: "Choose the right one", id: "Gz3TuE19qjc", at: "2027-01-02T14:00:00Z" },
        { t: "Selection, Protection and Standards", s: "Why does a 3 kVA inverter fail with only 1,000 W?", id: "onfOcTHl6Ms", at: "2027-01-03T14:00:00Z" },
        { t: "Complete Project: Backup Power for a Health Centre", s: "From an empty page to a working design", id: "NDLKlxB_Vkc", at: "2027-01-04T14:00:00Z" }
      ]
    },
    {
      key: "batteries", t: "Batteries & Energy Storage Masterclass", icon: "fa-car-battery", cover: "cover-batteries", thumbs: "bat", level: "From zero to expert", stage: "production",
      pl: "PLEB9KFPWwykQ",
      d: "How to store energy so that the light stays on at night: types, real cost, charging, safety and sizing.",
      lessons: [
        { t: "How a Battery Stores Energy", s: "Two neighbours, one mystery", id: "dB5d59eahDo", at: "2027-01-01T17:00:00Z" },
        { t: "Voltage, Amp-Hours and Kilowatt-Hours", s: "Read a battery label like a contract", id: "EJdTK04OZkw", at: "2027-01-02T17:00:00Z" },
        { t: "Types of Battery", s: "The great battery race", id: "9UeQfGB_7dI", at: "2027-01-03T17:00:00Z" },
        { t: "Depth of Discharge, Cycle Life and Real Cost", s: "Two batteries, two prices, one honest calculation", id: "BMlKxLxRZhs", at: "2027-01-04T17:00:00Z" },
        { t: "Charging Correctly", s: "Charging a battery is like cooking a good meal", id: "_4utL0f6BkQ", at: "2027-01-05T17:00:00Z" },
        { t: "The Battery Management System (BMS)", s: "Many players, one coach", id: "RnufN1f9h0s", at: "2027-01-06T17:00:00Z" },
        { t: "Series and Parallel Battery Banks", s: "The same four blocks, three constructions", id: "TsCQsLSSpAM", at: "2027-01-07T17:00:00Z" },
        { t: "Sizing a Battery for a Home, Shop or Clinic", s: "One sheet of paper: calculate with us", id: "tHHPYPdcsfM", at: "2027-01-08T17:00:00Z" },
        { t: "Safety, Fire, Maintenance and Recycling", s: "A safety visit, room by room", id: "c3O5WItR-rU", at: "2027-01-09T17:00:00Z" },
        { t: "Complete Project: Night Power for a Health Centre", s: "One design, tested hour by hour until sunrise", id: "5xyiH3eLPJY", at: "2027-01-10T17:00:00Z" }
      ]
    },
    {
      key: "renewable-energy", t: "Renewable Energy Masterclass", icon: "fa-wind", cover: "cover-renewable", thumbs: "re", level: "Beginner", stage: "production",
      pl: "PLYVN_4vi01QQ",
      d: "Every important renewable source, and how they work together to power one town for 24 hours without fossil fuel.",
      lessons: [
        { t: "What Is Renewable Energy?", s: "The impossible evening: no sun, no wind, and all the lamps are on", id: "qH2kqxAlVDE", at: "2027-01-11T17:00:00Z" },
        { t: "Power, Energy and Capacity Factor", s: "The two runners with the same shirt", id: "LBUd0I9ZtCg", at: "2027-01-12T17:00:00Z" },
        { t: "Solar Energy", s: "The star with one weakness", id: "yABtFTMAgjk", at: "2027-01-13T17:00:00Z" },
        { t: "Wind Energy", s: "The giant and the magic number eight", id: "fvdoDo5bNM8", at: "2027-01-14T17:00:00Z" },
        { t: "Hydropower", s: "The old queen of electricity", id: "QUfsQRMnraQ", at: "2027-01-15T17:00:00Z" },
        { t: "Bioenergy", s: "From rubbish to light", id: "I5bRYyRCCxE", at: "2027-01-16T17:00:00Z" },
        { t: "Geothermal Energy", s: "The dragon under the ground", id: "FJuUQ2aAtSk", at: "2027-01-17T17:00:00Z" },
        { t: "Ocean Energy", s: "The train that is never late", id: "vRP2LrN8tTo", at: "2027-01-18T17:00:00Z" },
        { t: "Heat and Cooling", s: "The forgotten giant", id: "r7bSfjf3VzU", at: "2027-01-19T17:00:00Z" },
        { t: "Energy Storage", s: "The time machine", id: "3e6KHsn7yEQ", at: "2027-01-20T17:00:00Z" },
        { t: "Green Hydrogen and Clean Transport", s: "The race of three vehicles", id: "HMQhzCPw6NA", at: "2027-01-21T17:00:00Z" },
        { t: "The Grid: Everything at the Same Time", s: "Ten seconds before the dark", id: "xB4R0w21ito", at: "2027-01-22T17:00:00Z" },
        { t: "The True Cost", s: "The secret inside the price", id: "y5WHjtlHye8", at: "2027-01-23T17:00:00Z" },
        { t: "People, Nature and Honest Limits", s: "The court: renewable energy is accused", id: "3XyHhoaBMXc", at: "2027-01-24T17:00:00Z" },
        { t: "Complete Project: 24 Hours for a Town", s: "You lead the control room", id: "iU8G9YYqXjw", at: "2027-01-25T17:00:00Z" }
      ]
    },
    {
      key: "complete-solar", t: "Complete Solar Systems Masterclass", icon: "fa-house-signal", cover: "cover-systems", level: "Intermediate", stage: "soon",
      d: "Panels, converters and batteries joined into one safe, working system: from an empty roof to first light.",
      lessons: [
        { t: "The Whole System in One Picture", s: "Follow one packet of sunlight from the Sun to a lamp" },
        { t: "Types of Solar System and How to Choose", s: "Three neighbours, one power cut" },
        { t: "The Energy Audit: What Do You Really Need?", s: "Walk through the house with a notebook" },
        { t: "The Site Visit", s: "Ten minutes on site can save ten years of regret" },
        { t: "Choosing Panels and Charge Controller", s: "Matchmaking: will these two get along?" },
        { t: "Choosing the Battery and Inverter", s: "The job interview: two candidates must prove themselves" },
        { t: "Drawing the System", s: "Nothing is connected before it is on paper" },
        { t: "Cables and Voltage Drop", s: "The water pipe race: thick against thin" },
        { t: "Protection: Fuses, Breakers, Surge and Earthing", s: "The bodyguards: each one stops a different attacker" },
        { t: "Mounting the Panels", s: "Will the roof win the storm?" },
        { t: "Installation Day", s: "Mission control: a countdown with a checklist" },
        { t: "Testing and Switching On", s: "The doctor's examination before the first breath" },
        { t: "Monitoring, Maintenance and Fault-Finding", s: "The emergency call: solve the case by phone" },
        { t: "Cost, Quality, Contracts and Recycling", s: "Honest numbers and clever tricks" },
        { t: "Complete Project: From Empty Roof to First Light", s: "You lead the project" }
      ]
    },
    {
      key: "solar-water-pumping", t: "Solar Water Pumping Masterclass", icon: "fa-faucet-drip", cover: "cover-water", thumbs: "wat", level: "Intermediate", stage: "production",
      pl: "PLCCPM3fFknWw",
      d: "From a dry pipe to clean water and a green field: wells, pumps, panels, tanks, safe water and irrigation.",
      lessons: [
        { t: "How the Sun Lifts Water", s: "The impossible straw: a pump that runs all day and gives nothing", id: "Iz6LOG2WbUE", at: "2027-01-01T14:48:44Z" },
        { t: "How Much Water Do You Need?", s: "One day measured in jerrycans", id: "ie_3MLxV-aw", at: "2027-01-01T14:49:00Z" },
        { t: "The Water Source", s: "What is hidden under our feet?", id: "Szc0DOEkJFk", at: "2027-01-01T14:49:23Z" },
        { t: "Head and Pipes", s: "The mountain that nobody sees", id: "-dPIRyTiXbU", at: "2027-01-01T14:51:53Z" },
        { t: "Types of Pumps", s: "Five pumps, one job", id: "He0kgyvbFWI", at: "2027-01-01T14:51:45Z" },
        { t: "The Pump Curve", s: "The lie on the label", id: "jBbpbkzpPrU", at: "2027-01-01T14:52:08Z" },
        { t: "Motors and Pump Controllers", s: "Slow, faster, full power", id: "4ML0WehLhgA", at: "2027-01-01T14:56:25Z" },
        { t: "Sizing the Solar Panels", s: "The bill for eight tonnes", id: "q8JVIgVJpSA", at: "2027-01-01T15:03:25Z" },
        { t: "Tank, Battery and Taps", s: "The duel: water against electricity", id: "U08CIgaaoSk", at: "2027-01-01T15:08:51Z" },
        { t: "Electrical Design and Protection", s: "Six ways to kill a pump", id: "d0s-m9hAuYw", at: "2027-01-01T15:13:34Z" },
        { t: "Installation Day", s: "One chance: into the dark", id: "2zd00KNskEQ", at: "2027-01-01T15:17:51Z" },
        { t: "Clean and Safe Water", s: "Clear is not clean", id: "fh-x9aVcJco", at: "2027-01-01T15:22:33Z" },
        { t: "Water for Crops", s: "A race between three gardens", id: "7ujjugQI4jU", at: "2027-01-01T15:23:06Z" },
        { t: "Keeping It Alive", s: "The emergency call: the tap is dry again", id: "oFvPysztnyc", at: "2027-01-01T15:27:31Z" },
        { t: "Complete Project: Water for a Farm", s: "You lead the project", id: "QpJiqVxUt-M", at: "2027-01-01T15:31:00Z" }
      ]
    }
  ];

  /* Topics planned after these courses */
  const PLANNED = [
    { t: "Mini-grids Explained", d: "Shared solar systems for trading centres and villages.", icon: "fa-tower-broadcast" },
    { t: "Clean Cooking", d: "Cleaner, cheaper and healthier ways to cook.", icon: "fa-fire-burner" },
    { t: "Productive Use of Energy", d: "Solar power that earns income: milling, cooling, processing.", icon: "fa-industry" },
    { t: "Energy Efficiency & Audits", d: "Find where energy and money are lost.", icon: "fa-gauge-high" },
    { t: "Electricity Basics for Energy Users", d: "Volts, amps, cables, breakers and safety.", icon: "fa-plug" },
    { t: "Energy Business & Finance", d: "Costs, payback and business models.", icon: "fa-sack-dollar" },
    { t: "HOMER Pro", d: "Design hybrid systems and mini-grids.", icon: "fa-diagram-project" },
    { t: "PVsyst", d: "Energy yield, losses and shading in detail.", icon: "fa-chart-line" },
    { t: "MATLAB & Simulink", d: "Model PV arrays, batteries and inverters.", icon: "fa-square-root-variable" },
    { t: "AI for Smart Energy", d: "Forecasting, fault detection and smart meters.", icon: "fa-microchip" }
  ];

  const now = Date.now();
  const live = (l) => !!l.id && !!l.at && now >= Date.parse(l.at);
  const when = (l) => new Date(l.at).toLocaleString("en-GB", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  const STATUS = {
    live: { tag: "Available now", icon: "fa-circle-play" },
    dated: { tag: "Starting soon", icon: "fa-calendar-check" },
    production: { tag: "In production", icon: "fa-clapperboard" },
    soon: { tag: "Coming soon", icon: "fa-clock" }
  };
  COURSES.forEach((c) => {
    c.live = c.lessons.filter(live).length;
    c.next = c.lessons.find((l) => l.at && !live(l));
    c.status = c.live ? "live" : c.next ? "dated" : c.stage || "soon";
  });
  window.EF_VIDEOS = { CH, PLAYLISTS, COURSES, PLANNED };

  const badge = (c) => `<span class="cr-badge is-${c.status}"><i class="fa-solid ${STATUS[c.status].icon}" aria-hidden="true"></i> ${STATUS[c.status].tag}</span>`;
  const progress = (c) => c.status === "live"
    ? (c.live === c.lessons.length ? "All lessons online" : `${c.live} of ${c.lessons.length} lessons online`)
    : c.status === "dated" ? `First lesson: ${when(c.next)}`
    : c.status === "production" ? (c.note || "The videos are being made now.") : "The lesson plan is ready. Videos are coming soon.";

  /* Course cards: [data-course-cards] (links open the lesson list on videos.html) */
  document.querySelectorAll("[data-course-cards]").forEach((host) => {
    const base = document.body.dataset.page === "videos" ? "" : "videos.html";
    host.innerHTML = COURSES.map((c) => `<a class="cr-card" data-status="${c.status}" href="${base}#${c.key}">
        <span class="cr-cover"><img src="${IMG}${c.cover}.webp" alt="" loading="lazy" width="720" height="360" />${badge(c)}</span>
        <span class="cr-body">
          <b class="cr-title">${esc(c.t)}</b>
          <span class="cr-desc">${esc(c.d)}</span>
          <span class="cr-meta"><span><i class="fa-solid fa-list-ol" aria-hidden="true"></i> ${c.lessons.length} lessons</span><span><i class="fa-solid fa-signal" aria-hidden="true"></i> ${esc(c.level)}</span></span>
          ${c.status === "live" ? `<span class="cr-bar" aria-hidden="true"><i style="width:${Math.round(100 * c.live / c.lessons.length)}%"></i></span>` : ""}
          <span class="cr-state">${esc(progress(c))}</span>
          <span class="cr-go">${c.status === "live" ? "Start learning" : "See the lessons"} <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></span>
        </span></a>`).join("");
  });

  /* Filter buttons: [data-course-filter] */
  document.querySelectorAll("[data-course-filter]").forEach((host) => {
    const F = [["all", "All courses"], ["live", "Available now"], ["dated", "Starting soon"], ["production", "In production"], ["soon", "Coming soon"]]
      .map(([k, t]) => [k, t, k === "all" ? COURSES.length : COURSES.filter((c) => c.status === k).length]).filter((f) => f[2]);
    host.innerHTML = F.map(([k, t, n], i) => `<button type="button" class="cr-f" data-f="${k}" aria-pressed="${!i}">${t} <span>${n}</span></button>`).join("");
    host.addEventListener("click", (e) => {
      const b = e.target.closest("[data-f]"); if (!b) return;
      host.querySelectorAll("[data-f]").forEach((x) => x.setAttribute("aria-pressed", x === b));
      document.querySelectorAll(".cr-card").forEach((x) => { x.hidden = b.dataset.f !== "all" && x.dataset.status !== b.dataset.f; });
    });
  });

  /* Lesson rows */
  const thumb = (c, l, i) => l.img || (c.thumbs && i + 1 >= (c.thumbsFrom || 1) ? `${IMG}${c.thumbs}-${String(i + 1).padStart(2, "0")}.webp` : "");
  const row = (c, l, i) => {
    const on = live(l), src = thumb(c, l, i) || (on ? `https://i.ytimg.com/vi/${esc(l.id)}/mqdefault.jpg` : "");
    const pic = src ? `<span class="ls-pic"><img src="${src}" alt="" loading="lazy" width="320" height="180" />${on ? '<i class="fa-solid fa-play" aria-hidden="true"></i>' : ""}</span>` : `<span class="ls-pic ls-no" aria-hidden="true">${i + 1}</span>`;
    const st = on ? '<i class="fa-brands fa-youtube" aria-hidden="true"></i> Watch free on YouTube'
      : l.at ? `<i class="fa-regular fa-calendar" aria-hidden="true"></i> Premieres ${esc(when(l))}`
      : `<i class="fa-regular fa-clock" aria-hidden="true"></i> ${c.status === "soon" ? "Coming soon" : "Premiere date soon"}`;
    const txt = `${pic}<span class="ls-txt"><small>Lesson ${i + 1}</small><b>${esc(l.t)}</b><span>${esc(l.s)}</span><em>${st}</em></span>`;
    return `<li>${on ? `<a class="ls is-on" href="https://www.youtube.com/watch?v=${esc(l.id)}${c.pl ? "&list=" + c.pl : ""}" target="_blank" rel="noopener">${txt}</a>` : `<div class="ls">${txt}</div>`}</li>`;
  };

  /* Course panels with the full lesson list: [data-course-panels] */
  document.querySelectorAll("[data-course-panels]").forEach((host) => {
    host.innerHTML = COURSES.map((c) => `<details class="cp" id="${c.key}"${c.status === "live" ? " open" : ""}>
        <summary><span class="cp-ico"><i class="fa-solid ${c.icon}" aria-hidden="true"></i></span>
          <span class="cp-head"><span class="cp-t" role="heading" aria-level="3">${esc(c.t)}</span><span class="cp-s">${c.status === "live" ? "" : c.lessons.length + " lessons · "}${esc(progress(c))}</span></span>
          ${badge(c)}<i class="fa-solid fa-chevron-down cp-arrow" aria-hidden="true"></i></summary>
        <div class="cp-body"><p>${esc(c.d)}</p>
          <ol class="ls-list">${c.lessons.map((l, i) => row(c, l, i)).join("")}</ol>
          <p class="cp-cta">${c.pl && c.live ? `<a class="btn btn-primary" href="${PL(c.pl)}" target="_blank" rel="noopener"><i class="fa-brands fa-youtube"></i> Open the full playlist</a>` : `<a class="btn btn-primary" href="${SUB}" target="_blank" rel="noopener"><i class="fa-brands fa-youtube"></i> Subscribe to see it first</a>`}</p></div>
      </details>`).join("");
    const go = () => {
      const id = decodeURIComponent(location.hash.slice(1)), el = id && host.querySelector("#" + CSS.escape(id));
      if (el) { el.open = true; requestAnimationFrame(() => el.scrollIntoView({ block: "start" })); }
    };
    addEventListener("hashchange", go);
    document.addEventListener("click", (e) => { const a = e.target.closest('a[href^="#"]'); if (a && a.getAttribute("href") === location.hash) go(); });
    go(); addEventListener("load", go);
  });

  /* Totals: [data-course-stats] */
  document.querySelectorAll("[data-course-stats]").forEach((host) => {
    host.innerHTML = [[COURSES.length, "free courses"], [COURSES.reduce((a, c) => a + c.lessons.length, 0), "lessons in the programme"], [COURSES.reduce((a, c) => a + c.live, 0), "lessons online today"]]
      .map(([n, t]) => `<li><b>${n}</b> ${t}</li>`).join("");
  });

  /* Planned topics: [data-planned] */
  document.querySelectorAll("[data-planned]").forEach((host) => {
    host.innerHTML = PLANNED.map((p) => `<li><i class="fa-solid ${p.icon}" aria-hidden="true"></i><span><b>${esc(p.t)}</b><small>${esc(p.d)}</small></span></li>`).join("");
  });

  /* Playlist cards: [data-yt-playlists] */
  document.querySelectorAll("[data-yt-playlists]").forEach((host) => {
    host.innerHTML = PLAYLISTS.filter((p) => !p.from || now >= Date.parse(p.from)).map((p) => `<a class="pl" href="${PL(p.id)}" target="_blank" rel="noopener"><i class="fa-solid ${p.icon}" aria-hidden="true"></i><span><b>${esc(p.t)}</b><small>${esc(p.d)}</small></span></a>`).join("");
  });
})();
