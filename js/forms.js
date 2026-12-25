/* Short contact and survey forms */
(function () {
  "use strict";
  const preset = new URLSearchParams(location.search).get("msg");
  document.querySelectorAll("form.cl-form").forEach((form) => {
    if (preset && form.elements.Message && !form.elements.Message.value) form.elements.Message.value = preset.slice(0, 2000);
    const status = form.querySelector(".cl-status");
    const button = form.querySelector("button[type=submit]");
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const data = {};
      new FormData(form).forEach((v, k) => { if (k !== "_hp" && String(v).trim()) data[k] = String(v).trim(); });
      if (form.elements._hp.value) return;
      const subject = form.dataset.subject;
      const contact = data.Contact || data["Contact (optional)"] || "";
      const replyTo = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(contact) ? contact : "";
      button.disabled = true;
      status.textContent = "Sending...";
      const ok = window.EF && EF.sendMail ? await EF.sendMail(data, subject, replyTo) : false;
      button.disabled = false;
      if (ok) { form.reset(); status.textContent = form.dataset.thanks; return; }
      if (EF.mailStatus && EF.mailStatus.reason === "limit") { status.textContent = EF.mailStatus.message; return; }
      status.textContent = "We could not send this. Your answers are still here. ";
      const a = document.createElement("a");
      const body = Object.entries(data).map(([k, v]) => k + ": " + v).join("\n");
      a.href = "mailto:erifusionlab@gmail.com?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
      a.textContent = "Send by email instead";
      status.append(a);
    });
  });
})();
