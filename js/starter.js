/* ==========================================================
   ERIFUSION LAB (EF) — Free Starter Courses (zero → beginner)
   One free starter course for EVERY topic in the three
   departments: 45 courses · 100 bite-size lessons.
   Each lesson: the idea · a real-life example · remember ·
   try it · quick check. Progress is saved in this browser.
   Edit or add lessons below — the page updates automatically.
   ========================================================== */

/* L(title, idea, example, remember, tryIt, [question, options, correctIndex, why]) */
(() => {
const L = (t, i, e, k, y, q) => ({ t, i, e, k, y, q: { q: q[0], o: q[1], a: q[2], why: q[3] } });
const C = (dept, topic, icon, lessons) => ({ dept, topic, icon, lessons });

window.EF_STARTER = [
/* ===================== ENERGY ===================== */
C("energy", "Introduction to Renewable Energy", "fa-seedling", [
  L("What is energy?",
    "Energy is the ability to do work — to heat, move, light or power something. It comes in different forms (chemical, heat, electrical, motion, light) and is never created or destroyed — it only changes from one form to another.",
    "Charcoal stores chemical energy → burning turns it into heat → the heat boils water in a pot.",
    "Energy is measured in joules (J) or kilowatt-hours (kWh). 1 kWh = 3.6 million joules.",
    "Walk around your home and list 5 things that use energy. Write which form of energy each one uses.",
    ["Energy can be…", ["Created from nothing", "Destroyed completely", "Changed from one form to another", "Only electrical"], 2, "Energy is conserved — it only changes form."]),
  L("Renewable vs non-renewable",
    "Renewable sources refill naturally: sunlight, wind, flowing water, plants and the Earth's heat. Non-renewable sources run out once used: oil, coal, natural gas and uranium.",
    "The sun rises again tomorrow, but the petrol burnt in a boda today is gone forever.",
    "Renewable is not always clean or sustainable — firewood is renewable only if trees are replanted.",
    "Sort these into two lists: solar, diesel, biogas, coal, hydropower, LPG, wind.",
    ["Which source is renewable?", ["Diesel", "Coal", "Hydropower", "Natural gas"], 2, "Rain refills rivers, so hydropower is renewable."]),
  L("Power vs energy — the key difference",
    "Power is how FAST energy is used, measured in watts (W). Energy is power used over TIME, measured in watt-hours (Wh). A strong device used briefly can use less energy than a small one left on all day.",
    "A 10 W LED bulb left on for 10 hours uses 10 × 10 = 100 Wh.",
    "Energy (Wh) = Power (W) × Time (hours). 1,000 Wh = 1 kWh — the 'unit' on your electricity bill.",
    "Find the watt rating on a phone charger or bulb. Work out the energy it uses in 3 hours.",
    ["A 50 W TV runs for 4 hours. How much energy does it use?", ["54 Wh", "200 Wh", "12.5 Wh", "2 kWh"], 1, "50 W × 4 h = 200 Wh."])
]),
C("energy", "Solar Photovoltaic Systems", "fa-solar-panel", [
  L("How a solar cell makes electricity",
    "Solar cells are made mostly of silicon. When sunlight hits the cell, it frees tiny particles called electrons, and the cell's built-in electric field pushes them into a wire. That flow is direct current (DC) electricity.",
    "A calculator with a small solar strip runs from room light — the same idea as a rooftop panel.",
    "Panels are rated in watts-peak (Wp): the power they make under strong standard sunlight (1,000 W per m²).",
    "If you can, measure a small panel's voltage with a multimeter in full sun, then in shade. Compare.",
    ["Solar panels produce which type of electricity?", ["AC", "DC", "Both, always", "None — only heat"], 1, "Panels make DC; an inverter is needed for AC."]),
  L("The four main parts of a solar system",
    "Panels make DC power. A charge controller protects the battery from over-charging. The battery stores energy for night. An inverter changes DC into the AC that normal appliances use.",
    "A home kit: 2 panels → charge controller → battery → inverter → lights, TV and phone charging.",
    "Panel → controller → battery → inverter → loads.",
    "Draw a simple block diagram of a solar home system and label each part's job.",
    ["Which part changes DC into AC?", ["Battery", "Inverter", "Charge controller", "Panel"], 1, "The inverter converts DC to AC."]),
  L("Sun hours — how much power a panel really gives",
    "'Peak sun hours' are the number of hours per day of full-strength sunlight a place gets on average. Much of Uganda gets roughly 5–6 peak sun hours a day.",
    "A 300 W panel × 5 sun hours ≈ 1,500 Wh = 1.5 kWh a day before losses.",
    "Daily energy ≈ panel watts × sun hours × 0.75 (to allow for heat, dust and wiring losses).",
    "Work out the realistic daily energy from a 400 W panel with 5 sun hours.",
    ["A 200 W panel gets 5 sun hours. Energy before losses?", ["40 Wh", "1 kWh", "200 Wh", "5 kWh"], 1, "200 × 5 = 1,000 Wh = 1 kWh."])
]),
C("energy", "Solar System Design and Installation", "fa-screwdriver-wrench", [
  L("Always start with the load",
    "Good design starts with how much energy people need — not with the panel. List every appliance, its watts and how many hours it runs each day, then add up the watt-hours.",
    "4 LED bulbs × 10 W × 5 h = 200 Wh, plus a 50 W TV × 4 h = 200 Wh → 400 Wh per day.",
    "Daily load (Wh) = the sum of (watts × hours) for every appliance.",
    "Make a load table for your own home with columns: appliance · watts · hours · Wh.",
    ["3 bulbs of 10 W run for 6 hours. Daily energy?", ["30 Wh", "180 Wh", "60 Wh", "18 Wh"], 1, "3 × 10 W × 6 h = 180 Wh."]),
  L("Installing safely",
    "Avoid shade, face panels the right way, use the correct cable size, add fuses or breakers, and earth the system. Near the equator, a small tilt (about 10–15°) lets rain wash dust off.",
    "A tree's shadow on just one panel can cut the output of the whole string.",
    "No shade · right cable · protection · earthing.",
    "Check a roof at 9 am, 12 noon and 3 pm. Note where shadows fall.",
    ["Why tilt panels a little, even near the equator?", ["To look nice", "So rain washes off dust", "To make AC", "To cool the battery"], 1, "A small tilt helps panels clean themselves."])
]),
C("energy", "Battery Storage Technologies", "fa-car-battery", [
  L("Volts, amp-hours and kilowatt-hours",
    "A battery's energy depends on its voltage and its capacity in amp-hours (Ah). You should not empty a battery completely — the usable part is called the depth of discharge (DoD).",
    "A 12 V, 100 Ah battery stores 12 × 100 = 1,200 Wh = 1.2 kWh.",
    "Energy (Wh) = Volts × Amp-hours.",
    "Read the label of any battery (car, solar or power bank) and work out its energy in Wh.",
    ["How much energy is in a 24 V, 200 Ah battery?", ["4.8 kWh", "224 Wh", "2.4 kWh", "48 kWh"], 0, "24 × 200 = 4,800 Wh = 4.8 kWh."]),
  L("Lead-acid vs lithium",
    "Lead-acid batteries are cheaper to buy but should only be emptied about halfway and wear out sooner. Lithium iron phosphate (LiFePO₄) batteries last thousands of cycles, can be emptied 80–90%, and are lighter — often cheaper over their whole life.",
    "A school that replaced lead-acid every 2 years may run a LiFePO₄ battery for 8–10 years.",
    "Heat kills batteries — keep them cool, shaded and ventilated.",
    "Compare the cost per usable kWh of two batteries: price ÷ (kWh × DoD).",
    ["Which usually lasts the most charge cycles?", ["Car starter battery", "LiFePO₄", "Dry cell", "Flooded lead-acid"], 1, "LiFePO₄ commonly lasts thousands of cycles."])
]),
C("energy", "Energy Management and Efficiency", "fa-leaf", [
  L("The cheapest energy is the energy you save",
    "Efficient appliances give the same service with less energy. Saving is often cheaper than generating more power.",
    "A 9–10 W LED gives about the same light as an old 60 W bulb.",
    "Daily saving (Wh) = (old watts − new watts) × hours used.",
    "Count the bulbs at home. Work out the daily saving if all were LED.",
    ["Replacing a 60 W bulb with a 10 W LED used 5 h/day saves…", ["50 Wh", "250 Wh", "300 Wh", "70 Wh"], 1, "(60 − 10) × 5 = 250 Wh a day."]),
  L("Measure, then manage",
    "You can't manage what you don't measure. Read the meter at the same time each day, find the biggest users, and fix waste such as standby power and poor fridge door seals.",
    "A shop found its old fridge used half its electricity — replacing it paid back in a year.",
    "Measure → find the big users → fix → measure again.",
    "Read your meter at the same time for 7 days and chart the daily use.",
    ["What is the best first step to cut an energy bill?", ["Buy solar panels", "Measure where energy goes", "Buy a generator", "Switch off the fridge"], 1, "Measuring shows where savings are."])
]),
C("energy", "Electricity Generation and Distribution", "fa-bolt", [
  L("How generators make electricity",
    "Moving a magnet near a coil of wire pushes electrons along the wire — this is electromagnetic induction. Power stations spin generators using water (hydro), steam or wind.",
    "A bicycle dynamo lights a lamp when the wheel turns.",
    "Motion + magnet + coil of wire = electricity.",
    "Watch a short video of a hand-crank generator and explain each part in your own words.",
    ["What spins the generator in a hydropower station?", ["Sunlight", "A water turbine", "A battery", "A transformer"], 1, "Falling water turns the turbine, which turns the generator."]),
  L("From power station to your home",
    "Electricity is stepped up to very high voltage for long-distance transmission (because high voltage means lower current and lower losses), then stepped down by transformers for homes.",
    "Power from a hydro station travels on high-voltage lines, then a pole transformer near you lowers it to 240 V.",
    "Higher voltage → less current → less energy lost as heat in the wires.",
    "Spot a pole-mounted transformer near your home and trace the lines it feeds.",
    ["Why is power transmitted at very high voltage?", ["It is safer to touch", "To reduce losses in the lines", "Because homes need it", "To make DC"], 1, "Lower current means lower heat losses."]),
  L("AC and DC",
    "Direct current (DC) flows one way — from batteries, solar panels and inside electronics. Alternating current (AC) changes direction many times a second and is easy to transform, so the grid uses it.",
    "In Uganda, mains power is about 240 V AC at 50 Hz — it changes direction 100 times a second (50 full cycles).",
    "Batteries and solar = DC. Grid sockets = AC.",
    "Look at a phone charger label: find the AC input and the DC output.",
    ["What is the mains frequency in Uganda?", ["60 Hz", "50 Hz", "100 Hz", "0 Hz"], 1, "East Africa uses 50 Hz."])
]),
C("energy", "Thermal Energy: Heating, Cooling and Drying", "fa-temperature-half", [
  L("Heat moves in three ways",
    "Conduction: heat passes through touching materials. Convection: hot air or water rises and carries heat. Radiation: heat travels as rays, even through empty space.",
    "A metal spoon gets hot in tea (conduction); warm air rises over a fire (convection); you feel the sun's warmth (radiation).",
    "Conduction · convection · radiation.",
    "Find one example of each type of heat transfer in your kitchen.",
    ["How does the Sun's heat reach Earth?", ["Conduction", "Convection", "Radiation", "Electricity"], 2, "Space is empty, so only radiation can cross it."]),
  L("Solar dryers and natural cooling",
    "Dark surfaces absorb sunlight; a clear cover traps the heat; moving air carries moisture away — that's a solar dryer. Evaporation does the opposite: when water evaporates it takes heat away, cooling things down.",
    "A clay-pot cooler ('pot-in-pot') keeps vegetables fresh for days with only water and sand — no electricity.",
    "Heat + airflow dries. Evaporation cools.",
    "Wet one cloth and leave one dry in the sun for 30 minutes. Which one feels cooler, and why?",
    ["Why does a wet clay-pot cooler keep food cool?", ["The clay is cold", "Evaporating water removes heat", "It blocks sunlight only", "It makes ice"], 1, "Evaporation absorbs heat."])
]),
C("energy", "Clean Cooking and Bioenergy", "fa-fire-burner", [
  L("Why clean cooking matters",
    "Smoke from firewood and charcoal fills kitchens with harmful particles. The WHO estimates household air pollution causes about 3.2 million deaths a year worldwide. Cleaner options are improved stoves, LPG, biogas and electric cooking.",
    "A school that switched to an efficient institutional stove cut its firewood use and smoke sharply.",
    "Clean cooking protects health, saves forests and often saves money.",
    "Ask 3 families what fuel they cook with and how much they spend each month.",
    ["Which is a clean cooking option?", ["Open three-stone fire", "Electric pressure cooker", "Burning plastic", "Kerosene lamp"], 1, "EPCs produce no smoke in the kitchen."]),
  L("Biogas basics",
    "Bacteria break down manure and food waste in a sealed tank without oxygen (anaerobic digestion). They produce biogas — mostly methane — for cooking, and the leftover slurry is a good fertiliser.",
    "A family with a few cows can feed a small digester daily and cook with the gas.",
    "No oxygen + organic waste + bacteria = biogas + fertiliser.",
    "Estimate how much fresh manure your animals (or a neighbour's) produce each day.",
    ["Biogas digesters work without…", ["Water", "Oxygen", "Bacteria", "Waste"], 1, "The process is anaerobic — oxygen-free."])
]),
C("energy", "Transport Energy and E-Mobility", "fa-motorcycle", [
  L("Engines vs electric motors",
    "A petrol engine turns only about 20–30% of the fuel's energy into motion — the rest becomes heat. An electric motor turns about 85–90% of its electricity into motion.",
    "That's why an electric boda uses roughly 4 kWh per 100 km, while a petrol boda burns about 2.5 litres (around 22 kWh of fuel energy).",
    "Electric motors are about 3 times more efficient than engines.",
    "Feel the bonnet of a car that has just run, then an electric fan motor. Which wasted more energy as heat?",
    ["About what share of petrol energy moves a vehicle?", ["90%", "60%", "20–30%", "100%"], 2, "Most is lost as heat."]),
  L("Range and charging",
    "An electric vehicle's range depends on its battery size and how much energy it uses per kilometre.",
    "A 4 kWh battery on an e-boda using 4 kWh per 100 km gives about 100 km of range.",
    "Range (km) = battery kWh ÷ kWh per km.",
    "Ask a boda rider how many km they ride a day. Would a 100 km battery be enough?",
    ["A 2 kWh battery, using 4 kWh per 100 km, gives a range of…", ["25 km", "50 km", "100 km", "200 km"], 1, "2 ÷ 0.04 = 50 km."])
]),
C("energy", "Oil, Gas and Petroleum Fundamentals", "fa-oil-well", [
  L("Where oil and gas come from",
    "Oil and gas formed over millions of years from tiny sea and lake organisms buried under mud. Heat and pressure turned them into hydrocarbons, which collect in porous rock (like a sponge) trapped under a tight 'cap rock'.",
    "Uganda's oil is found in the Albertine Graben, around Lake Albert.",
    "Source rock → porous reservoir rock → cap rock trap.",
    "Find the Albertine Graben on a map and list the districts it covers.",
    ["Where is oil usually stored underground?", ["In open caves", "In porous rock under a cap rock", "In volcanoes", "In rivers"], 1, "Oil fills the pores of reservoir rock."]),
  L("From crude oil to fuels",
    "A refinery heats crude oil and separates it by boiling point (fractional distillation) into LPG, petrol, jet fuel/kerosene, diesel, heavy fuel oil and bitumen for roads. The industry has three parts: upstream (find & produce), midstream (transport) and downstream (refine & sell).",
    "The bitumen on a tarmac road and the LPG in a gas cylinder can come from the same barrel of crude.",
    "Refining separates crude by boiling point.",
    "List 5 products in your home that come from petroleum (hint: plastics count).",
    ["How does a refinery separate crude oil?", ["By colour", "By boiling point", "By magnet", "By weight only"], 1, "Fractional distillation uses boiling points."])
]),
C("energy", "Hydrogen and Future Fuels", "fa-flask", [
  L("What is hydrogen fuel?",
    "Hydrogen is the lightest element. Electrolysis uses electricity to split water into hydrogen and oxygen. Hydrogen can then be burned or used in a fuel cell — and the only exhaust is water. 'Green' hydrogen uses renewable electricity; 'grey' hydrogen comes from natural gas.",
    "Green hydrogen can be turned into ammonia — the base of nitrogen fertiliser.",
    "Water + renewable electricity → green hydrogen.",
    "Search for 'electrolysis experiment with a 9 V battery' and explain what bubbles form at each wire.",
    ["Green hydrogen is made using…", ["Coal", "Natural gas", "Renewable electricity", "Petrol"], 2, "That's what makes it 'green'."]),
  L("Hydrogen's big challenges",
    "Hydrogen is very light and must be compressed or cooled to store, it leaks easily, and turning electricity into hydrogen and back loses more than half the energy. So it is best used where batteries can't do the job.",
    "Fertiliser factories, steel making and ships are good uses; small cars usually do better with batteries.",
    "Use hydrogen where direct electricity can't do the job.",
    "List 3 uses where hydrogen makes sense and 3 where batteries are better.",
    ["Which is a strong use for green hydrogen?", ["Charging phones", "Making fertiliser", "Lighting a room", "Powering a radio"], 1, "Ammonia fertiliser needs hydrogen."])
]),
C("energy", "Nuclear and Geothermal Energy", "fa-atom", [
  L("Nuclear fission",
    "In a nuclear reactor, uranium atoms are split (fission), releasing a lot of heat. The heat makes steam, which spins a turbine and generator. It emits no CO₂ while running, but needs strict safety and careful waste management.",
    "Uganda has announced plans for its first nuclear power plant, at Buyende.",
    "Split atoms → heat → steam → turbine → electricity.",
    "Draw the path from uranium fuel to the electricity in a socket.",
    ["In a nuclear plant, what spins the turbine?", ["Wind", "Steam", "Oil", "Batteries"], 1, "Fission heat boils water into steam."]),
  L("Geothermal energy",
    "Geothermal energy is heat from inside the Earth. Wells bring up hot water and steam to drive turbines or to heat greenhouses and dryers. It works day and night.",
    "Kenya gets over 40% of its electricity from geothermal in the Rift Valley; Uganda is exploring sites such as Kibiro, Buranga and Katwe.",
    "Earth's heat → steam → turbine — 24 hours a day.",
    "Find hot springs on a map of Uganda. Which are along the Rift Valley?",
    ["Why is geothermal useful for the grid?", ["Only works at noon", "Works day and night", "Needs no wells", "Needs fuel deliveries"], 1, "Earth's heat doesn't stop at night."])
]),
C("energy", "Smart Grids", "fa-tower-broadcast", [
  L("What makes a grid 'smart'?",
    "A smart grid adds sensors, smart meters, communication and automation so power and data flow both ways. It can spot faults, balance supply and demand, and connect rooftop solar and batteries.",
    "Prepaid smart meters let customers top up by mobile money and let the utility see outages faster.",
    "Smart grid = electricity network + data + automation.",
    "Look at a prepaid meter. What information does it show you?",
    ["What does a smart meter add?", ["More voltage", "Two-way data", "Free power", "DC output"], 1, "Smart meters send and receive data."]),
  L("Balancing supply and demand",
    "Power supply must match demand every second. If demand is higher than supply, the grid frequency drops; operators respond with reserve power, storage, or by asking big users to reduce load.",
    "In the evening peak, lights and cooking switch on together — the grid must ramp up generation.",
    "Supply = demand, every second.",
    "Read your meter hourly in the evening. When is your home's peak?",
    ["If demand is greater than supply, grid frequency…", ["Rises", "Falls", "Stays the same", "Becomes DC"], 1, "Generators slow down slightly, so frequency drops."])
]),
C("energy", "Energy Modelling with HOMER and EnergyPLAN", "fa-chart-line", [
  L("Why model before you build",
    "Energy models simulate every hour of a year (8,760 hours) to test which mix of solar, batteries, generators and grid meets demand at the lowest cost. HOMER is used for sites and mini-grids; EnergyPLAN for national energy systems.",
    "A model can show that adding a battery cuts a mini-grid's diesel use by 80% — before anything is bought.",
    "Simulate first, spend later.",
    "Write down the 3 things you would need to model a school's energy: load, resource, costs.",
    ["How many hours are in a (non-leap) year?", ["365", "8,760", "1,000", "24,000"], 1, "365 × 24 = 8,760."]),
  L("Levelised cost of energy (LCOE)",
    "LCOE is the total lifetime cost of a system divided by the total energy it produces. It lets you compare a cheap-to-buy diesel generator with a cheap-to-run solar system fairly.",
    "A generator may cost little upfront but much more per kWh over 10 years because of fuel.",
    "LCOE = lifetime cost ÷ lifetime kWh.",
    "If a system costs 10,000 over its life and makes 50,000 kWh, what is its LCOE?",
    ["LCOE is…", ["Purchase price only", "Lifetime cost ÷ lifetime energy", "Fuel price per litre", "Monthly bill"], 1, "It spreads all costs over all energy produced."])
]),
C("energy", "Energy Policy, Economics and Carbon Markets", "fa-scale-balanced", [
  L("How electricity tariffs work",
    "A tariff is the price rule for electricity: price per kWh, sometimes a fixed monthly charge, and different rates for homes, businesses and industry. In Uganda, the Electricity Regulatory Authority (ERA) approves tariffs.",
    "Many countries give a cheaper 'lifeline' rate for the first few units to help low-income homes.",
    "Bill = units used (kWh) × price per kWh (+ any fixed charges and taxes).",
    "Look at a recent token receipt or bill and find the price per unit.",
    ["Your bill mainly depends on…", ["Number of sockets", "kWh used × price per kWh", "Size of your house", "Number of bulbs owned"], 1, "You pay for energy used."]),
  L("Carbon credits explained",
    "One carbon credit represents one tonne of carbon dioxide (or equivalent) kept out of, or removed from, the air. Projects like clean cookstoves can sell credits — but only if savings are real, measured, verified and would not have happened anyway.",
    "A cookstove project measures how much less wood families burn and earns credits for the avoided emissions.",
    "1 credit = 1 tonne CO₂e avoided or removed — and it must be verified.",
    "Research one carbon project in East Africa and find out who verifies it.",
    ["One carbon credit equals…", ["1 kg of CO₂", "1 tonne of CO₂e", "1 tree", "1 kWh"], 1, "The standard unit is one tonne CO₂-equivalent."])
]),
C("energy", "Sustainable Energy and Climate Change", "fa-earth-africa", [
  L("The greenhouse effect",
    "Gases like carbon dioxide and methane trap heat in the atmosphere, like a blanket. Burning fossil fuels and cutting forests add more of these gases, so the Earth warms. It is already more than 1°C warmer than before industrialisation.",
    "Longer droughts and heavier floods are expected in many parts of East Africa as the climate warms.",
    "More greenhouse gases → more heat trapped → warmer climate.",
    "Ask an older relative how rain seasons have changed in their lifetime.",
    ["Which activity adds CO₂ to the air?", ["Planting trees", "Burning petrol", "Solar power", "Walking"], 1, "Burning fossil fuels releases CO₂."]),
  L("Mitigation and adaptation",
    "Mitigation means cutting emissions (clean energy, efficiency, protecting forests). Adaptation means coping with changes that are already happening (drought-tolerant crops, solar irrigation, flood planning). We need both.",
    "Solar irrigation does both: no diesel emissions, and crops survive dry spells.",
    "Mitigate = cut the cause. Adapt = cope with the effects.",
    "List 2 mitigation and 2 adaptation actions your school or community could take.",
    ["Planting drought-tolerant crops is an example of…", ["Mitigation", "Adaptation", "Neither", "Fossil fuel use"], 1, "It helps people cope with climate impacts."])
]),
C("energy", "Biomass, Hydropower, Wind and Geothermal Energy", "fa-water", [
  L("Hydropower: water + height = power",
    "Hydropower uses falling water to turn a turbine. The power depends on the flow of water and the height it falls (the 'head').",
    "Uganda's large hydro stations include Karuma (600 MW), Bujagali (250 MW) and Isimba (183 MW) on the Nile.",
    "Power (kW) ≈ 9.81 × flow (m³/s) × head (m) × efficiency.",
    "Calculate the power from 0.1 m³/s falling 20 m at 70% efficiency.",
    ["Hydropower depends mainly on…", ["Sunlight and wind", "Water flow and head", "Battery size", "Temperature"], 1, "More flow and more height = more power."]),
  L("Wind power and the cube rule",
    "The power in wind grows with the CUBE of the wind speed. If the wind speed doubles, the power available increases 8 times. That's why turbines are placed on tall towers in windy, open places.",
    "A site with 6 m/s wind has about 1.7 times the power of a site with 5 m/s (6³ ÷ 5³ ≈ 1.73).",
    "Double the wind speed → 8 × the power.",
    "Use a phone app or anemometer to compare wind on open ground and between buildings.",
    ["If wind speed doubles, wind power becomes…", ["2 times", "4 times", "8 times", "The same"], 2, "2³ = 8."])
]),

/* ===================== AI & TECHNOLOGY ===================== */
C("ai", "Introduction to Artificial Intelligence", "fa-brain", [
  L("What is AI?",
    "Artificial intelligence is when computers do tasks that normally need human intelligence — recognising faces, understanding language, translating, or making predictions. It isn't magic: it finds patterns in data.",
    "Face unlock on a phone, spam filters in email and Google Translate all use AI.",
    "AI = computers learning patterns from data to make decisions or predictions.",
    "List 5 ways you already use AI in a normal day.",
    ["Which of these uses AI?", ["A light switch", "An email spam filter", "A ruler", "A paper notebook"], 1, "Spam filters learn patterns of spam."]),
  L("Data → patterns → predictions",
    "AI systems learn from examples. The more good, varied and correct examples they see, the better they get. Bad or one-sided data gives bad results — 'garbage in, garbage out'.",
    "An AI trained only on photos of maize from one district may fail on maize in another region.",
    "Better data = better AI.",
    "Think of an AI that recognises bananas. What examples would you collect to train it well?",
    ["'Garbage in, garbage out' means…", ["AI cleans data", "Poor data gives poor results", "AI deletes files", "Data is never needed"], 1, "An AI is only as good as its data."]),
  L("Using AI responsibly",
    "AI can be confidently wrong (this is called 'hallucination'), can repeat unfair bias from its data, and can expose private information. Always check important facts, never paste passwords or private data, and be honest about when you used AI.",
    "A student copied an AI answer with a made-up reference — the teacher caught it in seconds.",
    "Verify · protect privacy · be transparent.",
    "Ask an AI a question you already know the answer to. Did it get everything right?",
    ["What should you never paste into a public AI tool?", ["A poem", "Your passwords", "A maths question", "A recipe"], 1, "Protect private and secret information."])
]),
C("ai", "Generative AI", "fa-wand-magic-sparkles", [
  L("What 'generative' means",
    "Generative AI creates new content — text, images, audio, video or code — from a request called a prompt. Large language models (LLMs) like ChatGPT, Gemini and Claude write by predicting the next piece of text, again and again.",
    "Ask for 'a poster headline for a solar workshop' and it writes several new options in seconds.",
    "Generative AI predicts and creates — it doesn't 'look up' a single stored answer.",
    "Ask a free AI tool for 3 headlines for a school science fair. Pick the best and improve it.",
    ["Generative AI mainly…", ["Stores files", "Creates new content from prompts", "Repairs hardware", "Charges batteries"], 1, "It generates new text, images and more."]),
  L("Tokens and the context window",
    "AI models read text in small pieces called tokens (roughly ¾ of a word in English). The context window is how much text the model can consider at once — your prompt, files and its reply together.",
    "A very long report may need to be summarised in parts if it is bigger than the model's context window.",
    "Tokens = text pieces. Context window = the model's working memory.",
    "Paste a long text into an AI and ask it to summarise in 5 bullet points. Check it didn't miss key points.",
    ["A 'token' is…", ["A payment", "A small piece of text", "A password", "A type of chip"], 1, "Models process text as tokens."]),
  L("What generative AI is good — and bad — at",
    "Good at: first drafts, explanations, summaries, ideas, translations and code help. Weak at: exact facts without sources, very recent events, and calculations unless it uses a tool. Treat it as a smart assistant, not an oracle.",
    "Great for drafting a project proposal outline; risky for quoting a law or a price without checking.",
    "Draft with AI, decide with your own judgement.",
    "Ask an AI to solve 37 × 48 and then check the answer yourself.",
    ["Generative AI is weakest at…", ["Drafting emails", "Explaining concepts", "Unchecked facts and recent events", "Brainstorming"], 2, "Always verify facts."])
]),
C("ai", "ChatGPT and Prompt Engineering", "fa-keyboard", [
  L("The 4-part prompt",
    "Clear prompts give clear answers. Use four parts: Role (who the AI should act as), Task (what to do), Context (details about your situation) and Format (how you want the answer).",
    "'You are a science teacher (role). Explain photosynthesis (task) to 12-year-olds in Uganda (context) in 5 short bullet points with one local example (format).'",
    "Role · Task · Context · Format.",
    "Rewrite a one-line question you'd normally ask into a 4-part prompt and compare the answers.",
    ["Which part tells the AI how to lay out the answer?", ["Role", "Task", "Context", "Format"], 3, "Format = table, bullets, length, tone."]),
  L("Improve by iterating",
    "The first answer is rarely the best. Ask follow-ups: 'make it shorter', 'give an example', 'explain step 2', or 'ask me 3 questions first so you understand my needs'.",
    "A CV improved over 4 follow-up prompts became far stronger than the first draft.",
    "Prompt → read → refine → repeat.",
    "Ask an AI to plan a study timetable, then improve it with 3 follow-up prompts.",
    ["A good follow-up prompt is…", ["Starting a new chat every time", "'Make it shorter and add a local example'", "Typing random words", "Repeating the same prompt"], 1, "Specific feedback improves the result."]),
  L("Verify and cite",
    "Ask the AI where information comes from, then open and check the sources yourself. For school and work, cite the original sources — not just 'ChatGPT said'.",
    "Use a research tool like Perplexity to see sources, then read the original article.",
    "If you can't check it, don't use it.",
    "Ask an AI for 2 sources on solar energy in Uganda. Open them — are they real and relevant?",
    ["What should you cite in an assignment?", ["'AI told me'", "The original source you checked", "Nothing", "A random website"], 1, "Cite verified original sources."])
]),
C("ai", "AI Tools for Productivity", "fa-toolbox", [
  L("Pick the right AI tool",
    "Different tools are good at different jobs: assistants (ChatGPT, Gemini, Claude) for writing and thinking; research tools (Perplexity, Elicit) for sources; design tools (Canva) for visuals; NotebookLM for studying your own notes.",
    "A teacher uses Canva for a poster, NotebookLM to make a quiz from notes, and an assistant to draft a letter.",
    "Match the tool to the task.",
    "Open the EF AI tools directory and pick one free tool for each: writing, research, design.",
    ["Which tool type is best for finding sources?", ["Graphic design tool", "AI research/search tool", "Video editor", "Calculator"], 1, "Research tools show citations."]),
  L("Automate a boring task",
    "Look for tasks you repeat every week — summarising notes, writing similar emails, making reports. Make a reusable prompt template and save time each time.",
    "A shop owner saves 2 hours a week with a template: 'Summarise these sales and suggest 3 actions'.",
    "Repeatable task + saved prompt = time saved.",
    "Write one prompt template for a task you do every week. Use it 3 times.",
    ["Which task is best to automate with AI?", ["A one-off decision", "A repeated weekly report summary", "Signing a contract", "Choosing a password"], 1, "Repeated tasks give the most savings."])
]),
C("ai", "Introduction to Machine Learning", "fa-diagram-project", [
  L("Supervised and unsupervised learning",
    "Supervised learning learns from labelled examples (photo + 'healthy' or 'diseased'). Unsupervised learning finds groups or patterns in data with no labels.",
    "Predicting tomorrow's electricity demand from past labelled data is supervised; grouping customers by behaviour is unsupervised.",
    "Labels → supervised. No labels → unsupervised.",
    "Give 2 examples of each type from farming or business.",
    ["Training on photos labelled 'ripe' or 'unripe' is…", ["Unsupervised", "Supervised", "Not ML", "Random"], 1, "Labelled data = supervised learning."]),
  L("Training, testing and overfitting",
    "Split your data: train the model on most of it, then test on data it has never seen. If it does great on training data but badly on new data, it has 'overfitted' — memorised instead of learned.",
    "Like a student who memorises past papers but fails new questions.",
    "Always test on data the model hasn't seen.",
    "Try Google's Teachable Machine: train on 20 photos, then test with new ones.",
    ["Overfitting means the model…", ["Learns too slowly", "Memorises training data and fails on new data", "Has no data", "Is too small"], 1, "It doesn't generalise."])
]),
C("ai", "Python Programming", "fa-brands fa-python", [
  L("Your first program: print and variables",
    "Python is a beginner-friendly programming language. print() shows output; a variable stores a value with a name.",
    "name = \"Amina\"  →  print(\"Hello\", name)  shows: Hello Amina",
    "Variables store values; print() shows them.",
    "Open Google Colab (free) and print your name and age using two variables.",
    ["What does print(2 + 3) show?", ["2 + 3", "5", "23", "Error"], 1, "Python calculates 2 + 3 = 5."]),
  L("Lists and loops",
    "A list stores many values in order. A for-loop repeats code for each item — so you don't repeat yourself.",
    "for w in [10, 60, 100]:  print(w * 5, \"Wh\")  → energy for 5 hours for each bulb.",
    "Lists hold many items; loops process each one.",
    "Make a list of 5 appliance wattages and print the energy each uses in 4 hours.",
    ["What does len([3, 5, 7]) return?", ["3", "15", "7", "Error"], 0, "len counts items: 3."]),
  L("Functions: reusable code",
    "A function is a named block of code you can reuse. You give it inputs (parameters) and it returns an output.",
    "def energy(watts, hours): return watts * hours  →  energy(100, 5) gives 500.",
    "def name(inputs): … return result",
    "Write a function that converts Wh to kWh and test it with 3 numbers.",
    ["What keyword defines a function in Python?", ["func", "def", "function", "make"], 1, "Python uses def."])
]),
C("ai", "Internet of Things (IoT)", "fa-wifi", [
  L("How an IoT device works",
    "An IoT device has four parts: a sensor (measures), a controller (thinks — e.g. ESP32), a network (Wi-Fi, GSM or LoRaWAN) and a dashboard or cloud (shows and stores data).",
    "A tank sensor measures water level, the ESP32 sends it over Wi-Fi, and your phone shows '40% full'.",
    "Sense → process → send → show.",
    "Pick a problem at home or school and sketch the 4 parts of an IoT device that could help.",
    ["Which part measures temperature or water level?", ["Dashboard", "Sensor", "Router", "Battery"], 1, "Sensors measure the physical world."]),
  L("Choosing a network",
    "Wi-Fi is fast but short-range. GSM/mobile data works where there's phone signal. LoRaWAN sends small data over many kilometres using little power — great for farms.",
    "A soil-moisture sensor in a far field can send readings by LoRaWAN for years on batteries.",
    "Match range, power and data size to the network.",
    "For a farm sensor 3 km from the house, which network would you choose — and why?",
    ["Which network suits small data over long distances with low power?", ["Bluetooth", "LoRaWAN", "HDMI", "USB"], 1, "LoRaWAN is long-range, low-power."])
]),
C("ai", "Robotics and Automation", "fa-robot", [
  L("Sense → think → act",
    "Every robot follows a loop: sensors measure the world, a controller decides what to do, and actuators (motors, pumps, valves) act. Automation means the loop runs without a person.",
    "An automatic irrigation system senses dry soil, decides to water, and switches on a pump.",
    "Sense → think → act, again and again.",
    "Describe an everyday machine (e.g. a washing machine) as sense → think → act.",
    ["Which part of a robot 'acts'?", ["Sensor", "Actuator (motor)", "Camera", "Code comment"], 1, "Actuators create movement or action."]),
  L("Motors and control",
    "DC motors spin; servo motors move to a set angle; stepper motors move in exact steps. Feedback (checking the result) makes control accurate.",
    "A 3D printer uses stepper motors to place plastic exactly where it should go.",
    "Choose the motor for the motion you need.",
    "Find out which motor a robot arm in a video uses and why.",
    ["Which motor moves to an exact angle?", ["Fan motor", "Servo motor", "Generator", "Transformer"], 1, "Servos hold a set position."])
]),
C("ai", "AI for Agriculture", "fa-seedling", [
  L("Spotting crop disease from photos",
    "Image AI can learn what healthy and diseased leaves look like from thousands of labelled photos, then check a new photo in seconds — helping farmers act early.",
    "Phone apps can flag cassava and maize diseases from a leaf photo for a farmer to confirm with an expert.",
    "Good local photos + expert labels = useful farm AI.",
    "Take 10 photos of healthy and 10 of damaged leaves. How would you label them?",
    ["What makes a crop-disease AI accurate locally?", ["Only internet photos", "Labelled photos from local farms", "Bigger phone screens", "Faster internet"], 1, "Local data matches local conditions."]),
  L("Weather, yields and advice by SMS",
    "AI models combine weather forecasts, soil and past yields to suggest planting dates and inputs. Advice can reach farmers by SMS, voice or chat in local languages.",
    "A farmer gets an SMS: 'Rain expected in 3 days — good time to plant beans.'",
    "Data → prediction → simple message farmers can use.",
    "Write 3 short SMS tips (under 160 characters) for farmers in your area.",
    ["Why send farm advice in local languages?", ["It's cheaper to print", "More farmers understand and use it", "AI requires it", "SMS needs it"], 1, "Advice only helps if it's understood."])
]),
C("ai", "AI for Business", "fa-briefcase", [
  L("AI for customer service",
    "Chatbots can answer common questions instantly at any hour, while humans handle complex or sensitive cases. The key is accurate answers from the business's own information.",
    "A clinic chatbot answers opening hours and prices, and hands booking issues to staff.",
    "Bots for common questions, humans for complex ones.",
    "List the 10 questions customers ask a local business most often.",
    ["What should a business chatbot do with a complex complaint?", ["Ignore it", "Hand it to a human", "Delete it", "Reply with a joke"], 1, "Escalate to a person."]),
  L("Simple sales forecasting",
    "Looking at past sales by week and season helps predict what to stock next. Start simple: averages and trends in a spreadsheet, then try AI tools.",
    "A shop sees school-term weeks sell twice as many exercise books and stocks up in advance.",
    "Past patterns → better stock decisions.",
    "Record a small shop's sales for 4 weeks and find the best-selling day.",
    ["Forecasting helps a shop to…", ["Avoid running out or overstocking", "Pay higher taxes", "Close earlier", "Hire fewer customers"], 0, "Better planning of stock."])
]),
C("ai", "AI for Education and Research", "fa-graduation-cap", [
  L("Study smarter with AI",
    "Use AI as a tutor: ask it to explain simply, give examples, quiz you, or check your reasoning. Learning happens when YOU do the thinking — AI should support it, not replace it.",
    "'Quiz me with 5 questions on Ohm's law, one at a time, and explain my mistakes.'",
    "Ask AI to teach and test you — not to do the work for you.",
    "Ask an AI to quiz you on a topic you're studying. Score yourself.",
    ["The best way to learn with AI is to…", ["Copy its answers", "Ask it to quiz and explain", "Avoid thinking", "Let it sit exams"], 1, "Active practice builds understanding."]),
  L("Research with AI — honestly",
    "AI can help find papers, summarise and organise notes, but you must read sources, check facts and follow your institution's rules on AI use. Academic integrity matters.",
    "Elicit can list relevant studies; you still read and cite the papers yourself.",
    "AI assists research; it doesn't replace reading or honesty.",
    "Find your school's or university's policy on using AI in assignments.",
    ["Which is honest use of AI in research?", ["Submitting AI text as your own", "Using AI to find papers, then reading and citing them", "Inventing references", "Hiding AI use when rules require disclosure"], 1, "Use AI as a helper and follow the rules."])
]),

/* ===================== SCIENCE & ENGINEERING ===================== */
C("science", "Basic Electrical Engineering", "fa-plug", [
  L("Voltage, current and resistance",
    "Voltage (V) is the push. Current (I, in amps) is the flow of charge. Resistance (R, in ohms Ω) slows the flow. Think of water: pressure, flow and a narrow pipe.",
    "A torch battery gives 1.5 V of push; the bulb's resistance sets how much current flows.",
    "Voltage pushes · current flows · resistance resists.",
    "Look at 3 battery labels and write down their voltages.",
    ["Current is measured in…", ["Volts", "Amps", "Ohms", "Watts"], 1, "Amperes (amps) measure current."]),
  L("Ohm's law and power",
    "Ohm's law links the three: V = I × R. Power — how fast energy is used — is P = V × I.",
    "A 2,000 W kettle on 240 V draws 2,000 ÷ 240 ≈ 8.3 A — so its cable and socket must handle that.",
    "V = I × R and P = V × I.",
    "Use the Ohm's law calculator on the Science page to check: 12 V across 6 Ω.",
    ["12 V across 6 Ω gives a current of…", ["72 A", "2 A", "0.5 A", "18 A"], 1, "I = V ÷ R = 12 ÷ 6 = 2 A."]),
  L("Electrical safety",
    "Electricity can kill. Circuit breakers switch off on overload; an RCD switches off if current leaks to earth (like through a person); earthing gives fault current a safe path. Never work on live circuits.",
    "An RCD can trip in a fraction of a second when someone touches a faulty appliance.",
    "Switch off · test it's dead · then work.",
    "Find your home's breaker board. Is there an RCD (with a test button)?",
    ["What does an RCD protect against?", ["High bills", "Earth leakage shocks", "Low voltage", "Sun damage"], 1, "It trips when current leaks to earth."])
]),
C("science", "Introduction to Electronics", "fa-microchip", [
  L("Meet the components",
    "Resistors limit current. Capacitors store small amounts of charge. Diodes let current flow one way. LEDs are diodes that light up. Transistors act as electronic switches or amplifiers.",
    "A phone charger contains all of these working together.",
    "R limits · C stores · diode one-way · transistor switches.",
    "Open an old broken gadget (unplugged!) and identify 3 components.",
    ["Which component lets current flow only one way?", ["Resistor", "Diode", "Capacitor", "Wire"], 1, "That's what a diode does."]),
  L("Series and parallel",
    "In series, parts are in one line — the same current flows through all, and if one breaks, all stop. In parallel, each has its own path — the same voltage across each, and others keep working if one fails.",
    "House sockets are wired in parallel so each appliance gets full voltage.",
    "Series = one path. Parallel = many paths.",
    "Draw 2 bulbs in series and 2 in parallel. Which pair stays lit if one bulb breaks?",
    ["Home sockets are wired in…", ["Series", "Parallel", "Neither", "Randomly"], 1, "Parallel gives each the full voltage."]),
  L("Using a multimeter",
    "A multimeter measures voltage (across a part), current (in series with the circuit) and resistance (with power off). Start on the highest range and move down.",
    "Checking a battery: set to DC volts, red probe on +, black on −.",
    "Volts across · amps in series · ohms with power off.",
    "Measure the voltage of an AA battery. Is it above 1.4 V (fresh) or lower (used)?",
    ["To measure resistance, the circuit should be…", ["Switched on", "Switched off", "Connected to mains", "Wet"], 1, "Always measure resistance with power off."])
]),
C("science", "Computer Science Fundamentals", "fa-laptop-code", [
  L("Binary: how computers count",
    "Computers store everything — numbers, text, photos — as 0s and 1s (bits). 8 bits make a byte. Each place in binary is worth double the one before: 1, 2, 4, 8, 16…",
    "Binary 101 = 4 + 0 + 1 = 5.",
    "1 byte = 8 bits. Binary places: 1, 2, 4, 8, 16, 32…",
    "Write the numbers 1 to 8 in binary.",
    ["What is binary 110 in normal numbers?", ["3", "6", "110", "12"], 1, "4 + 2 + 0 = 6."]),
  L("Hardware and software",
    "Hardware is the physical parts: CPU (the brain), RAM (short-term memory), storage (long-term memory), screen, keyboard. Software is the instructions: the operating system and apps.",
    "Opening an app loads it from storage into RAM, and the CPU runs it.",
    "CPU thinks · RAM remembers for now · storage keeps forever.",
    "Find your phone or computer's CPU, RAM and storage in its settings.",
    ["Which part loses its contents when power is off?", ["Storage (SSD)", "RAM", "USB stick", "SD card"], 1, "RAM is temporary memory."])
]),
C("science", "Programming Fundamentals", "fa-code", [
  L("What is an algorithm?",
    "An algorithm is a clear, step-by-step set of instructions to solve a problem. Every program is an algorithm written in a language a computer understands.",
    "A recipe for chapati is an algorithm: measure, mix, knead, roll, cook.",
    "Clear steps, in the right order, that always finish.",
    "Write an algorithm for making tea in 8 steps. Ask a friend to follow it exactly.",
    ["An algorithm is…", ["A type of computer", "Step-by-step instructions", "A virus", "A screen"], 1, "Algorithms are precise instructions."]),
  L("Decisions with if / else",
    "Programs make decisions with conditions: IF something is true, do one thing; ELSE do another.",
    "if battery < 20: print(\"Charge now\") else: print(\"OK\")",
    "if → condition true · else → otherwise.",
    "Write if/else rules for a traffic light (red, amber, green).",
    ["If temperature = 30 and the rule is 'if temp > 25: fan on', the fan is…", ["On", "Off", "Broken", "Unknown"], 0, "30 > 25, so the condition is true."]),
  L("Debugging: finding and fixing errors",
    "Bugs are mistakes in code. Read the error message, check one small part at a time, print values to see what is happening, and change one thing at a time.",
    "A missing bracket or a misspelt variable name causes many beginner errors.",
    "Read the error · test small parts · change one thing at a time.",
    "Find the bug: prnt(\"Hello\")",
    ["What is the best first step when code fails?", ["Delete everything", "Read the error message", "Restart the computer", "Give up"], 1, "Error messages point to the problem."])
]),
C("science", "Applied Mathematics and Physics", "fa-square-root-variable", [
  L("Units and the SI system",
    "Scientists use SI units so everyone measures the same way: metre (length), kilogram (mass), second (time), ampere (current), kelvin (temperature). Prefixes scale them: kilo = 1,000; milli = 1/1,000.",
    "5 km = 5,000 m; 250 mA = 0.25 A.",
    "Always write the unit — a number without a unit is meaningless.",
    "Convert: 2.5 kW to W, 750 g to kg, 90 minutes to hours.",
    ["How many metres are in 3 km?", ["30", "300", "3,000", "0.003"], 2, "kilo = 1,000."]),
  L("Newton's second law: F = m × a",
    "A force makes a mass accelerate. Force (newtons) = mass (kg) × acceleration (m/s²). Heavier objects need more force to speed up at the same rate.",
    "A loaded boda needs more force (and energy) to accelerate than an empty one.",
    "F = m × a.",
    "Push an empty and a full bucket with the same effort. Which speeds up more?",
    ["What force accelerates 10 kg at 2 m/s²?", ["5 N", "12 N", "20 N", "8 N"], 2, "10 × 2 = 20 N."])
]),
C("science", "Data Science and Analytics", "fa-chart-simple", [
  L("Mean, median and mode",
    "The mean is the average (add all, divide by how many). The median is the middle value when sorted. The mode is the most common value. The median is better when there are extreme values.",
    "Incomes 2, 3, 3, 4, 40: mean = 10.4, but median = 3 — closer to most people's reality.",
    "Mean = average · median = middle · mode = most common.",
    "Record your daily phone screen time for a week and find all three.",
    ["What is the median of 1, 3, 9?", ["3", "4.3", "9", "1"], 0, "3 is the middle value."]),
  L("Charts that tell the truth",
    "Use bar charts to compare categories, line charts for change over time, and avoid tricks like a y-axis that doesn't start at zero for bars. Every chart needs a title, labels and units.",
    "A line chart of monthly rainfall shows the rainy seasons clearly.",
    "Right chart · clear labels · honest scale.",
    "Make a bar chart in a spreadsheet of 5 crops and their prices.",
    ["Best chart for change over time?", ["Pie chart", "Line chart", "Table only", "No chart"], 1, "Lines show trends over time."])
]),
C("science", "Engineering Design and Innovation", "fa-compass-drafting", [
  L("The engineering design process",
    "Engineers solve problems in a loop: define the problem → research → brainstorm ideas → choose one → build a prototype → test → improve. You go round the loop until it works well.",
    "A water filter design improved over 4 prototypes as testing showed what worked.",
    "Define · imagine · build · test · improve.",
    "Choose a small problem at school and write down step 1: who has it and why it matters.",
    ["What comes right after building a prototype?", ["Selling it", "Testing it", "Forgetting it", "Painting it"], 1, "Testing shows what to improve."]),
  L("Requirements and constraints",
    "Requirements say what the solution must do (e.g. 'store 50 litres'). Constraints are limits you must respect: budget, materials, time, safety, local skills.",
    "A clinic fridge must keep 2–8 °C (requirement) and cost under a set budget (constraint).",
    "Must do (requirements) + must respect (constraints).",
    "Write 3 requirements and 3 constraints for a school bag rack.",
    ["'Must cost less than 100,000' is a…", ["Requirement", "Constraint", "Prototype", "Test"], 1, "It's a limit you must work within."])
]),
C("science", "Mechanical Engineering and 3D Printing", "fa-gears", [
  L("Levers and mechanical advantage",
    "A lever lets a small force move a big load. The longer the effort arm compared with the load arm, the less force you need — that's mechanical advantage.",
    "A wheelbarrow and a bottle opener are levers.",
    "Mechanical advantage = effort arm ÷ load arm.",
    "Use a ruler and a pencil as a lever to lift a book. Move the pivot and feel the difference.",
    ["A longer effort arm means you need…", ["More force", "Less force", "No change", "Electricity"], 1, "Longer arm → more leverage."]),
  L("From CAD to 3D print",
    "CAD (computer-aided design) software like Tinkercad lets you draw a part in 3D. A slicer cuts it into thin layers, and the 3D printer builds it layer by layer.",
    "A broken radio knob can be measured, modelled and printed in an afternoon.",
    "Design (CAD) → slice → print → test.",
    "Create a free Tinkercad account and model a simple name tag.",
    ["A 3D printer builds objects…", ["By carving wood", "Layer by layer", "With paint", "By melting rocks"], 1, "Additive manufacturing adds layers."])
]),
C("science", "Civil and Structural Engineering", "fa-building", [
  L("Loads and forces in structures",
    "Structures carry dead loads (their own weight) and live loads (people, furniture, water, wind). Parts are either squeezed (compression) or pulled (tension). Good design keeps forces flowing safely to the ground.",
    "A water tank stand must carry the tank's weight — 1,000 litres of water weighs about 1 tonne.",
    "Compression squeezes · tension pulls · loads go to the foundation.",
    "Build a bridge from paper and test how many coins it holds.",
    ["1,000 litres of water weighs about…", ["10 kg", "100 kg", "1,000 kg", "10,000 kg"], 2, "1 litre of water ≈ 1 kg."]),
  L("Concrete basics",
    "Concrete is cement + sand + stones (aggregate) + water. Too much water makes it weak. Concrete needs 'curing' — kept damp for days — to reach strength. Steel bars (rebar) carry tension, which concrete is weak at.",
    "Builders spray new slabs with water for about a week so they cure properly.",
    "Right mix · little extra water · cure it damp · steel for tension.",
    "Find out the mix ratio used on a local building site.",
    ["Concrete is weakest in…", ["Compression", "Tension", "Weight", "Colour"], 1, "That's why steel reinforcement is added."])
]),
C("science", "Materials Science", "fa-cubes", [
  L("Properties of materials",
    "Strength (how much load before breaking), stiffness (how much it bends), hardness (resists scratches), toughness (absorbs impact) and density (how heavy for its size). Engineers pick materials by the properties they need.",
    "Glass is hard but not tough; rubber is tough but not stiff.",
    "Choose the material by the property you need most.",
    "Test 4 materials (paper, plastic, wood, metal) for bending and scratching. Rank them.",
    ["A material that absorbs impact without breaking is…", ["Brittle", "Tough", "Transparent", "Dense"], 1, "Toughness = absorbing energy."]),
  L("The four material families",
    "Metals (strong, conduct electricity), polymers/plastics (light, easy to shape), ceramics (hard, heat-resistant, brittle) and composites (mixes like fibreglass or reinforced concrete that combine strengths).",
    "A bicycle frame (metal), water tank (polymer), cooking pot (ceramic or metal), boat hull (composite).",
    "Metals · polymers · ceramics · composites.",
    "List 8 objects at home and put each in a material family.",
    ["Reinforced concrete is a…", ["Metal", "Polymer", "Composite", "Pure ceramic"], 2, "It combines concrete and steel."])
]),
C("science", "Biomedical Engineering and Health Technology", "fa-heart-pulse", [
  L("How medical devices measure the body",
    "Devices turn body signals into numbers. A pulse oximeter shines red and infrared light through a finger to estimate oxygen; a digital thermometer uses a sensor whose resistance changes with temperature.",
    "Pulse oximeters became vital tools in clinics during COVID-19.",
    "Sensor + signal processing = medical measurement.",
    "Measure your pulse by hand for 15 seconds and multiply by 4. Compare with a device if available.",
    ["A pulse oximeter uses…", ["Sound", "Light through the finger", "Magnets", "X-rays"], 1, "Red and infrared light absorption."]),
  L("Safety and ethics in health tech",
    "Medical devices must be safe, accurate and tested before use on patients, and health data is private. Regulators approve devices, and patients must give informed consent.",
    "A health app must protect records so only authorised staff can see them.",
    "Test · approve · protect privacy · get consent.",
    "List 3 ways a clinic records app should protect patient data.",
    ["Before testing a device on people, you need…", ["Nothing", "Informed consent and approval", "A logo", "A website"], 1, "Ethics and safety come first."])
]),
C("science", "Biotechnology and Genetics", "fa-dna", [
  L("DNA: the code of life",
    "DNA is a long molecule in every cell that carries instructions using 4 letters (A, T, C, G). Genes are sections of DNA that tell the cell how to make proteins, which build and run the body.",
    "Sickle cell disease is caused by a change in one letter of the gene for haemoglobin.",
    "DNA → genes → proteins → traits.",
    "Extract DNA from a banana with salt, soap and cold spirit (search 'banana DNA extraction').",
    ["How many letters does the DNA code use?", ["2", "4", "10", "26"], 1, "A, T, C and G."]),
  L("What CRISPR does",
    "CRISPR is a tool that can find a specific spot in DNA and cut or change it — like 'find and replace' for genes. In 2023, the first CRISPR therapy was approved to treat sickle cell disease.",
    "Scientists also use gene editing to develop crops that resist disease or drought.",
    "CRISPR = precise gene editing.",
    "Read about Casgevy and list one benefit and one challenge (hint: cost).",
    ["CRISPR is best described as…", ["A vaccine", "A gene-editing tool", "A microscope", "A fertiliser"], 1, "It edits DNA precisely."])
]),
C("science", "Space Science and Satellite Data (GIS)", "fa-satellite", [
  L("How satellites see Earth",
    "Earth-observation satellites carry cameras and sensors that capture visible and invisible light (like infrared). Many orbit a few hundred kilometres up and pass over the same place every few days.",
    "Europe's Sentinel-2 satellites image every place on Earth about every 5 days — free to use.",
    "Orbit + sensors + free data = a view of our land from above.",
    "Open the free Copernicus Browser and find your district.",
    ["Which light can satellites see that our eyes can't?", ["Red", "Infrared", "Green", "Blue"], 1, "Infrared shows plant health."]),
  L("GIS layers and NDVI",
    "GIS (geographic information systems) stacks map layers — roads, rivers, farms, schools — to find patterns. NDVI is a satellite index that shows plant health: healthy vegetation reflects lots of near-infrared light.",
    "Comparing NDVI maps from two years can show forest loss.",
    "Layers reveal patterns. NDVI = plant health.",
    "In QGIS or Google Earth, add 2 layers (e.g. roads and schools) for your area.",
    ["NDVI is used to measure…", ["Rainfall", "Plant health", "Population", "Road length"], 1, "It's a vegetation index."])
]),
C("science", "Telecommunications and Networks", "fa-tower-cell", [
  L("How your phone connects",
    "Your phone sends and receives radio waves to the nearest cell tower. Towers connect through fibre-optic cables or microwave links to the network and the internet.",
    "Signal is weaker far from towers or inside thick-walled buildings.",
    "Phone ↔ radio waves ↔ tower ↔ fibre ↔ internet.",
    "Check your phone's signal bars in 3 places. Where is it strongest?",
    ["What carries internet data as pulses of light?", ["Copper wire", "Fibre-optic cable", "Radio only", "Batteries"], 1, "Fibre uses light."]),
  L("Internet basics: IP, packets and bandwidth",
    "Every device online has an IP address. Data is split into small packets that travel separately and are put back together. Bandwidth (Mbps) is how much data per second your connection can carry.",
    "A 10 Mbps connection downloads a 100 MB file in about 80 seconds (100 × 8 ÷ 10).",
    "Time (s) = MB × 8 ÷ Mbps.",
    "Run a free speed test and calculate how long a 500 MB video would take.",
    ["Why multiply MB by 8 to find download time?", ["For tax", "1 byte = 8 bits", "Random rule", "To add errors"], 1, "Speeds are in bits, files in bytes."])
]),
C("science", "Environmental and Water Engineering", "fa-faucet-drip", [
  L("Making water safe",
    "Water treatment usually follows: let dirt settle (sedimentation), filter it (sand, cloth or ceramic), then disinfect it (boiling, chlorine or sunlight — SODIS) to kill germs.",
    "Leaving clear water in a clear bottle in full sun for about 6 hours (SODIS) can kill many germs.",
    "Settle → filter → disinfect.",
    "Make a simple sand-and-gravel filter in a cut bottle. Compare cloudy water before and after (don't drink it!).",
    ["Which step kills germs?", ["Settling", "Filtering only", "Disinfecting", "Pouring"], 2, "Disinfection kills pathogens."]),
  L("Waste and recycling",
    "Reduce first, then reuse, then recycle. Organic waste can become compost or biogas; plastics can be recycled into new products; landfills should be lined to protect groundwater.",
    "Some groups in Uganda turn plastic waste into paving tiles and poles.",
    "Reduce · reuse · recycle — in that order.",
    "Weigh your household rubbish for a week, split into organic, plastic and other.",
    ["Which is the best first choice?", ["Recycle", "Reduce", "Burn", "Bury"], 1, "Not creating waste is best."])
]),
C("science", "Scientific Research and Problem Solving", "fa-magnifying-glass", [
  L("The scientific method",
    "Ask a question → form a hypothesis (a testable guess) → test it with an experiment → collect data → draw a conclusion → share and repeat.",
    "'Does mulch keep soil wetter?' — test mulched and bare plots and measure moisture.",
    "Question · hypothesis · experiment · data · conclusion.",
    "Write a testable hypothesis about something in your garden or kitchen.",
    ["A hypothesis is…", ["A final answer", "A testable prediction", "A chart", "A conclusion"], 1, "It must be testable."]),
  L("Fair tests and variables",
    "In a fair test, you change only ONE thing (the independent variable), measure the result (the dependent variable), and keep everything else the same (controlled variables).",
    "Testing fertiliser: same seeds, soil, water and sunlight — only the fertiliser changes.",
    "Change one thing · measure one thing · keep the rest the same.",
    "Plan a fair test: does salt make water boil faster?",
    ["In a fair test, how many things do you change?", ["All of them", "One", "None", "Three"], 1, "Only the independent variable."])
]),
C("science", "Introduction to Web Development", "fa-globe", [
  L("HTML, CSS and JavaScript",
    "HTML gives a web page its structure (headings, paragraphs, images). CSS styles it (colours, layout, fonts). JavaScript adds behaviour (buttons, forms, calculators).",
    "This page's calculators use JavaScript; its layout uses CSS; its headings use HTML.",
    "HTML = structure · CSS = style · JS = behaviour.",
    "Make a file called index.html with a heading and a paragraph and open it in your browser.",
    ["Which language styles colours and layout?", ["HTML", "CSS", "Python", "SQL"], 1, "CSS handles presentation."]),
  L("Publish your first website",
    "A website is just files on a computer connected to the internet (a server). Free hosting like GitHub Pages can publish simple sites. Always test on a phone — most visitors use one.",
    "A student portfolio site can be published free in under an hour.",
    "Build → test on phone → publish → share.",
    "Follow a free GitHub Pages tutorial to publish a one-page site about yourself.",
    ["Why test a website on a phone?", ["Phones are slower to buy", "Most visitors use phones", "It's required by law", "Phones don't need HTML"], 1, "Mobile users are the majority."])
])
];

/* ---------- Renderer ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const slug = window.EF_topicSlug || ((t) => t.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""));
const S = window.EF_STARTER;
S.forEach((c) => { c.id = slug(c.topic); c.lessons.forEach((l, i) => { l.id = c.id + "-" + (i + 1); }); });

const KEY = "ef_starter_v1";
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
let done = load();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(done)); } catch { /* private mode */ } };
const pct = (c) => Math.round(c.lessons.filter((l) => done[l.id]).length / c.lessons.length * 100);
const DEPT = { energy: "Energy", ai: "AI & Technology", science: "Science & Engineering" };
const deptOf = (id) => (window.EF_DEPARTMENTS || []).find((d) => d.id === id) || {};
const iconCls = (ic) => (ic.includes("fa-brands") ? ic : "fa-solid " + ic);

const app = $("#starterApp");
if (!app) return;
const view = $("#starterCourse");
let dept = "all", query = "";

const total = S.reduce((n, c) => n + c.lessons.length, 0);
$$("[data-starter-count]").forEach((el) => { el.textContent = el.dataset.starterCount === "lessons" ? total : S.length; });

app.innerHTML = `<div class="st-toolbar">
    <div class="chips" role="group" aria-label="Department">${[["all", "All courses", "fa-layer-group"], ["energy", "Energy", "fa-solar-panel"], ["ai", "AI & Technology", "fa-brain"], ["science", "Science & Engineering", "fa-atom"]].map(([id, l, ic]) => `<button type="button" data-d="${id}" aria-pressed="${id === "all"}"><i class="fa-solid ${ic}"></i> ${l}</button>`).join("")}</div>
    <label class="st-search"><i class="fa-solid fa-magnifying-glass"></i><input type="search" placeholder="Search ${S.length} free courses…" aria-label="Search courses" /></label>
  </div>
  <p class="st-count" aria-live="polite"></p>
  <div class="st-grid"></div>`;
const grid = $(".st-grid", app), count = $(".st-count", app);

const drawGrid = () => {
  const q = query.toLowerCase();
  const list = S.filter((c) => (dept === "all" || c.dept === dept) && (!q || (c.topic + " " + c.lessons.map((l) => l.t).join(" ")).toLowerCase().includes(q)));
  count.textContent = `${list.length} free course${list.length === 1 ? "" : "s"} · ${list.reduce((n, c) => n + c.lessons.length, 0)} lessons`;
  grid.innerHTML = list.map((c) => {
    const p = pct(c);
    return `<a class="st-card tone-${deptOf(c.dept).tone || "navy"}" href="#c-${c.id}">
      <div class="st-top"><span class="st-ico"><i class="${iconCls(c.icon)}"></i></span><span class="st-dept">${esc(DEPT[c.dept])}</span></div>
      <h3>${esc(c.topic)}</h3>
      <small>${c.lessons.length} lessons · ~${c.lessons.length * 4} min · Zero to beginner · Free</small>
      <ol>${c.lessons.map((l) => `<li${done[l.id] ? ' class="ok"' : ""}>${esc(l.t)}</li>`).join("")}</ol>
      <span class="st-prog"><span style="width:${p}%"></span></span>
      <span class="st-go">${p === 100 ? '<i class="fa-solid fa-award"></i> Completed · certificate earned' : p ? `Continue · ${p}%` : "Start free"} <i class="fa-solid fa-arrow-right"></i></span>
    </a>`;
  }).join("") || `<p class="st-empty">No course matches “${esc(query)}”. Try another word.</p>`;
};

const certOpts = (c) => ({
  kind: "starter", courseId: c.id, course: c.topic,
  detail: `${DEPT[c.dept]}  ·  ${c.lessons.length} lessons  ·  about ${c.lessons.length * 4} minutes  ·  Zero-to-beginner level`
});
const openCert = (c) => {
  if (!window.EFCert) return;
  window.EFCert.issue(certOpts(c)).then((r) => { const b = r && $("[data-cert]", view); if (b) b.innerHTML = '<i class="fa-solid fa-award"></i> View / download your certificate'; });
};

const nextSteps = (c) => {
  const cid = (window.EF_TOPIC_COURSE || {})[c.topic];
  const full = cid && (window.EF_ONLINE_COURSES || []).find((k) => k.id === cid);
  const d = deptOf(c.dept);
  const proj = (window.EF_PROJECTS || []).find((p) => (d.projects || []).includes(p.id));
  const idx = S.indexOf(c), nxt = S.slice(idx + 1).find((k) => k.dept === c.dept) || S.find((k) => k.dept === c.dept && k !== c);
  return `<div class="st-next">
    <h3><i class="fa-solid fa-trophy"></i> Well done — you've finished “${esc(c.topic)}”!</h3>
    <p>You now know the basics — and you've earned a certificate of completion. Keep going:</p>
    <div class="st-next-links">
      <button type="button" class="btn btn-dark btn-sm" data-cert><i class="fa-solid fa-award"></i> ${window.EFCert && window.EFCert.has(certOpts(c)) ? "View / download your certificate" : "Get your certificate"}</button>
      ${nxt ? `<a class="btn btn-primary btn-sm" href="#c-${nxt.id}">Next course: ${esc(nxt.topic)} <i class="fa-solid fa-arrow-right"></i></a>` : ""}
      ${full ? `<a class="btn btn-ghost btn-sm" href="course.html?c=${cid}"><i class="fa-solid fa-graduation-cap"></i> Go deeper: full course with certificate</a>` : ""}
      ${proj ? `<a class="btn btn-ghost btn-sm" href="projects.html#${proj.id}"><i class="fa-solid fa-screwdriver-wrench"></i> Build a project: ${esc(proj.t)}</a>` : ""}
      <a class="btn btn-ghost btn-sm" href="support.html?sector=academy&amp;type=project"><i class="fa-solid fa-user-graduate"></i> Get guidance on your own project</a>
    </div></div>`;
};

const drawCourse = (c) => {
  const p = pct(c);
  view.innerHTML = `<div class="st-course">
    <a class="st-back" href="#courses"><i class="fa-solid fa-arrow-left"></i> All free courses</a>
    <div class="st-head"><span class="st-ico"><i class="${iconCls(c.icon)}"></i></span><div><p class="eyebrow">${esc(DEPT[c.dept])} · Free starter course</p><h2>${esc(c.topic)}</h2>
      <small>${c.lessons.length} lessons · about ${c.lessons.length * 4} minutes · no experience needed</small></div></div>
    <div class="st-bar"><span class="st-prog"><span style="width:${p}%"></span></span><b>${p}% complete</b></div>
    <div class="st-lessons">${c.lessons.map((l, i) => `<details class="st-lesson${done[l.id] ? " ok" : ""}" id="${l.id}"${!done[l.id] && c.lessons.findIndex((x) => !done[x.id]) === i ? " open" : ""}>
      <summary><span class="st-n">${done[l.id] ? '<i class="fa-solid fa-check"></i>' : i + 1}</span><b>${esc(l.t)}</b><em>~4 min</em></summary>
      <div class="st-body">
        <div class="st-block"><h4><i class="fa-solid fa-lightbulb"></i> The idea</h4><p>${esc(l.i)}</p></div>
        <div class="st-block"><h4><i class="fa-solid fa-earth-africa"></i> In real life</h4><p>${esc(l.e)}</p></div>
        <div class="st-block st-key"><h4><i class="fa-solid fa-thumbtack"></i> Remember</h4><p>${esc(l.k)}</p></div>
        <div class="st-block"><h4><i class="fa-solid fa-hand"></i> Try it yourself</h4><p>${esc(l.y)}</p></div>
        <div class="st-block st-quiz" data-l="${l.id}"><h4><i class="fa-solid fa-circle-question"></i> Quick check</h4><p>${esc(l.q.q)}</p>
          <div class="st-opts">${l.q.o.map((o, j) => `<button type="button" data-j="${j}">${esc(o)}</button>`).join("")}</div><p class="st-fb" aria-live="polite"></p></div>
      </div></details>`).join("")}</div>
    ${p === 100 ? nextSteps(c) : ""}
  </div>`;
  const cb = $("[data-cert]", view);
  if (cb) cb.addEventListener("click", () => openCert(c));
  $$(".st-quiz", view).forEach((box) => {
    const l = c.lessons.find((x) => x.id === box.dataset.l);
    box.addEventListener("click", (e) => {
      const b = e.target.closest("[data-j]"); if (!b) return;
      const ok = +b.dataset.j === l.q.a;
      $$("button", box).forEach((x) => x.classList.remove("right", "wrong"));
      b.classList.add(ok ? "right" : "wrong");
      $(".st-fb", box).innerHTML = ok ? `<b>Correct!</b> ${esc(l.q.why)}` : "Not quite — read “The idea” again and try another answer.";
      if (ok && !done[l.id]) {
        done[l.id] = 1; save();
        setTimeout(() => {
          drawCourse(c); const nx = c.lessons.find((x) => !done[x.id]); const el = nx ? document.getElementById(nx.id) : $(".st-next", view); if (el && el.scrollIntoView) el.scrollIntoView({ behavior: "smooth", block: "start" });
          if (!nx && window.EFCert && !window.EFCert.has(certOpts(c))) setTimeout(() => openCert(c), 700); // course finished → certificate generated automatically
        }, 900);
      }
    });
  });
};

const route = () => {
  const m = location.hash.match(/^#c-(.+)$/);
  const c = m && S.find((x) => x.id === m[1]);
  if (c) { app.hidden = true; view.hidden = false; drawCourse(c); if (view.scrollIntoView) view.scrollIntoView({ block: "start" }); }
  else { view.hidden = true; app.hidden = false; done = load(); drawGrid(); }
};
$(".chips", app).addEventListener("click", (e) => { const b = e.target.closest("[data-d]"); if (!b) return; dept = b.dataset.d; $$(".chips button", app).forEach((x) => x.setAttribute("aria-pressed", x === b)); drawGrid(); });
$(".st-search input", app).addEventListener("input", (e) => { query = e.target.value.trim(); drawGrid(); });
window.addEventListener("hashchange", route);
route();
})();
