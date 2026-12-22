/* ==========================================================
   EF ACADEMY — accounts & sign-in (Supabase Auth)
   • Email verification required • strong password policy
   • 2-step login (authenticator app, TOTP) challenge when enabled
   • Generic error messages (no account enumeration) • local retry lock
   • Optional Cloudflare Turnstile bot check • idle sign-out
   ========================================================== */
(() => {
  "use strict";
  const EF = window.EF, esc = EF.esc;
  const CFG = window.EF_ACADEMY || {};
  const SB = CFG.supabase || {};
  const $ = (s, r = document) => r.querySelector(s);

  const available = !!(SB.url && SB.anonKey && window.supabase && window.supabase.createClient) && !EF.isLocal;
  const client = available ? window.supabase.createClient(SB.url, SB.anonKey, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: "pkce" }
  }) : null;

  const listeners = [];
  let current = null;
  const A = EF.auth = {
    available, client,
    get user() { return current; },
    onChange(fn) { listeners.push(fn); if (ready) fn(current); },
    open: (view) => open(view || "signin"),
    ensure, signOut, aal
  };
  let ready = false;

  /* ---------- Header account link ---------- */
  function paintHeader() {
    const a = $("#navAcct");
    if (!a) return;
    const name = current ? (current.user_metadata && current.user_metadata.full_name) || current.email : "";
    a.innerHTML = current ? `<i class="fa-solid fa-circle-user"></i><span>${esc(String(name).split(" ")[0])}</span>` : `<i class="fa-regular fa-circle-user"></i><span>Sign in</span>`;
    a.title = current ? "My account" : "Sign in";
  }
  function emit() { paintHeader(); listeners.forEach((fn) => { try { fn(current); } catch (e) { /* ignore */ } }); }

  if (client) {
    client.auth.getSession().then(({ data }) => { current = data.session ? data.session.user : null; ready = true; emit(); });
    client.auth.onAuthStateChange((event, session) => {
      current = session ? session.user : null;
      if (event === "PASSWORD_RECOVERY") open("newpass");
      if (ready) emit();
    });
  } else { ready = true; setTimeout(emit, 0); }

  /* ---------- Modal ---------- */
  const box = document.createElement("div");
  box.className = "am"; box.hidden = true;
  box.innerHTML = `<div class="am-back" data-auth-close></div><div class="am-box auth-box" role="dialog" aria-modal="true" aria-label="Account"><button class="am-x" data-auth-close aria-label="Close"><i class="fa-solid fa-xmark"></i></button><div id="authBody"></div></div>`;
  document.body.append(box);
  let resolver = null;
  function close(result) {
    box.hidden = true; document.body.classList.remove("sx-open");
    if (resolver) { const r = resolver; resolver = null; r(result || null); }
  }
  box.addEventListener("click", (e) => { if (e.target.closest("[data-auth-close]")) close(null); const v = e.target.closest("[data-view]"); if (v) { e.preventDefault(); open(v.dataset.view); } });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !box.hidden) close(null); });

  /* ---------- Password policy ---------- */
  const COMMON = ["password", "123456", "12345678", "123456789", "qwerty", "uganda", "kampala", "welcome", "letmein", "admin", "iloveyou", "football", "monkey", "abc123"];
  function pwIssues(pw, email) {
    const out = [];
    if (pw.length < 10) out.push("at least 10 characters");
    if (!/[A-Za-z]/.test(pw) || !/[0-9]/.test(pw)) out.push("letters and numbers");
    if (COMMON.some((c) => pw.toLowerCase().includes(c))) out.push("no common words like 'password' or '123456'");
    const local = String(email || "").split("@")[0].toLowerCase();
    if (local.length >= 4 && pw.toLowerCase().includes(local)) out.push("must not contain your email name");
    return out;
  }
  function strength(pw) {
    let s = 0;
    if (pw.length >= 10) s++; if (pw.length >= 14) s++;
    if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) s++; if (/[0-9]/.test(pw)) s++; if (/[^A-Za-z0-9]/.test(pw)) s++;
    return Math.min(4, s);
  }

  /* ---------- Bot protection (optional Turnstile) ---------- */
  let captchaToken = null;
  function mountCaptcha() {
    const key = (CFG.turnstileSiteKey || "").trim();
    const slot = $("#authCaptcha", box);
    if (!key || !slot) return;
    const render = () => { captchaToken = null; window.turnstile.render(slot, { sitekey: key, callback: (t) => { captchaToken = t; }, "expired-callback": () => { captchaToken = null; } }); };
    if (window.turnstile) return render();
    const s = document.createElement("script");
    s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"; s.async = true; s.onload = render;
    document.head.append(s);
  }
  const captchaOpt = () => (CFG.turnstileSiteKey ? { captchaToken } : {});

  /* ---------- Local retry lock (server also rate-limits) ---------- */
  const LOCK = "ef-auth-lock";
  function lockedFor() { try { const l = JSON.parse(sessionStorage.getItem(LOCK) || "{}"); return l.until && l.until > Date.now() ? Math.ceil((l.until - Date.now()) / 1000) : 0; } catch (e) { return 0; } }
  function failAttempt() {
    try { const l = JSON.parse(sessionStorage.getItem(LOCK) || "{}"); l.n = (l.n || 0) + 1; if (l.n >= 5) { l.until = Date.now() + 60000 * Math.min(15, l.n - 4); } sessionStorage.setItem(LOCK, JSON.stringify(l)); } catch (e) { /* ignore */ }
  }
  function resetAttempts() { try { sessionStorage.removeItem(LOCK); } catch (e) { /* ignore */ } }

  /* ---------- Views ---------- */
  const redirect = () => new URL("account.html", location.href).href;
  const VIEWS = {
    signin: () => `<p class="am-kicker">EF Academy</p><h3>Sign in</h3>
      <form id="authForm" class="am-form" novalidate>
        <label class="am-full">Email<input id="aEmail" type="email" autocomplete="email" maxlength="120" required /></label>
        <label class="am-full">Password<input id="aPass" type="password" autocomplete="current-password" maxlength="128" required /></label>
        <div id="authCaptcha"></div>
        <p class="form-err" id="aErr" role="alert"></p>
        <button class="btn btn-primary btn-block" type="submit"><i class="fa-solid fa-right-to-bracket"></i> Sign in</button>
        <p class="auth-links"><a href="#" data-view="forgot">Forgot password?</a><a href="#" data-view="signup">Create an account</a></p>
        <p class="am-secure"><i class="fa-solid fa-shield-halved"></i> Protected by encrypted connection, email verification and optional 2-step login.</p>
      </form>`,
    signup: () => `<p class="am-kicker">EF Academy</p><h3>Create your account</h3>
      <form id="authForm" class="am-form" novalidate>
        <label class="am-full">Full name<input id="aName" type="text" autocomplete="name" maxlength="80" required /></label>
        <label class="am-full">Email<input id="aEmail" type="email" autocomplete="email" maxlength="120" required /></label>
        <label class="am-full">Password<input id="aPass" type="password" autocomplete="new-password" maxlength="128" required /><span class="pw-meter"><i id="pwBar"></i></span><small class="hint" id="pwHint">At least 10 characters, with letters and numbers.</small></label>
        <label class="am-full">Confirm password<input id="aPass2" type="password" autocomplete="new-password" maxlength="128" required /></label>
        <label class="consent"><input type="checkbox" id="aAgree" /> I agree to be contacted about my account and purchases.</label>
        <div id="authCaptcha"></div>
        <p class="form-err" id="aErr" role="alert"></p>
        <button class="btn btn-primary btn-block" type="submit"><i class="fa-solid fa-user-plus"></i> Create account</button>
        <p class="auth-links"><a href="#" data-view="signin">I already have an account</a></p>
      </form>`,
    forgot: () => `<p class="am-kicker">Account recovery</p><h3>Reset your password</h3>
      <form id="authForm" class="am-form" novalidate>
        <label class="am-full">Email<input id="aEmail" type="email" autocomplete="email" maxlength="120" required /></label>
        <div id="authCaptcha"></div>
        <p class="form-err" id="aErr" role="alert"></p>
        <button class="btn btn-primary btn-block" type="submit"><i class="fa-solid fa-envelope"></i> Send reset link</button>
        <p class="auth-links"><a href="#" data-view="signin">Back to sign in</a></p></form>`,
    mfa: () => `<p class="am-kicker">2-step login</p><h3>Enter your 6-digit code</h3>
      <form id="authForm" class="am-form" novalidate>
        <p class="am-note"><i class="fa-solid fa-mobile-screen"></i> Open your authenticator app (Google Authenticator, Microsoft Authenticator, Authy…) and enter the current code for EF Academy.</p>
        <label class="am-full">Code<input id="aCode" inputmode="numeric" autocomplete="one-time-code" maxlength="6" pattern="[0-9]{6}" required /></label>
        <p class="form-err" id="aErr" role="alert"></p>
        <button class="btn btn-primary btn-block" type="submit"><i class="fa-solid fa-shield-halved"></i> Verify</button></form>`,
    newpass: () => `<p class="am-kicker">Account recovery</p><h3>Choose a new password</h3>
      <form id="authForm" class="am-form" novalidate>
        <label class="am-full">New password<input id="aPass" type="password" autocomplete="new-password" maxlength="128" required /><span class="pw-meter"><i id="pwBar"></i></span><small class="hint" id="pwHint">At least 10 characters, with letters and numbers.</small></label>
        <label class="am-full">Confirm password<input id="aPass2" type="password" autocomplete="new-password" maxlength="128" required /></label>
        <p class="form-err" id="aErr" role="alert"></p>
        <button class="btn btn-primary btn-block" type="submit"><i class="fa-solid fa-key"></i> Save new password</button></form>`,
    done: (msg) => `<div class="am-done"><i class="fa-solid fa-envelope-circle-check ok"></i><h3>Check your email</h3><p>${msg}</p><button class="btn btn-primary" data-auth-close>OK</button></div>`,
    off: () => `<div class="am-done"><i class="fa-solid fa-screwdriver-wrench warn"></i><h3>Accounts are being set up</h3><p>${EF.isLocal ? "Sign-in works on the published website, not on a file opened from your computer." : "Online enrolment opens shortly. Free lessons are available now, and you can request access below."}</p><a class="btn btn-primary" href="support.html?type=training">Request access</a></div>`
  };

  function open(view, msg) {
    if (!client && view !== "off") view = "off";
    $("#authBody", box).innerHTML = VIEWS[view](msg);
    box.hidden = false; document.body.classList.add("sx-open");
    const first = $("input", box); if (first) setTimeout(() => first.focus(), 30);
    mountCaptcha();
    const pw = $("#aPass", box), bar = $("#pwBar", box);
    if (pw && bar) pw.addEventListener("input", () => {
      const s = strength(pw.value); bar.style.width = (s * 25) + "%"; bar.dataset.s = s;
      const issues = pwIssues(pw.value, ($("#aEmail", box) || {}).value);
      $("#pwHint", box).textContent = pw.value ? (issues.length ? "Needs: " + issues.join(", ") : "Strong enough ✓") : "At least 10 characters, with letters and numbers.";
    });
    const f = $("#authForm", box);
    if (f) f.addEventListener("submit", (e) => { e.preventDefault(); submit(view); });
  }

  const err = (m) => { const el = $("#aErr", box); if (el) el.textContent = m; };
  const busy = (on, label) => { const b = $("button[type=submit]", box); if (!b) return; b.disabled = on; if (on) { b.dataset.l = b.innerHTML; b.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> ${label}`; } else if (b.dataset.l) b.innerHTML = b.dataset.l; };
  const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);

  async function submit(view) {
    const v = (id) => (($("#" + id, box) || {}).value || "").trim();
    if (CFG.turnstileSiteKey && ["signin", "signup", "forgot"].includes(view) && !captchaToken) return err("Please complete the security check.");
    try {
      if (view === "signin") {
        const wait = lockedFor();
        if (wait) return err(`Too many attempts. Try again in ${wait} seconds.`);
        if (!emailOk(v("aEmail")) || !v("aPass")) return err("Enter your email and password.");
        busy(true, "Signing in…");
        const { data, error } = await client.auth.signInWithPassword({ email: v("aEmail"), password: $("#aPass", box).value, options: captchaOpt() });
        busy(false);
        if (error) {
          failAttempt();
          return err(/confirm/i.test(error.message) ? "Please verify your email first — check your inbox for the link." : "Email or password is incorrect.");
        }
        resetAttempts();
        current = data.user;
        const level = await aal();
        if (level.next === "aal2" && level.current !== "aal2") return open("mfa");
        finish();
      } else if (view === "signup") {
        const pw = $("#aPass", box).value;
        if (v("aName").length < 2) return err("Please enter your full name.");
        if (!emailOk(v("aEmail"))) return err("Please enter a valid email address.");
        const issues = pwIssues(pw, v("aEmail"));
        if (issues.length) return err("Password needs: " + issues.join(", ") + ".");
        if (pw !== $("#aPass2", box).value) return err("The passwords don't match.");
        if (!$("#aAgree", box).checked) return err("Please tick the box to continue.");
        busy(true, "Creating account…");
        const { error } = await client.auth.signUp({ email: v("aEmail"), password: pw, options: Object.assign({ data: { full_name: v("aName") }, emailRedirectTo: redirect() }, captchaOpt()) });
        busy(false);
        if (error && !/registered|exists/i.test(error.message)) return err("We couldn't create the account. Please check your details and try again.");
        $("#authBody", box).innerHTML = VIEWS.done(`If <b>${esc(v("aEmail"))}</b> can be registered, we've sent a verification link to it. Click the link, then sign in.`);
      } else if (view === "forgot") {
        if (!emailOk(v("aEmail"))) return err("Please enter a valid email address.");
        busy(true, "Sending…");
        await client.auth.resetPasswordForEmail(v("aEmail"), Object.assign({ redirectTo: redirect() }, captchaOpt()));
        busy(false);
        $("#authBody", box).innerHTML = VIEWS.done(`If an account exists for <b>${esc(v("aEmail"))}</b>, a reset link is on its way.`);
      } else if (view === "mfa") {
        if (!/^[0-9]{6}$/.test(v("aCode"))) return err("Enter the 6-digit code.");
        busy(true, "Verifying…");
        const { data: f } = await client.auth.mfa.listFactors();
        const factor = f && f.totp && f.totp.find((x) => x.status === "verified");
        if (!factor) { busy(false); return err("No authenticator is set up for this account."); }
        const { error } = await client.auth.mfa.challengeAndVerify({ factorId: factor.id, code: v("aCode") });
        busy(false);
        if (error) { failAttempt(); return err("That code didn't work. Check the time on your phone and try the newest code."); }
        finish();
      } else if (view === "newpass") {
        const pw = $("#aPass", box).value;
        const issues = pwIssues(pw, current && current.email);
        if (issues.length) return err("Password needs: " + issues.join(", ") + ".");
        if (pw !== $("#aPass2", box).value) return err("The passwords don't match.");
        busy(true, "Saving…");
        const { error } = await client.auth.updateUser({ password: pw });
        busy(false);
        if (error) return err("We couldn't change the password. Request a new reset link and try again.");
        EF.toast("Password changed"); finish();
      }
    } catch (e) { busy(false); err("Connection problem — please try again."); }
  }
  function finish() { emit(); close(current); }

  /* ---------- Public helpers ---------- */
  async function aal() {
    if (!client) return { current: "aal1", next: "aal1" };
    const { data } = await client.auth.mfa.getAuthenticatorAssuranceLevel();
    return { current: (data && data.currentLevel) || "aal1", next: (data && data.nextLevel) || "aal1" };
  }
  function ensure() {
    if (!client) { open("off"); return Promise.resolve(null); }
    if (current) return aal().then((l) => (l.next === "aal2" && l.current !== "aal2" ? new Promise((r) => { resolver = r; open("mfa"); }) : current));
    return new Promise((r) => { resolver = r; open("signin"); });
  }
  async function signOut(everywhere) {
    if (client) await client.auth.signOut({ scope: everywhere ? "global" : "local" });
    current = null; emit();
  }

  /* ---------- Idle sign-out ---------- */
  const idleMin = +CFG.sessionIdleMinutes || 0;
  if (client && idleMin > 0) {
    let last = Date.now();
    ["click", "keydown", "scroll", "touchstart"].forEach((ev) => addEventListener(ev, () => { last = Date.now(); }, { passive: true }));
    setInterval(() => { if (current && Date.now() - last > idleMin * 60000) { signOut(false); EF.toast("Signed out after inactivity"); } }, 30000);
  }

  document.addEventListener("click", (e) => {
    const a = e.target.closest("[data-auth]");
    if (a) { e.preventDefault(); open(a.dataset.auth || "signin"); }
  });
})();
