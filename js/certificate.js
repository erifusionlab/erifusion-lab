/* ==========================================================
   EF CERTIFICATES — generated automatically when a course is completed.
   • A4 landscape certificate drawn as SVG (sharp on screen, print & PNG)
   • Learner's full name (asked once, confirmed), course, details, date,
     unique certificate ID, QR code + link to verify.html
   • Download as PDF (print → "Save as PDF") or PNG; share on LinkedIn
   • Paid Academy courses: issued and verifiable through the server
     (issue_certificate / verify_certificate). Free starter courses:
     issued in the browser; the ID is a checksum of name + course + date.
   ========================================================== */
(() => {
  "use strict";
  const CONF = Object.assign({
    siteUrl: "https://www.erifusionlab.com",
    org: "Erifusion Lab",
    academy: "EF Academy",
    // Names are printed above the signature lines when filled in.
    signatories: [
      { name: "", role: "Director, Erifusion Lab" },
      { name: "", role: "Head of Training, EF Academy" }
    ]
  }, window.EF_CERT_CONFIG || {});

  const STORE = "ef_certs_v1", NAME_KEY = "ef_cert_name";
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const toast = (m) => (window.EF && window.EF.toast ? window.EF.toast(m) : alert(m));
  const ls = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* private mode */ } }
  };
  const all = () => { try { return JSON.parse(ls.get(STORE)) || {}; } catch (e) { return {}; } };
  const keep = (key, rec) => { const a = all(); a[key] = rec; ls.set(STORE, JSON.stringify(a)); };

  /* ---------- Names: tidy and validate ---------- */
  function tidyName(raw) {
    let n = String(raw || "").replace(/\s+/g, " ").trim();
    if (n && (n === n.toLowerCase() || n === n.toUpperCase())) {
      n = n.toLowerCase().replace(/(^|[\s'-])(\p{L})/gu, (m, a, b) => a + b.toUpperCase());
    }
    return n;
  }
  const nameOk = (n) => n.length >= 3 && n.length <= 60 && /^[\p{L}][\p{L}\p{M} .'-]*$/u.test(n) && /\s/.test(n);

  /* ---------- IDs ---------- */
  const B32 = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
  function hash40(str) {
    const fmix = (h) => { h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); return (h ^ (h >>> 16)) >>> 0; };
    let h1 = 0x811c9dc5, h2 = 0x9747b28c;
    for (const ch of new TextEncoder().encode(str)) { h1 = Math.imul(h1 ^ ch, 16777619); h2 = Math.imul(h2 ^ ch, 0x5bd1e995) ^ (h2 >>> 15); }
    let n = (BigInt(fmix(h1 >>> 0)) << 8n) | BigInt(fmix((h2 ^ h1) >>> 0) & 0xff), out = "";
    for (let i = 0; i < 8; i++) { out += B32[Number(n & 31n)]; n >>= 5n; }
    return out;
  }
  const norm = (s) => String(s).normalize("NFC").toLowerCase().replace(/\s+/g, " ").trim();
  function localId(kind, name, course, date) {
    const c = hash40(["EF-CERT-v1", kind, norm(name), norm(course), date].join("|"));
    return `EF${kind === "starter" ? "S" : "A"}-${date.slice(0, 4)}-${c.slice(0, 4)}-${c.slice(4)}`;
  }
  const isoToday = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  const longDate = (iso) => new Date(iso + "T12:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

  function verifyUrl(rec) {
    const base = CONF.siteUrl.replace(/\/$/, "") + "/verify.html";
    if (rec.server) return `${base}?id=${encodeURIComponent(rec.id)}`;
    const q = new URLSearchParams({ id: rec.id, n: rec.name, c: rec.course, d: rec.date });
    return `${base}?${q.toString()}`;
  }

  /* ---------- Images as data URLs (so PNG export works) ---------- */
  const imgCache = {};
  function dataUrl(path) {
    if (imgCache[path]) return imgCache[path];
    const abs = new URL(path, location.href).href;
    imgCache[path] = Promise.resolve().then(() => fetch(abs)).then((r) => (r.ok ? r.blob() : Promise.reject()))
      .then((b) => new Promise((res) => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.onerror = () => res(abs); fr.readAsDataURL(b); }))
      .catch(() => abs);
    return imgCache[path];
  }

  /* ---------- The certificate (SVG, 1123 × 794 = A4 landscape @96dpi) ---------- */
  const W = 1123, H = 794, NAVY = "#00163f", GOLD = "#c99400", GOLD2 = "#e7a801", INK = "#3d4863";
  function wrap(text, max) {
    const words = String(text).split(" "), lines = [""];
    words.forEach((w) => { const t = (lines[lines.length - 1] + " " + w).trim(); if (t.length > max && lines[lines.length - 1]) lines.push(w); else lines[lines.length - 1] = t; });
    return lines.slice(0, 2);
  }
  async function svgFor(rec) {
    const [logo, mark] = await Promise.all([dataUrl("assets/img/logo-full.png"), dataUrl("assets/img/logo-mark.png")]);
    const qr = window.EFQR ? window.EFQR.matrix(verifyUrl(rec)) : null;
    let qrPath = "";
    if (qr) qr.forEach((row, y) => row.forEach((c, x) => { if (c) qrPath += `M${x},${y}h1v1h-1z`; }));
    const qn = qr ? qr.length : 1, qs = 104;

    const nameSize = Math.max(30, Math.min(54, Math.floor(1300 / Math.max(rec.name.length, 12))));
    const tl = wrap(rec.course, 46), tSize = tl.length > 1 ? 28 : 32;
    const yT = 470, yDet = yT + (tl.length - 1) * 38 + 40;
    const kindLine = rec.kind === "starter" ? "has successfully completed the free starter course" : "has successfully completed the online course";
    const corner = (x, y, sx, sy) => `<path d="M${x} ${y + sy * 46}V${y}H${x + sx * 46}" fill="none" stroke="${GOLD2}" stroke-width="3"/><path d="M${x + sx * 10} ${y + sy * 30}V${y + sy * 10}H${x + sx * 30}" fill="none" stroke="${GOLD2}" stroke-width="1.5"/>`;
    const sig = (s, cx) => `<g text-anchor="middle">
        ${s.name ? `<text x="${cx}" y="660" font-family="'Segoe Script','Brush Script MT','Lucida Handwriting',cursive" font-size="26" fill="${NAVY}">${esc(s.name)}</text>` : ""}
        <line x1="${cx - 120}" y1="672" x2="${cx + 120}" y2="672" stroke="${NAVY}" stroke-width="1.2"/>
        ${s.name ? `<text x="${cx}" y="692" font-family="Arial,Helvetica,sans-serif" font-size="13" font-weight="700" fill="${NAVY}">${esc(s.name)}</text>` : ""}
        <text x="${cx}" y="${s.name ? 709 : 692}" font-family="Arial,Helvetica,sans-serif" font-size="12" fill="${INK}">${esc(s.role)}</text></g>`;
    const seal = (cx, cy) => {
      let teeth = "";
      for (let i = 0; i < 36; i++) { const a = (i / 36) * Math.PI * 2, r = i % 2 ? 50 : 56; teeth += `${i ? "L" : "M"}${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`; }
      return `<g><path d="${teeth}Z" fill="${GOLD2}"/><circle cx="${cx}" cy="${cy}" r="44" fill="${NAVY}"/><circle cx="${cx}" cy="${cy}" r="38" fill="none" stroke="${GOLD2}" stroke-width="1.5"/>
        <text x="${cx}" y="${cy + 2}" text-anchor="middle" font-family="Georgia,serif" font-size="26" font-weight="700" fill="#fff">EF</text>
        <text x="${cx}" y="${cy + 20}" text-anchor="middle" font-family="Arial,sans-serif" font-size="8.5" letter-spacing="2" fill="${GOLD2}">CERTIFIED</text>
        <path d="M${cx - 22} ${cy + 50}l-10 40 14-8 8 14 6-42z M${cx + 22} ${cy + 50}l10 40-14-8-8 14-6-42z" fill="${GOLD}"/></g>`;
    };
    const det = [rec.detail, rec.score != null ? `Average quiz score ${rec.score}%` : ""].filter(Boolean).join("  ·  ");

    return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Certificate of completion for ${esc(rec.name)}">
      <rect width="${W}" height="${H}" fill="#fffdf6"/>
      <rect x="9" y="9" width="${W - 18}" height="${H - 18}" fill="none" stroke="${NAVY}" stroke-width="18"/>
      <rect x="30" y="30" width="${W - 60}" height="${H - 60}" fill="none" stroke="${GOLD2}" stroke-width="2.5"/>
      <rect x="38" y="38" width="${W - 76}" height="${H - 76}" fill="none" stroke="${NAVY}" stroke-width="0.8"/>
      ${corner(48, 48, 1, 1)}${corner(W - 48, 48, -1, 1)}${corner(48, H - 48, 1, -1)}${corner(W - 48, H - 48, -1, -1)}
      <image href="${mark}" xlink:href="${mark}" x="${W / 2 - 210}" y="${H / 2 - 190}" width="420" height="420" opacity="0.05" preserveAspectRatio="xMidYMid meet"/>
      <image href="${logo}" xlink:href="${logo}" x="${W / 2 - 150}" y="62" width="300" height="86" preserveAspectRatio="xMidYMid meet"/>
      <text x="${W / 2}" y="168" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="12" font-weight="700" letter-spacing="5" fill="${GOLD}">${esc(CONF.org.toUpperCase())} · ${esc(CONF.academy.toUpperCase())}</text>
      <text x="${W / 2}" y="226" text-anchor="middle" font-family="Georgia,'Times New Roman',serif" font-size="56" font-weight="700" letter-spacing="10" fill="${NAVY}">CERTIFICATE</text>
      <text x="${W / 2}" y="258" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="17" font-weight="700" letter-spacing="8" fill="${GOLD}">OF COMPLETION</text>
      <text x="${W / 2}" y="306" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-size="18" fill="${INK}">This is to certify that</text>
      <text x="${W / 2}" y="372" text-anchor="middle" font-family="Georgia,'Times New Roman',serif" font-style="italic" font-size="${nameSize}" font-weight="700" fill="${NAVY}">${esc(rec.name)}</text>
      <line x1="${W / 2 - 300}" y1="392" x2="${W / 2 + 300}" y2="392" stroke="${GOLD2}" stroke-width="2"/>
      <text x="${W / 2}" y="428" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-size="18" fill="${INK}">${kindLine}</text>
      ${tl.map((t, i) => `<text x="${W / 2}" y="${yT + i * 38}" text-anchor="middle" font-family="Georgia,'Times New Roman',serif" font-size="${tSize}" font-weight="700" fill="${NAVY}">${esc(t)}</text>`).join("")}
      <text x="${W / 2}" y="${yDet}" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="14" fill="${INK}">${esc(det)}</text>
      ${sig(CONF.signatories[0] || { role: "" }, 250)}
      ${seal(W / 2, 640)}
      ${sig(CONF.signatories[1] || { role: "" }, W - 250)}
      <g font-family="Arial,Helvetica,sans-serif" font-size="11.5" fill="${INK}">
        <text x="112" y="740">Certificate ID: <tspan font-weight="700" fill="${NAVY}">${esc(rec.id)}</tspan></text>
        <text x="112" y="756">Date of issue: <tspan font-weight="700" fill="${NAVY}">${esc(longDate(rec.date))}</tspan></text>
        <text x="${W - 112}" y="756" text-anchor="end">Verify at ${esc(CONF.siteUrl.replace(/^https?:\/\//, ""))}/verify.html</text>
      </g>
      ${qr ? `<g transform="translate(${W - 96 - qs},80)"><rect x="-6" y="-6" width="${qs + 12}" height="${qs + 12}" fill="#fff" stroke="${GOLD2}" stroke-width="1"/>
        <g transform="scale(${qs / qn})"><path d="${qrPath}" fill="${NAVY}" shape-rendering="crispEdges"/></g></g>
        <text x="${W - 96 - qs / 2}" y="${80 + qs + 22}" text-anchor="middle" font-family="Arial,sans-serif" font-size="10" font-weight="700" letter-spacing="1.5" fill="${GOLD}">SCAN TO VERIFY</text>` : ""}
    </svg>`;
  }

  /* ---------- Styles (injected so any page can show certificates) ---------- */
  function styles() {
    if ($("#efc-style")) return;
    const s = document.createElement("style"); s.id = "efc-style";
    s.textContent = `
      .efc-ov{position:fixed;inset:0;z-index:2000;background:rgba(0,10,30,.72);display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:24px 12px}
      .efc-box{background:#fff;color:#0b1430;border-radius:18px;max-width:980px;width:100%;padding:22px;box-shadow:0 30px 80px rgba(0,0,0,.35);position:relative}
      .efc-x{position:absolute;top:10px;right:12px;border:0;background:none;font-size:22px;cursor:pointer;color:#4b5670;line-height:1;padding:6px}
      .efc-box h2{margin:0 0 4px;font-size:1.35rem;color:#00163f}.efc-box p.efc-sub{margin:0 0 14px;color:#4b5670}
      .efc-sheet{border-radius:8px;overflow:hidden;box-shadow:0 6px 24px rgba(0,22,63,.18);line-height:0}.efc-sheet svg{width:100%;height:auto;display:block}
      .efc-acts{display:flex;flex-wrap:wrap;gap:8px;margin-top:16px}
      .efc-acts button,.efc-acts a{display:inline-flex;align-items:center;gap:8px;border-radius:10px;padding:10px 14px;font:600 14px/1 inherit;cursor:pointer;border:1.5px solid #00163f;background:#fff;color:#00163f;text-decoration:none}
      .efc-acts .efc-main{background:#00163f;color:#fff}.efc-acts button:hover,.efc-acts a:hover{filter:brightness(.95)}
      .efc-note{font-size:.82rem;color:#4b5670;margin:12px 0 0}
      .efc-form label{display:block;font-weight:600;margin:12px 0 6px}.efc-form input[type=text]{width:100%;padding:12px 14px;border:1.5px solid #c9d1e3;border-radius:10px;font-size:1.05rem}
      .efc-form .efc-chk{display:flex;gap:8px;align-items:flex-start;font-weight:500;font-size:.92rem}.efc-err{color:#b42318;font-size:.88rem;min-height:1.2em;margin:6px 0 0}
      .efc-preview-name{font:italic 700 1.5rem Georgia,serif;color:#00163f;border-bottom:2px solid #e7a801;display:inline-block;padding:2px 12px;margin:6px 0 2px;min-height:1.6em}
      #efc-print{display:none}
      @media print{@page{size:A4 landscape;margin:0}
        body.efc-printing > *:not(#efc-print){display:none !important}
        body.efc-printing #efc-print{display:block !important;width:297mm;height:210mm}
        body.efc-printing #efc-print svg{width:297mm;height:210mm;display:block}}`;
    document.head.appendChild(s);
  }

  function overlay(html) {
    styles();
    const ov = document.createElement("div");
    ov.className = "efc-ov"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true");
    ov.innerHTML = `<div class="efc-box"><button class="efc-x" type="button" aria-label="Close">&times;</button>${html}</div>`;
    const close = () => { ov.remove(); document.removeEventListener("keydown", onKey); };
    const onKey = (e) => { if (e.key === "Escape") close(); };
    ov.addEventListener("click", (e) => { if (e.target === ov || e.target.closest(".efc-x")) close(); });
    document.addEventListener("keydown", onKey);
    document.body.appendChild(ov);
    return { ov, close };
  }

  /* ---------- Step 1: confirm the learner's name ---------- */
  function askName(prefill, opts) {
    return new Promise((resolve) => {
      const { ov, close } = overlay(`<form class="efc-form" novalidate>
        <h2><i class="fa-solid fa-award"></i> You've completed “${esc(opts.course)}” — well done!</h2>
        <p class="efc-sub">Your certificate is ready to be created. Enter your name exactly as you want it printed.</p>
        <label for="efc-name">Full name (first and last name)</label>
        <input id="efc-name" type="text" maxlength="60" autocomplete="name" value="${esc(prefill || "")}" placeholder="e.g. Nakato Grace Achieng" />
        <div>Preview: <span class="efc-preview-name"></span></div>
        <label class="efc-chk"><input type="checkbox" id="efc-ok" /> <span>I confirm this is my real full name, spelled correctly. ${opts.lockName ? "It will be saved to my account and cannot be changed on this certificate later." : "The certificate ID is linked to this exact name."}</span></label>
        <p class="efc-err" aria-live="polite"></p>
        <div class="efc-acts"><button class="efc-main" type="submit"><i class="fa-solid fa-award"></i> Create my certificate</button><button type="button" data-later>Later</button></div>
      </form>`);
      const inp = $("#efc-name", ov), pv = $(".efc-preview-name", ov), err = $(".efc-err", ov);
      const upd = () => { pv.textContent = tidyName(inp.value); };
      inp.addEventListener("input", upd); upd(); setTimeout(() => inp.focus(), 50);
      $("[data-later]", ov).addEventListener("click", () => { close(); resolve(null); });
      $(".efc-x", ov).addEventListener("click", () => resolve(null));
      $("form", ov).addEventListener("submit", (e) => {
        e.preventDefault();
        const n = tidyName(inp.value);
        if (!nameOk(n)) { err.textContent = "Please enter your first and last name using letters only (3–60 characters)."; inp.focus(); return; }
        if (!$("#efc-ok", ov).checked) { err.textContent = "Please tick the box to confirm your name is correct."; return; }
        close(); resolve(n);
      });
    });
  }

  /* ---------- Step 2: show, download, share ---------- */
  function slugify(s) { return String(s).replace(/[^\w]+/g, "-").replace(/^-|-$/g, "").slice(0, 60); }
  async function show(rec, fresh) {
    const svg = await svgFor(rec);
    const d = new Date(rec.date + "T12:00:00");
    const li = "https://www.linkedin.com/profile/add?" + new URLSearchParams({
      startTask: "CERTIFICATION_NAME", name: rec.course, organizationName: CONF.org,
      issueYear: String(d.getFullYear()), issueMonth: String(d.getMonth() + 1), certUrl: verifyUrl(rec), certId: rec.id
    }).toString();
    const { ov } = overlay(`
      <h2>${fresh ? "🎉 Congratulations, " + esc(rec.name.split(" ")[0]) + "!" : "Your certificate"}</h2>
      <p class="efc-sub">${fresh ? "Your certificate of completion has been generated and saved on this device." : "Certificate of completion"} · ID <b>${esc(rec.id)}</b></p>
      <div class="efc-sheet">${svg}</div>
      <div class="efc-acts">
        <button class="efc-main" type="button" data-pdf><i class="fa-solid fa-file-pdf"></i> Download PDF</button>
        <button type="button" data-png><i class="fa-solid fa-image"></i> Download image</button>
        <a href="${esc(li)}" target="_blank" rel="noopener"><i class="fa-brands fa-linkedin"></i> Add to LinkedIn</a>
        <button type="button" data-copy><i class="fa-solid fa-link"></i> Copy verification link</button>
      </div>
      <p class="efc-note"><b>Download PDF</b> opens the print window — choose <b>“Save as PDF”</b> as the printer (A4, landscape). Anyone can check this certificate by scanning the QR code or visiting the verification link.${rec.server ? " This certificate is recorded in the Erifusion Lab database." : ""}</p>`);
    $("[data-pdf]", ov).addEventListener("click", () => printSvg(svg, rec));
    $("[data-png]", ov).addEventListener("click", () => png(svg, rec));
    $("[data-copy]", ov).addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(verifyUrl(rec)); toast("Verification link copied"); } catch (e) { prompt("Copy this link:", verifyUrl(rec)); }
    });
  }

  function printSvg(svg, rec) {
    styles();
    let host = $("#efc-print");
    if (!host) { host = document.createElement("div"); host.id = "efc-print"; document.body.appendChild(host); }
    host.innerHTML = svg;
    const title = document.title;
    document.title = `Certificate - ${rec.name} - ${rec.course}`;
    document.body.classList.add("efc-printing");
    const done = () => { document.body.classList.remove("efc-printing"); document.title = title; window.removeEventListener("afterprint", done); };
    window.addEventListener("afterprint", done);
    setTimeout(() => { window.print(); setTimeout(done, 1500); }, 60);
  }

  function png(svg, rec) {
    const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas"), k = 2.5; c.width = W * k; c.height = H * k;
      const g = c.getContext("2d"); g.scale(k, k); g.drawImage(img, 0, 0, W, H); URL.revokeObjectURL(url);
      c.toBlob((b) => {
        if (!b) { toast("Couldn't create the image — use Download PDF instead"); return; }
        const a = document.createElement("a"); a.href = URL.createObjectURL(b);
        a.download = `Erifusion-Certificate-${slugify(rec.course)}-${rec.id}.png`;
        document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      }, "image/png");
    };
    img.onerror = () => { URL.revokeObjectURL(url); toast("Couldn't create the image — use Download PDF instead"); };
    img.src = url;
  }

  /* ---------- Public: issue (or re-open) a certificate ---------- */
  const keyOf = (o) => [o.kind, o.courseId, o.userKey || ""].join(":");
  const has = (o) => !!all()[keyOf(o)];
  let busy = false;
  async function issue(o) {
    if (busy) return null; busy = true;
    try {
      const key = keyOf(o);
      const existing = all()[key];
      if (existing && (existing.server || !o.server)) { await show(existing, false); return existing; }
      // First time: the learner confirms the exact name to print (prefilled from account / last certificate)
      const name = await askName(tidyName(o.name || ls.get(NAME_KEY) || ""), o);
      if (!name) return null;
      ls.set(NAME_KEY, name);
      if (o.saveName) { try { await o.saveName(name); } catch (e) { /* ignore */ } }
      let rec = null;
      if (o.server) {
        try {
          const r = await o.server();
          if (r && r.id) rec = { id: r.id, name: r.full_name || name, course: r.course_title || o.course, date: String(r.issued_at || isoToday()).slice(0, 10), score: r.score, server: true };
        } catch (e) { /* fall back to a local certificate */ }
      }
      if (!rec) {
        if (existing) { await show(existing, false); return existing; }
        const date = isoToday();
        rec = { id: localId(o.kind, name, o.course, date), name, course: o.course, date, score: o.score, server: false };
      }
      rec = Object.assign({ kind: o.kind, courseId: o.courseId, detail: o.detail || "" }, rec);
      if (rec.score == null && o.score != null) rec.score = o.score;
      keep(key, rec);
      await show(rec, !existing);
      return rec;
    } finally { busy = false; }
  }

  window.EFCert = { issue, has, list: () => Object.values(all()), show, svgFor, localId, verifyUrl, tidyName, nameOk };

  /* ======================================================
     verify.html — check a certificate
     ====================================================== */
  const vHost = $("#certVerify");
  if (vHost) {
    const p = new URLSearchParams(location.search);
    const id = (p.get("id") || "").toUpperCase().trim();
    const form = `<form class="efc-vform" id="vForm"><label for="vId">Certificate ID</label><div class="efc-vrow"><input id="vId" type="text" placeholder="e.g. EFS-2026-K7QM-2XPA" value="${esc(id)}" maxlength="24" /><button class="btn btn-primary" type="submit">Verify</button></div></form>`;
    const verdict = (ok, title, body) => `<div class="efc-verdict ${ok ? "ok" : "bad"}"><i class="fa-solid ${ok ? "fa-circle-check" : "fa-circle-xmark"}"></i><div><h2>${title}</h2>${body}</div></div>`;
    const detailsTable = (r) => `<dl class="efc-vdl"><div><dt>Name</dt><dd>${esc(r.name)}</dd></div><div><dt>Course</dt><dd>${esc(r.course)}</dd></div><div><dt>Date of issue</dt><dd>${esc(longDate(r.date))}</dd></div><div><dt>Certificate ID</dt><dd>${esc(r.id)}</dd></div>${r.score != null ? `<div><dt>Average quiz score</dt><dd>${esc(r.score)}%</dd></div>` : ""}</dl>`;

    const render = async () => {
      if (!id) {
        const mine = Object.values(all());
        vHost.innerHTML = form + (mine.length ? `<h3 class="efc-vh">Certificates saved on this device</h3><ul class="efc-vlist">${mine.map((r, i) => `<li><b>${esc(r.course)}</b><span>${esc(r.name)} · ${esc(longDate(r.date))} · ${esc(r.id)}</span><button class="btn btn-ghost btn-sm" type="button" data-open="${i}">Open</button></li>`).join("")}</ul>` : "");
        vHost.addEventListener("click", (e) => { const b = e.target.closest("[data-open]"); if (b) show(mine[+b.dataset.open], false); });
        return;
      }
      vHost.innerHTML = form + `<p class="efc-vwait"><i class="fa-solid fa-spinner fa-spin"></i> Checking…</p>`;
      let result = "";
      if (/^EFA-/.test(id)) {
        const DB = window.EF && window.EF.auth && window.EF.auth.client;
        if (DB) {
          const { data, error } = await DB.rpc("verify_certificate", { p_id: id });
          const r = !error && data && data[0];
          if (r && !r.revoked) result = verdict(true, "Valid certificate", `<p>This certificate is recorded in the Erifusion Lab database.</p>${detailsTable({ name: r.full_name, course: r.course_title, date: String(r.issued_at).slice(0, 10), id: r.id, score: r.score })}`);
          else if (r) result = verdict(false, "Certificate revoked", "<p>This certificate was issued but has since been revoked.</p>");
          else if (!error) result = verdict(false, "Not found", "<p>No certificate with this ID exists in our records. Check the ID for typing mistakes.</p>");
        }
        if (!result) result = verdict(false, "Can't check right now", "<p>Online verification isn't available at the moment. Please try again later or contact us.</p>");
      } else if (/^EFS-\d{4}-[0-9A-Z]{4}-[0-9A-Z]{4}$/.test(id) && p.get("n") && p.get("c") && p.get("d")) {
        const r = { id, name: p.get("n"), course: p.get("c"), date: p.get("d") };
        const ok = /^\d{4}-\d{2}-\d{2}$/.test(r.date) && localId("starter", r.name, r.course, r.date) === id;
        result = ok
          ? verdict(true, "Genuine certificate details", `<p>The name, course and date below match this certificate ID — they have not been altered. Free starter-course certificates confirm completion of a short self-paced course.</p>${detailsTable(r)}`)
          : verdict(false, "Details don't match", "<p>The name, course or date has been changed since this certificate was issued, or the ID is wrong.</p>");
        if (ok) { const s = await svgFor(Object.assign({ kind: "starter", detail: "", server: false }, r)); result += `<div class="efc-sheet efc-vsheet">${s}</div>`; }
      } else if (/^EFS-/.test(id)) {
        result = verdict(false, "Scan the QR code", "<p>Free starter-course certificates are checked with the full link in their QR code. Scan the QR code on the certificate, or open the verification link the learner shared.</p>");
      } else {
        result = verdict(false, "Invalid ID", "<p>Erifusion Lab certificate IDs look like <b>EFA-2026-XXXX-XXXX</b> or <b>EFS-2026-XXXX-XXXX</b>.</p>");
      }
      $(".efc-vwait", vHost).outerHTML = result;
    };
    vHost.addEventListener("submit", (e) => {
      if (!e.target.closest("#vForm")) return;
      e.preventDefault();
      const v = $("#vId", vHost).value.toUpperCase().trim();
      if (v) location.search = "?id=" + encodeURIComponent(v);
    });
    const start = () => render().catch(() => { vHost.innerHTML = form + verdict(false, "Something went wrong", "<p>Please refresh the page.</p>"); });
    if (window.EF && window.EF.auth && window.EF.auth.onChange && /^EFA-/.test(id)) { let once = false; window.EF.auth.onChange(() => { if (!once) { once = true; start(); } }); }
    else start();
  }
})();
