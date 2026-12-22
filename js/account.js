/* ==========================================================
   EF ACADEMY — student account: profile, courses, purchases, security
   ========================================================== */
(() => {
  "use strict";
  const EF = window.EF, esc = EF.esc;
  const AUTH = EF.auth, DB = AUTH && AUTH.client;
  const A = window.EFAcademy;
  const root = document.getElementById("accountApp");
  if (!root || !AUTH) return;
  const $ = (s, r = document) => r.querySelector(s);
  const when = (d) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

  if (!AUTH.available) {
    root.innerHTML = `<div class="card acct-empty"><i class="fa-solid fa-screwdriver-wrench"></i><h3>Accounts are being set up</h3><p>${EF.isLocal ? "Accounts work on the published website, not on a file opened from your computer." : "Student accounts open together with online enrolment. Free lessons are available now."}</p><a class="btn btn-primary" href="training.html#online">Browse courses</a></div>`;
    return;
  }

  AUTH.onChange((user) => (user ? render(user) : renderSignedOut()));

  function renderSignedOut() {
    root.innerHTML = `<div class="card acct-empty"><i class="fa-solid fa-circle-user"></i><h3>Sign in to your EF Academy account</h3><p>See your courses, purchases and security settings.</p>
      <div class="am-actions"><a class="btn btn-primary" href="#" data-auth="signin">Sign in</a><a class="btn btn-ghost" href="#" data-auth="signup">Create account</a></div></div>`;
  }

  async function render(user) {
    root.innerHTML = `<div class="acct-loading"><i class="fa-solid fa-spinner fa-spin"></i> Loading your account…</div>`;
    const [{ data: profile }, { data: enr }, { data: pays }, { data: manual }, { data: prog }, { data: factors }, level] = await Promise.all([
      DB.from("profiles").select("full_name").maybeSingle(),
      DB.from("enrollments").select("course_id, granted_at, source"),
      DB.from("payments").select("course_id, amount, currency, status, created_at").order("created_at", { ascending: false }).limit(20),
      DB.from("manual_payments").select("course_id, reference, status, created_at, note").order("created_at", { ascending: false }).limit(20),
      DB.from("progress").select("course_id, done"),
      DB.auth.mfa.listFactors(),
      AUTH.aal()
    ]);
    const totp = ((factors && factors.totp) || []).filter((f) => f.status === "verified");
    const progress = Object.fromEntries((prog || []).map((p) => [p.course_id, (p.done || []).length]));
    const ownedIds = new Set((enr || []).map((e) => e.course_id));
    const all = A.bundle && ownedIds.has(A.bundle.id);
    const myCourses = A.courses.filter((c) => all || ownedIds.has(c.id));

    root.innerHTML = `<div class="acct-grid">
      <div class="acct-main">
        <section class="card"><h3><i class="fa-solid fa-book-open-reader"></i> My courses</h3>
          ${myCourses.length ? `<div class="acct-courses">${myCourses.map((c) => { const d = progress[c.id] || 0, p = Math.round((d / 6) * 100);
            return `<a class="acct-course" href="course.html?c=${c.id}&l=${Math.min(6, d + 1)}"><i class="fa-solid ${c.icon}"></i><span><b>${esc(c.title)}</b><span class="oc-bar"><i style="width:${p}%"></i></span><small>${p}% complete</small></span><em>${d ? "Continue" : "Start"} <i class="fa-solid fa-arrow-right"></i></em></a>`; }).join("")}</div>`
            : `<p>You haven't enrolled in a course yet. <a class="link" href="training.html#online">Browse courses</a></p>`}
        </section>
        <section class="card"><h3><i class="fa-solid fa-receipt"></i> Purchases</h3>
          ${(pays && pays.length) || (manual && manual.length) ? `<table class="data-table"><thead><tr><th>Date</th><th>Course</th><th>Method</th><th>Status</th></tr></thead><tbody>
            ${(pays || []).map((p) => `<tr><td>${when(p.created_at)}</td><td>${esc(A.courseTitle(p.course_id))}</td><td>Online · ${esc(String(p.amount))} ${esc(p.currency)}</td><td><span class="st st-${esc(p.status)}">${esc(p.status)}</span></td></tr>`).join("")}
            ${(manual || []).map((m) => `<tr><td>${when(m.created_at)}</td><td>${esc(A.courseTitle(m.course_id))}</td><td>Manual · ref ${esc(m.reference)}</td><td><span class="st st-${esc(m.status)}">${esc(m.status)}</span>${m.note ? `<small class="st-note">${esc(m.note)}</small>` : ""}</td></tr>`).join("")}
            </tbody></table>` : "<p>No purchases yet.</p>"}
        </section>
      </div>
      <aside class="acct-side">
        <section class="card"><h3><i class="fa-solid fa-id-card"></i> Profile</h3>
          <form id="profForm" class="am-form" novalidate>
            <label class="am-full">Full name (printed on certificates)<input id="pName" type="text" maxlength="80" value="${esc((profile && profile.full_name) || "")}" /></label>
            <p class="acct-email"><i class="fa-solid fa-envelope"></i> ${esc(user.email)} ${user.email_confirmed_at ? '<span class="st st-successful">verified</span>' : '<span class="st st-pending">not verified</span>'}</p>
            <button class="btn btn-ghost btn-sm" type="submit">Save name</button></form>
        </section>
        <section class="card"><h3><i class="fa-solid fa-shield-halved"></i> Security</h3>
          <div class="sec-row"><div><b>2-step login</b><small>${totp.length ? "On — an authenticator code is required when you sign in." : "Off — add a code from an authenticator app for extra protection."}</small></div>
            ${totp.length ? `<button class="btn btn-ghost btn-sm" id="mfaOff">Turn off</button>` : `<button class="btn btn-primary btn-sm" id="mfaOn">Turn on</button>`}</div>
          <div id="mfaBox"></div>
          <form id="pwForm" class="am-form" novalidate><b class="sec-h">Change password</b>
            <input id="newPw" type="password" autocomplete="new-password" placeholder="New password (10+ characters, letters & numbers)" maxlength="128" />
            <button class="btn btn-ghost btn-sm" type="submit">Update password</button></form>
          <div class="sec-actions"><button class="btn btn-ghost btn-sm" id="outHere"><i class="fa-solid fa-right-from-bracket"></i> Sign out</button>
            <button class="btn btn-ghost btn-sm" id="outAll"><i class="fa-solid fa-power-off"></i> Sign out everywhere</button></div>
          <p class="hint">Session security level: <b>${level.current === "aal2" ? "2-step verified" : "password"}</b></p>
        </section>
      </aside></div>`;

    $("#profForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const name = $("#pName").value.trim().slice(0, 80);
      const { error } = await DB.from("profiles").update({ full_name: name }).eq("id", user.id);
      await DB.auth.updateUser({ data: { full_name: name } });
      EF.toast(error ? "Couldn't save — try again" : "Name saved");
    });
    $("#pwForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const pw = $("#newPw").value;
      if (pw.length < 10 || !/[A-Za-z]/.test(pw) || !/[0-9]/.test(pw)) return EF.toast("Use 10+ characters with letters and numbers");
      const { error } = await DB.auth.updateUser({ password: pw });
      if (error) return EF.toast(/reauth|recent/i.test(error.message) ? "For security, sign out and sign in again, then change your password" : "Couldn't change password — try again");
      $("#newPw").value = ""; EF.toast("Password updated");
    });
    $("#outHere").addEventListener("click", async () => { await AUTH.signOut(false); location.href = "training.html"; });
    $("#outAll").addEventListener("click", async () => { if (confirm("Sign out on all your devices?")) { await AUTH.signOut(true); location.href = "training.html"; } });

    const on = $("#mfaOn");
    if (on) on.addEventListener("click", async () => {
      const { data, error } = await DB.auth.mfa.enroll({ factorType: "totp", friendlyName: "EF Academy " + Date.now().toString(36) });
      if (error) return EF.toast("Couldn't start 2-step setup — try again");
      $("#mfaBox").innerHTML = `<div class="mfa-setup"><p><b>1.</b> Install an authenticator app (Google Authenticator, Microsoft Authenticator or Authy).</p>
        <p><b>2.</b> Scan this code:</p><img alt="QR code for 2-step login" src="${data.totp.qr_code}" width="180" height="180" />
        <p class="hint">Can't scan? Enter this key: <code>${esc(data.totp.secret)}</code></p>
        <p><b>3.</b> Enter the 6-digit code from the app:</p>
        <form id="mfaForm" class="mfa-row"><input id="mfaCode" inputmode="numeric" maxlength="6" autocomplete="one-time-code" placeholder="123456" /><button class="btn btn-primary btn-sm">Confirm</button></form></div>`;
      $("#mfaForm").addEventListener("submit", async (ev) => {
        ev.preventDefault();
        const r = await DB.auth.mfa.challengeAndVerify({ factorId: data.id, code: $("#mfaCode").value.trim() });
        if (r.error) return EF.toast("That code didn't work — try the newest one");
        EF.toast("2-step login is on"); render(user);
      });
    });
    const off = $("#mfaOff");
    if (off) off.addEventListener("click", async () => {
      if (!confirm("Turn off 2-step login? Your account will be less protected.")) return;
      const lv = await AUTH.aal();
      if (lv.current !== "aal2") { const u = await AUTH.ensure(); if (!u) return; }
      for (const f of totp) { const { error } = await DB.auth.mfa.unenroll({ factorId: f.id }); if (error) return EF.toast("Couldn't turn off — sign in with your code and try again"); }
      EF.toast("2-step login turned off"); render(user);
    });
  }
})();
