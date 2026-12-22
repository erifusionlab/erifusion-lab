/* ==========================================================
   EF ACADEMY — storefront, course player, secure checkout
   Security model (see EF_lab Backend/README.md):
   • Paid lessons are NOT in the website files. They are served by the
     database function get_lesson(), which checks the signed-in user's
     enrolment, logs access and rate-limits.
   • Prices are set on the server (start-checkout). Payments are verified
     with Flutterwave's API on the server (verify-payment + webhook).
   • Manual payments are approved by staff with 2-step login.
   ========================================================== */
(() => {
  "use strict";
  const EF = window.EF, esc = EF.esc;
  const CFG = window.EF_ACADEMY || {};
  const COURSES = window.EF_ONLINE_COURSES || [];
  const BUNDLE = window.EF_ACADEMY_BUNDLE || null;
  const AUTH = EF.auth || { available: false, user: null, onChange() {}, ensure: () => Promise.resolve(null), open() {} };
  const DB = AUTH.client;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const PASS = CFG.passMark || 70;
  const online = () => AUTH.available && !!(CFG.flutterwavePublicKey || "").trim();

  /* ---------- Money (display only — the server sets the real charge) ---------- */
  const ugx = (usd) => Math.round((usd * (CFG.ugxPerUsd || 3700)) / 500) * 500;
  const fmtUSD = (n) => "$" + Number(n).toLocaleString("en-US");
  const fmtUGX = (n) => "UGX " + Number(n).toLocaleString("en-US");
  const courseTitle = (id) => (BUNDLE && id === BUNDLE.id ? BUNDLE.title : (COURSES.find((c) => c.id === id) || {}).title || id);

  /* ---------- Enrolments (server truth) ---------- */
  let owned = new Set();
  async function loadOwned() {
    owned = new Set();
    if (DB && AUTH.user) {
      const { data } = await DB.from("enrollments").select("course_id");
      (data || []).forEach((r) => owned.add(r.course_id));
    }
    return owned;
  }
  const owns = (id) => owned.has(id) || (BUNDLE && owned.has(BUNDLE.id));

  /* ---------- Progress (own rows only; local for guests) ---------- */
  const LKEY = "ef-academy-guest";
  const local = () => { try { return JSON.parse(EF.store.get(LKEY) || "{}"); } catch (e) { return {}; } };
  async function getProgress(cid) {
    if (DB && AUTH.user) {
      const { data } = await DB.from("progress").select("done,quiz").eq("course_id", cid).maybeSingle();
      return data ? { done: data.done || [], quiz: data.quiz || {} } : { done: [], quiz: {} };
    }
    return (local()[cid]) || { done: [], quiz: {} };
  }
  async function saveProgress(cid, p) {
    if (DB && AUTH.user) {
      await DB.from("progress").upsert({ user_id: AUTH.user.id, course_id: cid, done: p.done, quiz: p.quiz, updated_at: new Date().toISOString() }, { onConflict: "user_id,course_id" });
    } else { const l = local(); l[cid] = p; EF.store.set(LKEY, JSON.stringify(l)); }
  }

  /* ---------- Course content ---------- */
  function loadPreview(cid) {
    return new Promise((resolve) => {
      if (window.EF_COURSE_PREVIEW && window.EF_COURSE_PREVIEW[cid]) return resolve(window.EF_COURSE_PREVIEW[cid]);
      const s = document.createElement("script");
      s.src = `js/courses-preview/${cid}.js`;
      s.onload = () => resolve((window.EF_COURSE_PREVIEW || {})[cid] || null);
      s.onerror = () => resolve(null);
      document.body.append(s);
    });
  }
  async function getLesson(cid, n, preview) {
    if (preview && preview.lessons && preview.lessons[n]) return { lesson: preview.lessons[n] };
    if (!DB) return { locked: "setup" };
    const { data, error } = await DB.rpc("get_lesson", { p_course: cid, p_lesson: n });
    if (error) {
      const m = error.message || "";
      return { locked: /sign_in_required/.test(m) ? "signin" : /not_enrolled/.test(m) ? "buy" : /rate_limited/.test(m) ? "rate" : /not_found/.test(m) ? "missing" : "error" };
    }
    return { lesson: data };
  }

  /* ======================================================
     Modal
     ====================================================== */
  const modal = document.createElement("div");
  modal.className = "am"; modal.hidden = true;
  modal.innerHTML = `<div class="am-back" data-am-close></div><div class="am-box" role="dialog" aria-modal="true"><button class="am-x" data-am-close aria-label="Close"><i class="fa-solid fa-xmark"></i></button><div id="amBody"></div></div>`;
  document.body.append(modal);
  const openModal = (html) => { $("#amBody", modal).innerHTML = html; modal.hidden = false; document.body.classList.add("sx-open"); };
  const closeModal = () => { modal.hidden = true; document.body.classList.remove("sx-open"); };
  modal.addEventListener("click", (e) => { if (e.target.closest("[data-am-close]")) closeModal(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !modal.hidden) closeModal(); });

  async function fnError(error) {
    try { const j = await error.context.json(); return j.error || j.reason || "error"; } catch (e) { return "error"; }
  }
  const FN_MSG = {
    sign_in_required: "Please sign in again.", email_not_verified: "Please verify your email address first (check your inbox).",
    already_enrolled: "You already own this course.", too_many_attempts: "Too many attempts — please wait 10 minutes.",
    origin_not_allowed: "Checkout isn't enabled for this website address yet.", course_not_found: "This course isn't available.",
    amount_mismatch: "The amount paid didn't match the price. Contact us with your receipt.", not_successful: "The payment wasn't completed.",
    card_only: "Only card payments are accepted. Contact us with your receipt for a refund."
  };

  /* ======================================================
     Buying
     ====================================================== */
  /* One-click enrolment: no form. Click → sign in (if needed) → secure Flutterwave
     card checkout (Visa / Mastercard only) → server verifies → course opens.
     Card-only is enforced on the server too (verify-payment rejects any other method). */
  const startUrl = (id) => `course.html?c=${id === (BUNDLE && BUNDLE.id) ? COURSES[0].id : id}&l=1`;
  const goLearn = (id, title) => {
    openModal(`<div class="am-done"><i class="fa-solid fa-circle-check ok"></i><h3>Payment confirmed — welcome!</h3><p><b>${esc(title)}</b> is now in your account. Opening your first lesson…</p><div class="am-actions"><a class="btn btn-primary" href="${startUrl(id)}">Start learning <i class="fa-solid fa-arrow-right"></i></a>${window.EF_CONTACT.facebook ? `<a class="btn btn-ghost" href="${esc(window.EF_CONTACT.facebook)}" target="_blank" rel="noopener" id="fbFollow"><i class="fa-brands fa-facebook"></i> Follow us for free tips</a>` : ""}</div></div>`);
    const go = setTimeout(() => { location.href = startUrl(id); }, 4000);
    const fb = $("#fbFollow", modal); if (fb) fb.addEventListener("click", () => clearTimeout(go));
  };
  let buying = false;
  async function buy(courseId, bundle) {
    if (buying) return;
    if (!AUTH.available) { AUTH.open("off"); return; }
    const user = await AUTH.ensure();
    if (!user) return;
    if (!user.email_confirmed_at) { openModal(`<div class="am-done"><i class="fa-solid fa-envelope warn"></i><h3>Verify your email first</h3><p>We sent a link to <b>${esc(user.email)}</b>. Click it, then come back to enrol.</p><button class="btn btn-primary" data-am-close>OK</button></div>`); return; }
    await loadOwned();
    const id = bundle && BUNDLE ? BUNDLE.id : (COURSES.find((x) => x.id === courseId) || COURSES[0]).id;
    const title = courseTitle(id);
    if (owns(id)) { location.href = startUrl(id); return; }
    if (!online()) {
      openModal(`<div class="am-done"><i class="fa-solid fa-clock warn"></i><h3>Online checkout is opening soon</h3><p>Instant enrolment for <b>${esc(title)}</b> isn't switched on yet. Please check back soon or contact us.</p><div class="am-actions"><a class="btn btn-primary" href="mailto:${esc(window.EF_CONTACT.email)}?subject=${encodeURIComponent("Enrol: " + title)}">Email us</a></div></div>`);
      return;
    }
    const fail = (t) => openModal(`<div class="am-done"><i class="fa-solid fa-circle-exclamation warn"></i><h3>Checkout didn't start</h3><p>${esc(t)}</p><div class="am-actions"><button class="btn btn-primary" data-am-close>OK</button></div></div>`);
    buying = true;
    openModal(`<div class="am-done"><i class="fa-solid fa-spinner fa-spin ok"></i><h3>Opening secure checkout…</h3><p>${esc(title)} · secure card payment (Visa / Mastercard).</p></div>`);
    // Server creates the payment and sets the amount (the browser never sets the price)
    const { data, error } = await DB.functions.invoke("start-checkout", { body: { course_id: id, currency: "UGX" } });
    if (error) { buying = false; const code = await fnError(error); if (code === "already_enrolled") { location.href = startUrl(id); return; } return fail(FN_MSG[code] || "Couldn't start checkout — please try again."); }
    try { await loadFlutterwave(); } catch (x) { buying = false; return fail("Couldn't reach the payment service — check your connection."); }
    closeModal();
    const name = (user.user_metadata && user.user_metadata.full_name) || "";
    let checkout = null, paid = false;
    checkout = window.FlutterwaveCheckout({
      public_key: CFG.flutterwavePublicKey.trim(), tx_ref: data.tx_ref, amount: data.amount, currency: data.currency,
      payment_options: "card",
      customer: { email: data.email, name },
      customizations: { title: "EF Academy", description: data.course_title, logo: new URL("assets/img/logo-mark.png", location.href).href },
      callback: async (res) => {
        paid = true;
        try { checkout && checkout.close && checkout.close(); } catch (x) { /* ignore */ }
        openModal(`<div class="am-done"><i class="fa-solid fa-spinner fa-spin ok"></i><h3>Confirming your payment…</h3><p>Checking with Flutterwave on our secure server.</p></div>`);
        const v = await DB.functions.invoke("verify-payment", { body: { tx_ref: data.tx_ref, transaction_id: String(res && res.transaction_id || "") } });
        if (!v.error && v.data && v.data.ok) { buying = false; await loadOwned(); if (renderStore) renderStore(); return goLearn(id, title); }
        const code = v.error ? await fnError(v.error) : "";
        if (code === "card_only" || code === "amount_mismatch") { buying = false; return fail(FN_MSG[code] + " Reference: " + data.tx_ref.slice(-12)); }
        // Card payments can take a moment (bank 3-D Secure / OTP check) — wait for the webhook
        openModal(`<div class="am-done"><i class="fa-solid fa-spinner fa-spin warn"></i><h3>Waiting for your payment to confirm…</h3><p>If your bank asked for a code (OTP), complete it. Your course opens automatically. Reference: <b>${esc(data.tx_ref.slice(-12))}</b>.</p><div class="am-actions"><a class="btn btn-ghost" href="account.html">Check my account</a></div></div>`);
        for (let i = 0; i < 30; i++) {
          await new Promise((r) => setTimeout(r, 4000));
          await loadOwned();
          if (owns(id)) { buying = false; if (renderStore) renderStore(); return goLearn(id, title); }
        }
        buying = false;
        openModal(`<div class="am-done"><i class="fa-solid fa-clock warn"></i><h3>Payment still confirming</h3><p>If money left your account, <b>${esc(title)}</b> unlocks automatically as soon as Flutterwave confirms it. Reference: <b>${esc(data.tx_ref.slice(-12))}</b>.</p><div class="am-actions"><a class="btn btn-primary" href="account.html">My account</a></div></div>`);
      },
      onclose: () => { if (!paid) buying = false; }
    });
  }
  function loadFlutterwave() {
    return new Promise((resolve, reject) => {
      if (window.FlutterwaveCheckout) return resolve();
      const s = document.createElement("script");
      s.src = "https://checkout.flutterwave.com/v3.js"; s.onload = () => resolve(); s.onerror = () => reject(new Error("load"));
      document.head.append(s);
    });
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-buy]"); if (b) { e.preventDefault(); buy(b.dataset.buy, b.hasAttribute("data-bundle")); }
  });

  /* ======================================================
     Storefront (training.html)
     ====================================================== */
  let renderStore = null;
  const grid = $("#onlineCourses");
  if (grid) {
    renderStore = () => {
      const tracks = window.EF_ACADEMY_TRACKS || [];
      let lastTrack = null;
      grid.innerHTML = COURSES.map((c) => {
        const own = owns(c.id);
        const tr = c.track !== lastTrack ? tracks.find((t) => t.id === c.track) : null;
        lastTrack = c.track;
        const head = tr ? `<div class="oc-track"><h3><i class="fa-solid ${tr.icon}"></i> ${esc(tr.title)}</h3><p>${esc(tr.text)}</p></div>` : "";
        return `${head}<article class="oc tone-${c.tone}">
          <a class="oc-media" href="course.html?c=${c.id}"><span class="lst-kind">${own ? "Enrolled" : c.step ? "Step " + c.step : "Online course"}</span>${c.start && !own ? `<span class="oc-start">Start here</span>` : ""}<i class="fa-solid ${c.icon}"></i><span class="oc-free">${own ? "In your account" : "Lesson 1 free"}</span></a>
          <div class="oc-body">
            <div class="oc-meta"><span><i class="fa-solid fa-signal"></i>${esc(c.level)}</span><span><i class="fa-regular fa-clock"></i>${c.hours} hrs</span><span><i class="fa-solid fa-list-check"></i>7 lessons + capstone</span></div>
            <h3><a href="course.html?c=${c.id}">${esc(c.title)}</a></h3>
            <p>${esc(c.tagline)}</p>
            <div class="oc-foot">
              ${own ? `<span class="oc-owned"><i class="fa-solid fa-circle-check"></i> Owned</span>` : `<span class="oc-price"><b>${fmtUSD(c.price)}</b><small>≈ ${fmtUGX(ugx(c.price))}</small></span>`}
              ${own ? `<a class="btn btn-primary btn-sm" href="course.html?c=${c.id}&l=1">Continue</a>` : `<a class="btn btn-primary btn-sm" href="#" data-buy="${c.id}">Enrol</a>`}
            </div></div></article>`;
      }).join("");
      const bb = $("#bundleBox");
      if (bb && BUNDLE) bb.innerHTML = owns(BUNDLE.id) ? `<b><i class="fa-solid fa-circle-check"></i> You have All-Access</b>` :
        `<div><b>${esc(BUNDLE.title)}</b><span>Save ${fmtUSD(COURSES.reduce((a, c) => a + c.price, 0) - BUNDLE.price)} compared with buying separately</span></div><div class="bundle-price"><b>${fmtUSD(BUNDLE.price)}</b><small>≈ ${fmtUGX(ugx(BUNDLE.price))}</small></div><a href="#" class="btn btn-dark" data-buy="${COURSES[0].id}" data-bundle>Get All-Access</a>`;
    };
    renderStore();
    AUTH.onChange(async () => { await loadOwned(); renderStore(); });
  }

  /* ======================================================
     Course page (course.html?c=ID[&l=N])
     ====================================================== */
  const host = $("#coursePage");
  if (host) {
    const params = new URLSearchParams(location.search);
    const cid = params.get("c"), lessonNo = +params.get("l") || 0;
    const meta = COURSES.find((c) => c.id === cid);
    if (!meta) host.innerHTML = `<div class="container cp-missing"><h2>Course not found</h2><p><a class="btn btn-primary" href="training.html#online">Browse courses</a></p></div>`;
    else {
      document.title = meta.title + " | EF Academy";
      let first = true;
      AUTH.onChange(async () => { await loadOwned(); renderCourse(meta, lessonNo, first); first = false; });
    }
  }

  function lessonHTML(L, n, total, done) {
    const quiz = (L.quiz || []).map((q, qi) => `<fieldset class="qz" data-a="${q.a}"><legend>${qi + 1}. ${q.q}</legend>
      ${q.o.map((o, oi) => `<label><input type="radio" name="q${qi}" value="${oi}" /> <span>${o}</span></label>`).join("")}<p class="qz-why" hidden>${q.why}</p></fieldset>`).join("");
    /* Simple, three-step lesson: 1 Understand → 2 See it → 3 Try it.
       Extra material is folded into an optional "Go deeper" panel. */
    const list = (arr, tag = "ul") => `<${tag}>${arr.map((x) => `<li>${x}</li>`).join("")}</${tag}>`;
    const deeper = [
      L.facts && L.facts.length ? `<section class="ls-facts"><h3><i class="fa-solid fa-chart-simple"></i> Numbers &amp; facts</h3>${list(L.facts)}</section>` : "",
      L.realworld ? `<section class="ls-real"><h3><i class="fa-solid fa-earth-africa"></i> From the real world</h3>${L.realworld}</section>` : "",
      L.steps ? `<section class="ls-steps"><h3><i class="fa-solid fa-list-ol"></i> Step by step</h3>${list(L.steps, "ol")}</section>` : "",
      L.mistakes ? `<section class="ls-mistakes"><h3><i class="fa-solid fa-circle-xmark"></i> Common mistakes</h3>${list(L.mistakes)}</section>` : ""
    ].join("");
    const nPractice = (L.practice || []).length, nQuiz = (L.quiz || []).length;
    return `<article class="lesson">
      <p class="ls-kicker">Lesson ${n} of ${total} · ${L.mins || ""} min${L.free ? ' · <span class="free">Free preview</span>' : ""}</p>
      <h1>${L.title || ""}</h1>
      <div class="ls-glance">
        ${L.goal ? `<p class="ls-goal"><i class="fa-solid fa-bullseye"></i> <span><b>By the end:</b> ${L.goal.replace(/^By the end,? you can /i, "you can ")}</span></p>` : ""}
        <ol class="ls-path"><li><a href="#ls-1"><b>1</b> Understand</a></li><li><a href="#ls-2"><b>2</b> See it</a></li><li><a href="#ls-3"><b>3</b> Try it</a></li></ol>
      </div>

      <h2 class="ls-step" id="ls-1"><span>1</span> Understand</h2>
      <section class="ls-problem"><h3><i class="fa-solid fa-person-circle-question"></i> The problem</h3>${L.problem}</section>
      ${L.simple ? `<section class="ls-simple"><h3><i class="fa-solid fa-lightbulb"></i> In simple words</h3><p>${L.simple}</p></section>` : ""}
      ${L.words && L.words.length ? `<section class="ls-words"><h3><i class="fa-solid fa-spell-check"></i> New words</h3><dl>${L.words.map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join("")}</dl></section>` : ""}
      <section class="ls-learn"><h3><i class="fa-solid fa-book-open"></i> What you need to know</h3>${L.learn}</section>

      <h2 class="ls-step" id="ls-2"><span>2</span> See it in action</h2>
      <section class="ls-example"><h3><i class="fa-solid fa-house-chimney-user"></i> Real-life example</h3>${L.example}</section>
      ${L.worked ? `<section class="ls-worked"><h3><i class="fa-solid fa-calculator"></i> Worked problem</h3>${L.worked}</section>` : ""}
      ${L.keypoints && L.keypoints.length ? `<section class="ls-key"><h3><i class="fa-solid fa-thumbtack"></i> Remember this</h3>${list(L.keypoints)}</section>` : ""}
      ${deeper ? `<details class="ls-deeper"><summary><i class="fa-solid fa-layer-group"></i> Go deeper <small>(optional) — facts, real cases, steps &amp; common mistakes</small></summary><div class="ls-deeper-body">${deeper}</div></details>` : ""}

      <h2 class="ls-step" id="ls-3"><span>3</span> Try it yourself</h2>
      ${nPractice ? `<section class="ls-practice"><h3><i class="fa-solid fa-dumbbell"></i> Practice problems</h3><p class="ls-hint">Try each one first, then tap to see the answer.</p>${L.practice.map((p, pi) => `<details><summary><b>Problem ${pi + 1}.</b> ${p.q}</summary><div class="ls-ans">${p.a}</div></details>`).join("")}</section>` : ""}
      <section class="ls-task"><h3><i class="fa-solid fa-pen-ruler"></i> Your task</h3>${L.task}</section>
      ${quiz ? `<section class="ls-quiz"><h3><i class="fa-solid fa-circle-question"></i> Quick check <small>${nQuiz} questions</small></h3><form id="quiz">${quiz}<div class="qz-foot"><button class="btn btn-primary" type="submit">Check my answers</button><span id="qzScore"></span></div></form></section>` : ""}
      <div class="ls-done">${done ? '<span class="done-tag"><i class="fa-solid fa-circle-check"></i> Lesson completed</span>' : `<button class="btn btn-ghost" id="markDone"><i class="fa-regular fa-circle-check"></i> Mark lesson as complete</button>`}</div>
    </article>`;
  }

  async function renderCourse(meta, lessonNo, firstRender) {
    const preview = await loadPreview(meta.id);
    let outline = preview ? preview.outline : [];
    if (DB) { const { data } = await DB.rpc("get_outline", { p_course: meta.id }); if (data && data.length) outline = data.map((r) => ({ title: r.title, mins: r.mins, free: r.is_free })); }
    const total = outline.length;
    const own = owns(meta.id);
    const prog = await getProgress(meta.id);
    const pct = total ? Math.round((prog.done.length / total) * 100) : 0;
    const signedIn = !!AUTH.user;
    const canOpen = (i) => own || (outline[i - 1] && outline[i - 1].free);

    const syllabus = outline.map((L, i) => {
      const n = i + 1, done = prog.done.includes(n), open = canOpen(n);
      return `<a class="syl ${lessonNo === n ? "on" : ""}" href="course.html?c=${meta.id}&l=${n}" ${open ? "" : `data-buy="${meta.id}"`}>
        <span class="syl-ic">${done ? '<i class="fa-solid fa-circle-check"></i>' : open ? `<b>${n}</b>` : '<i class="fa-solid fa-lock"></i>'}</span>
        <span class="syl-t"><b>${esc(L.title)}</b><small>${L.mins} min${L.free ? " · Free preview" : ""}</small></span></a>`;
    }).join("");

    const priceBox = own
      ? `<div class="cp-buy owned"><span class="oc-owned"><i class="fa-solid fa-circle-check"></i> In your account</span><div class="oc-bar"><i style="width:${pct}%"></i></div><small>${pct}% complete</small>
          <a class="btn btn-primary btn-block" href="course.html?c=${meta.id}&l=${Math.min(total, prog.done.length + 1)}">${prog.done.length ? "Continue learning" : "Start course"}</a>
          ${total && prog.done.length === total ? `<button class="btn btn-dark btn-block" id="certBtn"><i class="fa-solid fa-award"></i> ${window.EFCert && window.EFCert.has(certKey(meta)) ? "View your certificate" : "Get your certificate"}</button>` : ""}</div>`
      : `<div class="cp-buy"><span class="cp-price">${fmtUSD(meta.price)}</span><small>≈ ${fmtUGX(ugx(meta.price))} · one-time payment</small>
          <a class="btn btn-primary btn-block" href="#" data-buy="${meta.id}"><i class="fa-solid fa-cart-shopping"></i> Enrol now</a>
          <a class="btn btn-ghost btn-block" href="course.html?c=${meta.id}&l=1">Try lesson 1 free</a>
          ${signedIn ? "" : `<a class="cp-unlock" href="#" data-auth="signin">Already enrolled? Sign in</a>`}
          <ul class="cp-incl"><li><i class="fa-solid fa-infinity"></i> Lifetime access</li><li><i class="fa-regular fa-credit-card"></i> Visa / Mastercard card</li><li><i class="fa-solid fa-shield-halved"></i> Secure account &amp; checkout</li><li><i class="fa-solid fa-award"></i> Certificate of completion</li></ul></div>`;

    let body;
    if (lessonNo >= 1 && lessonNo <= total) {
      const L0 = outline[lessonNo - 1];
      let main;
      if (canOpen(lessonNo)) {
        const r = await getLesson(meta.id, lessonNo, preview);
        main = r.lesson ? lessonHTML(Object.assign({ title: L0.title, mins: L0.mins, free: L0.free }, r.lesson), lessonNo, total, prog.done.includes(lessonNo)) : lockedHTML(L0, r.locked, meta);
      } else main = lockedHTML(L0, signedIn ? "buy" : "signin-or-buy", meta);
      body = `<div class="container player">
        <aside class="pl-side"><a class="pl-back" href="course.html?c=${meta.id}"><i class="fa-solid fa-arrow-left"></i> Course overview</a>
          <p class="pl-title">${esc(meta.title)}</p><div class="oc-bar"><i style="width:${pct}%"></i></div><small class="pl-pct">${pct}% complete</small>
          <nav class="syllabus">${syllabus}</nav></aside>
        <div class="pl-main">${main}
          <div class="pl-nav">${lessonNo > 1 ? `<a class="btn btn-ghost" href="course.html?c=${meta.id}&l=${lessonNo - 1}"><i class="fa-solid fa-arrow-left"></i> Previous</a>` : "<span></span>"}
          ${lessonNo < total ? `<a class="btn btn-primary" href="course.html?c=${meta.id}&l=${lessonNo + 1}" ${canOpen(lessonNo + 1) ? "" : `data-buy="${meta.id}"`}>Next lesson <i class="fa-solid fa-arrow-right"></i></a>` : `<a class="btn btn-primary" href="course.html?c=${meta.id}">Finish <i class="fa-solid fa-flag-checkered"></i></a>`}</div>
        </div></div>`;
    } else {
      body = `<section class="cp-hero"><div class="container cp-grid">
          <div><nav class="crumbs"><a href="index.html">Home</a><i>/</i><a href="training.html#online">EF Academy</a><i>/</i><span>Online course</span></nav>
            <h1>${esc(meta.title)}</h1><p class="lead">${esc(meta.tagline)}</p>
            <div class="oc-meta big"><span><i class="fa-solid fa-signal"></i>${esc(meta.level)}</span><span><i class="fa-regular fa-clock"></i>${meta.hours} hours</span><span><i class="fa-solid fa-list-check"></i>${total} lessons</span><span><i class="fa-solid fa-flask"></i>Problem-based</span><span><i class="fa-solid fa-award"></i>Certificate</span></div></div>
          ${priceBox}</div></section>
        <section class="section"><div class="container cp-body">
          <div><h2>What you'll be able to do</h2><ul class="cp-out">${meta.outcomes.map((o) => `<li><i class="fa-solid fa-check"></i>${esc(o)}</li>`).join("")}</ul>
            <h2>How every lesson works</h2><div class="cp-how">
              <div><i class="fa-solid fa-person-circle-question"></i><b>Real-life situation</b><span>Starts from something you'll actually meet</span></div>
              <div><i class="fa-solid fa-lightbulb"></i><b>In simple words</b><span>Everyday comparisons — no experience needed</span></div>
              <div><i class="fa-solid fa-house-chimney-user"></i><b>Real-life example</b><span>Real numbers, solved step by step</span></div>
              <div><i class="fa-solid fa-thumbtack"></i><b>Remember this</b><span>The key facts on one short list</span></div>
              <div><i class="fa-solid fa-pen-ruler"></i><b>Practice task</b><span>Try it yourself straight away</span></div>
              <div><i class="fa-solid fa-circle-question"></i><b>Quick check</b><span>Instant quiz with explanations</span></div></div>
            ${meta.after ? `<p class="cp-who"><b>Best taken after:</b> ${esc(meta.after)}</p>` : ""}
            <h2>Course content</h2><nav class="syllabus wide">${syllabus}</nav>
            <p class="cp-who"><b>Who it's for:</b> ${esc(meta.audience)}</p>
            ${preview && preview.requirements ? `<p class="cp-who"><b>You'll need:</b> ${esc(preview.requirements)}</p>` : ""}</div>
        </div></section>`;
    }
    host.innerHTML = body;

    const qf = $("#quiz", host);
    if (qf) qf.addEventListener("submit", async (e) => {
      e.preventDefault();
      const sets = $$(".qz", qf); let right = 0, answered = 0;
      sets.forEach((fs) => {
        const pick = $("input:checked", fs), a = +fs.dataset.a;
        $$("label", fs).forEach((l, i) => { l.classList.remove("ok", "bad"); if (i === a) l.classList.add("ok"); });
        if (pick) { answered++; if (+pick.value === a) right++; else pick.closest("label").classList.add("bad"); }
        $(".qz-why", fs).hidden = false;
      });
      if (answered < sets.length) { $("#qzScore", qf).textContent = "Answer every question first."; return; }
      const score = Math.round((right / sets.length) * 100), passed = score >= PASS;
      prog.quiz[lessonNo] = Math.max(score, prog.quiz[lessonNo] || 0);
      if (passed && !prog.done.includes(lessonNo)) prog.done.push(lessonNo);
      await saveProgress(meta.id, prog);
      autoCert();
      $("#qzScore", qf).innerHTML = passed ? `<span class="pass"><i class="fa-solid fa-circle-check"></i> ${right}/${sets.length} — passed! Lesson completed.</span>` : `<span class="fail">${right}/${sets.length} — read the explanations and try again (pass mark ${PASS}%).</span>`;
    });
    const md = $("#markDone", host);
    if (md) md.addEventListener("click", async () => { if (!prog.done.includes(lessonNo)) prog.done.push(lessonNo); await saveProgress(meta.id, prog); md.outerHTML = '<span class="done-tag"><i class="fa-solid fa-circle-check"></i> Lesson completed</span>'; autoCert(); });
    const cb = $("#certBtn", host);
    if (cb) cb.addEventListener("click", () => certificate(meta, prog, total));
    // Last lesson completed → the certificate is generated automatically (once)
    function autoCert() {
      if (own && total && new Set(prog.done).size >= total && window.EFCert && !window.EFCert.has(certKey(meta))) setTimeout(() => certificate(meta, prog, total), 1200);
    }
    if (firstRender) scrollTo(0, 0);
  }

  function lockedHTML(L, why, meta) {
    const msg = {
      signin: ["Sign in to continue", "This lesson is part of the full course. Sign in to the account you enrolled with."],
      "signin-or-buy": ["Part of the full course", `Enrol once to unlock all lessons, quizzes and your certificate — or sign in if you've already enrolled.`],
      buy: ["Part of the full course", `Enrol once to unlock all lessons, quizzes and your certificate.`],
      rate: ["Please slow down", "You've opened many lessons in a short time. Wait a few minutes and try again."],
      setup: ["Online enrolment opens soon", EF.isLocal ? "Paid lessons load from our secure server on the published website." : "Full lessons will be available as soon as enrolment opens. Lesson 1 is free now."],
      missing: ["Lesson not found", "This lesson isn't available."], error: ["Couldn't load this lesson", "Check your connection and refresh the page."]
    }[why] || ["Locked", ""];
    const acts = why === "rate" || why === "missing" || why === "error" ? "" :
      `<div class="am-actions">${why === "setup" ? `<a class="btn btn-primary" href="support.html?type=training">Request access</a>` : `<a class="btn btn-primary" href="#" data-buy="${meta.id}">Enrol — ${fmtUSD(meta.price)}</a>`}${why === "signin" || why === "signin-or-buy" ? `<a class="btn btn-ghost" href="#" data-auth="signin">Sign in</a>` : ""}</div>`;
    return `<div class="locked"><i class="fa-solid fa-lock"></i><h2>${esc(L.title)}</h2><p><b>${msg[0]}.</b> ${msg[1]}</p>${acts}</div>`;
  }

  /* ---------- Certificate (generated by js/certificate.js) ---------- */
  const certKey = (meta) => ({ kind: "academy", courseId: meta.id, userKey: AUTH.user ? AUTH.user.id : "" });
  async function certificate(meta, prog, total) {
    if (!window.EFCert) { EF.toast("Certificate tool didn't load — refresh the page"); return; }
    let name = AUTH.user && AUTH.user.user_metadata && AUTH.user.user_metadata.full_name;
    if (DB && AUTH.user) { const { data } = await DB.from("profiles").select("full_name").maybeSingle(); if (data && data.full_name) name = data.full_name; }
    const scores = Object.values((prog && prog.quiz) || {}).map(Number).filter((n) => !isNaN(n));
    const signed = !!(DB && AUTH.user);
    window.EFCert.issue(Object.assign(certKey(meta), {
      course: meta.title, name, lockName: signed,
      detail: `${meta.level}  ·  ${meta.hours} hours  ·  ${total} lessons  ·  Problem-based online course`,
      score: scores.length ? Math.round(scores.reduce((x, y) => x + y, 0) / scores.length) : null,
      saveName: signed ? (n) => DB.from("profiles").update({ full_name: n }).eq("id", AUTH.user.id) : null,
      server: signed ? async () => { const { data, error } = await DB.rpc("issue_certificate", { p_course: meta.id }); if (error) throw error; return data && data[0]; } : null
    }));
  }

  window.EFAcademy = { courses: COURSES, bundle: BUNDLE, loadOwned, owns, courseTitle, fmtUSD, fmtUGX, ugx };
})();
