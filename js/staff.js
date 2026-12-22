/* ==========================================================
   EF ACADEMY — staff dashboard
   Every action is enforced on the server: the database functions
   reject anyone who is not in the staff table AND signed in with
   2-step login (aal2). This page only displays the results.
   ========================================================== */
(() => {
  "use strict";
  const EF = window.EF, esc = EF.esc;
  const AUTH = EF.auth, DB = AUTH && AUTH.client;
  const A = window.EFAcademy;
  const root = document.getElementById("staffApp");
  if (!root || !AUTH) return;
  const $ = (s, r = document) => r.querySelector(s);
  const when = (d) => new Date(d).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  const msg = (icon, h, p, act = "") => `<div class="card acct-empty"><i class="fa-solid ${icon}"></i><h3>${h}</h3><p>${p}</p>${act}</div>`;

  if (!AUTH.available) { root.innerHTML = msg("fa-screwdriver-wrench", "Backend not configured", EF.isLocal ? "Open the published website to use the staff dashboard." : "Add the Supabase details in js/academy-config.js."); return; }

  AUTH.onChange(async (user) => {
    if (!user) { root.innerHTML = msg("fa-user-lock", "Staff sign-in required", "Sign in with your staff account.", `<a class="btn btn-primary" href="#" data-auth="signin">Sign in</a>`); return; }
    const lv = await AUTH.aal();
    if (lv.current !== "aal2") {
      if (lv.next === "aal2") { root.innerHTML = msg("fa-shield-halved", "Enter your 2-step code", "Staff actions need 2-step verification.", `<button class="btn btn-primary" id="needMfa">Enter code</button>`); $("#needMfa").addEventListener("click", () => AUTH.ensure()); }
      else root.innerHTML = msg("fa-shield-halved", "Turn on 2-step login first", "For security, staff accounts must use 2-step login. Turn it on in your account, then come back.", `<a class="btn btn-primary" href="account.html">Open my account</a>`);
      return;
    }
    load();
  });

  async function load() {
    root.innerHTML = `<div class="acct-loading"><i class="fa-solid fa-spinner fa-spin"></i> Loading…</div>`;
    const [man, sales] = await Promise.all([DB.rpc("staff_manual_payments"), DB.rpc("staff_recent_sales")]);
    if (man.error) {
      const m = man.error.message || "";
      root.innerHTML = /staff_only/.test(m) ? msg("fa-ban", "Not a staff account", "This account doesn't have staff access. Ask the owner to add you in Supabase (table: staff).")
        : /mfa_required/.test(m) ? msg("fa-shield-halved", "2-step verification required", "Sign out and sign in again with your authenticator code.") : msg("fa-triangle-exclamation", "Couldn't load", "Check your connection and refresh.");
      return;
    }
    const pending = man.data.filter((r) => r.status === "pending");
    const opts = A.courses.map((c) => `<option value="${c.id}">${esc(c.title)}</option>`).join("") + (A.bundle ? `<option value="${A.bundle.id}">${esc(A.bundle.title)}</option>` : "");
    root.innerHTML = `
      <section class="card"><h3><i class="fa-solid fa-hourglass-half"></i> Old manual payment records <span class="count">${pending.length}</span></h3>
        <p class="hint">Payments are now card-only, so no new manual claims can be submitted. These are older records. Approve one only after you have seen the money in your bank account. Every decision is recorded in the audit log.</p>
        ${man.data.length ? `<div class="table-scroll"><table class="data-table"><thead><tr><th>Submitted</th><th>Student</th><th>Course</th><th>Method / reference</th><th>Status</th><th></th></tr></thead><tbody>
          ${man.data.map((r) => `<tr><td>${when(r.created_at)}</td><td><b>${esc(r.full_name || "")}</b><small>${esc(r.email)}</small></td><td>${esc(A.courseTitle(r.course_id))}</td>
            <td>${esc(r.method === "bank" ? "Bank" : "Mobile money")}<small>ref ${esc(r.reference)}${r.phone ? " · " + esc(r.phone) : ""}</small></td>
            <td><span class="st st-${esc(r.status)}">${esc(r.status)}</span>${r.note ? `<small>${esc(r.note)}</small>` : ""}</td>
            <td>${r.status === "pending" ? `<div class="row-act"><button class="btn btn-primary btn-sm" data-ok="${r.id}">Approve</button><button class="btn btn-ghost btn-sm" data-no="${r.id}">Reject</button></div>` : ""}</td></tr>`).join("")}
          </tbody></table></div>` : "<p>No manual payments yet.</p>"}
      </section>
      <section class="card"><h3><i class="fa-solid fa-user-plus"></i> Grant or revoke access</h3>
        <form id="grantForm" class="fgrid" novalidate>
          <label>Student email (must have an account)<input id="gEmail" type="email" maxlength="120" /></label>
          <label>Course<select id="gCourse">${opts}</select></label>
          <div class="row-act full"><button class="btn btn-primary btn-sm" type="submit" data-act="grant">Grant access</button><button class="btn btn-ghost btn-sm" type="submit" data-act="revoke">Revoke access</button></div>
        </form>
      </section>
      <section class="card"><h3><i class="fa-solid fa-chart-line"></i> Recent online payments</h3>
        ${sales.data && sales.data.length ? `<div class="table-scroll"><table class="data-table"><thead><tr><th>Date</th><th>Student</th><th>Course</th><th>Amount</th><th>Status</th></tr></thead><tbody>
          ${sales.data.map((s) => `<tr><td>${when(s.created_at)}</td><td>${esc(s.email)}</td><td>${esc(A.courseTitle(s.course_id))}</td><td>${esc(String(s.amount))} ${esc(s.currency)}</td><td><span class="st st-${esc(s.status)}">${esc(s.status)}</span></td></tr>`).join("")}
          </tbody></table></div>` : "<p>No online payments yet.</p>"}
      </section>`;

    root.querySelectorAll("[data-ok],[data-no]").forEach((b) => b.addEventListener("click", async () => {
      const approve = b.hasAttribute("data-ok"), id = b.dataset.ok || b.dataset.no;
      const note = approve ? null : prompt("Reason for rejecting (shown to the student):", "Payment not found");
      if (!approve && note === null) return;
      if (approve && !confirm("Approve this payment and unlock the course?")) return;
      const { error } = await DB.rpc("staff_review_manual", { p_id: id, p_approve: approve, p_note: note });
      EF.toast(error ? "Failed: " + (error.message || "error") : approve ? "Approved — course unlocked" : "Rejected");
      load();
    }));
    let act = "grant";
    root.querySelectorAll("#grantForm [data-act]").forEach((b) => b.addEventListener("click", () => { act = b.dataset.act; }));
    $("#grantForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const email = $("#gEmail").value.trim(), course = $("#gCourse").value;
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return EF.toast("Enter the student's email");
      if (!confirm(`${act === "grant" ? "Grant" : "Revoke"} ${A.courseTitle(course)} for ${email}?`)) return;
      const { error } = await DB.rpc(act === "grant" ? "staff_grant" : "staff_revoke", { p_email: email, p_course: course });
      EF.toast(error ? (/user_not_found/.test(error.message) ? "No account with that email — ask them to sign up first" : "Failed: " + error.message) : "Done");
    });
  }
})();
