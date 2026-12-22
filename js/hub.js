/* ==========================================================
   ERIFUSION LAB (EF) — Departments, AI tools, projects, insights
   Data + renderers for the three learning departments and the
   engagement features. Edit the arrays below to add content —
   every page that shows it updates automatically.
   ========================================================== */

/* ---------- The three learning departments ---------- */
window.EF_DEPARTMENTS = [
  { id: "energy", page: "energy.html", icon: "fa-solar-panel", tone: "gold",
    t: "Energy & Sustainable Technology",
    d: "Every form of energy — electricity, heat, cooking, transport fuels, bioenergy, oil & gas, hydrogen, nuclear and geothermal — plus efficiency, policy and the technologies of the future.",
    topics: ["Introduction to Renewable Energy", "Solar Photovoltaic Systems", "Solar System Design and Installation", "Battery Storage Technologies", "Energy Management and Efficiency", "Electricity Generation and Distribution", "Thermal Energy: Heating, Cooling and Drying", "Clean Cooking and Bioenergy", "Transport Energy and E-Mobility", "Oil, Gas and Petroleum Fundamentals", "Hydrogen and Future Fuels", "Nuclear and Geothermal Energy", "Smart Grids", "Energy Modelling with HOMER and EnergyPLAN", "Energy Policy, Economics and Carbon Markets", "Sustainable Energy and Climate Change", "Biomass, Hydropower, Wind and Geothermal Energy"],
    projects: ["home-solar", "solar-light", "solar-irrigation", "solar-cold-box", "solar-dryer", "biogas", "briquettes", "pv-monitor", "energy-dashboard", "energy-analysis"] },
  { id: "ai", page: "energy.html#smart-energy", icon: "fa-brain", tone: "navy",
    t: "Artificial Intelligence & Technology",
    d: "Practical AI and emerging technology — generative AI, prompting, machine learning, Python, IoT and robotics — applied to real work.",
    topics: ["Introduction to Artificial Intelligence", "Generative AI", "ChatGPT and Prompt Engineering", "AI Tools for Productivity", "Introduction to Machine Learning", "Python Programming", "Internet of Things (IoT)", "Robotics and Automation", "AI for Agriculture", "AI for Business", "AI for Education and Research"],
    projects: ["chatbot", "farm-chatbot", "ai-business", "automation", "agri-ai"] },
  { id: "science", page: "science.html", icon: "fa-atom", tone: "blue",
    t: "Science & Engineering",
    d: "Science and engineering made easy to understand and apply — electronics, computing, mechanical, civil, materials, biomedical, space and data — with the breakthroughs shaping the future.",
    topics: ["Basic Electrical Engineering", "Introduction to Electronics", "Computer Science Fundamentals", "Programming Fundamentals", "Applied Mathematics and Physics", "Data Science and Analytics", "Engineering Design and Innovation", "Mechanical Engineering and 3D Printing", "Civil and Structural Engineering", "Materials Science", "Biomedical Engineering and Health Technology", "Biotechnology and Genetics", "Space Science and Satellite Data (GIS)", "Telecommunications and Networks", "Environmental and Water Engineering", "Scientific Research and Problem Solving", "Introduction to Web Development"],
    projects: ["circuits", "sat-map", "print-3d", "water-test", "soil-blocks", "weather-station", "water-monitor", "website", "school-records", "datasets", "eng-design"] }
];

/* Every topic has a free starter course at learn.html#c-<slug> (see js/starter.js) */
window.EF_topicSlug = (t) => String(t).toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/* Topics that already have a full online course in the Academy (course id) */
window.EF_TOPIC_COURSE = {
  "Solar Photovoltaic Systems": "solar-pvsyst", "Solar System Design and Installation": "solar-pvsyst",
  "Basic Electrical Engineering": "electrical-installation", "Introduction to Electronics": "inverter-repair",
  "Python Programming": "python-engineers", "Programming Fundamentals": "python-engineers",
  "Introduction to Machine Learning": "ai-ml", "Data Science and Analytics": "python-engineers"
};

/* ---------- AI tools directory ----------
   pricing: "free" = free to use · "freemium" = free plan + paid plans · "paid" = paid only */
window.EF_AI_CATS = [
  { id: "all", label: "All tools", icon: "fa-layer-group" },
  { id: "assistant", label: "AI Assistants", icon: "fa-comments" },
  { id: "research", label: "Research", icon: "fa-magnifying-glass-chart" },
  { id: "design", label: "Graphic Design", icon: "fa-palette" },
  { id: "video", label: "Video Creation", icon: "fa-film" },
  { id: "code", label: "Programming", icon: "fa-code" },
  { id: "data", label: "Data Analysis", icon: "fa-chart-column" },
  { id: "education", label: "Education", icon: "fa-graduation-cap" },
  { id: "productivity", label: "Productivity", icon: "fa-list-check" }
];
window.EF_AI_TOOLS = [
  { n: "ChatGPT", by: "OpenAI", cat: "assistant", pricing: "freemium", url: "https://chatgpt.com",
    d: "General-purpose AI assistant for writing, explaining, brainstorming, coding and analysing files.",
    f: ["Chat in plain language", "Upload documents & images", "Data analysis on spreadsheets"], use: "Draft a project proposal, explain a physics concept, summarise a report." },
  { n: "Gemini", by: "Google", cat: "assistant", pricing: "freemium", url: "https://gemini.google.com",
    d: "Google's AI assistant, connected to Search and Google Workspace apps.",
    f: ["Answers grounded in web search", "Works with Gmail, Docs & Drive", "Image understanding"], use: "Research a topic quickly, draft emails, plan a lesson." },
  { n: "Microsoft Copilot", by: "Microsoft", cat: "assistant", pricing: "freemium", url: "https://copilot.microsoft.com",
    d: "AI assistant from Microsoft, also built into Word, Excel, PowerPoint and Outlook on paid plans.",
    f: ["Web-grounded answers", "Office integration", "Image generation"], use: "Turn notes into a PowerPoint, write Excel formulas, summarise meetings." },
  { n: "Claude", by: "Anthropic", cat: "assistant", pricing: "freemium", url: "https://claude.ai",
    d: "AI assistant strong at long documents, careful writing and programming.",
    f: ["Reads long PDFs & reports", "Writing and editing", "Coding help"], use: "Review a long tender document, improve a CV, explain code." },
  { n: "Perplexity", by: "Perplexity AI", cat: "research", pricing: "freemium", url: "https://www.perplexity.ai",
    d: "AI search engine that answers questions and shows the sources it used.",
    f: ["Cited answers", "Follow-up questions", "Academic & web focus"], use: "Find current facts with sources for an assignment or report." },
  { n: "Elicit", by: "Elicit", cat: "research", pricing: "freemium", url: "https://elicit.com",
    d: "Research assistant that finds academic papers and extracts key findings into a table.",
    f: ["Searches a large paper database", "Summaries of findings", "Data extraction tables"], use: "Literature review for a thesis on solar irrigation or mini-grids." },
  { n: "Consensus", by: "Consensus", cat: "research", pricing: "freemium", url: "https://consensus.app",
    d: "Search engine that answers questions using peer-reviewed research.",
    f: ["Evidence from papers", "Study summaries", "Citation export"], use: "Check what research says before making a claim." },
  { n: "Canva", by: "Canva", cat: "design", pricing: "freemium", url: "https://www.canva.com",
    d: "Easy online design tool with AI features (Magic Studio) for posters, slides and social media.",
    f: ["Thousands of templates", "AI image & text tools", "Presentations & videos"], use: "Design a workshop poster, flyer or certificate in minutes." },
  { n: "Adobe Firefly", by: "Adobe", cat: "design", pricing: "freemium", url: "https://firefly.adobe.com",
    d: "Adobe's generative AI for creating and editing images from text descriptions.",
    f: ["Text-to-image", "Generative fill", "Text effects"], use: "Create illustrations for a presentation or campaign." },
  { n: "Runway", by: "Runway", cat: "video", pricing: "freemium", url: "https://runwayml.com",
    d: "AI video generation and editing tools for creators.",
    f: ["Text/image-to-video", "Background removal", "Video editing tools"], use: "Make a short explainer clip or product teaser." },
  { n: "CapCut", by: "CapCut", cat: "video", pricing: "freemium", url: "https://www.capcut.com",
    d: "Popular video editor for phone and desktop with automatic captions and AI effects.",
    f: ["Auto captions", "Templates", "Background removal"], use: "Edit training videos and social media reels with subtitles." },
  { n: "GitHub Copilot", by: "GitHub", cat: "code", pricing: "freemium", url: "https://github.com/features/copilot",
    d: "AI pair programmer inside your code editor; free for verified students and teachers.",
    f: ["Code suggestions", "Chat about your code", "Works in VS Code"], use: "Write Python scripts faster and learn by seeing suggestions." },
  { n: "Cursor", by: "Anysphere", cat: "code", pricing: "freemium", url: "https://cursor.com",
    d: "AI-first code editor that can edit across many files from a plain-language request.",
    f: ["Multi-file edits", "Codebase chat", "Based on VS Code"], use: "Build and fix a website or app with AI help." },
  { n: "Google Colab", by: "Google", cat: "code", pricing: "freemium", url: "https://colab.research.google.com",
    d: "Free Python notebooks in the browser — nothing to install, with built-in AI help.",
    f: ["Python in the browser", "Free GPUs (limited)", "Share like Google Docs"], use: "Learn Python and machine learning on any laptop." },
  { n: "Julius AI", by: "Julius AI", cat: "data", pricing: "freemium", url: "https://julius.ai",
    d: "Upload a spreadsheet and ask questions — it writes the analysis and draws the charts.",
    f: ["Chat with your data", "Charts & statistics", "Excel / CSV upload"], use: "Analyse survey results or monthly energy readings." },
  { n: "Kaggle", by: "Google", cat: "data", pricing: "free", url: "https://www.kaggle.com",
    d: "Free datasets, notebooks, courses and competitions for data science.",
    f: ["Thousands of datasets", "Free micro-courses", "Competitions"], use: "Find real datasets to practise analysis and build a portfolio." },
  { n: "Khan Academy", by: "Khan Academy", cat: "education", pricing: "free", url: "https://www.khanacademy.org",
    d: "Free lessons in maths, science, computing and more; its AI tutor Khanmigo is available in some countries.",
    f: ["Free video lessons", "Practice exercises", "AI tutor (Khanmigo)"], use: "Strengthen maths and physics foundations for engineering." },
  { n: "NotebookLM", by: "Google", cat: "education", pricing: "freemium", url: "https://notebooklm.google.com",
    d: "Upload your notes, PDFs or slides and get summaries, quizzes and audio overviews from them.",
    f: ["Answers from your sources", "Study guides", "Audio overviews"], use: "Turn course notes into a study guide before an exam." },
  { n: "Teachable Machine", by: "Google", cat: "education", pricing: "free", url: "https://teachablemachine.withgoogle.com",
    d: "Train a simple image, sound or pose recognition model in the browser — no code.",
    f: ["No coding", "Image / sound / pose", "Export models"], use: "Show students how machine learning works in 10 minutes." },
  { n: "Notion AI", by: "Notion", cat: "productivity", pricing: "freemium", url: "https://www.notion.com/product/ai",
    d: "Notes, documents and project plans in one workspace, with AI writing and search on paid plans.",
    f: ["Notes & wikis", "Task boards", "AI summaries & writing"], use: "Plan a project, keep lab notes, summarise meetings." },
  { n: "Grammarly", by: "Grammarly", cat: "productivity", pricing: "freemium", url: "https://www.grammarly.com",
    d: "Checks spelling, grammar and tone as you write, with AI rewriting.",
    f: ["Grammar & spelling", "Tone suggestions", "Works in browser & Word"], use: "Polish CVs, emails, reports and proposals." },
  { n: "Otter.ai", by: "Otter.ai", cat: "productivity", pricing: "freemium", url: "https://otter.ai",
    d: "Records and transcribes meetings and lectures, then summarises them.",
    f: ["Live transcription", "Meeting summaries", "Zoom / Meet / Teams"], use: "Get written notes from a lecture or client meeting." }
];

/* ---------- Practical projects (step-by-step guides) ---------- */
window.EF_PROJECT_CATS = [
  { id: "all", label: "All" }, { id: "energy", label: "Renewable energy" }, { id: "ai", label: "Artificial intelligence" },
  { id: "software", label: "Software development" }, { id: "agri", label: "Smart agriculture" },
  { id: "electronics", label: "Electronics" }, { id: "data", label: "Data analytics" },
  { id: "space", label: "Space & mapping" }, { id: "making", label: "Making & materials" }, { id: "lab", label: "Lab science" }
];
window.EF_PROJECTS = [
  { id: "home-solar", cat: "energy", icon: "fa-solar-panel", lvl: "Beginner", time: "1 week", t: "Design a solar system for a home",
    d: "List a family's appliances, work out daily kWh, then size panels, battery, inverter and charge controller.",
    parts: ["Appliance list & tape measure", "EF Energy Design Lab (free)", "Spreadsheet"],
    steps: ["Survey appliances and hours of use", "Calculate daily kWh and peak watts", "Size panels from local sun hours", "Size battery for 1–2 days autonomy", "Choose inverter and MPPT", "Write a one-page design and cost"], link: "energy.html#design-lab" },
  { id: "solar-light", cat: "energy", icon: "fa-lightbulb", lvl: "Beginner", time: "1–2 days", t: "Build a solar-powered lighting system",
    d: "Light a room with a small panel, charge controller, 12 V battery and LED bulbs — safely fused.",
    parts: ["20–50 W panel", "PWM/MPPT controller", "12 V battery", "12 V LED bulbs, switch, fuse, cable"],
    steps: ["Draw the circuit", "Mount the panel facing the sun", "Connect battery to controller first", "Then panel, then loads", "Fuse the battery positive", "Measure charging current and runtime"] },
  { id: "solar-irrigation", cat: "agri", icon: "fa-droplet", lvl: "Intermediate", time: "2–3 weeks", t: "Solar-powered irrigation",
    d: "Size a solar pump for a garden: water need, lift height, pump power and panel array.",
    parts: ["Water requirement data", "DC solar pump", "Panels", "Tank / drip lines"],
    steps: ["Estimate daily water (litres)", "Measure total head", "Choose pump from its curve", "Size the PV array", "Install and measure litres per day", "Compare cost with diesel pumping"] },
  { id: "pv-monitor", cat: "electronics", icon: "fa-microchip", lvl: "Intermediate", time: "2 weeks", t: "Monitor solar panel performance",
    d: "Use an ESP32 with voltage and current sensors to log panel output to a phone dashboard.",
    parts: ["ESP32 board", "INA219 / INA226 sensor", "Small panel", "Wi-Fi"],
    steps: ["Wire the sensor in series with the panel", "Read V and I in code", "Send readings over Wi-Fi", "Plot power through the day", "Compare with expected output"] },
  { id: "energy-analysis", cat: "data", icon: "fa-chart-line", lvl: "Beginner", time: "3–5 days", t: "Energy consumption analysis",
    d: "Analyse a year of electricity bills or meter readings to find where money is wasted.",
    parts: ["12 months of bills or readings", "Excel or Python", "EF virtual meter (free)"],
    steps: ["Enter readings in a table", "Chart monthly kWh and cost", "Find peaks and unusual months", "List the biggest loads", "Recommend 3 savings with payback"], link: "energy.html#meter" },
  { id: "chatbot", cat: "ai", icon: "fa-robot", lvl: "Intermediate", time: "1–2 weeks", t: "Develop an AI-powered chatbot",
    d: "Build a chatbot that answers questions about a school, clinic or business from its own documents.",
    parts: ["Python", "An LLM API key", "FAQ / documents", "Simple web page"],
    steps: ["Collect the questions people ask", "Prepare clean answer documents", "Connect to an AI model", "Add instructions and limits", "Test with real users", "Measure correct answers"] },
  { id: "ai-business", cat: "ai", icon: "fa-store", lvl: "Beginner", time: "1 week", t: "AI-assisted business application",
    d: "Use AI tools to write product descriptions, track sales in a sheet and draft weekly reports for a small shop.",
    parts: ["Google Sheets / Excel", "ChatGPT or Gemini", "Sales records"],
    steps: ["Set up a sales sheet", "Write prompts for descriptions & replies", "Summarise weekly sales with AI", "Check every number by hand", "Present time saved"] },
  { id: "automation", cat: "electronics", icon: "fa-gears", lvl: "Beginner", time: "3–5 days", t: "Build a simple automation system",
    d: "An Arduino that switches a fan or pump automatically from a temperature or soil-moisture sensor.",
    parts: ["Arduino Uno", "Sensor (DHT22 or soil moisture)", "Relay module", "Breadboard & jumpers"],
    steps: ["Read the sensor", "Choose an on/off threshold", "Drive the relay", "Add hysteresis to stop chattering", "Test and log behaviour"] },
  { id: "agri-ai", cat: "agri", icon: "fa-seedling", lvl: "Intermediate", time: "2 weeks", t: "Use AI to analyse agricultural information",
    d: "Train an image model to recognise healthy vs diseased leaves, or analyse rainfall and yield data.",
    parts: ["Phone camera", "Teachable Machine or Python", "Labelled photos"],
    steps: ["Collect 100+ photos per class", "Label them carefully", "Train the model", "Test on new photos", "Explain limits to farmers"] },
  { id: "circuits", cat: "electronics", icon: "fa-bolt", lvl: "Beginner", time: "1–3 days", t: "Build electronic circuits",
    d: "From an LED with a resistor to a 555 timer flasher — learn Ohm's law by building and measuring.",
    parts: ["Breadboard", "LEDs, resistors, 555 IC", "9 V battery", "Multimeter"],
    steps: ["Calculate the LED resistor", "Build and measure current", "Build the 555 astable", "Change R and C, observe timing", "Write up results"] },
  { id: "website", cat: "software", icon: "fa-globe", lvl: "Beginner", time: "1–2 weeks", t: "Develop a website",
    d: "Build and publish a responsive website for a local business with HTML, CSS and a little JavaScript.",
    parts: ["VS Code", "HTML, CSS, JavaScript", "Free hosting (e.g. GitHub Pages)"],
    steps: ["Plan pages and content", "Build the layout in HTML", "Style it for phones first", "Add a contact form", "Publish and test on phones"] },
  { id: "datasets", cat: "data", icon: "fa-table", lvl: "Beginner", time: "1 week", t: "Analyse a real-world dataset",
    d: "Pick a public dataset (rainfall, prices, health, energy), clean it and tell a clear story with charts.",
    parts: ["Kaggle or open data portal", "Excel or Python (pandas)", "Charts"],
    steps: ["Choose a question", "Download and clean data", "Explore with charts", "Answer the question", "Share a one-page summary"] },
  { id: "eng-design", cat: "software", icon: "fa-compass-drafting", lvl: "Intermediate", time: "2–4 weeks", t: "Design an engineering solution",
    d: "Follow the engineering design process to solve a local problem — define, ideate, prototype, test, improve.",
    parts: ["Notebook", "CAD (free: Tinkercad / FreeCAD)", "Simple materials"],
    steps: ["Define the problem with users", "Set requirements", "Sketch 3 ideas, pick one", "Build a prototype", "Test against requirements", "Improve and document"] }
  ,{ id: "solar-cold-box", cat: "energy", icon: "fa-snowflake", lvl: "Intermediate", time: "2–3 weeks", t: "Solar-powered cooling box for fish or vegetables",
    d: "Keep fish, milk or vegetables cool for market using a DC fridge or insulated box, a solar panel and a battery.",
    parts: ["12/24 V DC freezer or insulated box", "200–400 W of panels", "LiFePO₄ battery", "MPPT controller", "Thermometer / data logger"],
    steps: ["Measure how much produce must stay cool and for how long", "Check the fridge's daily kWh on its label", "Size panels and battery in the design lab", "Install and insulate well — insulation is cheaper than panels", "Log the temperature for a week", "Calculate cost per kg kept fresh"], link: "energy.html#design-lab" },
  { id: "biogas", cat: "energy", icon: "fa-fire-burner", lvl: "Intermediate", time: "3–4 weeks", t: "Small biogas digester for clean cooking",
    d: "Turn cow dung and kitchen waste into cooking gas and fertiliser with a small household digester.",
    parts: ["Sealed drum or tubular bag digester", "Inlet & outlet pipes", "Gas hose, valve & biogas stove", "Daily feed (dung + water)"],
    steps: ["Estimate daily dung available", "Size the digester (about 50–60 days of feed)", "Build and leak-test it", "Start with fresh dung and wait for gas", "Feed daily and record cooking hours", "Use the slurry as fertiliser"] },
  { id: "briquettes", cat: "energy", icon: "fa-recycle", lvl: "Beginner", time: "1 week", t: "Fuel briquettes from farm and charcoal waste",
    d: "Make cleaner-burning briquettes from charcoal dust, sawdust or crop waste — a small clean-cooking business.",
    parts: ["Charcoal dust or crop waste", "Binder (cassava starch or clay)", "Hand press or mould", "Drying rack"],
    steps: ["Collect and sieve the waste", "Mix with binder and water", "Press into briquettes", "Dry for 3–7 days", "Test burn time against charcoal", "Work out cost and selling price"] },
  { id: "weather-station", cat: "electronics", icon: "fa-cloud-sun-rain", lvl: "Intermediate", time: "2 weeks", t: "Low-cost school weather station",
    d: "Measure temperature, humidity, rainfall and sunlight with an ESP32 and share the data online for farmers and students.",
    parts: ["ESP32 board", "BME280 sensor", "Rain gauge (tipping bucket)", "Light sensor", "Small solar panel + battery"],
    steps: ["Wire and test each sensor", "Log a reading every 10 minutes", "Send data to a free dashboard", "Power it with a small solar kit", "Compare with a reference thermometer", "Share weekly summaries with the community"] },
  { id: "water-monitor", cat: "electronics", icon: "fa-faucet-drip", lvl: "Beginner", time: "1 week", t: "Water tank level alarm",
    d: "An ultrasonic sensor shows how full a water tank is and sounds an alarm before it runs dry or overflows.",
    parts: ["Arduino Uno or ESP32", "Waterproof ultrasonic sensor (JSN-SR04T)", "Buzzer & LEDs", "Enclosure"],
    steps: ["Mount the sensor above the water", "Convert distance to litres", "Set low and high alarm levels", "Add LEDs for full / half / low", "Test with the real tank"] },
  { id: "farm-chatbot", cat: "ai", icon: "fa-comments", lvl: "Intermediate", time: "2 weeks", t: "Farm advice chatbot in a local language",
    d: "A chatbot that answers common farming questions using verified extension guides — tested with real farmers.",
    parts: ["Verified farming guides", "An AI model API", "Translations reviewed by native speakers", "Simple web or messaging front end"],
    steps: ["Collect the 30 most common questions", "Write checked answers with an agronomist", "Connect the chatbot to only those answers", "Translate and have native speakers review", "Test with farmers and fix wrong answers", "Show when it should say 'ask an extension officer'"] },
  { id: "school-records", cat: "software", icon: "fa-school", lvl: "Intermediate", time: "3 weeks", t: "Simple school records web app",
    d: "Register students, record marks and print report cards — a small web app that works on a phone.",
    parts: ["HTML, CSS, JavaScript", "A free database (e.g. Supabase or Google Sheets)", "Login for teachers"],
    steps: ["List what teachers need to record", "Design the tables (students, subjects, marks)", "Build forms for entering marks", "Generate a printable report card", "Protect it with teacher logins", "Train teachers and collect feedback"] },
  { id: "energy-dashboard", cat: "data", icon: "fa-gauge-high", lvl: "Intermediate", time: "2 weeks", t: "Energy dashboard for a school or clinic",
    d: "Turn meter or solar inverter readings into a clear dashboard: daily kWh, cost, peak times and savings.",
    parts: ["Meter or inverter data (CSV / app export)", "Python or Power BI / Looker Studio", "Tariff for your country"],
    steps: ["Export a month of readings", "Clean dates and units", "Chart daily kWh and cost", "Find the peak hours", "Add 3 recommendations", "Share it with the management"], link: "energy.html#lab-bill" },
  { id: "solar-dryer", cat: "energy", icon: "fa-sun", lvl: "Beginner", time: "3–5 days", t: "Build a solar crop dryer",
    d: "Use the sun's heat — no electricity — to dry mangoes, cassava, fish or grain faster and cleaner than drying on the ground.",
    parts: ["Timber frame", "Clear plastic or glass cover", "Black-painted absorber", "Food-safe mesh trays", "Thermometer"],
    steps: ["Measure how much produce you dry per batch", "Build an absorber box with a clear cover", "Add vents low (air in) and high (air out)", "Load trays and record temperature", "Weigh samples daily until dry", "Compare time and quality with open-air drying"] },
  { id: "sat-map", cat: "space", icon: "fa-satellite", lvl: "Beginner", time: "1 week", t: "Map your district from space",
    d: "Use free satellite images to see how farmland, forests, wetlands or a lake have changed over the years.",
    parts: ["Laptop & internet", "Copernicus Browser (free)", "QGIS (free)", "Google Earth Pro (free)"],
    steps: ["Pick an area and a question (e.g. forest loss)", "Find clear images from two dates", "Compare true-colour and vegetation (NDVI) views", "Measure the area that changed", "Make a before/after map", "Share findings with local leaders"], link: "research.html#insights" },
  { id: "print-3d", cat: "making", icon: "fa-cube", lvl: "Beginner", time: "1–2 weeks", t: "Design and 3D-print a useful part",
    d: "Design a replacement knob, clip, bracket or tool holder on the computer, then print and test it.",
    parts: ["Tinkercad or FreeCAD (free)", "Calipers or ruler", "Access to a 3D printer (school, makerspace or print service)", "PLA filament"],
    steps: ["Measure the broken or missing part", "Model it in CAD", "Slice it (e.g. Cura) and print a test", "Check fit and strength", "Improve the design", "Share the file so others can print it"] },
  { id: "soil-blocks", cat: "making", icon: "fa-cubes-stacked", lvl: "Intermediate", time: "3–4 weeks", t: "Test stronger, cheaper building blocks",
    d: "Make soil–cement blocks with different mixes and find the cheapest one that is strong and water-resistant enough to build with.",
    parts: ["Local soil & sieve", "Cement", "Block mould or press", "Bucket & scale", "Water tray"],
    steps: ["Test the soil (jar test for sand/clay)", "Make blocks at 5%, 8% and 10% cement", "Cure them damp for 2–4 weeks", "Test water absorption and a simple load test", "Work out the cost per block", "Recommend the best mix"] },
  { id: "water-test", cat: "lab", icon: "fa-flask-vial", lvl: "Beginner", time: "1 week", t: "Test drinking water quality",
    d: "Compare water from boreholes, springs, taps and rivers with simple tests, map the results and share safe-water advice.",
    parts: ["Water test strips (pH, nitrate, chlorine, hardness)", "Turbidity tube (DIY)", "Clean sample bottles", "Phone for photos & map"],
    steps: ["Choose 5 sources and label bottles", "Test pH, turbidity and other indicators", "Record results in a table", "Map them on a phone", "Send suspect samples to a lab for bacteria tests", "Share safe storage and treatment tips"] }
];
window.EF_PROJECT_OF_MONTH = "solar-irrigation";

/* ---------- Articles & insights (educational) ---------- */
window.EF_ARTICLES = [
  { dept: "energy", icon: "fa-solar-panel", t: "How a home solar system really works", min: 5,
    d: "Panels, charge controller, battery and inverter — what each part does, in plain words.",
    body: "<p>Solar <b>panels</b> turn sunlight into DC electricity. A <b>charge controller</b> (MPPT or PWM) feeds that power into the <b>battery</b> safely, stopping it from over-charging. The <b>inverter</b> changes the battery's DC into 230 V AC for normal appliances.</p><p>Size from your <b>daily kWh</b>, not from panel wattage: a fridge (≈1 kWh/day), TV and lights may need 1.5–2 kWh a day. In much of East Africa a 1 kWp array makes roughly 4–5 kWh on an average day.</p><p><a href=\"energy.html#design-lab\">Try the free design lab →</a></p>" },
  { dept: "ai", icon: "fa-wand-magic-sparkles", t: "What is generative AI?", min: 4,
    d: "How tools like ChatGPT produce text, images and code — and why they sometimes get things wrong.",
    body: "<p>Generative AI models learn patterns from very large amounts of text, images or code, then <b>generate new content</b> that follows those patterns. A language model predicts the next words of a reply, one piece at a time.</p><p>Because it predicts likely text rather than looking facts up, it can produce confident mistakes (\"hallucinations\"). Always check names, numbers and references — and never paste private data into a public tool.</p>" },
  { dept: "ai", icon: "fa-keyboard", t: "Prompt engineering: 5 habits that work", min: 4,
    d: "Give context, a role, an example, the format you want — and ask it to check itself.",
    body: "<ol><li><b>Context:</b> who you are and what it's for.</li><li><b>Task:</b> one clear instruction.</li><li><b>Example:</b> show a sample of the output you like.</li><li><b>Format:</b> table, bullet list, 200 words…</li><li><b>Review:</b> ask \"what might be wrong or missing?\".</li></ol><p>Example: <i>\"I teach Senior 3 physics in Uganda. Explain Ohm's law with one example from a home, in under 150 words, then give 3 quiz questions with answers.\"</i></p>" },
  { dept: "science", icon: "fa-bolt", t: "Ohm's law in everyday life", min: 3,
    d: "V = I × R explains why cables get hot, why fuses blow and how to pick an LED resistor.",
    body: "<p><b>V = I × R</b>: voltage pushes, resistance resists, current flows. Power is <b>P = V × I</b>.</p><p>A 2,000 W kettle on 230 V draws 2,000 ÷ 230 ≈ <b>8.7 A</b> — so it needs a cable and socket rated above that. For an LED (2 V, 20 mA) on 9 V: R = (9 − 2) ÷ 0.02 = <b>350 Ω</b>; use the next standard value, 390 Ω.</p>" },
  { dept: "energy", icon: "fa-car-battery", t: "Why batteries die early — and how to stop it", min: 4,
    d: "Deep discharge, heat and wrong charger settings are the usual culprits.",
    body: "<p>Lead-acid batteries last far longer if they are <b>not discharged below about 50%</b>; lithium (LiFePO₄) batteries tolerate deeper cycles — often 3,000+ cycles at 80% depth of discharge.</p><p>Heat shortens life: keep batteries in a shaded, ventilated place. And set the inverter/charger to the <b>correct battery type and voltages</b> — a wrong setting can kill a new bank in months.</p>" },
  { dept: "science", icon: "fa-chart-simple", t: "Data analysis: start with a question", min: 3,
    d: "Good analysis begins with a clear question, clean data and one honest chart.",
    body: "<p>Before opening Excel or Python, write the question: <i>\"Which month did our clinic use the most electricity, and why?\"</i> Then: collect the data, clean it (missing values, units, dates), make <b>one chart that answers the question</b>, and state the answer in one sentence.</p>" }
  ,{ dept: "energy", icon: "fa-motorcycle", t: "Electric motorcycles: what you need to know", min: 4,
    d: "Batteries, charging, range and cost per kilometre — explained for riders and fleet owners.",
    body: "<p>An electric motorcycle stores energy in a battery measured in <b>kWh</b>. A typical e-boda battery holds roughly 2–4 kWh and covers about 60–100 km per charge, depending on load, speed and hills.</p><p>Cost per km = (kWh per km) × (price per kWh). Because electric motors are very efficient, this is usually several times cheaper than petrol. Riders either <b>charge</b> (a few hours) or <b>swap</b> a full battery in minutes at a swap station.</p>" },
  { dept: "ai", icon: "fa-seedling", t: "How AI is helping farmers", min: 4,
    d: "From recognising crop diseases in photos to forecasting rain — and the limits to watch for.",
    body: "<p>Phone apps can now recognise many common crop diseases from a photo of a leaf. Machine-learning models also help forecast weather and prices, and chatbots answer farming questions.</p><p>But AI is only as good as its data: a model trained on other countries' crops may be wrong here. Always confirm important decisions with an extension officer, and test any tool on local fields first.</p>" },
  { dept: "science", icon: "fa-compass-drafting", t: "The engineering design process, simply explained", min: 3,
    d: "Define → ideate → prototype → test → improve: how engineers turn problems into solutions.",
    body: "<ol><li><b>Define</b> the problem with the people who have it.</li><li><b>Ideate</b> many possible solutions before choosing one.</li><li><b>Prototype</b> quickly and cheaply.</li><li><b>Test</b> against clear requirements (cost, safety, ease of use).</li><li><b>Improve</b> and repeat.</li></ol><p>Most good inventions go through this loop many times. Failing early and cheaply is part of the process.</p>" },
  { dept: "energy", icon: "fa-blender", t: "Cooking with electricity: cheaper than you think", min: 3,
    d: "Electric pressure cookers use little energy because they are sealed and insulated.",
    body: "<p>An electric pressure cooker (EPC) is sealed and insulated, so it uses much less energy than an open pot — beans that boil for hours on charcoal can cook in under an hour.</p><p>To estimate the cost: energy (kWh) = watts × hours ÷ 1,000; cost = kWh × your price per kWh. Check it with the <a href=\"energy.html#lab-bill\">bill calculator</a>.</p>" },
  { dept: "energy", icon: "fa-fire-flame-curved", t: "Energy is more than electricity", min: 4,
    d: "Heat, fuel, food and motion — most of the energy we use never passes through a wire.",
    body: "<p>Energy comes in many forms: <b>chemical</b> (food, firewood, charcoal, petrol, gas), <b>thermal</b> (heat), <b>electrical</b>, <b>kinetic</b> (motion), <b>potential</b> (water held behind a dam) and <b>nuclear</b>. It is never created or destroyed — only converted from one form to another.</p><p>About 85–90% of Uganda's energy still comes from <b>biomass</b> — firewood and charcoal, mostly for cooking — followed by <b>fuel for transport</b>. Electricity is a small share. That is why a better cookstove, a solar crop dryer or an electric boda can save more energy than many power projects.</p><p>Compare fuels in one unit: 1 litre of petrol ≈ <b>9 kWh</b>; 1 kg of charcoal ≈ <b>8 kWh</b>; 1 kg of LPG ≈ <b>12.8 kWh</b>. Then think about efficiency — a charcoal stove delivers only about 20–30% of its heat to the pot, an LPG stove about 50–60%, and an electric pressure cooker much more.</p>" },
  { dept: "energy", icon: "fa-oil-well", t: "Uganda's oil and gas: what learners should know", min: 4,
    d: "Where the oil is, how it will reach market, and which skills the industry needs.",
    body: "<p>Commercial oil was confirmed in Uganda's <b>Albertine Graben</b> in 2006. Two main developments are under way: <b>Tilenga</b> (operated by TotalEnergies in Buliisa and Nwoya) and <b>Kingfisher</b> (operated by CNOOC in Kikuube, on Lake Albert). Crude oil is to be exported through the <b>East African Crude Oil Pipeline (EACOP)</b> — about 1,443 km to Tanga in Tanzania — and a refinery is planned at Kabaale in Hoima.</p><p>The industry needs far more than petroleum engineers: welders, electricians, instrument technicians, drivers, caterers, surveyors, data analysts and <b>HSE</b> (health, safety &amp; environment) officers.</p><p>It also raises real questions: protecting Lake Albert, Murchison Falls and local communities, and planning for a world moving to clean energy. Good engineers understand both sides.</p>" },
  { dept: "science", icon: "fa-atom", t: "Quantum computers, simply explained", min: 4,
    d: "Qubits, errors and why the 2025 Nobel Prize in Physics matters.",
    body: "<p>A normal computer bit is 0 or 1. A <b>qubit</b> can be in a mix of 0 and 1 at the same time (<i>superposition</i>), and qubits can be linked (<i>entanglement</i>). For some problems — simulating molecules, certain optimisation tasks, breaking some codes — this lets a quantum computer do what ordinary computers cannot.</p><p>The hard part is <b>errors</b>: qubits are disturbed by heat and noise. In 2024 Google's <b>Willow</b> chip showed errors <i>falling</i> as more qubits were added — a key milestone. The <b>2025 Nobel Prize in Physics</b> went to John Clarke, Michel Devoret and John Martinis for showing quantum behaviour in an electrical circuit — the basis of today's superconducting qubits.</p><p>Quantum computers won't replace laptops. But they will matter for medicine, materials and security — which is why governments are already moving to new 'post-quantum' encryption.</p>" },
  { dept: "science", icon: "fa-satellite", t: "How satellites help farmers and planners", min: 3,
    d: "Free images from space can show crop health, forest loss and floods — here's how to start.",
    body: "<p>Satellites such as Europe's <b>Sentinel-2</b> photograph every place on Earth about every 5 days, and the images are free. By looking at light our eyes can't see (like near-infrared), we can tell healthy crops from stressed ones, measure forest loss, map floods and watch lake levels.</p><p>Start without coding: open the free <b>Copernicus Browser</b>, search for your district, choose two dates and compare. Next, try <b>QGIS</b> (free mapping software) or <b>Google Earth Engine</b>.</p><p>Uganda launched its first satellite, <b>PearlAfricaSat-1</b>, in 2022 — and people who can use satellite data are needed in agriculture, planning, disaster response and research.</p>" }
];
/* Science & technology milestones (dated, verifiable) */
window.EF_DISCOVERIES = [
  { dept: "science", y: "2025", icon: "fa-atom", t: "Nobel Prize in Physics for quantum effects in electric circuits",
    d: "John Clarke, Michel Devoret and John Martinis showed quantum tunnelling and energy levels in a circuit large enough to hold — the basis of superconducting quantum computers." },
  { dept: "science", y: "2025", icon: "fa-cubes", t: "Nobel Prize in Chemistry for metal–organic frameworks (MOFs)",
    d: "Susumu Kitagawa, Richard Robson and Omar Yaghi created porous crystal materials that can harvest water from desert air and capture carbon dioxide." },
  { dept: "science", y: "2025", icon: "fa-shield-virus", t: "Nobel Prize in Medicine for immune tolerance",
    d: "Mary Brunkow, Fred Ramsdell and Shimon Sakaguchi discovered how regulatory T cells stop the immune system attacking the body." },
  { dept: "science", y: "2025", icon: "fa-syringe", t: "Uganda begins routine malaria vaccination",
    d: "Uganda added a malaria vaccine to routine childhood immunisation — one of the largest malaria vaccine roll-outs in Africa." },
  { dept: "science", y: "2025", icon: "fa-star", t: "Vera C. Rubin Observatory releases its first images",
    d: "A new telescope in Chile began a 10-year movie of the southern sky that will catalogue billions of stars and galaxies." },
  { dept: "science", y: "2024", icon: "fa-microchip", t: "Quantum chip shows errors falling as it grows",
    d: "Google's Willow chip demonstrated that adding more qubits can reduce errors — a key step toward useful quantum computers." },
  { dept: "science", y: "2024", icon: "fa-dna", t: "Nobel Prize in Chemistry for protein design and AI structure prediction",
    d: "Awarded to David Baker, and to Demis Hassabis and John Jumper for AlphaFold, which predicts protein structures from their amino-acid sequence." },
  { dept: "science", y: "2024", icon: "fa-brain", t: "Nobel Prize in Physics for foundations of machine learning",
    d: "Awarded to John Hopfield and Geoffrey Hinton for discoveries that enable machine learning with artificial neural networks." },
  { dept: "energy", y: "2024", icon: "fa-solar-panel", t: "Tandem solar cells pass 34% efficiency",
    d: "Perovskite-on-silicon cells set certified records above 34% — well beyond the ~20–23% of today's typical panels." },
  { dept: "energy", y: "2024", icon: "fa-wind", t: "Largest direct-air-capture plant starts up",
    d: "The Mammoth plant in Iceland began pulling CO₂ from the air and storing it underground, powered by geothermal energy." },
  { dept: "science", y: "2023", icon: "fa-scissors", t: "First CRISPR gene-editing therapy approved",
    d: "Casgevy was approved in the UK and USA to treat sickle cell disease by editing a patient's own blood stem cells." },
  { dept: "energy", y: "2023", icon: "fa-solar-panel", t: "Solar became the world's fastest-growing source of new electricity",
    d: "Record solar installations worldwide made solar PV the largest source of new power capacity, according to the IEA." },
  { dept: "energy", y: "2023", icon: "fa-satellite", t: "Power beamed from space for the first time",
    d: "A Caltech experiment in orbit beamed a small amount of solar power wirelessly and detected it on Earth." },
  { dept: "energy", y: "2022", icon: "fa-sun", t: "Fusion ignition achieved at the US National Ignition Facility",
    d: "For the first time, a fusion experiment produced more energy from fusion than the laser energy delivered to the fuel." },
  { dept: "science", y: "2022", icon: "fa-satellite-dish", t: "Uganda's first satellite, PearlAfricaSat-1, goes to space",
    d: "Built by Ugandan engineers with Japan's Kyushu Institute of Technology, it was deployed from the International Space Station." }
];

/* ---------- What's new & next — trends by department ----------
   h: "now" = trending today · "next" = emerging (1–5 years) · "future" = on the horizon (5+ years)
   Keep each item factual and dated; update this list as the field moves. */
window.EF_TREND_HORIZONS = [
  { id: "now", label: "Trending now", icon: "fa-fire" },
  { id: "next", label: "Emerging · 1–5 yrs", icon: "fa-seedling" },
  { id: "future", label: "Future · 5+ yrs", icon: "fa-rocket" }
];
window.EF_TRENDS = [
  /* ===== ENERGY — every form, not only electricity ===== */
  { dept: "energy", h: "now", icon: "fa-car-battery", f: "Storage", t: "Sodium-ion batteries",
    d: "Batteries made from sodium (as in table salt) instead of lithium are now in commercial production for vehicles and energy storage.",
    why: "Cheaper, widely available materials and better performance in heat — promising for solar homes and e-bodas." },
  { dept: "energy", h: "now", icon: "fa-motorcycle", f: "Transport", t: "Electric motorcycles & battery swapping",
    d: "Swap networks let riders exchange a flat battery for a full one in minutes; companies already run them in Kampala and other African cities.",
    why: "A boda rider can cut daily fuel cost by more than half — and every bike becomes a new electricity customer." },
  { dept: "energy", h: "now", icon: "fa-oil-well", f: "Oil & gas", t: "Uganda's oil & gas projects",
    d: "The Tilenga and Kingfisher oil fields in the Albertine Graben and the ~1,443 km East African Crude Oil Pipeline (EACOP) to Tanga are under development.",
    why: "Creates demand for skills in petroleum engineering, safety (HSE), environment and local supply — and a debate about the energy transition." },
  { dept: "energy", h: "now", icon: "fa-kitchen-set", f: "Cooking", t: "Electric pressure cooking & LPG",
    d: "Efficient electric pressure cookers and LPG are replacing charcoal and firewood in towns, schools and institutions.",
    why: "Less smoke, fewer trees cut, and often a lower monthly cooking bill." },
  { dept: "energy", h: "now", icon: "fa-tractor", f: "Solar & farming", t: "Solar irrigation & agrivoltaics",
    d: "Solar pumps water crops without fuel, and agrivoltaics grows crops under raised solar panels that also give shade.",
    why: "Farmers can grow in the dry season and harvest power and crops from the same land." },
  { dept: "energy", h: "now", icon: "fa-snowflake", f: "Heat & cooling", t: "Solar cold rooms & cold chains",
    d: "Solar-powered cold rooms and fridges keep fish, milk, fruit and vaccines cold away from the grid.",
    why: "Cooling is one of the fastest-growing energy uses in hot countries — and it cuts food loss." },
  { dept: "energy", h: "now", icon: "fa-leaf", f: "Climate & finance", t: "Carbon markets for clean energy",
    d: "Projects that cut emissions — clean cookstoves, biogas, solar — can earn carbon credits under new international rules (Paris Agreement Article 6).",
    why: "Can help pay for clean energy projects, if the savings are measured honestly." },
  { dept: "energy", h: "now", icon: "fa-brain", f: "Digital energy", t: "AI and smart meters in energy",
    d: "AI forecasts solar output and demand, spots faults early and helps mini-grids and utilities run more cheaply.",
    why: "Fewer outages, lower costs and better planning for growing towns." },
  { dept: "energy", h: "next", icon: "fa-solar-panel", f: "Solar", t: "Perovskite–silicon tandem solar cells",
    d: "Stacking a perovskite layer on silicon has passed 34% efficiency in the lab, against about 20–23% for today's panels; first commercial modules have appeared.",
    why: "More power from the same roof — useful where space is limited." },
  { dept: "energy", h: "next", icon: "fa-flask", f: "Fuels", t: "Green hydrogen & green fertiliser",
    d: "Hydrogen made by splitting water with renewable electricity can be turned into ammonia for fertiliser, or used as fuel in industry and heavy transport.",
    why: "Africa imports most of its fertiliser; locally made green ammonia could change that." },
  { dept: "energy", h: "next", icon: "fa-temperature-high", f: "Industrial heat", t: "Thermal batteries",
    d: "Cheap solar or wind electricity heats bricks or sand to very high temperatures; the heat is released later for factories, drying and cooking.",
    why: "Most industrial energy is heat, not electricity — this makes clean heat possible around the clock." },
  { dept: "energy", h: "next", icon: "fa-volcano", f: "Geothermal", t: "Next-generation geothermal",
    d: "Drilling techniques from the oil industry are opening up geothermal heat in more places. Kenya already gets over 40% of its electricity from geothermal.",
    why: "The East African Rift runs through Uganda — sites such as Kibiro, Buranga and Katwe are being explored." },
  { dept: "energy", h: "next", icon: "fa-car-side", f: "Smart grids", t: "Vehicle-to-grid & virtual power plants",
    d: "Electric vehicles, home batteries and solar systems are linked by software so they can support the grid like one power station.",
    why: "Makes better use of batteries people already own and reduces the need for new power plants." },
  { dept: "energy", h: "next", icon: "fa-battery-full", f: "Storage", t: "Long-duration storage: iron-air & flow batteries",
    d: "New batteries store energy for days, not hours — iron-air cells 'rust and un-rust' iron; flow batteries store energy in tanks of liquid.",
    why: "Keeps solar and wind power available through cloudy, windless days." },
  { dept: "energy", h: "next", icon: "fa-recycle", f: "Bioenergy", t: "Advanced biofuels from waste",
    d: "Fuels from crop residues, used cooking oil and molasses — including sustainable aviation fuel — replace part of the petrol, diesel and jet fuel.",
    why: "Turns farm and factory waste into value, and keeps fuel money in the local economy." },
  { dept: "energy", h: "future", icon: "fa-atom", f: "Nuclear", t: "Small modular reactors & Uganda's nuclear plans",
    d: "Smaller, factory-built nuclear reactors are under development. Uganda has announced plans for its first nuclear power plant, at Buyende.",
    why: "Steady low-carbon power for industry — but it needs strong safety rules, skills and long-term planning." },
  { dept: "energy", h: "future", icon: "fa-sun", f: "Fusion", t: "Fusion energy",
    d: "Fusion powers the Sun. Ignition was achieved in a lab in 2022, and several companies are building pilot fusion machines for the 2030s.",
    why: "Almost limitless fuel from water — still years away from a commercial power station." },
  { dept: "energy", h: "future", icon: "fa-satellite", f: "Solar", t: "Space-based solar power",
    d: "Satellites collect sunlight in space and beam the energy to Earth; a 2023 Caltech experiment first beamed power from orbit.",
    why: "Sunlight 24 hours a day with no clouds — a long-term idea that still needs much cheaper launches." },
  { dept: "energy", h: "future", icon: "fa-wind", f: "Climate", t: "Direct air capture of CO₂",
    d: "Machines pull carbon dioxide straight out of the air for safe storage underground; Kenya's Rift Valley is being explored as a site because of its geothermal power.",
    why: "Could help remove past emissions — today it is still expensive and energy-hungry." },
  { dept: "energy", h: "future", icon: "fa-network-wired", f: "Grids", t: "Continental power pools",
    d: "High-voltage links are connecting national grids into regional power pools, toward a single African electricity market.",
    why: "Countries can share cheap hydro, geothermal and solar power across borders." },

  /* ===== SCIENCE & ENGINEERING — beyond energy ===== */
  { dept: "science", h: "now", icon: "fa-dna", f: "Biology & AI", t: "AI that designs proteins and medicines",
    d: "AlphaFold and similar tools predict how proteins fold and interact — work recognised by the 2024 Nobel Prize in Chemistry.",
    why: "Speeds up research on medicines, vaccines and crops — including diseases that mostly affect Africa." },
  { dept: "science", h: "now", icon: "fa-syringe", f: "Health", t: "Malaria vaccines reach millions of children",
    d: "Two malaria vaccines (RTS,S and R21) are being rolled out across Africa; Uganda began routine malaria vaccination in 2025.",
    why: "Malaria is a leading cause of child deaths in the region — science in action close to home." },
  { dept: "science", h: "now", icon: "fa-scissors", f: "Biomedical", t: "Gene editing cures sickle cell disease",
    d: "The first CRISPR-based therapy (Casgevy) was approved in 2023 to treat sickle cell disease by editing a patient's own blood stem cells.",
    why: "Sickle cell is common in Uganda; making such cures affordable is the next challenge." },
  { dept: "science", h: "now", icon: "fa-helicopter", f: "Aerospace", t: "Drones deliver medicine and map farms",
    d: "Delivery drones carry blood and medicines to clinics in several African countries, and survey drones map farms, roads and floods.",
    why: "Reaches remote areas in minutes and creates jobs for drone pilots and data analysts." },
  { dept: "science", h: "now", icon: "fa-satellite-dish", f: "Space", t: "Small satellites & free Earth data",
    d: "Uganda launched its first satellite, PearlAfricaSat-1, in 2022. Free satellite images (e.g. Copernicus Sentinel, Digital Earth Africa) show crops, forests and water.",
    why: "Anyone with a laptop can now map land, floods and crops from space." },
  { dept: "science", h: "now", icon: "fa-cube", f: "Manufacturing", t: "3D printing — from spare parts to houses",
    d: "3D printers make prototypes, spare parts and low-cost prosthetics; large printers have even built houses and schools in Africa.",
    why: "Make a part locally in hours instead of importing it in weeks." },
  { dept: "science", h: "now", icon: "fa-microchip", f: "Electronics", t: "Tiny AI on tiny chips (TinyML) & IoT",
    d: "Low-cost boards like the ESP32 run small AI models and send sensor data over long-range networks such as LoRaWAN.",
    why: "Smart sensors for water, soil and machines for a few dollars each." },
  { dept: "science", h: "now", icon: "fa-building", f: "Civil", t: "Digital twins & BIM in construction",
    d: "Buildings, roads and water networks are designed and managed as 3D digital models (BIM) that link drawings, costs and maintenance.",
    why: "Fewer design errors, better cost control and safer buildings." },
  { dept: "science", h: "next", icon: "fa-atom", f: "Physics & computing", t: "Quantum computing",
    d: "Quantum chips such as Google's Willow (2024) showed errors falling as qubits are added; the 2025 Nobel Prize in Physics honoured the quantum circuits behind them.",
    why: "Could transform drug discovery, materials and cybersecurity — and changes how data must be protected." },
  { dept: "science", h: "next", icon: "fa-cubes", f: "Materials", t: "Metal–organic frameworks (MOFs)",
    d: "Sponge-like crystals with huge inner surfaces — the 2025 Nobel Prize in Chemistry — can pull water from dry air and capture CO₂.",
    why: "Drinking water from desert air is one of the most exciting uses." },
  { dept: "science", h: "next", icon: "fa-cloud-sun-rain", f: "Earth science", t: "AI weather forecasting",
    d: "AI models now produce global weather forecasts in minutes that match or beat traditional methods; major weather centres run them operationally.",
    why: "Better rain and drought warnings for farmers and disaster planners." },
  { dept: "science", h: "next", icon: "fa-robot", f: "Robotics", t: "Farm robots & humanoid robots",
    d: "Robots that weed, pick and spray are entering farms, while humanoid robots are being tested in factories and warehouses.",
    why: "New jobs in building, programming and repairing robots." },
  { dept: "science", h: "next", icon: "fa-mosquito", f: "Biotechnology", t: "Gene-drive mosquitoes against malaria",
    d: "Researchers, including teams in Uganda, are developing mosquitoes that pass on genes to reduce malaria-carrying populations; work is still in contained research.",
    why: "Could one day cut malaria dramatically — with careful safety and community consent." },
  { dept: "science", h: "next", icon: "fa-memory", f: "Semiconductors", t: "2-nanometre chips",
    d: "Chipmakers began mass-producing 2 nm-class chips in 2025 — billions of transistors on a fingernail-sized chip.",
    why: "Faster, more efficient phones and AI — and a reason to learn chip design and electronics." },
  { dept: "science", h: "next", icon: "fa-bottle-water", f: "Materials", t: "Bioplastics & new recycling",
    d: "Packaging made from plants (such as cassava starch) and new ways to recycle plastics back into raw material.",
    why: "Tackles plastic waste in towns, lakes and farms — and creates local businesses." },
  { dept: "science", h: "future", icon: "fa-brain", f: "Biomedical", t: "Brain–computer interfaces",
    d: "Implants and headsets that read brain signals have let paralysed people control computers in clinical trials since 2024.",
    why: "Could restore movement and speech — and raises big questions about privacy and ethics." },
  { dept: "science", h: "future", icon: "fa-moon", f: "Space", t: "Return to the Moon & the African Space Agency",
    d: "NASA's Artemis programme aims to return astronauts to the Moon, and the African Space Agency was inaugurated in Cairo in 2025.",
    why: "More African space missions mean careers in engineering, data and Earth observation." },
  { dept: "science", h: "future", icon: "fa-tower-cell", f: "Telecoms", t: "6G & satellite-to-phone internet",
    d: "Satellites that connect directly to ordinary phones, and 6G networks planned for around 2030.",
    why: "Could bring internet to every village, school and farm — even without towers." },
  { dept: "science", h: "future", icon: "fa-road", f: "Civil", t: "Self-healing concrete & smart materials",
    d: "Concrete with bacteria or capsules that seal cracks by themselves, and materials that sense stress and report damage.",
    why: "Longer-lasting roads, bridges and water tanks with less maintenance." },
  { dept: "science", h: "future", icon: "fa-bacteria", f: "Biotechnology", t: "Synthetic biology",
    d: "Engineering microbes like tiny factories to make medicines, food ingredients, dyes and materials.",
    why: "Could let small labs produce what today needs huge chemical plants." }
];

/* ---------- Design & engineering software we support ----------
   Shown on energy.html, science.html (data-design-sw="energy" | "engineering").
   n = software · u = what it is used for (one line) */
window.EF_DESIGN_SW = [
  { id: "energy-design", on: ["energy"], icon: "fa-solar-panel", t: "Energy system design", items: [
    { n: "HOMER Pro", u: "Finds the lowest-cost mix of solar, wind, batteries, generators and grid for a site or mini-grid." },
    { n: "PVsyst", u: "Detailed solar PV design and yield (P50/P90) reports that banks and engineers trust." },
    { n: "PV*SOL", u: "3D solar layout, shading and yield simulation for rooftops and carports." },
    { n: "SAM (NREL)", u: "Free performance and financial model for solar, wind, storage and other renewables." },
    { n: "RETScreen Expert", u: "Quick feasibility, savings and emissions checks for clean-energy projects." },
    { n: "EnergyPLAN / LEAP", u: "National and regional energy planning — scenarios for a whole country's energy system." },
    { n: "WAsP / Windographer", u: "Wind resource analysis and wind-farm energy-yield estimates." },
    { n: "EnergyPlus / DesignBuilder", u: "Building energy simulation — cooling, lighting and efficiency of buildings." }
  ] },
  { id: "power-electrical", on: ["energy", "engineering"], icon: "fa-bolt", t: "Power systems & electrical design", items: [
    { n: "ETAP", u: "Load flow, short-circuit, protection and arc-flash studies for plants and industries." },
    { n: "DIgSILENT PowerFactory", u: "Grid-connection and grid-code studies for solar, wind and utility networks." },
    { n: "AutoCAD Electrical", u: "Electrical schematics, panel layouts and wiring diagrams with automatic reports." },
    { n: "EPLAN Electric P8", u: "Professional control-panel and electrical project documentation (schematics, BOMs)." },
    { n: "DIALux evo", u: "Lighting design — lux levels, fittings and energy use for indoor and outdoor spaces." },
    { n: "Ecodial / Caneco", u: "Low-voltage installation design — cable sizing, breakers and voltage drop." }
  ] },
  { id: "simulation-code", on: ["energy", "engineering"], icon: "fa-wave-square", t: "Simulation, modelling & programming", items: [
    { n: "MATLAB & Simulink", u: "Modelling and simulation of power electronics, control systems, inverters, motors and microgrids." },
    { n: "Python", u: "Automating calculations, energy data analysis, forecasting and custom engineering tools." },
    { n: "OpenDSS / pandapower / PyPSA", u: "Open-source distribution-network and energy-system modelling." },
    { n: "LabVIEW", u: "Test benches, data acquisition and instrument control in the lab." },
    { n: "COMSOL / ANSYS", u: "Physics simulation — heat, stress, fluids and electromagnetics." }
  ] },
  { id: "cad-drawings", on: ["engineering"], icon: "fa-compass-drafting", t: "CAD, drawings & electronics", items: [
    { n: "AutoCAD", u: "2D/3D technical drawings — site plans, single-line diagrams, layouts." },
    { n: "Revit (MEP)", u: "BIM models for building electrical, mechanical and plumbing services." },
    { n: "SolidWorks / Fusion 360", u: "3D mechanical design, assemblies and parts for 3D printing or manufacture." },
    { n: "SketchUp", u: "Fast 3D models for site visualisation and solar roof layouts." },
    { n: "KiCad / Proteus", u: "Circuit schematics, PCB design and electronics simulation." },
    { n: "QGIS", u: "Maps and GIS — site selection, solar resource and network routes." }
  ] }
];
window.EF_DESIGN_SERVICES = [
  { icon: "fa-headset", t: "Remote support", d: "Screen-share help when your model, licence or simulation won't work." },
  { icon: "fa-diagram-project", t: "Project design & simulation", d: "We build the model and design the system for you — from sizing to drawings." },
  { icon: "fa-file-lines", t: "Technical reports", d: "Feasibility studies, design reports, yield reports and documentation, written for you." },
  { icon: "fa-magnifying-glass-chart", t: "Model & design review", d: "An independent check of your files, assumptions and results." },
  { icon: "fa-chalkboard-user", t: "Training", d: "Hands-on, one-to-one or team training on any of these tools." }
];

/* Question of the week — rotates automatically by week number */
window.EF_QUESTIONS = [
  { q: "A 100 W bulb runs for 10 hours. How much energy does it use?", o: ["10 kWh", "1 kWh", "100 kWh", "0.1 kWh"], a: 1, why: "100 W × 10 h = 1,000 Wh = 1 kWh." },
  { q: "Which part of a solar system turns DC into AC?", o: ["Charge controller", "Battery", "Inverter", "Panel"], a: 2, why: "The inverter converts the battery's DC into 230 V AC." },
  { q: "What does an AI 'hallucination' mean?", o: ["The AI crashes", "A confident but false answer", "A slow reply", "An image error"], a: 1, why: "Language models can produce fluent text that is simply wrong — always verify." },
  { q: "An LED needs 2 V and 20 mA from a 9 V battery. Which resistor?", o: ["35 Ω", "350 Ω", "3.5 kΩ", "No resistor"], a: 1, why: "R = (9 − 2) ÷ 0.02 = 350 Ω (use 390 Ω)." },
  { q: "Which is a supervised machine-learning task?", o: ["Grouping customers with no labels", "Predicting tomorrow's demand from past labelled data", "Sorting files alphabetically", "Compressing a video"], a: 1, why: "Supervised learning learns from examples with known answers." },
  { q: "Which energy source is NOT renewable?", o: ["Geothermal", "Hydropower", "Diesel", "Biomass"], a: 2, why: "Diesel is a fossil fuel." },
  { q: "In Python, what does len([3, 5, 7]) return?", o: ["3", "15", "7", "Error"], a: 0, why: "len counts the items in the list: 3." }
  ,{ q: "Which device protects a circuit by switching off when the current is too high?", o: ["Transformer", "Circuit breaker", "Capacitor", "Inverter"], a: 1, why: "A circuit breaker trips on overcurrent to protect cables and people." },
  { q: "A 2 kWh battery powers a 100 W load. About how long will it last (ignoring losses)?", o: ["2 hours", "20 hours", "200 hours", "0.2 hours"], a: 1, why: "2,000 Wh ÷ 100 W = 20 hours." },
  { q: "In machine learning, what is the 'training data'?", o: ["The final answers", "Examples the model learns patterns from", "The computer's memory", "A type of chart"], a: 1, why: "A model learns from training examples, then is tested on new data." },
  { q: "Which gas is the main fuel in biogas?", o: ["Oxygen", "Hydrogen", "Methane", "Nitrogen"], a: 2, why: "Biogas is mostly methane (about 50–70%)." },
  { q: "What does HTML do on a website?", o: ["Styles colours", "Structures the content", "Stores passwords", "Speeds up the internet"], a: 1, why: "HTML gives structure; CSS styles it; JavaScript adds behaviour." }
];

/* ---------- Renderers ---------- */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const DEPTS = window.EF_DEPARTMENTS, TOOLS = window.EF_AI_TOOLS, CATS = window.EF_AI_CATS;
  const PROJ = window.EF_PROJECTS, ART = window.EF_ARTICLES;
  const COURSES = window.EF_ONLINE_COURSES || [];
  const priceLbl = { free: "Free", freemium: "Free + paid plans", paid: "Paid" };
  const dept = (id) => DEPTS.find((d) => d.id === id) || {};
  const toast = (m) => window.EF && window.EF.toast ? window.EF.toast(m) : null;

  /* Department cards */
  $$("[data-departments]").forEach((host) => {
    host.innerHTML = DEPTS.map((d) => `<article class="dept tone-${d.tone}">
      <span class="dept-ico"><i class="fa-solid ${d.icon}"></i></span>
      <h3>${esc(d.t)}</h3><p>${esc(d.d)}</p>
      <ul>${d.topics.slice(0, 4).map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
      <a class="btn btn-primary btn-sm" href="${d.page}">Explore more <i class="fa-solid fa-arrow-right"></i></a>
    </article>`).join("");
  });

  /* Department topics & projects (on each department page) */
  $$("[data-dept-learn]").forEach((host) => {
    const d = dept(host.dataset.deptLearn);
    if (!d.id) return;
    const map = window.EF_TOPIC_COURSE;
    const topic = (x) => {
      const cid = map[x], c = cid && COURSES.find((k) => k.id === cid);
      return `<li><a href="learn.html#c-${window.EF_topicSlug(x)}"><i class="fa-solid fa-circle-play"></i><span>${esc(x)}</span><em class="tag-on">${c ? "Free course + full course" : "Free course · available"}</em></a></li>`;
    };
    const projs = d.projects.map((id) => PROJ.find((p) => p.id === id)).filter(Boolean);
    host.innerHTML = `<div class="learn-split">
      <div class="learn-col"><h3><i class="fa-solid fa-book-open"></i> Courses — all available, free to start</h3><ul class="topic-list">${d.topics.map(topic).join("")}</ul></div>
      <div class="learn-col"><h3><i class="fa-solid fa-screwdriver-wrench"></i> Practical projects</h3>
        <div class="mini-proj">${projs.map((p) => `<a href="projects.html#${p.id}"><i class="fa-solid ${p.icon}"></i><span><b>${esc(p.t)}</b><small>${esc(p.lvl)} · ${esc(p.time)}</small></span><i class="fa-solid fa-arrow-right"></i></a>`).join("")}</div>
        <a class="mk-link" href="projects.html">All project guides <i class="fa-solid fa-arrow-right"></i></a></div>
    </div>`;
  });

  /* We develop projects for students & institutions — and guide them */
  $$("[data-proj-dev]").forEach((host) => {
    const steps = [["fa-lightbulb", "Idea & topic", "We help you choose a real, doable problem."], ["fa-file-lines", "Proposal", "Objectives, methods, budget and timeline."], ["fa-compass-drafting", "Design", "Calculations, drawings, circuits or system design."], ["fa-screwdriver-wrench", "Build", "Prototype, code or set up — hands-on with you."], ["fa-vial", "Test & data", "Measure, analyse and improve the results."], ["fa-person-chalkboard", "Report & defence", "Write up, present and defend with confidence."]];
    host.innerHTML = `<div class="section-head reveal"><p class="eyebrow">Project development &amp; guidance</p><h2>We develop projects for students &amp; institutions — <span class="grad">and guide you every step.</span></h2><p>From a first idea to a working prototype and a final report: energy, AI &amp; technology and science &amp; engineering projects, built with you — so you learn as you go.</p></div>
      <div class="pd-who">
        <article class="pd-card"><span class="pd-ico"><i class="fa-solid fa-user-graduate"></i></span><h3>For students</h3>
          <ul class="ticks"><li>Final-year &amp; research projects (university, TVET, A-level)</li><li>Science fair, innovation &amp; hackathon entries</li><li>Prototypes, apps, circuits, data analysis &amp; models</li><li>One-to-one mentoring, reviews &amp; presentation coaching</li></ul>
          <a class="btn btn-primary btn-sm" href="support.html?sector=academy&amp;type=project" data-add="Student project guidance">Get project guidance <i class="fa-solid fa-arrow-right"></i></a></article>
        <article class="pd-card"><span class="pd-ico"><i class="fa-solid fa-building-columns"></i></span><h3>For institutions</h3>
          <ul class="ticks"><li>Schools, universities, TVETs, hospitals, NGOs &amp; companies</li><li>Demonstration kits &amp; practical lab set-ups (solar, electronics, IoT, AI)</li><li>Institutional systems: records, dashboards, energy monitoring</li><li>Staff training &amp; supervision of student projects</li></ul>
          <a class="btn btn-primary btn-sm" href="support.html?sector=academy&amp;type=project" data-add="Institution project / lab development">Plan a project with us <i class="fa-solid fa-arrow-right"></i></a></article>
      </div>
      <ol class="pd-steps">${steps.map(([ic, t, d], i) => `<li><span>${i + 1}</span><i class="fa-solid ${ic}"></i><b>${t}</b><small>${d}</small></li>`).join("")}</ol>
      <p class="pd-note"><i class="fa-solid fa-scale-balanced"></i> We teach, guide and build <b>with</b> you — the learning and the final work stay yours, in line with your institution's rules on academic integrity.</p>`;
  });

  /* Featured courses */
  $$("[data-featured-courses]").forEach((host) => {
    const n = +host.dataset.featuredCourses || 6;
    host.innerHTML = COURSES.slice(0, n).map((c) => `<article class="fc">
      <div class="fc-top"><span class="fc-ico"><i class="fa-solid ${c.icon}"></i></span><span class="fc-badge">Lesson 1 free</span></div>
      <h3><a href="course.html?c=${c.id}">${esc(c.title)}</a></h3>
      <p>${esc(c.tagline)}</p>
      <ul class="fc-meta"><li><i class="fa-solid fa-signal"></i>${esc(c.level)}</li><li><i class="fa-regular fa-clock"></i>${c.hours} hrs</li><li><i class="fa-solid fa-laptop"></i>Online</li><li><i class="fa-solid fa-tag"></i>$${c.price}</li></ul>
      <a class="btn btn-primary btn-sm" href="course.html?c=${c.id}">Enrol now <i class="fa-solid fa-arrow-right"></i></a>
    </article>`).join("") + `<article class="fc fc-alt">
      <div class="fc-top"><span class="fc-ico"><i class="fa-solid fa-people-group"></i></span><span class="fc-badge">Physical</span></div>
      <h3><a href="training.html#courses">Practical workshops</a></h3>
      <p>Hands-on, in-person training in solar, electrical, electronics and data — for individuals, schools, NGOs and companies.</p>
      <ul class="fc-meta"><li><i class="fa-solid fa-signal"></i>All levels</li><li><i class="fa-regular fa-clock"></i>1–5 days</li><li><i class="fa-solid fa-location-dot"></i>In person</li><li><i class="fa-solid fa-tag"></i>On quote</li></ul>
      <a class="btn btn-ghost btn-sm" href="support.html?sector=academy&amp;type=training">Register interest <i class="fa-solid fa-arrow-right"></i></a>
    </article>`;
  });

  /* AI tool card */
  const mono = (n) => n.replace(/[^A-Za-z ]/g, "").split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
  const toolCard = (t, full) => `<article class="tool" data-cat="${t.cat}">
    <div class="tool-head"><span class="tool-logo" aria-hidden="true">${esc(mono(t.n))}</span><div><h3>${esc(t.n)}</h3><small>${esc(t.by)} · ${esc((CATS.find((c) => c.id === t.cat) || {}).label)}</small></div><span class="tool-price p-${t.pricing}">${priceLbl[t.pricing]}</span></div>
    <p>${esc(t.d)}</p>
    ${full ? `<ul class="tool-feat">${t.f.map((x) => `<li>${esc(x)}</li>`).join("")}</ul><p class="tool-use"><b>Try it for:</b> ${esc(t.use)}</p>` : ""}
    <a class="tool-link" href="${t.url}" target="_blank" rel="noopener noreferrer">Official website <i class="fa-solid fa-arrow-up-right-from-square"></i></a>
  </article>`;

  /* Home: a sample of AI tools by category */
  $$("[data-ai-tools-preview]").forEach((host) => {
    const pick = CATS.filter((c) => c.id !== "all").map((c) => TOOLS.find((t) => t.cat === c.id)).filter(Boolean);
    host.innerHTML = pick.map((t) => toolCard(t, false)).join("");
  });

  /* Full directory with search & filters */
  const dir = $("#aiDirectory");
  if (dir) {
    const q = $("#toolQuery"), chips = $("#toolCats"), priceSel = $("#toolPrice"), count = $("#toolCount");
    const params = new URLSearchParams(location.search);
    let cat = CATS.some((c) => c.id === params.get("cat")) ? params.get("cat") : "all";
    chips.innerHTML = CATS.map((c) => `<button type="button" data-cat="${c.id}" aria-pressed="${c.id === cat}"><i class="fa-solid ${c.icon}"></i> ${esc(c.label)}</button>`).join("");
    const draw = () => {
      const s = q.value.trim().toLowerCase(), pr = priceSel.value;
      const list = TOOLS.filter((t) => (cat === "all" || t.cat === cat) && (!pr || t.pricing === pr || (pr === "free-any" && t.pricing !== "paid"))
        && (!s || [t.n, t.by, t.d, t.use, t.f.join(" "), (CATS.find((c) => c.id === t.cat) || {}).label].join(" ").toLowerCase().includes(s)));
      dir.innerHTML = list.length ? list.map((t) => toolCard(t, true)).join("") : `<p class="empty-note">No tools match “${esc(q.value)}”. Try another word or category.</p>`;
      count.textContent = list.length + (list.length === 1 ? " tool" : " tools");
    };
    chips.addEventListener("click", (e) => { const b = e.target.closest("[data-cat]"); if (!b) return; cat = b.dataset.cat; $$("button", chips).forEach((x) => x.setAttribute("aria-pressed", x === b)); draw(); });
    q.addEventListener("input", draw); priceSel.addEventListener("change", draw);
    draw();
  }

  /* Project cards */
  const projCard = (p, open) => `<article class="pj" id="${p.id}" data-cat="${p.cat}">
    <div class="pj-head"><span class="pj-ico"><i class="fa-solid ${p.icon}"></i></span><div><h3>${esc(p.t)}</h3><small>${esc((window.EF_PROJECT_CATS.find((c) => c.id === p.cat) || {}).label)} · ${esc(p.lvl)} · ${esc(p.time)}</small></div></div>
    <p>${esc(p.d)}</p>
    <details${open ? " open" : ""}><summary>What you need &amp; steps</summary>
      <p class="pj-sub">You need</p><ul class="pj-parts">${p.parts.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
      <p class="pj-sub">Steps</p><ol>${p.steps.map((x) => `<li>${esc(x)}</li>`).join("")}</ol>
      ${p.link ? `<a class="mk-link" href="${p.link}">Free tool for this project <i class="fa-solid fa-arrow-right"></i></a>` : ""}
    </details>
  </article>`;
  $$("[data-projects-preview]").forEach((host) => {
    const ids = ["home-solar", "chatbot", "website", "solar-irrigation", "circuits", "energy-analysis"];
    host.innerHTML = ids.map((id) => PROJ.find((p) => p.id === id)).filter(Boolean).map((p) => `<a class="pj-mini" href="projects.html#${p.id}"><i class="fa-solid ${p.icon}"></i><b>${esc(p.t)}</b><small>${esc((window.EF_PROJECT_CATS.find((c) => c.id === p.cat) || {}).label)} · ${esc(p.lvl)}</small></a>`).join("");
  });
  const pjGrid = $("#projectGrid");
  if (pjGrid) {
    const chips = $("#projectCats");
    let cat = "all";
    chips.innerHTML = window.EF_PROJECT_CATS.map((c) => `<button type="button" data-cat="${c.id}" aria-pressed="${c.id === "all"}">${esc(c.label)}</button>`).join("");
    const draw = () => { pjGrid.innerHTML = PROJ.filter((p) => cat === "all" || p.cat === cat).map((p) => projCard(p, location.hash === "#" + p.id)).join(""); };
    chips.addEventListener("click", (e) => { const b = e.target.closest("[data-cat]"); if (!b) return; cat = b.dataset.cat; $$("button", chips).forEach((x) => x.setAttribute("aria-pressed", x === b)); draw(); });
    draw();
    if (location.hash) { const el = document.getElementById(location.hash.slice(1)); if (el) setTimeout(() => el.scrollIntoView({ block: "start" }), 60); }
  }
  /* Project of the month */
  $$("[data-project-month]").forEach((host) => {
    const p = PROJ.find((x) => x.id === window.EF_PROJECT_OF_MONTH);
    if (!p) return;
    const month = new Date().toLocaleString("en-GB", { month: "long", year: "numeric" });
    host.innerHTML = `<div class="pom"><span class="pom-ico"><i class="fa-solid ${p.icon}"></i></span><div><p class="eyebrow">Project of the month · ${esc(month)}</p><h3>${esc(p.t)}</h3><p>${esc(p.d)}</p><a class="btn btn-primary btn-sm" href="projects.html#${p.id}">See the guide <i class="fa-solid fa-arrow-right"></i></a></div></div>`;
  });

  /* Articles */
  $$("[data-articles]").forEach((host) => {
    const n = +host.dataset.articles || ART.length, only = host.dataset.dept;
    host.innerHTML = ART.filter((a) => !only || a.dept === only).slice(0, n).map((a) => `<article class="art">
      <div class="art-top"><span class="art-ico"><i class="fa-solid ${a.icon}"></i></span><span class="art-dept">${esc((dept(a.dept).t || "").split(" & ")[0])}</span><span class="art-min">${a.min} min read</span></div>
      <h3>${esc(a.t)}</h3><p>${esc(a.d)}</p>
      <details><summary>Read article</summary><div class="art-body">${a.body}</div></details>
    </article>`).join("");
  });
  $$("[data-discoveries]").forEach((host) => {
    const n = +host.dataset.discoveries || 99, only = host.dataset.dept;
    host.innerHTML = window.EF_DISCOVERIES.filter((x) => !only || x.dept === only).slice(0, n).map((x) => `<li><span class="dc-year">${esc(x.y)}</span><i class="fa-solid ${x.icon}"></i><div><b>${esc(x.t)}</b><small>${esc(x.d)}</small></div></li>`).join("");
  });

  /* What's new & next — trends with horizon filter */
  $$("[data-trends]").forEach((host) => {
    const only = host.dataset.trends, H = window.EF_TREND_HORIZONS;
    const list = window.EF_TRENDS.filter((x) => !only || x.dept === only);
    let h = "all";
    host.innerHTML = `<div class="chips" role="group" aria-label="Filter by timeline"><button type="button" data-h="all" aria-pressed="true"><i class="fa-solid fa-layer-group"></i> All (${list.length})</button>${H.map((x) => `<button type="button" data-h="${x.id}" aria-pressed="false"><i class="fa-solid ${x.icon}"></i> ${esc(x.label)} (${list.filter((t) => t.h === x.id).length})</button>`).join("")}</div><div class="trend-grid"></div>`;
    const grid = $(".trend-grid", host);
    const draw = () => {
      grid.innerHTML = list.filter((t) => h === "all" || t.h === h).map((t) => {
        const hz = H.find((x) => x.id === t.h) || {};
        return `<article class="trend hz-${t.h}">
          <div class="trend-top"><span class="trend-ico"><i class="fa-solid ${t.icon}"></i></span><span class="trend-f">${esc(t.f)}</span><span class="trend-h"><i class="fa-solid ${hz.icon}"></i> ${esc(hz.label)}</span></div>
          <h3>${esc(t.t)}</h3><p>${esc(t.d)}</p>
          <p class="trend-why"><b>Why it matters here:</b> ${esc(t.why)}</p>
        </article>`;
      }).join("");
    };
    $(".chips", host).addEventListener("click", (e) => {
      const b = e.target.closest("[data-h]"); if (!b) return;
      h = b.dataset.h; $$(".chips button", host).forEach((x) => x.setAttribute("aria-pressed", x === b)); draw();
    });
    draw();
  });

  /* Design & engineering software we support */
  $$("[data-design-sw]").forEach((host) => {
    const on = host.dataset.designSw || "energy";
    const groups = (window.EF_DESIGN_SW || []).filter((g) => g.on.includes(on));
    const sector = on === "energy" ? "energy" : "science";
    host.innerHTML = `<div class="dsw-services">${(window.EF_DESIGN_SERVICES || []).map((s) => `<div class="dsw-svc"><i class="fa-solid ${s.icon}"></i><b>${esc(s.t)}</b><span>${esc(s.d)}</span></div>`).join("")}</div>
      <div class="dsw-groups">${groups.map((g) => `<article class="dsw-group">
        <h3><i class="fa-solid ${g.icon}"></i> ${esc(g.t)}</h3>
        <ul>${g.items.map((x) => `<li><b>${esc(x.n)}</b><span>${esc(x.u)}</span></li>`).join("")}</ul>
      </article>`).join("")}</div>
      <div class="dsw-cta">
        <a class="btn btn-primary" href="support.html?sector=${sector}&amp;type=project" data-add="Design project / technical report (software-based)"><i class="fa-solid fa-diagram-project"></i> Get a project designed</a>
        <a class="btn btn-ghost" href="support.html?sector=${sector}&amp;type=remote" data-add="Remote software support"><i class="fa-solid fa-headset"></i> Get remote support</a>
        <a class="mk-link" href="tools.html#software">See all 70+ tools we work with <i class="fa-solid fa-arrow-right"></i></a>
      </div>
      <p class="note">Software names are trademarks of their owners. Erifusion Lab provides services using these tools and is not affiliated with their vendors. You use your own licences; we can advise on free and student options.</p>`;
  });

  /* Question of the week */
  $$("[data-qotw]").forEach((host) => {
    const Q = window.EF_QUESTIONS, now = new Date();
    const week = Math.floor((now - new Date(now.getFullYear(), 0, 1)) / 6048e5);
    const item = Q[week % Q.length];
    host.innerHTML = `<div class="qotw"><p class="eyebrow">Question of the week</p><h3>${esc(item.q)}</h3>
      <div class="qotw-opts">${item.o.map((o, i) => `<button type="button" data-i="${i}">${esc(o)}</button>`).join("")}</div><p class="qotw-why" hidden></p></div>`;
    host.addEventListener("click", (e) => {
      const b = e.target.closest("[data-i]"); if (!b) return;
      const ok = +b.dataset.i === item.a;
      $$("[data-i]", host).forEach((x) => { x.disabled = true; x.classList.toggle("right", +x.dataset.i === item.a); });
      if (!ok) b.classList.add("wrong");
      const w = $(".qotw-why", host); w.hidden = false; w.innerHTML = (ok ? "<b>Correct!</b> " : "<b>Not quite.</b> ") + esc(item.why);
    });
  });

  /* Email forms: newsletter, project submission (sent with EF.sendMail) */
  $$("form[data-mailform]").forEach((form) => {
    const status = form.querySelector(".form-status");
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (form.website && form.website.value) return; // honeypot
      const fd = new FormData(form), fields = {};
      for (const [k, v] of fd.entries()) if (k !== "website" && typeof v === "string" && v.trim()) fields[k] = v.trim();
      if (!fields.Email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(fields.Email)) { status.textContent = "Please enter a valid email address."; return; }
      const subject = form.dataset.mailform + (fields.Name ? " — " + fields.Name : "");
      const btn = form.querySelector("[type=submit]"); btn.disabled = true; status.textContent = "Sending…";
      const ok = window.EF && window.EF.sendMail ? await window.EF.sendMail(fields, subject, fields.Email) : false;
      btn.disabled = false;
      if (ok) { form.reset(); status.textContent = form.dataset.ok || "Thank you — received."; toast(form.dataset.ok || "Sent"); return; }
      const body = Object.entries(fields).map(([k, v]) => k + ": " + v).join("\n");
      status.innerHTML = `Couldn't send automatically. <a href="${window.EF.mailtoLink(subject, body)}">Send it by email instead</a>.`;
    });
  });
})();
