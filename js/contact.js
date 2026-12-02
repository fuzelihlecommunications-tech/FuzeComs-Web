/* ==========================================================================
   FUZECOMS — CONTACT FORM
   Client-side validation + three submission modes (see js/site-config.js):
     1. formEndpoint set  → POST to that URL
     2. email set         → open the visitor's email app, pre-filled
     3. neither           → validate, then say plainly the form isn't connected
   ========================================================================== */
(function () {
  "use strict";
  var F = window.FUZE;
  if (!F) return;
  var $ = F.$, $$ = F.$$;
  var cfg = window.FUZE_CONFIG || {};

  var form = $("#enquiry-form");
  if (!form) return;
  var status = $("#form-status");
  var submitBtn = $("button[type=submit]", form);

  // Pre-select service from ?service=events etc.
  var m = /[?&]service=([a-z-]+)/.exec(location.search);
  if (m) {
    var sel = $("#service", form);
    if (sel && $('option[value="' + m[1] + '"]', sel)) sel.value = m[1];
  }

  var rules = {
    name:    { required: true,  msg: "Please tell us your name." },
    email:   { required: true,  msg: "Please enter a valid email address.", test: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v); } },
    phone:   { required: false, msg: "That phone number doesn't look right.", test: function (v) { return v.replace(/\D/g, "").length >= 7; } },
    service: { required: true,  msg: "Please choose a service." },
    message: { required: true,  msg: "Tell us a little about the project." }
  };

  function fieldWrap(el) { return el.closest(".field"); }

  function validateField(el) {
    var rule = rules[el.name];
    if (!rule) return true;
    var v = (el.value || "").trim();
    var ok = true;
    if (!v) ok = !rule.required;
    else if (rule.test) ok = rule.test(v);
    var wrap = fieldWrap(el);
    wrap.classList.toggle("has-error", !ok);
    el.setAttribute("aria-invalid", ok ? "false" : "true");
    var err = $(".field__error", wrap);
    if (err) err.textContent = ok ? "" : rule.msg;
    return ok;
  }

  $$("input, select, textarea", form).forEach(function (el) {
    if (!rules[el.name]) return;
    el.addEventListener("blur", function () { if (el.value || fieldWrap(el).classList.contains("has-error")) validateField(el); });
    el.addEventListener("input", function () { if (fieldWrap(el).classList.contains("has-error")) validateField(el); });
  });

  function show(type, title, text) {
    status.className = "form-status is-visible" + (type === "error" ? " is-error" : "");
    status.innerHTML = "";
    var s = document.createElement("strong"); s.textContent = title;
    var p = document.createElement("span"); p.textContent = text;
    status.appendChild(s); status.appendChild(p);
    status.setAttribute("tabindex", "-1");
    status.focus({ preventScroll: false });
  }

  function label(selectEl) { return selectEl.value ? selectEl.options[selectEl.selectedIndex].text : "Not specified"; }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var firstBad = null;
    $$("input, select, textarea", form).forEach(function (el) {
      if (rules[el.name] && !validateField(el) && !firstBad) firstBad = el;
    });
    if (firstBad) { firstBad.focus(); return; }

    // Honeypot: bots fill this in. Pretend success, send nothing.
    if ($("#website", form).value) { form.reset(); show("ok", "Thank you.", "Your enquiry has been received."); return; }

    var data = new FormData(form);
    var serviceText = label($("#service", form));

    if (cfg.formEndpoint) {
      submitBtn.disabled = true;
      fetch(cfg.formEndpoint, { method: "POST", body: data, headers: { Accept: "application/json" } })
        .then(function (r) {
          if (!r.ok) throw new Error("HTTP " + r.status);
          form.reset();
          show("ok", "Enquiry sent.", "Thank you — we'll be in touch about your project.");
        })
        .catch(function () {
          show("error", "That didn't go through.", cfg.email ? "Please try again, or email us at " + cfg.email + "." : "Please try again in a moment.");
        })
        .then(function () { submitBtn.disabled = false; });
      return;
    }

    if (cfg.email) {
      var body = [
        "Name: " + data.get("name"),
        "Business / Organisation: " + (data.get("business") || "-"),
        "Email: " + data.get("email"),
        "Phone: " + (data.get("phone") || "-"),
        "Service: " + serviceText,
        "Budget: " + label($("#budget", form)),
        "Timeline: " + label($("#timeline", form)),
        "",
        "Project description:",
        data.get("message")
      ].join("\n");
      location.href = "mailto:" + cfg.email + "?subject=" + encodeURIComponent("Project enquiry — " + serviceText + " — " + data.get("name")) + "&body=" + encodeURIComponent(body);
      show("ok", "Your email app should open.", "Send the pre-filled message to complete your enquiry. If nothing opened, email us directly at " + cfg.email + ".");
      return;
    }

    show("error", "Form not connected yet.", "Your details passed validation, but this form isn't linked to an inbox yet. Site owner: add a formEndpoint or email in js/site-config.js.");
  });
})();
