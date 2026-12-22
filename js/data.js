/* ==========================================================
   ERIFUSION LAB (EF) — Site content data
   Edit this file to update divisions, software, solutions,
   courses and industries without touching the layout.
   ========================================================== */

/* ---------- Service groups (sector pages, Services page + Home) ----------
   sector: energy | ai | academy | research  → decides which page shows it */
window.EF_SERVICE_GROUPS = [
  /* ===== ENERGY ===== */
  {
    id: "renewables", sector: "energy", icon: "fa-solar-panel", name: "Renewable Energy Systems", support: "project", highlight: true,
    short: "Solar, wind, hydro, microgrids, grid-connected and hybrid systems.",
    lead: "We design every major renewable technology — and combine them into the least-cost, most reliable mix for your site.",
    desc: "On-grid, hybrid, standalone or mini-grid: we assess your resource (sun, wind, water, biomass), model the options side by side and recommend the system that gives the lowest lifetime cost of energy — not just the cheapest equipment.",
    items: ["Microgrid design (campus, industrial & community)", "Solar PV system design", "Rooftop & commercial (C&I) solar", "Ground-mount & utility-scale solar", "Wind energy systems (small & utility)",
      "Small, micro & pico hydropower", "Biomass, biogas & waste-to-energy", "Hybrid mini-grid design", "Solar water pumping & irrigation", "Solar water heating & thermal"],
    deliver: ["Resource assessment (sun, wind, water)", "Simulation report (HOMER / PVsyst / SAM)", "Single-line diagram & BOQ", "LCOE, payback & IRR"],
    tools: "HOMER Pro · PVsyst · SAM · WAsP / Windographer · RETScreen · QGIS"
  },
  {
    id: "storage", sector: "energy", icon: "fa-car-battery", name: "Storage, Inverters & Backup Power", support: "project",
    short: "The right battery, inverter and backup for the job.",
    lead: "Independent, brand-neutral selection of batteries and inverters — sized for your load, climate and budget.",
    items: ["Battery storage sizing", "Battery chemistry selection (LiFePO₄, lead-acid, sodium-ion)", "Inverter selection (hybrid, off-grid, grid-tie, micro)",
      "Backup power & UPS design", "Generator–solar hybridisation", "BMS & battery health checks", "Generator sizing, ATS & fuel monitoring"],
    tools: "HOMER Grid · PVsyst · Victron / Deye / Growatt configurators · Battery cycle-life models"
  },
  {
    id: "emobility", sector: "energy", icon: "fa-motorcycle", name: "Transport & E-Mobility", support: "project",
    short: "Electric vehicles, charging and the power behind them.",
    lead: "Every electric vehicle is a new electricity customer. We plan the vehicles, the chargers and the grid or solar power that feeds them.",
    desc: "From one electric boda boda to a bus depot: we compare fuel and electricity cost per km, size chargers and battery-swap stations, check whether the transformer and tariff can take the load, and design solar charging hubs that run on sunshine.",
    items: ["E-motorcycle (e-boda) & e-tuk fleet conversion", "Battery-swap station design", "EV charging station design (AC & DC)", "Solar-powered charging hubs",
      "Electric bus & minibus depot charging", "Grid-impact & smart-charging studies", "Electric boats & lake transport", "EV, e-motorcycle & charger repair"],
    deliver: ["Fuel vs electric cost per km", "Charger & station layout", "Grid / transformer check", "Solar + battery sizing for charging"],
    tools: "HOMER Grid · PVsyst · Route energy models · Python · ETAP"
  },
  {
    id: "cleancooking", sector: "energy", icon: "fa-fire-burner", name: "Clean Cooking", support: "project",
    short: "Electric, biogas and LPG cooking instead of charcoal and firewood.",
    lead: "Clean cooking saves money, forests and lungs — and it is one of the biggest new uses of electricity on grids and mini-grids.",
    desc: "We compare what a home, school, hospital or hotel spends on charcoal, firewood or LPG with electric pressure cookers, induction or biogas, then size the wiring, solar, battery or digester that makes the switch work.",
    items: ["Electric pressure cooking (eCooking) for homes", "Solar electric cooking systems", "Institutional clean cooking (schools, hospitals, prisons)", "Biogas digesters for cooking",
      "LPG & improved cookstove transition", "eCooking on mini-grids (demand & tariffs)", "Commercial kitchen electrification", "Cooking studies & carbon-credit monitoring"],
    deliver: ["Fuel vs electric cost per month", "Kitchen load & wiring check", "Solar / battery or digester sizing", "Health & CO₂ savings"],
    tools: "Kitchen performance tests · Stove & meter loggers · HOMER Pro · Excel / Python"
  },
  {
    id: "efficiency", sector: "energy", icon: "fa-leaf", name: "Energy Efficiency & Management", support: "project",
    short: "Cut waste first — then generate.",
    lead: "The cheapest kWh is the one you never use. We find, size and verify savings before you buy new generation.",
    items: ["Energy audits & efficiency", "LED lighting retrofit", "Motors, pumps & variable speed drives", "Power factor correction & power quality",
      "HVAC & cooling optimisation", "Building energy simulation", "Energy monitoring & M&V", "ISO 50001 energy management"],
    deliver: ["Audit report with ranked measures", "Savings, cost & payback per measure", "Monitoring & verification plan", "Before / after performance report"],
    tools: "Power-quality analysers · Data loggers · EnergyPlus / DesignBuilder · RETScreen · Power BI"
  },
  {
    id: "energy", sector: "energy", icon: "fa-bolt", name: "Power Engineering & Feasibility", support: "project",
    short: "Grid studies, electrical design and bankability.",
    lead: "Bankable, standards-compliant designs — modelled and validated before you invest.",
    items: ["Power system studies", "Grid-integration studies (solar & wind)", "Electrical design & drawings", "Feasibility & bankability (LCOE, NPV, IRR)",
      "Tender documents & owner's engineer", "Technical due diligence"],
    tools: "ETAP · DIgSILENT PowerFactory · PSS®E · AutoCAD Electrical · HOMER Pro"
  },
  {
    id: "hardware", sector: "energy", icon: "fa-microchip", name: "Installation & Commissioning", support: "onsite",
    short: "From design to installed, tested system.",
    lead: "We turn designs into working systems — installed, wired, tested and commissioned to standard.",
    items: ["Solar & battery installation supervision", "Electrical installation & wiring", "Control panels & switchgear assembly",
      "IoT sensors & smart-meter deployment", "Embedded prototyping (ESP32 / Arduino / Pi)", "Testing & commissioning"],
    tools: "ESP32 · Raspberry Pi · PLC / SCADA · Modbus · KiCad · Fusion 360"
  },
  {
    id: "support", sector: "energy", icon: "fa-headset", name: "Energy Technical Support & Repair", support: "remote",
    short: "Remote and on-site help when energy systems fail.",
    lead: "Fast troubleshooting, repair and maintenance for solar, wind, hydro, inverter, battery, generator, EV-charging and electrical systems — remotely first, on-site when needed.",
    items: ["Remote electrical troubleshooting", "Solar & inverter remote diagnostics", "Wind turbine & hydro troubleshooting", "Electronics & control-board repair",
      "Generator, UPS & battery support", "EV charger & e-cooker support", "On-site maintenance visits", "Annual maintenance contracts"],
    tools: "Phone & video support · AnyDesk / TeamViewer · Inverter portals · Multimeters & analysers"
  },

  /* ===== AI & ML FOR ENERGY ===== */
  {
    id: "forecasting", sector: "ai", icon: "fa-chart-line", name: "Energy Forecasting & Machine Learning", support: "project", highlight: true,
    short: "Predict demand, solar and wind output before it happens.",
    lead: "Machine-learning models that forecast load, generation and prices — so you schedule generators, batteries and purchases with confidence.",
    desc: "Built on your own meter, SCADA, inverter and weather data. We frame the question, prepare the data, train and test the model against a simple baseline, and deliver forecasts in the tools your team already uses — Excel, email, a dashboard or an API.",
    items: ["Electricity demand / load forecasting", "Solar PV generation forecasting", "Wind power forecasting", "Mini-grid demand & generator scheduling",
      "Energy price & tariff forecasting", "EV-charging & eCooking demand forecasting", "Battery dispatch optimisation", "Least-cost energy planning models"],
    deliver: ["Trained model + source code", "Accuracy report vs. a simple baseline", "Daily forecast in Excel, email or dashboard", "How-to-rerun & retraining guide"],
    tools: "Python · scikit-learn · XGBoost · Prophet · TensorFlow · PyPSA · Weather APIs"
  },
  {
    id: "maintenance", sector: "ai", icon: "fa-stethoscope", name: "Predictive Maintenance & Fault Detection", support: "project",
    short: "Catch failing inverters, panels and pumps early.",
    lead: "AI that spots under-performing solar strings, overheating inverters, weak batteries and failing motors — before they break down.",
    items: ["Solar PV under-performance & string fault detection", "Inverter & transformer failure prediction", "Battery health & remaining-life (SoH) models",
      "Pump & motor failure prediction", "Anomaly detection on meter & SCADA data", "Energy theft & non-technical loss detection", "Drone / thermal image inspection of solar panels"],
    deliver: ["Ranked list of assets to service", "Alerts by SMS / email", "Precision & recall report in plain words", "Maintenance savings estimate"],
    tools: "Python · scikit-learn · Isolation Forest · OpenCV / YOLO · Grafana · Inverter portals"
  },
  {
    id: "energydata", sector: "ai", icon: "fa-gauge-high", name: "Energy Data, Dashboards & Monitoring", support: "project",
    short: "See every kWh — live, clear and on any phone.",
    lead: "We connect your meters, inverters and generators, clean the data and turn it into dashboards and reports managers actually use.",
    items: ["Energy monitoring dashboards (Power BI / Grafana)", "Smart-meter & SCADA data pipelines", "Solar fleet performance analytics (kWh/kWp, PR)",
      "Automated monthly energy & savings reports", "Carbon & CO₂ reporting", "Data cleaning for meter & sensor data"],
    deliver: ["Live dashboard with alerts", "Automated monthly report", "Clean, documented dataset", "Team training"],
    tools: "Power BI · Grafana / InfluxDB · Python (pandas) · MQTT · Modbus · Victron VRM / inverter APIs"
  },
  {
    id: "smartgrid", sector: "ai", icon: "fa-network-wired", name: "Smart Grids, IoT & Optimisation", support: "project",
    short: "Smarter control of mini-grids, storage and loads.",
    lead: "Sensors, controllers and optimisation that run energy systems at the lowest cost — automatically.",
    items: ["Smart metering & IoT sensor networks", "Mini-grid & microgrid energy management", "Demand response & load shifting", "Generator–solar–battery dispatch optimisation",
      "EV charging scheduling", "Digital twins of energy systems", "AI assistants for customers & operators"],
    deliver: ["Pilot on one site", "Control logic & dashboard", "Savings report", "Scale-up roadmap"],
    tools: "ESP32 / Raspberry Pi · Node-RED · MQTT · PLC / SCADA · PyPSA · OR-Tools"
  },
  {
    id: "aisupport", sector: "ai", icon: "fa-user-gear", name: "AI & ML Support", support: "remote",
    short: "Model wrong? Dashboard not updating? We fix it.",
    lead: "Help when your energy data, forecasting model or monitoring dashboard stops working or stops making sense.",
    items: ["Monitoring dashboard not updating", "Missing or wrong meter readings", "Forecast accuracy dropping (model drift)", "Model retraining & updates",
      "Data pipeline & API errors", "1-to-1 help for engineers and analysts"],
    tools: "Video calls · Screen sharing · Jupyter · Power BI · Grafana"
  },

  /* ===== RESEARCH ===== */
  {
    id: "research", sector: "research", icon: "fa-flask", name: "Energy Research & Data Analysis", support: "research", highlight: true,
    short: "Energy studies, simulation and data analysis.",
    lead: "Energy research support from study design to defensible results — field data, simulation, statistics and clear reporting.",
    desc: "For universities, students, researchers, NGOs, utilities and energy companies. We help frame the research question, collect or clean energy data, run simulations and statistical analysis, and deliver results you can present, publish or invest on — with the model and analysis files handed over.",
    items: ["Energy research design & methodology", "Energy-access & household energy surveys (Kobo / ODK)", "Meter, SCADA & solar data analysis",
      "Simulation & modelling (MATLAB, HOMER, PVsyst, ETAP)", "Statistical analysis of energy data (Python, R, SPSS, Stata)", "Feasibility & techno-economic analysis (LCOE, NPV, IRR)",
      "Thesis, dissertation & publication support", "Energy policy briefs & technical reports"],
    deliver: ["Clean, documented dataset", "Analysis & model files (Python, R, MATLAB, HOMER…)", "Publication-ready tables & figures", "Report with findings & recommendations"],
    tools: "MATLAB · Python · R · SPSS · Stata · HOMER · PVsyst · PyPSA · LEAP · QGIS"
  },
  {
    id: "models", sector: "research", icon: "fa-diagram-project", name: "Energy Model Development", support: "research",
    short: "We build, validate and hand over energy models.",
    lead: "Energy-system, forecasting, machine-learning and optimisation models — built on your data, validated, documented and handed over.",
    items: ["Energy-system & capacity-expansion models", "Least-cost electrification & mini-grid planning", "Load & generation forecasting models", "Machine-learning models for energy",
      "Optimisation models (dispatch, sizing, scheduling)", "Power-system simulation models", "Digital twins of energy assets", "Model validation & deployment (API / dashboard)"],
    deliver: ["Model + source code", "Validation report (accuracy, error metrics)", "Documentation & how-to-rerun guide", "Optional API or dashboard"],
    tools: "Python · PyPSA · LEAP · OSeMOSYS · HOMER · MATLAB · scikit-learn · TensorFlow"
  },
  {
    id: "ressupport", sector: "research", icon: "fa-user-gear", name: "Energy Research Support", support: "remote",
    short: "Unstuck in hours, not weeks.",
    lead: "One-to-one help when your energy software, code, model or data won't cooperate.",
    items: ["Energy software setup (HOMER, PVsyst, MATLAB, Python)", "Code & model debugging", "Energy data cleaning rescue", "Reviewer comments & revisions", "1-to-1 mentoring sessions"],
    tools: "Video calls · Screen sharing · Jupyter · RStudio · MATLAB"
  }
];

/* ---------- Sectors (service pages, support form) ---------- */
window.EF_SECTORS = [
  { id: "energy", page: "energy.html", icon: "fa-solar-panel", name: "Energy", d: "Power, transport & clean cooking" },
  { id: "ai", page: "energy.html#smart-energy", icon: "fa-brain", name: "Smart Energy & AI", d: "Forecasting, monitoring, data and AI for energy systems" },
  { id: "science", page: "science.html", icon: "fa-atom", name: "Science & Engineering", d: "Electronics, software, web & data" },
  { id: "research", page: "research.html", icon: "fa-flask", name: "Research & Insights", d: "Research, data, models & articles" }
];
/* link to a service group on its sector page */
window.EF_GROUP_HREF = (g) => {
  const s = (window.EF_SECTORS || []).find((x) => x.id === (g && g.sector));
  return (s ? s.page : "services.html") + "#" + (g ? g.id : "");
};

/* ---------- Technical support by sector ---------- */
window.EF_SECTOR_SUPPORT = {
  energy: { icon: "fa-solar-panel", t: "Energy systems", d: "Power, EV charging and electric cooking — solar, grid, generators, inverters, batteries and electrical faults.",
    items: ["Inverter error codes & tripping", "Batteries not charging or draining fast", "Low solar / wind / hydro output", "Electrical faults & breakers tripping", "Generator, UPS & ATS problems", "EV charger & e-motorcycle battery faults", "Electric cooker or induction tripping power", "Preventive maintenance & AMCs"],
    mode: "Remote diagnosis · Workshop · On-site" },
  ai: { icon: "fa-brain", t: "AI, data & automation", d: "AI tools and chatbots, dashboards, meter data, forecasting and fault-detection models.",
    items: ["Dashboard or portal not updating", "Missing or wrong meter readings", "Forecasts getting less accurate", "Model or script won't run", "Connecting inverters, meters & sensors"],
    mode: "Screen sharing · Remote access · Video call" },
  science: { icon: "fa-atom", t: "Web, software & electronics", d: "Websites, small apps, data analysis, and electronics or Arduino projects.",
    items: ["Website down or not updating", "Contact form or email not working", "Spreadsheet or data analysis help", "Arduino / ESP32 project not working", "Circuit design questions"],
    mode: "Screen sharing · Remote access · Workshop" },
  academy: { icon: "fa-graduation-cap", t: "Academy learners", d: "Course access, payments, software setup and assignments.",
    items: ["Can't log in or open a lesson", "Payment made but course locked", "Installing course software", "Help with an assignment or project", "Certificate questions"],
    mode: "Email · Video call" },
  research: { icon: "fa-flask", t: "Energy research & models", d: "Research software, energy models, code and data problems.",
    items: ["HOMER / PVsyst / MATLAB setup", "Code or model won't run", "Messy or missing energy data", "Results don't make sense", "Responding to reviewer comments"],
    mode: "Screen sharing · 1-to-1 sessions" }
};

/* ---------- Support request types (Support page + Assistant) ---------- */
window.EF_SUPPORT_TYPES = [
  { id: "remote", icon: "fa-headset", name: "Remote support", d: "Troubleshooting by phone, video or remote desktop" },
  { id: "repair", icon: "fa-screwdriver-wrench", name: "Repair", d: "Electrical, solar, inverter or electronics repair" },
  { id: "onsite", icon: "fa-person-digging", name: "On-site / installation", d: "Engineer visit, installation or commissioning" },
  { id: "project", icon: "fa-diagram-project", name: "New project / quote", d: "Design, software, energy or hardware project" },
  { id: "demo", icon: "fa-display", name: "Product demo", d: "See one of our products in action" },
  { id: "research", icon: "fa-flask", name: "Research & data analysis", d: "Study design, simulation, statistics and reports" },
  { id: "general", icon: "fa-comment-dots", name: "General enquiry", d: "Anything else you need" }
];
window.EF_SUPPORT_AREAS = ["Electrical systems", "Solar & batteries", "Inverters & power electronics", "Electronics & control boards",
  "Generators & UPS", "Wind & hydro", "EV charging & e-mobility", "Clean cooking (electric, biogas, LPG)", "IoT & energy monitoring", "Energy data & AI models", "Energy research & analysis", "Other"];

/* ---------- Software & tools we support ----------
   cat keys: energy, power, sim, design, dev, data, ai, iot, research
   top:true = featured tool                                          */
window.EF_TOOL_CATS = [
  { id: "all", label: "All tools", icon: "fa-layer-group" },
  { id: "energy", label: "Renewable Energy", icon: "fa-solar-panel" },
  { id: "power", label: "Power Systems", icon: "fa-bolt" },
  { id: "sim", label: "Simulation & CAD", icon: "fa-cube" },
  { id: "data", label: "Data & Analytics", icon: "fa-chart-pie" },
  { id: "ai", label: "AI & ML", icon: "fa-brain" },
  { id: "iot", label: "IoT & Automation", icon: "fa-microchip" },
  { id: "research", label: "Research & Field", icon: "fa-clipboard-list" }
];

window.EF_TOOLS = [
  /* Renewable energy design & modelling */
  { n: "HOMER Pro", c: "energy", top: true, d: "Hybrid mini-grid & off-grid optimisation — least-cost mix of PV, wind, battery and diesel with sensitivity analysis." },
  { n: "HOMER Grid", c: "energy", top: true, d: "Behind-the-meter solar + storage for tariff savings, demand-charge reduction and backup." },
  { n: "PVsyst", c: "energy", top: true, d: "Bankable PV yield simulation, losses, shading and P50/P90 energy reports." },
  { n: "PV*SOL premium", c: "energy", d: "3D rooftop PV design with shading analysis and yield simulation." },
  { n: "SAM (NREL)", c: "energy", d: "System Advisor Model — performance and financial modelling for PV, storage, wind and CSP." },
  { n: "RETScreen Expert", c: "energy", d: "Clean-energy feasibility, benchmarking and portfolio performance analysis." },
  { n: "HelioScope", c: "energy", d: "Cloud-based commercial PV layout, string design and energy modelling." },
  { n: "SketchUp + Skelion", c: "energy", d: "3D building modelling with PV placement and shade visualisation." },
  { n: "Global Solar Atlas", c: "energy", d: "Site solar-resource screening (GHI, PVOUT) for early-stage assessment." },
  { n: "PVGIS", c: "energy", d: "Free solar radiation and PV performance estimates for any location." },
  { n: "Meteonorm", c: "energy", d: "Typical meteorological year data for accurate energy simulations." },
  { n: "WAsP / Windographer", c: "energy", d: "Wind resource analysis and wind-farm energy estimation." },
  { n: "EnergyPLAN / LEAP", c: "energy", d: "National & regional energy-system scenario planning and policy modelling." },
  { n: "EnergyPlus / DesignBuilder", c: "energy", d: "Building energy simulation for efficiency retrofits and green design." },

  /* Power systems */
  { n: "ETAP", c: "power", top: true, d: "Load flow, short-circuit, arc-flash, protection coordination and cable sizing." },
  { n: "DIgSILENT PowerFactory", c: "power", top: true, d: "Grid-integration, stability, harmonics and dynamic studies for utilities and IPPs." },
  { n: "PSS®E", c: "power", d: "Transmission planning, contingency and dynamic stability studies." },
  { n: "PSCAD / EMTDC", c: "power", d: "Electromagnetic transient studies for inverters, HVDC and protection." },
  { n: "NEPLAN", c: "power", d: "Distribution and transmission network planning and analysis." },
  { n: "PowerWorld Simulator", c: "power", d: "Interactive power-flow visualisation and teaching-grade grid studies." },
  { n: "OpenDSS", c: "power", d: "Distribution-feeder hosting-capacity and DER-integration analysis." },
  { n: "pandapower / PyPSA", c: "power", d: "Open-source Python power-flow and energy-system optimisation." },
  { n: "AutoCAD Electrical", c: "power", d: "Single-line diagrams, schematics, panel layouts and wiring documentation." },
  { n: "EPLAN Electric P8", c: "power", d: "Industrial electrical design, panel building and automated documentation." },
  { n: "DIALux evo", c: "power", d: "Indoor, outdoor and street-lighting design with compliance calculations." },
  { n: "Ecodial / Caneco", c: "power", d: "LV installation design, cable and breaker selection to IEC standards." },

  /* Simulation & engineering CAD */
  { n: "MATLAB / Simulink", c: "sim", top: true, d: "Control systems, power electronics, Simscape Electrical and algorithm development." },
  { n: "AutoCAD", c: "sim", d: "2D/3D drafting for site plans, layouts and engineering drawings." },
  { n: "Revit (MEP)", c: "sim", d: "BIM modelling for building electrical and mechanical services." },
  { n: "SolidWorks", c: "sim", d: "Mechanical 3D design, mounting structures and product prototyping." },
  { n: "Fusion 360", c: "sim", d: "Cloud CAD/CAM for enclosures, 3D printing and product design." },
  { n: "COMSOL Multiphysics", c: "sim", d: "Multiphysics simulation — thermal, electromagnetic and structural." },
  { n: "ANSYS", c: "sim", d: "Finite-element and CFD analysis for structures and thermal systems." },
  { n: "Proteus", c: "sim", d: "Circuit simulation and PCB design with microcontroller co-simulation." },
  { n: "Multisim / LTspice", c: "sim", d: "Analog and power-electronics circuit simulation." },
  { n: "KiCad / Altium", c: "sim", d: "Schematic capture and PCB layout for custom electronics." },
  { n: "LabVIEW", c: "sim", d: "Instrumentation, test benches and data acquisition systems." },
  { n: "QGIS / ArcGIS", c: "sim", d: "Geospatial mapping for site selection, electrification and mini-grid planning." },

  /* Data & analytics */
  { n: "Power BI", c: "data", top: true, d: "Interactive dashboards, DAX models and automated business reporting." },
  { n: "Python (pandas / NumPy)", c: "data", top: true, d: "Data cleaning, analysis, automation and reproducible pipelines." },
  { n: "Tableau", c: "data", d: "Visual analytics and executive dashboards." },
  { n: "Microsoft Excel (Power Query / VBA)", c: "data", d: "Financial models, automated workbooks and data transformation." },
  { n: "R / RStudio", c: "data", d: "Statistical modelling, econometrics and publication-quality graphics." },
  { n: "SQL", c: "data", d: "Querying, warehousing and reporting from operational databases." },
  { n: "IBM SPSS", c: "data", d: "Survey and social-science statistical analysis." },
  { n: "Stata", c: "data", d: "Econometrics, panel data and impact evaluation." },
  { n: "Looker Studio", c: "data", d: "Free, shareable web dashboards connected to Google data." },
  { n: "Jupyter Notebooks", c: "data", d: "Transparent, documented analysis you can rerun and audit." },

  /* AI & ML */
  { n: "scikit-learn", c: "ai", top: true, d: "Classical ML — regression, classification, clustering and forecasting." },
  { n: "TensorFlow / Keras", c: "ai", d: "Deep learning for forecasting, vision and production deployment." },
  { n: "PyTorch", c: "ai", d: "Research-grade deep learning and custom neural networks." },
  { n: "OpenCV / YOLO", c: "ai", d: "Computer vision for drone and thermal inspection of solar panels and lines." },
  { n: "LLM APIs & RAG", c: "ai", d: "AI assistants that answer from your manuals, tariffs and system data." },
  { n: "Prophet / XGBoost", c: "ai", d: "Time-series and gradient-boosted forecasting for demand, solar and load." },
  { n: "PyPSA / OR-Tools", c: "ai", d: "Optimisation of dispatch, storage and least-cost energy plans." },

  /* IoT & automation */
  { n: "ESP32 / Arduino", c: "iot", top: true, d: "Low-cost sensors, smart meters and embedded controllers." },
  { n: "Raspberry Pi", c: "iot", d: "Edge gateways, data loggers and local dashboards." },
  { n: "Node-RED", c: "iot", d: "Visual IoT flows, integrations and automation logic." },
  { n: "MQTT", c: "iot", d: "Lightweight, reliable messaging between devices and the cloud." },
  { n: "ThingsBoard", c: "iot", d: "Device management, telemetry and IoT dashboards." },
  { n: "Grafana / InfluxDB", c: "iot", d: "Real-time time-series monitoring and alerting." },
  { n: "Siemens TIA Portal", c: "iot", d: "PLC programming and HMI for industrial automation." },
  { n: "Modbus / SCADA", c: "iot", d: "Integration with inverters, meters, gensets and industrial controls." },
  { n: "Victron VRM / Inverter portals", c: "iot", d: "Remote monitoring of solar, battery and inverter systems." },

  /* Research & field data */
  { n: "KoboToolbox", c: "research", top: true, d: "Offline mobile surveys and field data collection." },
  { n: "ODK", c: "research", d: "Open Data Kit forms for large-scale field studies." },
  { n: "NVivo", c: "research", d: "Qualitative analysis of interviews and focus groups." },
  { n: "Zotero / Mendeley", c: "research", d: "Reference management for reports and publications." },
  { n: "LaTeX / Overleaf", c: "research", d: "Publication-ready technical papers and theses." },
  { n: "Google Earth Engine", c: "research", d: "Satellite-data analysis for land use and resource mapping." }
];

/* ---------- EF Academy courses (live workshops) ---------- */
/* sector: energy | ai | science | research */
window.EF_COURSES = [
  { n: "Solar PV Design & Installation Fundamentals", lvl: "Beginner", dur: "5 days", icon: "fa-sun", tag: "Energy", sector: "energy" },
  { n: "PVsyst Solar PV Simulation", lvl: "Intermediate", dur: "3 days", icon: "fa-solar-panel", tag: "Energy", sector: "energy" },
  { n: "HOMER Pro for Mini-Grid Design", lvl: "Intermediate", dur: "3 days", icon: "fa-tower-broadcast", tag: "Energy", sector: "energy" },
  { n: "Battery Storage & Inverter Selection", lvl: "Beginner", dur: "2 days", icon: "fa-car-battery", tag: "Energy", sector: "energy" },
  { n: "Wind Energy Systems & Resource Assessment", lvl: "Intermediate", dur: "3 days", icon: "fa-wind", tag: "Energy", sector: "energy" },
  { n: "Small & Micro Hydropower Design", lvl: "Intermediate", dur: "3 days", icon: "fa-water", tag: "Energy", sector: "energy" },
  { n: "Energy Audits & Efficiency Management", lvl: "Intermediate", dur: "3 days", icon: "fa-leaf", tag: "Efficiency", sector: "energy" },
  { n: "Power System Analysis with ETAP / PowerFactory", lvl: "Advanced", dur: "4 days", icon: "fa-bolt", tag: "Power", sector: "energy" },
  { n: "E-Mobility: EV Charging & Battery-Swap Systems", lvl: "Beginner", dur: "2 days", icon: "fa-motorcycle", tag: "Transport", sector: "energy" },
  { n: "Clean Cooking: Electric, Biogas & LPG Systems", lvl: "Beginner", dur: "2 days", icon: "fa-fire-burner", tag: "Cooking", sector: "energy" },
  { n: "AutoCAD Electrical Drawing", lvl: "Beginner", dur: "3 days", icon: "fa-compass-drafting", tag: "CAD", sector: "energy" },
  { n: "Python for Energy Data", lvl: "Beginner", dur: "5 days", icon: "fa-code", tag: "Data", sector: "ai" },
  { n: "Power BI Energy Dashboards", lvl: "Beginner", dur: "3 days", icon: "fa-chart-column", tag: "Data", sector: "ai" },
  { n: "Machine Learning for Energy Forecasting", lvl: "Intermediate", dur: "5 days", icon: "fa-brain", tag: "AI", sector: "ai" },
  { n: "Predictive Maintenance for Solar & Power Assets", lvl: "Intermediate", dur: "3 days", icon: "fa-stethoscope", tag: "AI", sector: "ai" },
  { n: "IoT Energy Monitoring with ESP32", lvl: "Beginner", dur: "3 days", icon: "fa-microchip", tag: "IoT", sector: "ai" },
  { n: "Introduction to Artificial Intelligence", lvl: "Beginner", dur: "2 days", icon: "fa-robot", tag: "AI", sector: "ai" },
  { n: "Practical ChatGPT & AI Tools for Work", lvl: "Beginner", dur: "1 day", icon: "fa-wand-magic-sparkles", tag: "AI", sector: "ai" },
  { n: "Robotics & Automation with Arduino", lvl: "Beginner", dur: "3 days", icon: "fa-gears", tag: "Robotics", sector: "ai" },
  { n: "Introduction to Web Development", lvl: "Beginner", dur: "5 days", icon: "fa-globe", tag: "Web", sector: "science" },
  { n: "Electronics Fundamentals & Circuit Building", lvl: "Beginner", dur: "3 days", icon: "fa-microchip", tag: "Electronics", sector: "science" },
  { n: "Data Analysis with Excel & Python", lvl: "Beginner", dur: "4 days", icon: "fa-table", tag: "Data", sector: "science" },
  { n: "Applied Maths & Physics for Engineers", lvl: "Beginner", dur: "3 days", icon: "fa-square-root-variable", tag: "Science", sector: "science" },
  { n: "Energy Research Methods & Proposal Writing", lvl: "Beginner", dur: "3 days", icon: "fa-book-open", tag: "Research", sector: "research" },
  { n: "Energy Data Analysis (Python / R / SPSS)", lvl: "Intermediate", dur: "4 days", icon: "fa-square-poll-vertical", tag: "Research", sector: "research" },
  { n: "Energy-System Modelling (HOMER, PyPSA, LEAP)", lvl: "Intermediate", dur: "4 days", icon: "fa-diagram-project", tag: "Models", sector: "research" },
  { n: "MATLAB & Simulink for Power Engineers", lvl: "Intermediate", dur: "4 days", icon: "fa-wave-square", tag: "Simulation", sector: "research" }
];
/* which sector each online course belongs to (EF_ONLINE_COURSES ids) */
window.EF_ONLINE_SECTOR = {
  "electrical-installation": "energy", "inverter-repair": "energy", "solar-pvsyst": "energy",
  "python-engineers": "ai", "ai-ml": "ai"
};
/* Academy training tracks (training page + menu) */
window.EF_TRACKS = [
  { id: "energy", icon: "fa-solar-panel", t: "Energy track", d: "Power, e-mobility and clean cooking — electrical, solar, wind, hydro, storage and efficiency, from installer to design engineer.",
    outcomes: ["Install and test electrical and solar systems safely", "Repair inverters and fix battery problems", "Size and design solar, wind and hydro systems", "Plan EV charging and electric cooking loads", "Run HOMER, PVsyst and ETAP studies"] },
  { id: "ai", icon: "fa-brain", t: "AI & Technology track", d: "AI tools, prompting, Python, machine learning, IoT and robotics — applied to energy, agriculture, business and education.",
    outcomes: ["Use ChatGPT and other AI tools well and safely", "Write Python to analyse real data", "Build machine-learning forecasts and classifiers", "Build simple IoT and automation projects"] },
  { id: "science", icon: "fa-atom", t: "Science & Engineering track", d: "Electrical and electronics basics, programming, web development, applied maths and physics, and data analysis.",
    outcomes: ["Build and measure electronic circuits", "Build and publish a responsive website", "Analyse real datasets in Excel and Python", "Apply the engineering design process to local problems"] },
  { id: "research", icon: "fa-flask", t: "Energy research track", d: "Research methods, energy-system modelling, statistics and simulation for energy studies.",
    outcomes: ["Write a strong energy research proposal", "Analyse energy survey and meter data", "Model energy systems in HOMER, PyPSA or LEAP", "Simulate power systems in MATLAB / Simulink"] }
];

/* ---------- Industries ---------- */
window.EF_INDUSTRIES = [
  { icon: "fa-solar-panel", n: "Solar & renewable energy companies", d: "Design outsourcing, PVsyst/HOMER modelling, fleet monitoring, predictive maintenance and due diligence." },
  { icon: "fa-tower-broadcast", n: "Mini-grid operators", d: "Least-cost design, demand forecasting, generator scheduling and remote monitoring." },
  { icon: "fa-bolt", n: "Utilities & distribution companies", d: "Grid studies, load forecasting, loss and energy-theft detection, smart metering." },
  { icon: "fa-motorcycle", n: "Transport & fleet operators", d: "E-boda, tuk-tuk, bus and delivery fleets: fuel vs electric cost, chargers, battery-swap stations and solar charging." },
  { icon: "fa-fire-burner", n: "Clean-cooking companies & institutions", d: "Electric pressure cookers, biogas and LPG for homes, schools, hospitals and prisons — with cost, health and carbon data." },
  { icon: "fa-industry", n: "Factories & manufacturing", d: "Energy audits, power quality, motor efficiency, solar for industry and predictive maintenance." },
  { icon: "fa-building", n: "Commercial buildings & SMEs", d: "Rooftop solar, backup power, efficiency retrofits and energy dashboards that cut bills." },
  { icon: "fa-hospital", n: "Hospitals & health centres", d: "Solar backup for critical care, vaccine cold-chain power and generator monitoring." },
  { icon: "fa-school", n: "Schools & universities", d: "Solar for campuses, energy labs, research collaboration and energy training." },
  { icon: "fa-tractor", n: "Agriculture & agribusiness", d: "Solar water pumping, irrigation, cold storage and pump-failure prediction." },
  { icon: "fa-tower-cell", n: "Telecom & remote sites", d: "Hybrid solar–diesel power, battery health monitoring and fuel savings." },
  { icon: "fa-sack-dollar", n: "Investors & developers", d: "Project co-development, technical due diligence, engineering and delivery." },
  { icon: "fa-landmark", n: "Government & regulators", d: "Energy policy studies, planning models and public-building efficiency." },
  { icon: "fa-house", n: "Homes & individuals", d: "Home solar sizing, backup power, inverter repair and energy training." }
];

/* ---------- Ready-made products (marketed on the home page) ---------- */
window.EF_PRODUCTS = [
  { icon: "fa-solar-panel", tag: "Monitoring", cat: "energy", sector: "energy", name: "Solar & Energy Monitoring Platform",
    pitch: "See what your solar, inverters, generators and meters are doing — live, from any phone.",
    feats: ["Real-time kWh, savings & CO₂ dashboard", "Fault & low-battery alerts by SMS / email", "Automated monthly performance reports"], hot: true },
  { icon: "fa-microchip", tag: "IoT", cat: "energy", sector: "energy", name: "Smart Energy IoT Kits",
    pitch: "Smart meters, sensors and controllers that measure and automate your energy equipment remotely.",
    feats: ["Smart meters & sensor networks", "Solar pump & generator control", "Live dashboard with alerts"] },
  { icon: "fa-chart-line", tag: "AI", cat: "ai", sector: "ai", name: "EF Forecast — Energy Demand & Solar Forecasting",
    pitch: "Know tomorrow's demand and solar output today — and schedule generators and batteries with confidence.",
    feats: ["Hourly demand & PV forecasts", "Generator & battery schedule suggestions", "Accuracy tracked every week"], hot: true },
  { icon: "fa-stethoscope", tag: "AI", cat: "ai", sector: "ai", name: "EF Predict — Predictive Maintenance",
    pitch: "Find failing inverters, weak batteries, dirty panels and tired pumps before they break down.",
    feats: ["Ranked 'service first' list", "Under-performance & anomaly alerts", "Battery health (SoH) tracking"] },
  { icon: "fa-chart-pie", tag: "Data", cat: "ai", sector: "ai", name: "Energy Analytics Dashboards",
    pitch: "Your meter, inverter and fuel data turned into live Power BI dashboards managers actually use.",
    feats: ["kWh, cost, fuel & CO₂ scorecards", "Solar fleet ranking (kWh/kWp, PR)", "Automated monthly reports"] },
  { icon: "fa-robot", tag: "AI", cat: "ai", sector: "ai", name: "AI Energy Assistant",
    pitch: "A smart assistant that answers solar, tariff and system questions for your customers and technicians — 24/7.",
    feats: ["Trained on your manuals, tariffs & FAQs", "Fault-code lookup for technicians", "English and local-language support"] }
];

/* ---------- Categories (used by the main menu, Home and section pages) ---------- */
window.EF_SERVICE_CATS = [
  { id: "cat-energy", sector: "energy", page: "energy.html", icon: "fa-solar-panel", name: "Energy", d: "Power, transport & e-mobility, clean cooking, renewables, storage, efficiency, installation and support", groups: ["renewables", "storage", "emobility", "cleancooking", "efficiency", "energy", "hardware", "support"] },
  { id: "cat-ai", sector: "ai", page: "energy.html#smart-energy", icon: "fa-brain", name: "Smart Energy & Analytics", d: "Forecasting, predictive maintenance, energy dashboards and smart grids", groups: ["forecasting", "maintenance", "energydata", "smartgrid", "aisupport"] },
  { id: "cat-research", sector: "research", page: "research.html", icon: "fa-flask", name: "Research", d: "Energy research, data analysis, model development and research support", groups: ["research", "models", "ressupport"] }
];
window.EF_PRODUCT_CATS = [
  { id: "cat-energy", icon: "fa-solar-panel", name: "Energy Monitoring & IoT", d: "Monitoring platforms and smart energy kits" },
  { id: "cat-ai", icon: "fa-brain", name: "Smart Energy & Analytics", d: "Forecasting, predictive maintenance and energy dashboards" }
];

/* ---------- Home marketplace: promo ads (hero carousel) ---------- */
window.EF_PROMOS = [
  { img: "assets/img/logo-mark.png", tone: "navy", eyebrow: "Erifusion Lab (EF)", t: "Energy projects, engineered to perform.",
    d: "We develop, engineer, deliver and operate solar, microgrid, storage, e-mobility and clean cooking projects for individuals, businesses and investors.",
    cta: "Explore our solutions", href: "energy.html",
    chips: ["Develop", "Engineer", "Deliver", "Operate"] },
  { icon: "fa-handshake", tone: "gold", eyebrow: "Investors & partners", t: "Bring capital. We bring bankable projects.",
    d: "Co-development, engineering and delivery, technical due diligence and energy-as-a-service partnerships.",
    cta: "Partner with us", href: "investors.html",
    chips: ["Co-development", "EPC", "Due diligence", "EaaS"] },
  { icon: "fa-play", tone: "gold", eyebrow: "Free on YouTube", t: "Solar PV Design Masterclass — free.",
    d: "A new lesson every day on the Erifusion Lab YouTube channel. No sign-up, no payment — just press play.", cta: "Watch free videos", href: "videos.html",
    chips: ["Free", "Solar PV", "Shorts", "New daily"] },
  { icon: "fa-headset", tone: "navy", eyebrow: "Technical support", t: "Power down? Get remote help fast.",
    d: "Electrical, solar, inverter and battery faults diagnosed by phone, video or remote monitoring.", cta: "Request support", href: "support.html?type=remote",
    chips: ["Inverters", "Batteries", "Electrical", "Generators"] },
  { icon: "fa-solar-panel", tone: "gold", eyebrow: "Renewable energy", t: "Solar, wind & hydro you can bank on.",
    d: "Know your electricity bill for your country, then size solar, battery, inverter and MPPT live in our free Energy Design Lab — then let us engineer it.", cta: "Open the design lab", href: "energy.html#design-lab",
    chips: ["Solar", "Wind", "Hydro", "Storage", "Efficiency"] },
  { icon: "fa-motorcycle", tone: "gold", eyebrow: "E-mobility", t: "Ride on electricity, not fuel.",
    d: "Electric boda bodas, tuk-tuks and buses cost 3–5 times less per km. We plan the chargers, swap stations and solar behind them.", cta: "Explore e-mobility", href: "energy.html#transport",
    chips: ["E-boda", "Charging", "Battery swap", "Solar hubs"] },
  { icon: "fa-fire-burner", tone: "navy", eyebrow: "Clean cooking", t: "Cook with power, not charcoal.",
    d: "Electric, biogas and LPG cooking for commercial and institutional kitchens — lower fuel costs, no smoke.", cta: "Explore clean cooking", href: "energy.html#cooking",
    chips: ["eCooking", "Biogas", "LPG", "Institutions"] },
  { icon: "fa-microchip", tone: "blue", eyebrow: "Smart energy", t: "Predict demand. Prevent breakdowns.",
    d: "Machine learning that forecasts load and solar output, and spots failing inverters, batteries and pumps before they stop.", cta: "Explore smart energy", href: "energy.html#smart-energy",
    chips: ["Forecasting", "Predictive maintenance", "Dashboards", "Smart grids"] },
  { icon: "fa-flask", tone: "blue", eyebrow: "Energy research", t: "From raw energy data to defensible results.",
    d: "Feasibility studies, energy-system models and data analysis — with publication-ready tables, figures and reports.", cta: "Discuss my research", href: "support.html?type=research",
    chips: ["HOMER · PVsyst", "PyPSA · LEAP", "Python · R", "MATLAB"] },
  { icon: "fa-gauge-high", tone: "navy", eyebrow: "Product", t: "See every kWh, live.",
    d: "Energy monitoring with alerts and monthly savings reports — from any phone.", cta: "Book a demo", href: "support.html?type=demo",
    chips: ["Live data", "Alerts", "Reports", "IoT"] }
];

/* ---------- Home marketplace: featured listings ---------- */
window.EF_LISTINGS = [
  { kind: "service", icon: "fa-headset", tone: "navy", tag: "Technical support", t: "Remote Energy Technical Support",
    d: "Diagnosis for electrical, solar, inverter and battery faults by phone, video or remote monitoring.", mode: "Remote · On-site",
    cta: "Request support", href: "support.html?type=remote", add: "Remote electrical troubleshooting" },
  { kind: "service", icon: "fa-solar-panel", tone: "gold", tag: "Energy", t: "Solar PV System Design",
    d: "Designs modelled in HOMER Pro and PVsyst, with BOQ, yield and payback.", mode: "Remote · On-site",
    cta: "Get a quote", href: "support.html?type=project", add: "Solar PV system design" },
  { kind: "product", icon: "fa-chart-line", tone: "blue", tag: "AI & ML", t: "Demand & Solar Forecasting",
    d: "Hourly forecasts that cut wasted diesel and prevent blackouts.", mode: "Cloud · Excel · Dashboard",
    cta: "Book a demo", href: "support.html?sector=ai&type=demo", add: "Product demo: EF Forecast — Energy Demand & Solar Forecasting" },
  { kind: "product", icon: "fa-gauge-high", tone: "blue", tag: "Monitoring", t: "Energy Monitoring Platform",
    d: "Live solar, inverter and meter data with alerts and monthly reports.", mode: "Cloud · Mobile",
    cta: "Book a demo", href: "support.html?type=demo", add: "Product demo: Solar & Energy Monitoring Platform" },
  { kind: "service", icon: "fa-microchip", tone: "gold", tag: "Repair", t: "Inverter & Board Repair",
    d: "Repair of inverters, chargers, power supplies and control boards.", mode: "Workshop · On-site",
    cta: "Book a repair", href: "support.html?type=repair", add: "Electronics & control-board repair" },
  { kind: "product", icon: "fa-stethoscope", tone: "navy", tag: "AI & ML", t: "Predictive Maintenance",
    d: "Find failing inverters, batteries and pumps before they break down.", mode: "Cloud · Alerts",
    cta: "Book a demo", href: "support.html?sector=ai&type=demo", add: "Product demo: EF Predict — Predictive Maintenance" },
  { kind: "service", icon: "fa-motorcycle", tone: "gold", tag: "E-mobility", t: "EV Charging & Battery-Swap Stations",
    d: "Chargers, swap stations and solar charging hubs for e-bodas, cars and buses.", mode: "Remote · On-site",
    cta: "Get a quote", href: "support.html?sector=energy&type=project", add: "EV charging station design (AC & DC)" },
  { kind: "service", icon: "fa-fire-burner", tone: "navy", tag: "Clean cooking", t: "Clean Cooking for Homes & Schools",
    d: "Electric pressure cookers, biogas and LPG — sized, costed and installed.", mode: "On-site",
    cta: "Get a quote", href: "support.html?sector=energy&type=project", add: "Institutional clean cooking (schools, hospitals, prisons)" },
  { kind: "service", icon: "fa-flask", tone: "gold", tag: "Research", t: "Energy Feasibility & Research",
    d: "Techno-economic studies, energy models and data analysis with clear reports.", mode: "Remote · Field",
    cta: "Get a quote", href: "support.html?type=research", add: "Feasibility & techno-economic analysis (LCOE, NPV, IRR)" },
  { kind: "service", icon: "fa-leaf", tone: "navy", tag: "Efficiency", t: "Energy Audits",
    d: "Find where energy is wasted, with ranked savings and payback per measure.", mode: "On-site",
    cta: "Get a quote", href: "support.html?type=project", add: "Energy audits & efficiency" },
  { kind: "service", icon: "fa-plug-circle-bolt", tone: "blue", tag: "Installation", t: "Installation & Commissioning",
    d: "Electrical wiring, panels and solar systems installed, tested and commissioned.", mode: "On-site",
    cta: "Request a visit", href: "support.html?type=onsite", add: "Testing & commissioning" },
  { kind: "product", icon: "fa-chart-pie", tone: "navy", tag: "Energy data", t: "Energy Analytics Dashboards",
    d: "Meter, inverter and fuel data turned into live Power BI dashboards.", mode: "Cloud",
    cta: "Get a quote", href: "support.html?sector=ai&type=project", add: "Energy monitoring dashboards (Power BI / Grafana)" }
];

/* ---------- Home marketplace: shop by need ---------- */
window.EF_NEEDS = [
  { icon: "fa-triangle-exclamation", t: "My power system is down", d: "Electrical, solar, inverter or battery fault", href: "support.html?type=remote" },
  { icon: "fa-bolt", t: "Cut energy costs", d: "Power, fuel & cooking bills", href: "energy.html#design-lab" },
  { icon: "fa-car-battery", t: "Get reliable backup", d: "Batteries, inverters & hybrids", href: "energy.html#storage" },
  { icon: "fa-motorcycle", t: "Go electric on the road", d: "E-bodas, EV charging & swap stations", href: "energy.html#transport" },
  { icon: "fa-fire-burner", t: "Cook cleaner & cheaper", d: "Electric, biogas & LPG cooking", href: "energy.html#cooking" },
  { icon: "fa-brain", t: "Predict & prevent failures", d: "AI forecasting & maintenance", href: "energy.html#smart-energy" },
  { icon: "fa-flask", t: "Study or model energy", d: "Feasibility, data & models", href: "research.html" },
  { icon: "fa-play", t: "Learn energy free", d: "Free video lessons on YouTube", href: "videos.html" }
];

/* ---------- FAQ (About page + site search) ---------- */
window.EF_FAQ = [
  { q: "Do you partner with investors and developers?", a: "Yes. We co-develop projects, act as engineering and delivery partner, carry out technical due diligence and deliver energy-as-a-service models. See the Investors & partners page or send us the opportunity." },
  { q: "How does a project start?", a: "Send a request through the support page. We hold a free discovery call, then send a scoped quote with deliverables, timeline and cost." },
  { q: "Do you offer remote technical support?", a: "Yes. We troubleshoot electrical, solar, inverter, electronics and IT issues by phone, video or remote desktop, and arrange on-site visits when needed." },
  { q: "Do you install hardware or only design?", a: "Both. We design, supervise installation, assemble panels, deploy IoT devices, and test and commission systems." },
  { q: "Can you run HOMER, PVsyst, ETAP or PowerFactory studies?", a: "Yes — we run the study, deliver the model files and report, review models by others, and train your team." },
  { q: "Do you offer engineering research and data analysis?", a: "Yes. We support study design, field and experimental data collection, engineering simulation (MATLAB, HOMER, PVsyst, ETAP) and statistical analysis (SPSS, Stata, R, Python). You receive a clean dataset, the analysis files, publication-ready tables and figures, and a clear report." },
  { q: "Do you build AI and machine learning for energy?", a: "Yes — demand and solar forecasting, predictive maintenance for inverters, batteries and pumps, anomaly and energy-theft detection, and energy dashboards, built with Python, scikit-learn and TensorFlow on your own meter, inverter and SCADA data." },
  { q: "What data do I need for an AI project?", a: "Usually 3–12 months of meter, inverter, generator or SCADA readings (Excel or CSV is fine). No data yet? We can install smart meters and sensors first, then build the model once data is flowing." },
  { q: "Can you combine several services?", a: "Yes, that's our strength — e.g. a solar system with smart meters, a monitoring dashboard and an AI model that flags faults, under one plan." },
  { q: "Is it only solar?", a: "No. We cover all of energy: electricity from the grid, generators, solar, wind, hydro, biomass and batteries; transport (electric motorcycles, cars, buses, boats, charging and battery-swap stations); and cooking (electric pressure cookers, induction, biogas and LPG). Electricity links them — clean power is what lets transport and cooking stop depending on fuel and charcoal." },
  { q: "Is electric cooking really cheaper than charcoal?", a: "Often, yes. A family cooking with an electric pressure cooker uses about 1 kWh a day — usually less than a month of charcoal costs. Try it on our virtual energy meter, or ask us to compare your own fuel costs." },
  { q: "Can I charge electric motorcycles or vehicles with solar?", a: "Yes. An e-boda uses about 4–6 kWh a day, which 1.5–2 kWp of solar can supply. Daytime solar hubs and battery-swap stations give the lowest cost per km; overnight charging needs grid power or a battery. Ask us for a fuel-vs-electric comparison for your vehicles." },
  { q: "Do you design wind and hydro systems, or only solar?", a: "All renewables. We design solar PV, wind, small and micro hydro, biomass and biogas, and hybrid mini-grids that combine them with batteries and generators — and we always look at energy efficiency first, because saved energy is the cheapest energy." },
  { q: "How much will my electricity bill be?", a: "Open Know your bill in the Energy Design Lab, choose your country and building type, and enter your monthly demand in kWh. It applies your country's official tariff — lifeline and block rates, fixed charges, levies and VAT — and shows how much solar would save." },
  { q: "On-grid, hybrid or standalone — which system do I need?", a: "On-grid (grid-tied) suits sites with reliable grid power and gives the fastest payback, but switches off in a blackout. Hybrid adds batteries for backup and self-consumption. Standalone (off-grid) is for sites without grid. Try the Energy Design Lab, or ask us and we'll recommend one." },
  { q: "How soon can you deliver research or data analysis?", a: "Express analysis can be ready in 48–72 hours, a full analysis chapter or model run usually takes 5–10 working days, and theses, feasibility studies or new models 2–6 weeks. We confirm the timeline in your quote after seeing your data." },
  { q: "Do you develop models?", a: "Yes — forecasting, machine-learning, simulation, optimisation, statistical and energy-system models, validated and documented, with the code handed over and an optional API or dashboard." },
  { q: "Do you support after delivery?", a: "Yes — maintenance, monitoring, training and documentation, with optional support contracts." }
];

/* ---------- Service packages (Products page + site search) ---------- */
window.EF_PACKAGES = [
  { n: "Solar Feasibility Study", d: "Load & site assessment, HOMER / PVsyst simulation, design & BOQ, LCOE, payback & IRR" },
  { n: "Energy Audit & Savings Plan", d: "Site audit, metering, ranked efficiency measures, savings & payback per measure" },
  { n: "AI Pilot", d: "Data audit, one forecasting or fault-detection model, live dashboard, accuracy report" },
  { n: "Smart Monitoring Pilot", d: "Smart meters & sensors on one site, live dashboard, alerts, scale-up roadmap" },
  { n: "E-Mobility Charging Plan", d: "Fleet energy & cost per km, charger or swap-station design, grid check, solar charging option" },
  { n: "Clean Cooking Switch", d: "Fuel-use baseline, electric / biogas / LPG options, kitchen wiring & solar sizing, savings & CO₂ report" },
  { n: "Managed Energy Care", d: "Preventive maintenance, remote monitoring, monthly reports, priority support" }
];

/* ---------- Home: areas of expertise ---------- */
window.EF_EXPERTISE = [
  { icon: "fa-solar-panel", t: "Energy", d: "Power, transport & clean cooking", href: "energy.html" },
  { icon: "fa-brain", t: "Smart energy", d: "Forecasting, monitoring & AI analytics", href: "energy.html#smart-energy" },
  { icon: "fa-atom", t: "Science & Engineering", d: "Electronics, programming, web & data", href: "science.html" },
  { icon: "fa-compass-drafting", t: "Design & Consultancy", d: "Energy system design & independent advice", href: "services.html" },
  { icon: "fa-flask", t: "Research", d: "Energy data, studies & models", href: "research.html" }
];
