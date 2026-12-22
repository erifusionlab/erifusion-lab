/* ==========================================================
   EF ACADEMY — settings you edit
   ========================================================== */
window.EF_ACADEMY = {
  /* 1) SECURE BACKEND (Supabase) — required for accounts, paid lessons and payments.
     Supabase dashboard → Project Settings → API. The URL and the "anon public" key are
     designed to be public: all protection is enforced by the database security rules.
     NEVER put the service_role key or any secret key in the website. */
  supabase: { url: "", anonKey: "" },

  /* 2) FLUTTERWAVE PUBLIC key (starts with "FLWPUBK-"). Payments are verified on the
     server with your SECRET key, which lives only in Supabase (see EF_lab Backend/README.md). */
  flutterwavePublicKey: "",

  /* Exchange rate for DISPLAY only — the server calculates the real charge. */
  ugxPerUsd: 3700,

  /* 3) PAYMENTS: card only (Visa / Mastercard) through Flutterwave. Money is paid out to
     the bank account you set in Flutterwave → Settings → Settlements. Bank details are
     NEVER stored on this website. */

  /* 4) BOT PROTECTION (optional): Cloudflare Turnstile site key. Also enable CAPTCHA
     protection with the same provider in Supabase → Authentication → Attack Protection. */
  turnstileSiteKey: "",

  /* Sign students out after this many minutes without activity (0 = never). */
  sessionIdleMinutes: 60,

  /* Quiz score (percent) needed to count a lesson as passed. */
  passMark: 70
};

/* ---------- Learning paths: courses are shown in this order, grouped by track ---------- */
window.EF_ACADEMY_TRACKS = [
  { id: "power", icon: "fa-bolt", title: "Power & energy path", text: "From basic electrical safety to repairing inverters and designing solar systems — take them in order." },
  { id: "ai", icon: "fa-brain", title: "AI & ML path", text: "From your first line of Python to machine-learning models that forecast demand and predict failures — all with real energy data." }
];

/* ---------- Online course catalogue (prices in USD) ----------
   track/step = position in a learning path · start = first course of the path · after = what to take first */
window.EF_ONLINE_COURSES = [
  /* ===== Power & energy path ===== */
  { id: "electrical-installation", track: "power", step: 1, start: true, title: "Electrical Installation: Practical Wiring & Safety", price: 25, level: "Complete beginner", hours: 9, icon: "fa-plug-circle-bolt", tone: "navy",
    tagline: "Start here for anything electrical. Work safely, understand volts, amps and watts, choose cables and breakers, and wire and test a small shop.",
    outcomes: ["Make a circuit safe and prove it is dead before touching it", "Understand why breakers trip — and fix it the right way", "Choose the right cable and breaker with simple sums", "Install earthing and RCDs, then test and find faults"],
    audience: "Beginners, trainee electricians, technicians and building owners" },
  { id: "inverter-repair", track: "power", step: 2, title: "Electronics & Inverter Repair", price: 30, level: "Beginner → Intermediate", hours: 10, icon: "fa-screwdriver-wrench", tone: "gold",
    tagline: "Use a multimeter and a simple method to find out why an inverter won't start, keeps beeping or won't charge — and repair it safely.",
    outcomes: ["Work safely with capacitors and batteries", "Follow the power path inside any inverter", "Find the cause of 'dead', overload and charging faults", "Replace parts and test the repair properly"],
    audience: "Technicians, solar installers and electronics hobbyists",
    after: "Electrical Installation" },
  { id: "solar-pvsyst", track: "power", step: 3, title: "Solar PV Design & PVsyst Simulation", price: 30, level: "Beginner → Intermediate", hours: 11, icon: "fa-solar-panel", tone: "blue",
    tagline: "Design a real solar system for a clinic: list the loads, size panels, battery and inverter by hand, check it in PVsyst and work out the payback.",
    outcomes: ["Choose the right solar system for a client", "Build a load table and size panels, battery and inverter", "Set up and run a PVsyst simulation", "Explain the results and payback in plain words"],
    audience: "Installers, engineers, students and energy consultants",
    after: "Electrical Installation" },

  /* ===== AI & ML path ===== */
  { id: "python-engineers", track: "ai", step: 1, start: true, title: "Python for Energy Data", price: 25, level: "Complete beginner", hours: 9, icon: "fa-code", tone: "navy",
    tagline: "Your first lines of code — with energy data: calculate electricity bills, check voltage drop, clean meter readings, chart load profiles and find under-performing solar sites.",
    outcomes: ["Write and run your first Python programs", "Automate energy calculations (bills, voltage drop, current)", "Clean and total smart-meter data with pandas", "Chart load profiles and flag weak solar sites automatically"],
    audience: "Energy engineers, technicians, analysts and students — no coding experience needed" },
  { id: "ai-ml", track: "ai", step: 2, title: "AI & Machine Learning for Energy", price: 30, level: "Beginner → Intermediate", hours: 10, icon: "fa-brain", tone: "gold",
    tagline: "Teach a computer to forecast tomorrow's mini-grid demand and to spot solar pumps that are about to fail — explained in plain words with real energy data.",
    outcomes: ["Explain what machine learning can and cannot do for energy", "Turn raw meter data into useful features", "Build and test a demand-forecasting model", "Predict equipment failures and put the model to work"],
    audience: "Energy engineers, mini-grid and solar operators, analysts and researchers",
    after: "Python for Energy Data" }
];

/* All-access bundle (every online course). */
window.EF_ACADEMY_BUNDLE = { id: "all-access", title: "EF Academy All-Access (all 5 energy courses)", price: 99 };
