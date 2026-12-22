/* ==========================================================
   ERIFUSION LAB (EF) — Electricity tariffs by country
   Used by "Know your electricity bill" in the Energy Design Lab.

   UPDATE THIS FILE when regulators publish new tariffs (most
   change every quarter). Prices are in local currency, before
   VAT unless `inclVat` is true.

   Per customer class (dom = home, com = business / institution,
   ind = industry & large users):
     life:   [kWh, rate]  — whole bill at this rate if monthly use ≤ kWh
     blocks: [[upTo kWh, rate], …] — charged step by step (incremental)
     cat:    true → instead, ALL units are charged at the band the
             monthly total falls in (Kenya-style categories)
     fixed:  monthly service / fixed charge
     add:    extra charges per kWh (fuel, forex, inflation pass-through)
     levy:   levies as a share of the energy charge
     vat:    VAT as a share of the bill
   usd: local currency per 1 US dollar (approximate, for comparison only)
   ========================================================== */
window.EF_TARIFFS = [
  { id: "UG", n: "Uganda", cur: "UGX", dec: 0, usd: 3650, city: "Kampala, UG",
    src: "ERA / UEDCL end-user tariffs, Q4 2026 (Oct–Dec). Domestic: first 15 kWh lifeline, 81–150 kWh cooking band.",
    dom: { blocks: [[15, 250], [80, 779.4], [150, 412.8], [Infinity, 779.4]], fixed: 3360, vat: 0.18 },
    com: { blocks: [[Infinity, 595]], fixed: 3360, vat: 0.18 },
    ind: { blocks: [[Infinity, 384]], fixed: 22400, vat: 0.18 } },
  { id: "KE", n: "Kenya", cur: "KES", dec: 2, usd: 129, city: "Nairobi, KE",
    src: "EPRA gazette, Sept 2026 (DC1 ≤30 kWh, DC2 31–100 kWh, DC3 >100 kWh) + monthly pass-through charges (~KSh 4.70/kWh, Aug 2026).",
    dom: { life: [30, 12.23], cat: true, blocks: [[100, 16.45], [Infinity, 18.57]], add: 4.8, levy: 0.05, vat: 0.16 },
    com: { blocks: [[Infinity, 19.0]], add: 4.8, levy: 0.05, vat: 0.16 },
    ind: { blocks: [[Infinity, 13.5]], add: 4.8, levy: 0.05, vat: 0.16 } },
  { id: "TZ", n: "Tanzania", cur: "TZS", dec: 0, usd: 2450, city: "Dar es Salaam, TZ",
    src: "TANESCO / EWURA order (D1 lifeline ≤75 kWh, T1 general use). Levies: EWURA 1% + REA 3%.",
    dom: { life: [75, 100], blocks: [[Infinity, 292]], fixed: 5520, levy: 0.04, vat: 0.18 },
    com: { blocks: [[Infinity, 292]], fixed: 5520, levy: 0.04, vat: 0.18 },
    ind: { blocks: [[Infinity, 195]], fixed: 14233, levy: 0.04, vat: 0.18 } },
  { id: "RW", n: "Rwanda", cur: "RWF", dec: 0, usd: 1450, city: "Kigali, RW",
    src: "RURA / REG tariffs effective 1 Oct 2025 (residential 0–20, 21–50, >50 kWh).",
    dom: { blocks: [[20, 89], [50, 310], [Infinity, 369]], vat: 0.18 },
    com: { blocks: [[100, 355], [Infinity, 376]], vat: 0.18 },
    ind: { blocks: [[Infinity, 175]], vat: 0.18 } },
  { id: "NG", n: "Nigeria — Band A (20+ h supply)", cur: "NGN", dec: 0, usd: 1500, city: "Lagos, NG",
    src: "NERC Band A tariff (N209.50/kWh). Some DisCos charge less — check your DisCo's tariff order.",
    dom: { blocks: [[Infinity, 209.5]], vat: 0.075 }, com: { blocks: [[Infinity, 209.5]], vat: 0.075 }, ind: { blocks: [[Infinity, 209.5]], vat: 0.075 } },
  { id: "NG-B", n: "Nigeria — Bands B to E", cur: "NGN", dec: 0, usd: 1500, city: "Lagos, NG",
    src: "NERC Bands B–E (frozen, subsidised tariffs) — approximate average.",
    dom: { blocks: [[Infinity, 64]], vat: 0.075 }, com: { blocks: [[Infinity, 66]], vat: 0.075 }, ind: { blocks: [[Infinity, 66]], vat: 0.075 } },
  { id: "GH", n: "Ghana", cur: "GHS", dec: 2, usd: 11, city: "Accra, GH",
    src: "PURC tariffs effective 1 July 2026 (lifeline 0–30 kWh GHp 89.93; residential 0–300 kWh GHp 203.75). Levies ~5%.",
    dom: { life: [30, 0.8993], blocks: [[300, 2.0375], [Infinity, 2.69]], fixed: 12.43, levy: 0.05 },
    com: { blocks: [[300, 2.45], [Infinity, 3.05]], fixed: 15, levy: 0.05, vat: 0.2 },
    ind: { blocks: [[Infinity, 2.6]], fixed: 50, levy: 0.05, vat: 0.2 } },
  { id: "ZM", n: "Zambia", cur: "ZMW", dec: 2, usd: 23, city: "Lusaka, ZM",
    src: "ERB-approved ZESCO multi-year tariffs, 2026/27 (R1 ≤100 kWh, R2 101–300 kWh, R3 >300 kWh). Excise 3%.",
    dom: { blocks: [[100, 0.63], [300, 1.5], [Infinity, 2.18]], fixed: 30, levy: 0.03, vat: 0.16 },
    com: { blocks: [[Infinity, 1.4]], fixed: 120, levy: 0.03, vat: 0.16 },
    ind: { blocks: [[Infinity, 1.0]], fixed: 300, levy: 0.03, vat: 0.16 } },
  { id: "ZA", n: "South Africa", cur: "ZAR", dec: 2, usd: 17.5, city: "Johannesburg, ZA", inclVat: true,
    src: "Eskom / municipal residential rates 2026/27 (≈ +8.8–9% from April/July 2026). Prices include VAT; municipal rates vary.",
    dom: { blocks: [[Infinity, 3.15]] }, com: { blocks: [[Infinity, 3.0]] }, ind: { blocks: [[Infinity, 2.2]] } },
  { id: "ET", n: "Ethiopia", cur: "ETB", dec: 2, usd: 155, city: "Addis Ababa, ET",
    src: "EEU tiered residential tariff (0–50 kWh Br 0.7571 … >500 kWh Br 5.099, Oct–Dec 2025). Rising every quarter until 2028 — middle bands estimated.",
    dom: { blocks: [[50, 0.7571], [100, 1.9], [200, 3.0], [300, 3.9], [400, 4.4], [500, 4.8], [Infinity, 5.099]] },
    com: { blocks: [[Infinity, 3.5]] }, ind: { blocks: [[Infinity, 2.0]] } },
  { id: "CD", n: "DR Congo", cur: "USD", dec: 2, usd: 1, city: "Kinshasa, CD",
    src: "SNEL approximate average tariffs (USD). Check your latest bill.",
    dom: { blocks: [[Infinity, 0.08]], vat: 0.16 }, com: { blocks: [[Infinity, 0.12]], vat: 0.16 }, ind: { blocks: [[Infinity, 0.09]], vat: 0.16 } },
  { id: "OTHER", n: "Other country — enter my tariff", cur: "USD", dec: 2, usd: 1, city: "Kampala, UG", custom: true,
    src: "Your own tariff, from your latest bill." }
];
window.EF_TARIFFS_UPDATED = "December 2026";
