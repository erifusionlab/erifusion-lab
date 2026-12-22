/* ==========================================================
   ERIFUSION LAB (EF) — Smart support & quote request form
   Sector first (Energy · AI & Technology · Science & Engineering · Academy · Research · General),
   then linked dropdowns: each answer narrows the next. Auto subject,
   suggested urgency, safety warnings, tips and a live summary.
   Sends each request to EF_CONTACT.email via EF.sendMail
   ========================================================== */
(() => {
  "use strict";
  const form = document.getElementById("supportForm");
  if (!form) return;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const EF = window.EF, esc = EF.esc;
  const TYPES = window.EF_SUPPORT_TYPES || [];
  const GROUPS = window.EF_SERVICE_GROUPS || [];
  const DRAFT = "ef-support-draft-v3";
  const FIX = ["remote", "repair", "onsite"];
  let uploads = []; // attached photos/files: { file, url }

  /* ---------- Sectors & the request types each one offers ---------- */
  const SECTORS = [
    { id: "energy", name: "Energy", d: "Power, e-mobility & clean cooking — grid, generators, solar, wind, hydro, batteries, inverters, electrical",
      types: { project: "New energy project / design / quote", onsite: "Installation or site visit", remote: "Remote technical support", repair: "Repair (inverter, battery, electronics…)", demo: "Energy product demo" } },
    { id: "ai", name: "AI & Technology", d: "AI consultancy and automation, chatbots, forecasting, predictive maintenance, dashboards and IoT",
      types: { project: "New AI / automation project", remote: "AI, data, dashboard or model support", demo: "AI product demo" } },
    { id: "science", name: "Science & Engineering", d: "Web and app development, data analytics, electronics and engineering design",
      types: { project: "Website, app, data or electronics project", remote: "Web, software or electronics support" } },
    { id: "research", name: "Research", d: "Energy research, data analysis, energy model development",
      types: { research: "Research, data analysis or model development", remote: "Research technical support" } },
    { id: "general", name: "General enquiry", d: "Partnerships, careers, media or anything else",
      types: { general: "General enquiry" } }
  ];
  const ONLY_SECTOR = { repair: "energy", onsite: "energy", research: "research", general: "general" };

  /* ---------- Knowledge used by the dropdowns ---------- */
  const AREAS = {
    /* energy */
    "Solar & batteries": { s: "energy",
      equip: ["Solar panels / array", "Battery bank", "Charge controller", "Complete solar system"],
      issues: ["Low solar output", "Batteries not charging", "Batteries drain quickly", "System shuts down at night", "Physical damage", "New installation or upgrade"],
      brands: ["Pylontech", "BYD", "Victron", "Felicity", "Ritar", "Jinko / Longi / Canadian Solar (panels)"],
      tip: "Photograph the panels, battery labels and charge controller display. Note the battery voltage if shown." },
    "Inverters & power electronics": { s: "energy",
      equip: ["Hybrid / off-grid inverter", "Grid-tied inverter", "Power supply / converter", "Variable speed drive"],
      issues: ["Not powering on", "Error or fault code on display", "Overload or tripping", "Grid / mains fault", "Beeping or alarm", "Not switching between solar and grid", "New installation or upgrade"],
      brands: ["Growatt", "Victron", "Deye", "SMA", "Huawei", "Sungrow", "Felicity", "Must", "Luminous"],
      tip: "Photograph the inverter display and any error code. Note the battery voltage and what was running when it failed." },
    "Wind turbines": { s: "energy",
      equip: ["Small wind turbine", "Turbine controller / dump load", "Tower & mechanical parts", "Wind–solar hybrid system"],
      issues: ["Not spinning or low output", "Noise or vibration", "Controller or brake fault", "Blade or tower damage", "Battery not charging from wind", "New installation or upgrade"],
      brands: ["Bergey", "Aeolos", "Ryse", "Primus", "Other / local"],
      tip: "Note the usual wind conditions, the turbine model and the controller lights or display. A short video of the turbine running helps a lot." },
    "Hydro systems": { s: "energy",
      equip: ["Turbine & generator", "Electronic load controller (ELC)", "Intake, canal & penstock", "Distribution network"],
      issues: ["Low output or low voltage", "Voltage / frequency unstable", "Turbine noise or vibration", "Penstock leak or blockage", "ELC / controller fault", "New installation or upgrade"],
      brands: [],
      tip: "Note the head, the river flow (dry or rainy season) and the voltage and frequency readings on the controller." },
    "Electrical systems": { s: "energy",
      equip: ["Distribution board", "Wiring, sockets & lighting", "Earthing & lightning protection", "Motor or pump", "Meter / prepaid meter"],
      issues: ["No power or breaker keeps tripping", "Sparks, burning smell or heat", "Flickering lights", "High electricity bill", "New installation or extension"],
      brands: [],
      tip: "Note which circuits are affected and what happened just before the fault." },
    "Generators & UPS": { s: "energy",
      equip: ["Generator", "UPS", "Automatic transfer switch (ATS)"],
      issues: ["Won't start", "Not transferring load", "Backup time too short", "Alarm or error", "Service due"],
      brands: ["Cummins", "Perkins", "FG Wilson", "Honda", "APC", "Eaton"],
      tip: "Note the running hours, the last service date and any alarm shown on the panel." },
    "Electronics & control boards": { s: "energy",
      equip: ["Control board / PCB", "Charger", "Controller / PLC", "Sensor or instrument"],
      issues: ["Device won't power on", "Burnt or damaged component", "Intermittent fault", "Calibration or configuration", "Design or prototype needed"],
      brands: [],
      tip: "Clear photos of both sides of the board and any part numbers help us diagnose before you ship it." },
    "EV charging & e-mobility": { s: "energy",
      equip: ["Electric motorcycle (e-boda)", "Electric car / van / bus", "EV charger (AC or DC)", "Battery-swap station", "Solar charging hub"],
      issues: ["Vehicle battery not charging", "Short range / battery drains fast", "Charger fault or tripping", "Motor controller / BMS fault", "Planning a new fleet or charging site"],
      brands: ["Spiro", "Zembo", "Roam", "Ampersand", "Kiira", "BYD", "Other"],
      tip: "Note the vehicle or charger model, the battery voltage and any fault light or code. Say how many km a day each vehicle runs." },
    "Clean cooking": { s: "energy",
      equip: ["Electric pressure cooker", "Induction or hotplate cooker", "Biogas digester & stove", "LPG system", "Institutional kitchen"],
      issues: ["Cooker trips the power or inverter", "Not heating / error code", "Biogas pressure too low", "Want to switch from charcoal or firewood", "Planning a school or hospital kitchen"],
      brands: ["Burn", "Bboxx", "Other"],
      tip: "Note how many people you cook for, what fuel you use now and how much you spend on it each month." },
    "IoT & energy monitoring": { s: "energy",
      equip: ["Smart meter", "Sensor network", "Automation / PLC system", "Monitoring dashboard"],
      issues: ["Device offline", "Wrong or missing readings", "Dashboard not updating", "New setup or expansion"],
      brands: [],
      tip: "Share the device model, how it connects (Wi-Fi, GSM, LoRa) and a screenshot of the dashboard." },
    /* AI & ML */
    "Energy dashboards & monitoring data": { s: "ai",
      equip: ["Monitoring dashboard (Power BI / Grafana)", "Inverter / solar monitoring portal", "Smart meter / AMI data", "SCADA / data logger"],
      issues: ["Dashboard not updating", "Missing or wrong readings", "Device or meter offline", "Login or access problem", "Change or new report"],
      brands: ["Victron VRM", "Growatt ShinePhone", "SMA Sunny Portal", "Huawei FusionSolar", "Deye / Solarman", "Other"],
      tip: "Share a screenshot, the site name and the date/time the data stopped or went wrong." },
    "Forecasting & AI models": { s: "ai",
      equip: ["Demand / load forecast", "Solar / wind forecast", "Fault-prediction model", "Battery health model", "Optimisation / dispatch model"],
      issues: ["Forecasts less accurate than before", "Model or script won't run", "Results don't make sense", "Needs retraining on new data", "Needs to be deployed (Excel / dashboard / API)"],
      brands: [],
      tip: "Share the script or notebook, a sample of recent data and an example of a wrong prediction." },
    "Energy data pipelines & IoT": { s: "ai",
      equip: ["Smart meters / sensors", "MQTT / Modbus link", "Data upload / API", "Database"],
      issues: ["Data not arriving", "Duplicate or gaps in data", "Wrong units or time zone", "New connection needed"],
      brands: [],
      tip: "Tell us the device model, how it connects (Wi-Fi, GSM, LoRa, Modbus) and when data was last correct." },
    /* academy */
    "Course access & account": { s: "academy",
      equip: ["Online course", "Account / login", "Lesson or video"],
      issues: ["Can't log in", "Lesson won't open or video won't play", "Progress not saved", "Forgot password", "Other access problem"],
      brands: [],
      tip: "Tell us the email you registered with and the course name. A screenshot of what you see helps." },
    "Payments & enrolment": { s: "academy",
      equip: ["Card payment (Visa / Mastercard)"],
      issues: ["Paid but course still locked", "Payment failed", "Charged twice", "Need a receipt or invoice"],
      brands: [],
      tip: "Share the payment reference, amount, date and the email you used. Never send your card number, CVV, PIN, OTP code or password — we will never ask for them." },
    "Course software setup": { s: "academy",
      equip: ["PVsyst", "HOMER Pro", "Python / Jupyter", "MATLAB", "Excel", "Other software"],
      issues: ["Can't install", "Licence or activation issue", "Error when running", "Computer too slow"],
      brands: [],
      tip: "Tell us your computer's operating system (Windows / macOS) and share a screenshot of the error." },
    "Assignments & certificates": { s: "academy",
      equip: ["Quiz", "Assignment / project", "Certificate"],
      issues: ["Quiz not marking correctly", "Need help with a task", "Certificate not issued", "Certificate verification"],
      brands: [],
      tip: "Name the course and lesson, and attach your work or a screenshot." },
    /* research */
    "Research software": { s: "research",
      equip: ["HOMER / PVsyst", "MATLAB / Simulink", "Python / Jupyter", "R / RStudio", "SPSS / Stata", "PyPSA / LEAP"],
      issues: ["Installation or licence issue", "Error message", "Not sure which test or command", "Output I can't interpret"],
      brands: [],
      tip: "Share a screenshot of the error or output, and a small sample of your data." },
    "Code & models": { s: "research",
      equip: ["Python script", "R script", "MATLAB / Simulink model", "Energy-system model (HOMER, PyPSA, LEAP)", "Machine-learning model"],
      issues: ["Code won't run", "Wrong or strange results", "Model accuracy too low", "Too slow", "Need it deployed (API / dashboard)"],
      brands: [],
      tip: "Share the script, a sample of the data and the full error message." },
    "Data problems": { s: "research",
      equip: ["Energy survey data (Kobo / ODK)", "Meter / SCADA data", "Solar / weather data", "Excel dataset", "Secondary / public energy data"],
      issues: ["Missing or messy data", "Merging datasets", "Outliers or errors", "Need data collected"],
      brands: [],
      tip: "Describe how the data was collected and share a sample (remove names and personal details first)." },
    "Writing & revisions": { s: "research",
      equip: ["Proposal", "Thesis chapter", "Journal article", "Report / policy brief"],
      issues: ["Reviewer or supervisor comments", "Results & discussion section", "Formatting & referencing", "Similarity / originality concerns"],
      brands: [],
      tip: "Attach the comments you received and the section they refer to." }
  };
  const SAFETY = {
    "Sparks, burning smell or heat": "Safety first: switch off the main breaker if it is safe to do so, keep people away and do not touch exposed wiring. For fire or immediate danger, call emergency services.",
    "Blade or tower damage": "Stop the turbine (apply the brake or short the controller as the manual describes) and keep people away from the tower until it is inspected.",
    "Penstock leak or blockage": "Close the intake gate if it is safe to do so, and keep people away from the penstock and powerhouse."
  };
  const URGENCY = {
    "Sparks, burning smell or heat": "Critical — system down", "No power or breaker keeps tripping": "High — affecting work", "Not powering on": "High — affecting work",
    "Device or meter offline": "High — affecting work", "Dashboard not updating": "High — affecting work", "Won't start": "High — affecting work",
    "Device won't power on": "High — affecting work", "Blade or tower damage": "Critical — system down",
    "Penstock leak or blockage": "High — affecting work", "Paid but course still locked": "High — affecting work"
  };
  const ENERGY_SIZE = ["Under 5 kW (home / small shop)", "5 – 20 kW (office / clinic)", "20 – 100 kW (school / factory)", "100 kW – 1 MW (large site)", "Over 1 MW / mini-grid", "Not sure yet"];
  const SIZES = {
    renewables: ENERGY_SIZE, storage: ENERGY_SIZE, energy: ENERGY_SIZE,
    efficiency: ["Single building", "Several buildings", "Factory / industrial site", "Campus or estate", "Not sure yet"],
    hardware: ["Single site", "Multiple sites", "Prototype / pilot", "Not sure yet"],
    support: ["One-off fix", "Several sites or systems", "Ongoing maintenance contract", "Not sure yet"]
  };
  const EN = {
    cfg: ["On-grid (grid-tied)", "Hybrid (grid + battery)", "Standalone / off-grid", "Mini-grid", "Backup only (UPS / inverter)", "Not sure — please advise"],
    cfgHint: { "On-grid (grid-tied)": "Cheapest — but no power during blackouts.", "Hybrid (grid + battery)": "Backup during outages and lower bills.", "Standalone / off-grid": "No grid connection — sized for every day of the year.", "Mini-grid": "Shared system for a community, campus or estate.", "Backup only (UPS / inverter)": "Batteries + inverter to ride through outages.", "Not sure — please advise": "We'll recommend one — or try the Energy Design Lab." },
    tech: ["Solar PV", "Wind", "Small / micro hydro", "Biomass / biogas", "Hybrid (solar + wind / hydro / generator)", "Battery storage only", "Energy efficiency / audit", "Solar water pumping", "Solar water heating", "EV charging", "Power system study", "Not sure — please advise"],
    site: ["Home", "Shop / office", "School / university", "Hospital / clinic", "Hotel / lodge", "Factory / industry", "Farm / agribusiness", "Telecom / remote site", "Community / village", "Faith building", "Government building", "Other"],
    grid: ["Reliable grid", "Grid with frequent outages", "No grid", "Grid expected soon"],
    phase: ["Single-phase", "Three-phase", "Not sure"],
    batt: ["Not sure — recommend one", "LiFePO₄ (lithium)", "Lead-acid tubular", "AGM / Gel", "Sodium-ion", "Keep my existing batteries"],
    inv: ["Not sure — recommend one", "Hybrid inverter", "Off-grid inverter-charger", "Grid-tie string inverter", "Micro-inverters", "Keep my existing inverter"],
    scope: ["Supply & install", "Design only", "Supply only", "Design + install + maintenance", "Feasibility study", "Financing advice", "Not sure yet"],
    equip: ["Solar panels", "Wind turbine", "Hydro turbine", "Batteries", "Inverter", "Charge controller", "Generator", "Mounting structures", "Cables & protection", "Monitoring system", "Water pump", "Installation labour"],
    res: { "Solar PV": ["Roof or land area available", "e.g. 120 m² iron-sheet roof, facing north"], "Wind": ["Wind conditions or site description", "e.g. hilltop, open land, about 5 m/s average"],
      "Small / micro hydro": ["Head (m) and flow (L/s), if known", "e.g. 30 m drop, about 100 L/s in the dry season"], "Biomass / biogas": ["Feedstock type & daily quantity", "e.g. 40 cows, or 2 t/day maize husks"],
      "Energy efficiency / audit": ["Main energy users", "e.g. air conditioners, motors, cold rooms, lighting"], "Solar water pumping": ["Water need, depth & distance", "e.g. 20 m³/day from a 60 m borehole"],
      "Solar water heating": ["Hot water need", "e.g. 30 rooms, or 2,000 L/day"], "EV charging": ["Vehicles & daily distance", "e.g. 10 e-motorcycles, 120 km/day each"] }
  };
  /* AI & ML project details (form fields keep their s-web* ids) */
  const WEB = {
    purpose: ["Solar PV plant / solar fleet", "Mini-grid", "Utility / distribution network", "Factory / industrial site", "Commercial building / campus", "Wind or hydro plant", "Battery / storage system", "Telecom / remote sites", "Solar pumping / irrigation", "Energy research project", "Other"],
    kind: ["Demand / load forecasting", "Solar or wind generation forecasting", "Predictive maintenance / fault detection", "Battery health (SoH) model", "Energy monitoring dashboard", "Loss & energy-theft detection", "Dispatch / scheduling optimisation", "AI assistant", "Not sure — advise me"],
    style: ["Smart meter / AMI data", "Inverter or monitoring-portal data", "SCADA / data logger", "Excel / CSV exports", "No data yet — need meters & sensors", "Not sure"],
    pages: ["Less than 3 months", "3 – 12 months", "1 – 3 years", "More than 3 years", "Not sure"],
    domain: ["Live dashboard", "Daily Excel / email report", "SMS / email alerts", "API into our system", "Not sure"],
    brand: ["1 site", "2 – 10 sites", "11 – 100 sites", "More than 100 sites / meters"],
    manage: ["EF runs and monitors it for us", "Hand it over — train our team", "Not sure yet"],
    common: ["Live dashboard", "SMS / email alerts", "Monthly report", "Model retraining", "Mobile access", "Data cleaning"],
    feat: {
      "Solar PV plant / solar fleet": ["kWh/kWp & PR ranking", "String / inverter fault alerts", "Soiling detection"],
      "Mini-grid": ["Hourly demand forecast", "Generator scheduling", "Customer usage analytics"],
      "Utility / distribution network": ["Feeder load forecasting", "Loss & theft detection", "Transformer health"],
      "Factory / industrial site": ["Energy per unit produced", "Motor & pump health", "Peak-demand alerts"],
      "Battery / storage system": ["State of health tracking", "Charge-setting checks", "Remaining-life estimate"],
      "Telecom / remote sites": ["Fuel-use analytics", "Battery health", "Solar-diesel optimisation"]
    }
  };
  const ACAD = {
    level: ["Beginner", "Intermediate", "Advanced"],
    for: ["Myself", "My team / company", "Students / school group"],
    cert: ["Yes", "No", "Not sure"]
  };
  const RES = {
    field: ["Solar & renewable energy", "Mini-grids & energy access", "Power systems & grids", "Energy storage & e-mobility", "Energy efficiency & buildings", "Clean cooking & bioenergy", "Energy, climate & emissions", "Energy economics & policy", "Energy data, AI & IoT"],
    level: ["Undergraduate", "Master's", "PhD", "Postdoc / academic", "Company / organisation", "NGO / government"],
    model: ["No model needed", "Energy-system model (HOMER, PyPSA, LEAP)", "Forecasting model", "Machine-learning model", "Simulation model", "Optimisation model", "Statistical / econometric model", "Not sure — advise me"],
    deadline: ["Express — 48 to 72 hours", "Within 1 week", "Within 2 weeks", "Within 1 month", "Flexible"]
  };
  const STUDIES = ["Thesis / dissertation", "Journal or conference paper", "Feasibility study", "Survey / baseline / M&E", "Techno-economic analysis", "Model development", "Technical report / policy brief"];
  const TOPICS = ["Services & pricing", "Partnership or collaboration", "Careers / internship", "Media or events", "Feedback"];
  const ROUTE = {
    remote: "Likely route: remote diagnosis first — on-site visit only if needed.",
    repair: "Likely route: remote assessment, then workshop or on-site repair.",
    onsite: "Likely route: site assessment, then scheduled engineer visit.",
    project: "Likely route: free discovery call, then a fixed-scope quote.",
    demo: "Likely route: we confirm a time and run a live demo.",
    research: "Likely route: scoping call, then a work plan, timeline and quote.",
    training: "Likely route: we share dates, outline and fees.",
    general: "Likely route: an engineer replies by your preferred method."
  };

  /* ---------- Helpers ---------- */
  const el = (id) => document.getElementById(id);
  const val = (id) => (el(id).value || "").trim();
  const opts = (list, placeholder = "Select…") => (placeholder === null ? "" : `<option value="">${placeholder}</option>`) + list.map((o) => `<option>${esc(o)}</option>`).join("");
  const show = (id, on) => { el(id).hidden = !on; };
  const showClass = (cls, on) => $$("." + cls, form).forEach((x) => { x.hidden = !on; });
  const OTHER = "Other (please specify)";
  const checks = (id) => $$(`#${id} input:checked`).map((x) => x.value);
  const setChecks = (id, list, keep = checks(id)) => {
    el(id).innerHTML = list.map((x) => `<label class="ck"><input type="checkbox" value="${esc(x)}"${keep.includes(x) ? " checked" : ""} /><span>${esc(x)}</span></label>`).join("");
  };

  /* ---------- Static lists ---------- */
  el("s-sector").innerHTML = opts(SECTORS.map((s) => s.name), "Choose a sector…");
  el("s-product").innerHTML = opts([]);
  el("s-study").innerHTML = opts(STUDIES.concat([OTHER]));
  el("s-topic").innerHTML = opts(TOPICS.concat([OTHER]));
  el("s-track").innerHTML = opts((window.EF_TRACKS || []).map((t) => t.t), "All tracks");
  el("s-field").innerHTML = opts(RES.field.concat([OTHER]));
  el("s-encfg").innerHTML = opts(EN.cfg);
  el("s-purpose").innerHTML = opts(WEB.purpose);
  [["s-entech", EN.tech], ["s-ensite", EN.site], ["s-engrid", EN.grid], ["s-enphase", EN.phase], ["s-webkind", WEB.kind], ["s-webstyle", WEB.style], ["s-webpages", WEB.pages],
    ["s-webdomain", WEB.domain], ["s-webbrand", WEB.brand], ["s-webmanage", WEB.manage], ["s-aclevel", ACAD.level], ["s-acfor", ACAD.for], ["s-accert", ACAD.cert],
    ["s-rslevel", RES.level], ["s-rsmodel", RES.model], ["s-rsdeadline", RES.deadline]].forEach(([id, l]) => { el(id).innerHTML = opts(l); });
  [["s-enbatt", EN.batt], ["s-eninv", EN.inv], ["s-enscope", EN.scope]].forEach(([id, l]) => { el(id).innerHTML = opts(l, null); });
  setChecks("c-enequip", EN.equip);

  const sectorObj = () => SECTORS.find((s) => s.name === val("s-sector"));
  const sectorId = () => (sectorObj() || {}).id || "";
  const typeId = () => val("s-type");
  const typeName = () => { const s = sectorObj(); return s && s.types[typeId()] ? s.types[typeId()] : ""; };
  const areaInfo = () => AREAS[val("s-area")];
  const groupObj = () => GROUPS.find((g) => g.name === val("s-group"));
  const enProject = () => sectorId() === "energy" && (typeId() === "project" || typeId() === "onsite");
  const webProject = () => sectorId() === "ai" && typeId() === "project";

  /* ---------- Cascades ---------- */
  let pendingType = "";
  function onSector() {
    const s = sectorObj();
    el("sectorHint").textContent = s ? s.d : "";
    show("f-type", !!s);
    const keep = typeId() || pendingType;
    el("s-type").innerHTML = s ? `<option value="">Choose a request type…</option>` + Object.entries(s.types).map(([id, n]) => `<option value="${id}">${esc(n)}</option>`).join("") : "";
    if (s && keep && s.types[keep]) el("s-type").value = keep;
    else if (s && Object.keys(s.types).length === 1) el("s-type").value = Object.keys(s.types)[0];
    if (s) pendingType = "";
    /* sector-dependent lists */
    const sid = sectorId();
    const areas = Object.keys(AREAS).filter((k) => AREAS[k].s === sid);
    const keepArea = val("s-area");
    el("s-area").innerHTML = opts(areas.concat([OTHER]));
    if (areas.includes(keepArea)) el("s-area").value = keepArea;
    const keepGroup = val("s-group");
    const projGroups = GROUPS.filter((g) => g.sector === sid && g.support !== "remote" && g.id !== "training");
    el("s-group").innerHTML = opts(projGroups.map((g) => g.name));
    if (projGroups.some((g) => g.name === keepGroup)) el("s-group").value = keepGroup;
    const keepProd = val("s-product");
    const prods = (window.EF_PRODUCTS || []).filter((p) => p.sector === sid);
    el("s-product").innerHTML = opts(prods.map((p) => p.name));
    if (prods.some((p) => p.name === keepProd)) el("s-product").value = keepProd;
    onType();
  }
  function onType() {
    const t = typeId(), sid = sectorId();
    const tq = TYPES.find((x) => x.id === t);
    el("typeHint").textContent = tq ? tq.d : "";
    show("f-area", FIX.includes(t));
    show("f-group", t === "project");
    show("f-product", t === "demo");
    show("f-track", t === "training");
    show("f-course", t === "training");
    show("f-field", t === "research");
    show("f-study", t === "research");
    show("f-topic", t === "general");
    show("f-service", t === "project" || t === "research");
    show("f-encfg", enProject());
    show("f-purpose", webProject());
    if (t === "research") {
      const keep = val("s-service");
      const items = GROUPS.filter((g) => g.id === "research" || g.id === "models").flatMap((g) => g.items);
      el("s-service").innerHTML = opts(items.concat([OTHER]));
      if (items.includes(keep)) el("s-service").value = keep;
    }
    if (t === "training") onTrack();
    if (!FIX.includes(t)) show("f-equip", false);
    onArea(); onGroup(); onPurpose(); onOtherCheck(); applyStep2(); update();
  }
  function onTrack() {
    const tr = (window.EF_TRACKS || []).find((x) => x.t === val("s-track"));
    const OSEC = window.EF_ONLINE_SECTOR || {};
    const on = (window.EF_ONLINE_COURSES || []).filter((c) => !tr || OSEC[c.id] === tr.id).map((c) => "Online: " + c.title);
    const ws = (window.EF_COURSES || []).filter((c) => !tr || c.sector === tr.id).map((c) => "Workshop: " + c.n);
    const keep = val("s-course");
    const list = on.concat(ws, ["Custom / team training"]);
    el("s-course").innerHTML = opts(list);
    if (list.includes(keep)) el("s-course").value = keep;
  }
  function onArea() {
    const a = areaInfo();
    const on = FIX.includes(typeId()) && !!val("s-area");
    show("f-equip", on);
    const keep = val("s-equip"), keepIssue = val("s-issue"), keepBrand = val("s-brand");
    el("s-equip").innerHTML = opts(a ? a.equip.concat([OTHER]) : [OTHER]);
    el("s-issue").innerHTML = opts(a ? a.issues.concat(["Other"]) : ["Other"]);
    el("s-brand").innerHTML = a && a.brands.length ? opts(a.brands.concat(["Other / not sure"])) : '<option value="">Not applicable</option><option>Other / not sure</option>';
    if (keep) el("s-equip").value = keep;
    if (keepIssue) el("s-issue").value = keepIssue;
    if (keepBrand) el("s-brand").value = keepBrand;
    onOtherCheck(); update();
  }
  function onGroup() {
    if (typeId() !== "project") return;
    const g = groupObj();
    const keep = val("s-service");
    el("s-service").innerHTML = g ? opts(g.items.concat([OTHER])) : opts([]);
    if (keep) el("s-service").value = keep;
    const sizes = SIZES[g ? g.id : ""] || ["Small", "Medium", "Large", "Not sure yet"];
    const keepSize = val("s-size");
    el("s-size").innerHTML = opts(sizes);
    if (keepSize) el("s-size").value = keepSize;
    el("sizeLabel").textContent = g && ENERGY_SIZE === SIZES[g.id] ? "System size" : "Project size";
    update();
  }
  function onPurpose() {
    const p = val("s-purpose");
    setChecks("c-webfeat", (WEB.feat[p] || []).concat(WEB.common));
  }
  function onTech() {
    const r = EN.res[val("s-entech")];
    el("enResLabel").textContent = r ? r[0] : "Site details";
    el("s-enres").placeholder = r ? r[1] : "Anything that helps us understand the site";
    const cfg = val("s-encfg");
    el("cfgHint").textContent = EN.cfgHint[cfg] || "";
    showClass("g-enbatt", enProject() && cfg !== "On-grid (grid-tied)");
  }
  function onOtherCheck() {
    const anyOther = ["s-area", "s-equip", "s-service", "s-study", "s-topic", "s-field"].some((id) => !el(id).closest("label").hidden && val(id) === OTHER);
    show("f-other", anyOther);
  }
  function applyStep2() {
    const t = typeId(), sid = sectorId();
    const people = sid === "academy" || sid === "research";
    showClass("g-fix", FIX.includes(t));
    /* brand & model only make sense for equipment */
    $$("#s-brand, #s-model").forEach((x) => { x.closest("label").hidden = !FIX.includes(t) || people; });
    showClass("g-remote", t === "remote");
    showClass("g-size", t === "project" && sid === "energy");
    showClass("g-stage", t === "research");
    showClass("g-budget", t === "project" || t === "research");
    $$("#s-timeline").forEach((x) => { x.closest("label").hidden = !(t === "project"); });
    showClass("g-train", t === "training");
    showClass("g-demo", t === "demo");
    showClass("g-date", ["onsite", "repair", "demo", "training"].includes(t));
    showClass("g-loc", ["onsite", "repair"].includes(t) || (t === "project" && sid === "energy") || t === "research");
    showClass("g-en", enProject());
    showClass("g-web", webProject());
    showClass("g-weburl", sid === "ai" && (t === "project" || t === "remote"));
    onTech();
    el("detailSub").textContent = FIX.includes(t) ? (people ? "Tell us what's not working — we'll get you moving again." : "Tell us about the fault — the more specific, the faster the fix.") :
      t === "research" ? "Tell us where your research is, what you need and how soon." :
      t === "training" ? "Tell us who needs training and when." :
      enProject() ? "Tell us about the site and the system you have in mind — 'Not sure' is a fine answer." :
      webProject() ? "Tell us about the energy system, the data you have and what you want to predict." : "A few quick choices help us respond faster.";
  }

  /* ---------- Smart behaviour: subject, urgency, safety, tips, summary ---------- */
  let subjectEdited = false;
  el("s-subject").addEventListener("input", () => { subjectEdited = !!val("s-subject"); });
  let prioEdited = false;
  el("s-priority").addEventListener("change", () => { prioEdited = true; });

  function autoSubject() {
    const t = typeId();
    const other = val("s-other");
    const pick = (id) => (val(id) === OTHER ? other : val(id));
    let s = "";
    if (FIX.includes(t)) s = [val("s-issue"), pick("s-equip") || pick("s-area")].filter(Boolean).join(" — ");
    else if (enProject()) s = [pick("s-service") || val("s-entech"), val("s-encfg"), val("s-size")].filter(Boolean).join(" — ");
    else if (webProject()) s = [val("s-webkind") || pick("s-service"), val("s-purpose") ? "for " + val("s-purpose") : ""].filter(Boolean).join(" ");
    else if (t === "project") s = [pick("s-service"), val("s-size")].filter(Boolean).join(" — ");
    else if (t === "research") s = [pick("s-study"), pick("s-field")].filter(Boolean).join(" — ");
    else if (t === "demo") s = val("s-product") ? "Demo: " + val("s-product") : "";
    else if (t === "training") s = val("s-course") ? "Training: " + val("s-course").replace(/^(Online|Workshop): /, "") : val("s-track") ? "Training: " + val("s-track") : "";
    else if (t === "general") s = pick("s-topic");
    if (!subjectEdited) el("s-subject").value = s;
  }
  function smart() {
    const issue = val("s-issue");
    if (!prioEdited && FIX.includes(typeId())) el("s-priority").value = URGENCY[issue] || "Normal";
    el("prioHint").textContent = URGENCY[issue] && !prioEdited ? "Suggested from the problem you chose." : "";
    const warn = SAFETY[issue];
    el("safety").hidden = !warn; el("safetyText").textContent = warn || "";
    const a = areaInfo();
    const t = typeId();
    let tip = FIX.includes(t) && a ? a.tip : "";
    if (t === "research") tip = "Share your proposal or objectives, and a sample of your data if available — it makes our timeline and quote accurate.";
    if (enProject()) tip = "Your monthly electricity bills or a list of appliances help us size the system. Try the Energy Design Lab on the Energy page for a live estimate.";
    if (webProject()) tip = "Attach a sample of your data (a week of meter or inverter readings as CSV/Excel is perfect) — it lets us judge accuracy and quote precisely.";
    if (t === "training") tip = "For team training, tell us the group's current level and any software they already use.";
    el("tip").hidden = !tip; el("tipText").textContent = tip;
  }
  function collect() {
    const t = typeId(), sid = sectorId();
    const other = val("s-other");
    const pick = (id) => (val(id) === OTHER ? "Other: " + other : val(id));
    const on = (cond, id) => (cond && el(id).closest("label") && !el(id).closest("label").hidden ? val(id) : "");
    const en = enProject(), web = webProject();
    const rows = [
      ["Sector", val("s-sector")],
      ["Request type", typeName()],
      ["System / area", FIX.includes(t) ? pick("s-area") : ""],
      ["Equipment", FIX.includes(t) ? pick("s-equip") : ""],
      ["Problem", FIX.includes(t) ? val("s-issue") : ""],
      ["Brand", on(FIX.includes(t), "s-brand") !== "Not applicable" ? on(FIX.includes(t), "s-brand") : ""],
      ["Model", on(FIX.includes(t), "s-model")],
      ["Started", FIX.includes(t) ? val("s-since") : ""],
      ["Urgency", FIX.includes(t) ? val("s-priority") : ""],
      ["Remote connection", t === "remote" ? val("s-remote") : ""],
      ["Service area", t === "project" ? val("s-group") : ""],
      ["Service", t === "project" || t === "research" ? pick("s-service") : ""],
      ["System configuration", en ? val("s-encfg") : ""],
      ["Main technology", en ? val("s-entech") : ""],
      ["Site type", en ? val("s-ensite") : ""],
      ["Grid availability", en ? val("s-engrid") : ""],
      ["Electrical supply", en ? val("s-enphase") : ""],
      ["Battery preference", on(en, "s-enbatt")],
      ["Inverter preference", en ? val("s-eninv") : ""],
      ["Scope of work", en ? val("s-enscope") : ""],
      ["Current energy use", en ? val("s-enuse") : ""],
      [el("enResLabel").textContent, en ? val("s-enres") : ""],
      ["Equipment needed", en ? checks("c-enequip").join(", ") : ""],
      ["Energy system", web ? val("s-purpose") : ""],
      ["AI / data need", web ? val("s-webkind") : ""],
      ["Data available", web ? val("s-webstyle") : ""],
      ["Data history", web ? val("s-webpages") : ""],
      ["Features", web ? checks("c-webfeat").join(", ") : ""],
      ["Results delivered as", web ? val("s-webdomain") : ""],
      ["Number of sites", web ? val("s-webbrand") : ""],
      ["After delivery", web ? val("s-webmanage") : ""],
      ["Monitoring portal / system", sid === "ai" ? val("s-weburl") : ""],
      ["Field of research", t === "research" ? pick("s-field") : ""],
      ["Type of study", t === "research" ? pick("s-study") : ""],
      ["Level", t === "research" ? val("s-rslevel") : t === "training" ? val("s-aclevel") : ""],
      ["Model needed", t === "research" ? val("s-rsmodel") : ""],
      ["Needed by", t === "research" ? val("s-rsdeadline") : ""],
      ["Research stage", t === "research" ? val("s-stage") : ""],
      ["Data available", t === "research" ? val("s-data") : ""],
      ["Preferred software", t === "research" && val("s-soft") !== "No preference" ? val("s-soft") : ""],
      ["Size", on(t === "project", "s-size")],
      ["Product", t === "demo" ? val("s-product") : ""],
      ["Attendees", t === "demo" ? val("s-attend") : ""],
      ["Training track", t === "training" ? val("s-track") : ""],
      ["Course", t === "training" ? val("s-course") : ""],
      ["Training for", t === "training" ? val("s-acfor") : ""],
      ["Participants", t === "training" ? val("s-people") : ""],
      ["Training mode", t === "training" ? val("s-mode") : ""],
      ["Certificate", t === "training" ? val("s-accert") : ""],
      ["Preferred start", t === "training" ? val("s-start") : ""],
      ["Topic", t === "general" ? pick("s-topic") : ""],
      ["Budget", t === "project" || t === "research" ? val("s-budget") : ""],
      ["Timeline", t === "project" ? val("s-timeline") : ""],
      ["Preferred date", ["onsite", "repair", "demo", "training"].includes(t) ? val("s-date").replace("T", " ") : ""],
      ["Country", on(true, "s-country")],
      ["Town / site", on(true, "s-location")],
      ["Subject", val("s-subject")],
      ["Description", val("s-desc")],
      ["Photos / files", uploads.map((u) => u.file.name).join(", ")],
      ["Items from website", [...EF.cart].join(" | ")],
      ["Name", val("s-name")],
      ["Email", val("s-email")],
      ["Phone", val("s-phone")],
      ["Organisation", val("s-org")],
      ["Client type", val("s-client")],
      ["Preferred contact", val("s-contact")],
      ["Best time", val("s-time")],
      ["Heard about us", val("s-source")]
    ];
    return rows.filter(([, v]) => v);
  }
  function liveSummary() {
    const rows = collect().filter(([k]) => !["Description", "Subject", "Photos / files", "Items from website", "Name", "Email", "Phone", "Organisation", "Features", "Equipment needed"].includes(k)).slice(0, 10);
    el("liveSummary").innerHTML = rows.length ? rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("") : '<p class="sum-empty">Your choices will appear here.</p>';
    const r = ROUTE[typeId()];
    el("route").hidden = !r; el("route").textContent = r || "";
  }
  function update() { onOtherCheck(); autoSubject(); smart(); liveSummary(); saveDraft(); }

  el("s-sector").addEventListener("change", onSector);
  el("s-type").addEventListener("change", onType);
  el("s-area").addEventListener("change", () => { el("s-equip").value = ""; el("s-issue").value = ""; el("s-brand").value = ""; onArea(); });
  el("s-group").addEventListener("change", () => { el("s-service").value = ""; el("s-size").value = ""; onGroup(); });
  el("s-track").addEventListener("change", () => { el("s-course").value = ""; onTrack(); update(); });
  el("s-purpose").addEventListener("change", () => { onPurpose(); update(); });
  ["s-entech", "s-encfg"].forEach((id) => el(id).addEventListener("change", () => { onTech(); update(); }));
  form.addEventListener("change", (e) => { if (!["s-sector", "s-type", "s-area", "s-group", "s-track", "s-purpose", "s-entech", "s-encfg"].includes(e.target.id)) update(); });
  form.addEventListener("input", (e) => { if (e.target.matches("input[type=text], input[type=email], input[type=tel], input[type=url], textarea")) { liveSummary(); saveDraft(); if (e.target.id === "s-other") autoSubject(); } });
  /* ---------- Photo & file upload ---------- */
  const MAX_FILES = 5, MAX_TOTAL = 9.5 * 1024 * 1024, MAX_DIM = 1800;
  const fmtSize = (b) => (b > 1048576 ? (b / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(b / 1024)) + " KB");
  const totalSize = () => uploads.reduce((a, u) => a + u.file.size, 0);
  function shrink(file) {
    // resize big photos so phone pictures fit the 10 MB email limit
    return new Promise((resolve) => {
      if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size < 900 * 1024) return resolve(file);
      const img = new Image(), url = URL.createObjectURL(file);
      img.onload = () => {
        const k = Math.min(1, MAX_DIM / Math.max(img.width, img.height));
        const c = document.createElement("canvas");
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        c.toBlob((blob) => {
          if (!blob || blob.size >= file.size) return resolve(file);
          resolve(new File([blob], file.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg", lastModified: Date.now() }));
        }, "image/jpeg", 0.82);
      };
      img.onerror = () => { URL.revokeObjectURL(url); resolve(file); };
      img.src = url;
    });
  }
  async function addFiles(list) {
    const msgs = [];
    for (const raw of [...list]) {
      if (uploads.length >= MAX_FILES) { msgs.push(`Maximum ${MAX_FILES} files.`); break; }
      if (!/^image\//.test(raw.type) && raw.type !== "application/pdf") { msgs.push(`${raw.name}: only images or PDF.`); continue; }
      const file = await shrink(raw);
      if (totalSize() + file.size > MAX_TOTAL) { msgs.push(`${raw.name}: total would exceed 10 MB.`); continue; }
      uploads.push({ file, url: /^image\//.test(file.type) ? URL.createObjectURL(file) : "" });
    }
    renderThumbs();
    if (msgs.length) EF.toast(msgs.join(" "));
    liveSummary();
  }
  function renderThumbs() {
    el("thumbs").innerHTML = uploads.map((u, i) => `
      <figure class="thumb">
        ${u.url ? `<img src="${u.url}" alt="" />` : '<span class="thumb-pdf"><i class="fa-solid fa-file-pdf"></i></span>'}
        <figcaption><b>${esc(u.file.name)}</b><small>${fmtSize(u.file.size)}</small></figcaption>
        <button type="button" data-rm="${i}" aria-label="Remove ${esc(u.file.name)}"><i class="fa-solid fa-xmark"></i></button>
      </figure>`).join("") + (uploads.length ? `<p class="thumb-total">${uploads.length} file${uploads.length > 1 ? "s" : ""} · ${fmtSize(totalSize())} of 10 MB</p>` : "");
    el("drop").classList.toggle("has", uploads.length > 0);
  }
  el("s-upload").addEventListener("change", (e) => { addFiles(e.target.files); e.target.value = ""; });
  el("thumbs").addEventListener("click", (e) => {
    const b = e.target.closest("[data-rm]"); if (!b) return;
    const [u] = uploads.splice(+b.dataset.rm, 1);
    if (u && u.url) URL.revokeObjectURL(u.url);
    renderThumbs(); liveSummary();
  });
  const drop = el("drop");
  ["dragenter", "dragover"].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add("over"); }));
  ["dragleave", "drop"].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.remove("over"); }));
  drop.addEventListener("drop", (e) => { if (e.dataTransfer && e.dataTransfer.files.length) addFiles(e.dataTransfer.files); });

  /* ---------- Items from other pages ---------- */
  function renderCart() {
    el("wzCart").innerHTML = EF.cart.size
      ? [...EF.cart].map((x) => `<span class="cart-item">${esc(x)}<button type="button" aria-label="Remove ${esc(x)}" data-remove="${esc(x)}"><i class="fa-solid fa-xmark"></i></button></span>`).join("")
      : "<em>None — you can add services, products or software from other pages.</em>";
  }
  el("wzCart").addEventListener("click", (e) => { const b = e.target.closest("[data-remove]"); if (b) EF.remove(b.dataset.remove); });
  EF.onCart(renderCart); renderCart();

  const desc = el("s-desc");
  const count = () => { el("descCount").textContent = `${desc.value.length} / ${desc.maxLength}`; };
  desc.addEventListener("input", count);

  /* ---------- Draft (kept in this browser only) ---------- */
  const fields = () => $$("input[id^='s-'], select[id^='s-'], textarea[id^='s-']", form).filter((x) => x.type !== "checkbox" && x.type !== "file" && x.id !== "s-hp");
  function saveDraft() {
    const d = {}; fields().forEach((x) => { d[x.id] = x.value; });
    d._subjectEdited = subjectEdited; d._prioEdited = prioEdited;
    d._checks = { enequip: checks("c-enequip"), webfeat: checks("c-webfeat") };
    EF.store.set(DRAFT, JSON.stringify(d));
  }
  function loadDraft() {
    let d = null;
    try { d = JSON.parse(EF.store.get(DRAFT) || "null"); } catch (e) { d = null; }
    if (!d) return;
    const setv = (id) => { if (d[id] != null && el(id)) el(id).value = d[id]; };
    setv("s-sector"); onSector();
    setv("s-type"); onType();
    setv("s-area"); onArea(); setv("s-equip"); setv("s-issue"); setv("s-brand");
    setv("s-group"); onGroup(); setv("s-service"); setv("s-size");
    setv("s-track"); onTrack(); setv("s-purpose"); onPurpose();
    const ck = d._checks || {};
    if (ck.enequip) setChecks("c-enequip", EN.equip, ck.enequip);
    if (ck.webfeat) setChecks("c-webfeat", (WEB.feat[val("s-purpose")] || []).concat(WEB.common), ck.webfeat);
    fields().forEach((x) => { if (!["s-sector", "s-type", "s-area", "s-group", "s-track", "s-purpose"].includes(x.id)) setv(x.id); });
    onTech(); applyStep2();
    subjectEdited = !!d._subjectEdited; prioEdited = !!d._prioEdited;
  }
  loadDraft();
  const qs = new URLSearchParams(location.search);
  const qType = qs.get("type") || "", qSector = qs.get("sector") || ONLY_SECTOR[qType] || "";
  const qs1 = SECTORS.find((s) => s.id === qSector);
  if (qs1) {
    if (sectorId() !== qs1.id) { el("s-sector").value = qs1.name; el("s-type").value = ""; }
    pendingType = qs1.types[qType] ? qType : "";
    onSector();
  } else if (qType) {
    pendingType = qType; // applied once the visitor picks a sector that offers it
    onSector();
  } else onSector();
  const qGroup = GROUPS.find((g) => g.id === qs.get("group"));
  if (qGroup && [...el("s-group").options].some((o) => o.value === qGroup.name)) { el("s-group").value = qGroup.name; onGroup(); update(); }
  const qPurpose = qs.get("purpose");
  if (qPurpose && WEB.purpose.includes(qPurpose) && webProject()) { el("s-purpose").value = qPurpose; onPurpose(); update(); }
  count();

  /* ---------- Steps & validation ---------- */
  const err = (m) => { el("wzErr").textContent = m; };
  let step = 1;
  function go(n) {
    step = n;
    $$(".wz-step").forEach((s) => { s.hidden = +s.dataset.step !== n; });
    $$(".stepper li").forEach((li) => { const s = +li.dataset.s; li.classList.toggle("on", s === n); li.classList.toggle("done", s < n); });
    el("wzBar").style.width = ((n - 1) / 3) * 100 + "%";
    el("wzBack").hidden = n === 1; el("wzNext").hidden = n === 4; el("wzSubmit").hidden = n !== 4;
    if (n === 4) el("review").innerHTML = collect().map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("");
    err("");
    const top = form.getBoundingClientRect().top + scrollY - 90;
    if (scrollY > top) scrollTo({ top, behavior: "smooth" });
  }
  const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
  function validate(n) {
    const t = typeId();
    const need = (id, msg) => (!el(id).closest("label").hidden && !val(id) ? msg : "");
    if (n === 1) {
      if (!sectorId()) return "Please choose a sector.";
      if (!t) return "Please choose a request type.";
      return need("s-area", "Please choose the system or area.") || need("s-equip", "Please choose the equipment.") ||
        need("s-group", "Please choose a service area.") || need("s-service", "Please choose a service.") ||
        need("s-product", "Please choose a product.") || need("s-course", "Please choose a course.") ||
        need("s-field", "Please choose your field of research.") || need("s-study", "Please choose the type of study.") || need("s-topic", "Please choose a topic.") ||
        need("s-encfg", "Please choose a system configuration (or 'Not sure').") || need("s-purpose", "Please tell us which energy system this is for.") ||
        (!el("f-other").hidden && val("s-other").length < 2 ? "Please specify the 'Other' option." : "");
    }
    if (n === 2) {
      if (FIX.includes(t) && !val("s-issue")) return "Please choose the problem.";
      if (val("s-subject").length < 4) return "Please add a short subject.";
      if (val("s-desc").length < 20) return "Please describe what you need (at least 20 characters).";
    }
    if (n === 3) {
      if (val("s-name").length < 2) return "Please enter your name.";
      if (!emailOk(val("s-email"))) return "Please enter a valid email address so we can reply.";
      if (val("s-contact") !== "Email" && val("s-phone").length < 7) return "Please add a phone number for your preferred contact method.";
      if (!el("s-consent").checked) return "Please confirm we may contact you about this request.";
    }
    return "";
  }
  el("wzNext").addEventListener("click", () => { const m = validate(step); if (m) return err(m); go(step + 1); });
  el("wzBack").addEventListener("click", () => go(step - 1));
  $$(".stepper li").forEach((li) => li.addEventListener("click", () => {
    const target = +li.dataset.s;
    if (target < step) return go(target);
    for (let s = step; s < target; s++) { const m = validate(s); if (m) { go(s); return err(m); } }
    go(target);
  }));

  /* ---------- Submit ---------- */
  function ticketId() {
    const d = new Date();
    const ymd = String(d.getFullYear()).slice(2) + String(d.getMonth() + 1).padStart(2, "0") + String(d.getDate()).padStart(2, "0");
    return `EF-${ymd}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
  }
  const FAIL = {
    local: { h: "Sending works once the website is online", p: "This page is open from a file on your computer, so it can't send email automatically. On the published website requests are delivered straight to our inbox. For now, send it with your email app." },
    activation: { h: "Email delivery is being activated", p: "Our request inbox needs a one-time confirmation before it accepts messages. Please send your request by email for now." },
    network: { h: "You appear to be offline", p: "We couldn't reach the email service — check your internet connection and try again, or send it by email." },
    rejected: { h: "We couldn't send it automatically", p: "The email service didn't accept the request. Please try again, or send it by email." }
  };

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (step !== 4) return;
    for (let s = 1; s <= 3; s++) { const m = validate(s); if (m) { go(s); return err(m); } }
    if (el("s-hp").value) return; // honeypot

    const ticket = ticketId();
    const data = { Ticket: ticket };
    collect().forEach(([k, v]) => { data[k] = v; });
    data["Sent from"] = location.href.split("?")[0];
    data["Submitted"] = new Date().toLocaleString();
    const urgent = /Critical|High/.test(data.Urgency || "") ? "[URGENT] " : "";
    const subject = `${urgent}[EF ${(sectorObj() || {}).name || ""} · ${typeName()}] ${val("s-subject")} — ${ticket}`;
    const plain = `${subject}\n\n` + Object.entries(data).map(([k, v]) => `${k}: ${v}`).join("\n");

    const btn = el("wzSubmit");
    btn.disabled = true; btn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> ${uploads.length ? "Uploading " + uploads.length + " file(s)…" : "Sending…"}`;
    const ok = await EF.sendMail(data, subject, val("s-email"), uploads.map((u) => u.file));
    btn.disabled = false; btn.innerHTML = '<i class="fa-solid fa-paper-plane"></i> Submit request';

    el("wzMain").hidden = true;
    const done = el("wzDone");
    done.hidden = false;
    if (ok) {
      done.innerHTML = `
        <div class="done-ico ok"><i class="fa-solid fa-circle-check"></i></div>
        <h3>Request received</h3>
        <p>Thank you, ${esc(val("s-name"))}. Your reference is <b class="ticket">${ticket}</b>${uploads.length ? ` and your ${uploads.length} file(s) were attached` : ""}.<br>An EF engineer will review it and reply to <b>${esc(val("s-email"))}</b>${val("s-contact") !== "Email" ? " or by " + esc(val("s-contact")) : ""}.</p>
        <div class="done-actions"><a href="index.html" class="btn btn-ghost">Back to home</a><a href="support.html" class="btn btn-primary">New request</a></div>`;
      EF.store.set(DRAFT, "");
      EF.clear();
    } else {
      done.innerHTML = `
        <div class="done-ico warn"><i class="fa-solid fa-triangle-exclamation"></i></div>
        <h3>${FAIL[EF.mailStatus.reason] ? FAIL[EF.mailStatus.reason].h : "We couldn't send it automatically"}</h3>
        <p>${FAIL[EF.mailStatus.reason] ? FAIL[EF.mailStatus.reason].p : "Something went wrong."} Your reference is <b class="ticket">${ticket}</b> — nothing has been lost.${uploads.length ? " <br><b>Please attach your " + uploads.length + " photo/file(s) to the email.</b>" : ""}</p>
        <div class="done-actions">
          <a class="btn btn-primary" href="${EF.mailtoLink(subject, plain)}"><i class="fa-solid fa-envelope"></i> Send by email</a>
          ${window.EF_WA_LINK && window.EF_WA_LINK() ? `<a class="btn btn-ghost" href="${window.EF_WA_LINK(plain.slice(0, 1800))}" target="_blank" rel="noopener"><i class="fa-brands fa-whatsapp"></i> Send on WhatsApp</a>` : ""}
          <button type="button" class="btn btn-ghost" id="wzCopy"><i class="fa-regular fa-copy"></i> Copy request</button>
          <button type="button" class="btn btn-ghost" id="wzRetry">Try again</button>
        </div>
        <pre class="done-pre">${esc(plain)}</pre>`;
      el("wzCopy").addEventListener("click", async () => {
        try { await navigator.clipboard.writeText(plain); EF.toast("Request copied"); } catch (_) { EF.toast("Select the text below and copy it"); }
      });
      el("wzRetry").addEventListener("click", () => { done.hidden = true; el("wzMain").hidden = false; go(4); });
    }
    done.scrollIntoView({ behavior: "smooth", block: "center" });
  });

  go(1);
})();
