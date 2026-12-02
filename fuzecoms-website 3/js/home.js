/* ==========================================================================
   FUZECOMS — HOME PAGE SCRIPTS
   Hero cursor glow, service number roll, philosophy "fuse", process tabs,
   screen → real-life scroll transition.
   ========================================================================== */
(function () {
  "use strict";
  var F = window.FUZE;
  if (!F) return;
  var $ = F.$, $$ = F.$$, reduce = F.reduce;

  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }

  /* ---------- Hero: glow follows the pointer ---------- */
  var hero = $("[data-hero]");
  if (hero && F.finePointer && !reduce) {
    hero.addEventListener("mousemove", function (e) {
      var r = hero.getBoundingClientRect();
      hero.style.setProperty("--mx", ((e.clientX - r.left) / r.width * 100).toFixed(1) + "%");
      hero.style.setProperty("--my", ((e.clientY - r.top) / r.height * 100).toFixed(1) + "%");
    });
  }

  /* ---------- Services: number roll on hover/focus ---------- */
  if (!reduce) {
    $$(".svc__row").forEach(function (row) {
      var el = $(".svc__no", row);
      if (!el) return;
      var target = parseInt(el.getAttribute("data-count"), 10);
      var timer = null;
      function roll() {
        clearInterval(timer);
        var n = 0;
        timer = setInterval(function () {
          n++;
          el.textContent = ("0" + n).slice(-2);
          if (n >= target) clearInterval(timer);
        }, 55);
      }
      row.addEventListener("mouseenter", roll);
      row.addEventListener("focus", roll);
    });
  }

  /* ---------- Process: accessible tabs ---------- */
  var tablist = $(".process__tabs");
  if (tablist) {
    var tabs = $$('[role="tab"]', tablist);
    var panels = $$(".process__panel");
    function select(i, focus) {
      tabs.forEach(function (t, idx) {
        var on = idx === i;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
        panels[idx].classList.toggle("is-active", on);
        panels[idx].hidden = false; // visibility handled by CSS so the transition can play
        panels[idx].setAttribute("aria-hidden", String(!on));
      });
      if (focus) tabs[i].focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { select(i); });
      if (F.finePointer) t.addEventListener("mouseenter", function () { select(i); });
      t.addEventListener("keydown", function (e) {
        var k = e.key, n = tabs.length, next = null;
        if (k === "ArrowDown" || k === "ArrowRight") next = (i + 1) % n;
        if (k === "ArrowUp" || k === "ArrowLeft") next = (i - 1 + n) % n;
        if (k === "Home") next = 0;
        if (k === "End") next = n - 1;
        if (next !== null) { e.preventDefault(); select(next, true); }
      });
    });
    select(0);
  }

  /* ---------- Events: screen → real life, driven by scroll ---------- */
  var stage = $(".sr-stage");
  if (stage && !reduce) {
    function updateStage() {
      var vh = window.innerHeight;
      var r = stage.getBoundingClientRect();
      var t = clamp((vh - r.top) / (vh * 0.9), 0, 1); // 0 when entering, 1 when near the top
      stage.style.setProperty("--p", (1 - t).toFixed(3));
    }
    stage.style.setProperty("--p", "1");
    updateStage();
    window.addEventListener("scroll", updateStage, { passive: true });
    window.addEventListener("resize", updateStage);
  }
})();
