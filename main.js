/* ==========================================================================
   FUZECOMS — MAIN (runs on every page)
   Dependency-free. Modules: config → header → menu → reveal → transitions →
   cursor → magnetic → parallax.
   Respects prefers-reduced-motion: motion effects are skipped, content is
   always shown.
   ========================================================================== */
(function () {
  "use strict";

  var root = document.documentElement;
  var cfg = window.FUZE_CONFIG || {};
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  /* ---------- 1. Config → page (images, contact, social) ---------- */
  function applyConfig() {
    // Images: swap a labelled placeholder for the real file when a path is set
    $$("[data-img]").forEach(function (box) {
      var src = cfg.images && cfg.images[box.getAttribute("data-img")];
      if (!src) return;
      var img = new Image();
      img.alt = box.getAttribute("data-alt") || "";
      img.decoding = "async";
      img.loading = box.hasAttribute("data-eager") ? "eager" : "lazy";
      img.onload = function () {
        box.appendChild(img);
        box.classList.remove("ph");
        var label = $(".media__label", box);
        if (label) label.remove();
      };
      img.src = src;
    });

    // Contact details
    var map = { email: cfg.email, phone: cfg.phone, location: cfg.location };
    $$("[data-contact]").forEach(function (el) {
      var key = el.getAttribute("data-contact");
      var val = map[key];
      if (!val) return;
      el.textContent = val;
      el.classList.remove("placeholder-text");
      if (el.tagName === "A") {
        if (key === "email") el.href = "mailto:" + val;
        if (key === "phone") el.href = "tel:" + val.replace(/[^+\d]/g, "");
      }
    });

    // Hide the "placeholders" developer note once real details exist
    if (cfg.email || cfg.phone || cfg.location) {
      $$("[data-dev-note]").forEach(function (n) { n.remove(); });
    }

    // Social links
    $$("[data-social]").forEach(function (a) {
      var url = cfg.social && cfg.social[a.getAttribute("data-social")];
      if (!url) return;
      a.href = url;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.classList.remove("placeholder-text");
    });
  }

  /* ---------- 2. Header (compact on scroll) + scroll progress ---------- */
  var header = $("[data-header]");
  var progress = $(".progress span");
  var ticking = false;

  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      var y = window.pageYOffset || root.scrollTop;
      if (header) header.classList.toggle("is-scrolled", y > 24);
      if (progress) {
        var max = root.scrollHeight - window.innerHeight;
        progress.style.transform = "scaleX(" + (max > 0 ? Math.min(1, y / max) : 0) + ")";
      }
      parallaxUpdate(y);
      ticking = false;
    });
  }

  /* ---------- 3. Mobile menu ---------- */
  function initMenu() {
    var toggle = $(".menu-toggle");
    var menu = $("#menu");
    if (!toggle || !menu) return;
    var label = $(".menu-toggle__label", toggle);
    var lastFocus = null;

    function focusables() {
      return $$("a[href], button:not([disabled])", menu).concat([toggle]);
    }
    function setOpen(open) {
      menu.classList.toggle("is-open", open);
      document.body.classList.toggle("menu-lock", open);
      toggle.setAttribute("aria-expanded", String(open));
      if (label) label.textContent = open ? "Close" : "Menu";
      menu.setAttribute("aria-hidden", String(!open));
      if (open) {
        lastFocus = document.activeElement;
        var first = $("a", menu);
        if (first) setTimeout(function () { first.focus({ preventScroll: true }); }, 350);
      } else if (lastFocus) {
        toggle.focus({ preventScroll: true });
      }
    }
    menu.setAttribute("aria-hidden", "true");
    toggle.addEventListener("click", function () { setOpen(!menu.classList.contains("is-open")); });
    menu.addEventListener("click", function (e) {
      if (e.target.closest("a")) setOpen(false);
    });
    document.addEventListener("keydown", function (e) {
      if (!menu.classList.contains("is-open")) return;
      if (e.key === "Escape") { setOpen(false); return; }
      if (e.key === "Tab") { // simple focus trap
        var items = focusables();
        var first = items[0], last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 1180 && menu.classList.contains("is-open")) setOpen(false);
    });
  }

  /* ---------- 4. Scroll reveals ---------- */
  function initReveal() {
    var targets = $$("[data-reveal], [data-mask], [data-lines]");
    if (!targets.length) return;
    if (reduce || !("IntersectionObserver" in window)) {
      targets.forEach(function (el) { el.classList.add("is-in"); });
      return;
    }
    /* Masked elements are clipped to zero area before reveal, and browsers then
       report them as never intersecting. So we observe their parent instead. */
    var map = new Map();
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          (map.get(entry.target) || [entry.target]).forEach(function (el) { el.classList.add("is-in"); });
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    targets.forEach(function (el) {
      var watch = el.hasAttribute("data-mask") && el.parentElement ? el.parentElement : el;
      if (watch !== el) { map.set(watch, (map.get(watch) || []).concat(el)); }
      if (watch === el || map.get(watch).length === 1) io.observe(watch);
    });
  }

  /* ---------- 5. Page transitions ---------- */
  function initTransitions() {
    if (reduce) return;
    var logo = $(".pt img");
    if (logo && !logo.getAttribute("src")) logo.setAttribute("src", logo.getAttribute("data-src"));

    document.addEventListener("click", function (e) {
      var a = e.target.closest("a[href]");
      if (!a || e.defaultPrevented) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      if (a.target && a.target !== "_self") return;
      if (a.hasAttribute("download")) return;
      var url;
      try { url = new URL(a.href, location.href); } catch (err) { return; }
      if (url.origin !== location.origin || !/\.html?$|\/$/.test(url.pathname)) return;
      if (url.pathname === location.pathname && url.search === location.search) return; // same page / hash jump
      e.preventDefault();
      try { sessionStorage.setItem("fz-pt", "1"); } catch (err) { /* ignore */ }
      root.classList.add("pt-leave");
      setTimeout(function () { location.href = url.href; }, 560);
    });

    // Back/forward cache: make sure the cover is gone when returning to a page
    window.addEventListener("pageshow", function (e) {
      if (e.persisted) root.classList.remove("pt-leave");
    });
  }

  /* ---------- 6. Cursor (desktop pointers only) ---------- */
  function initCursor() {
    if (reduce || !finePointer) return;
    var ring = document.createElement("div");
    ring.className = "cursor";
    ring.setAttribute("aria-hidden", "true");
    document.body.appendChild(ring);
    root.classList.add("has-cursor");

    var x = -100, y = -100, cx = x, cy = y;
    document.addEventListener("mousemove", function (e) {
      x = e.clientX; y = e.clientY;
      ring.classList.add("is-visible");
    }, { passive: true });
    document.addEventListener("mouseleave", function () { ring.classList.remove("is-visible"); });
    document.addEventListener("mouseover", function (e) {
      ring.classList.toggle("is-hover", !!e.target.closest("a, button, [data-cursor], select, label"));
    });
    (function loop() {
      cx += (x - cx) * 0.18; cy += (y - cy) * 0.18;
      ring.style.transform = "translate3d(" + cx + "px," + cy + "px,0)";
      requestAnimationFrame(loop);
    })();
  }

  /* ---------- 7. Magnetic buttons ---------- */
  function initMagnetic() {
    if (reduce || !finePointer) return;
    $$("[data-magnetic]").forEach(function (el) {
      el.addEventListener("mousemove", function (e) {
        var r = el.getBoundingClientRect();
        var dx = (e.clientX - (r.left + r.width / 2)) * 0.28;
        var dy = (e.clientY - (r.top + r.height / 2)) * 0.34;
        el.style.transform = "translate(" + dx + "px," + dy + "px)";
      });
      el.addEventListener("mouseleave", function () { el.style.transform = ""; });
    });
  }

  /* ---------- 8. Light parallax ---------- */
  var parallaxEls = [];
  function initParallax() {
    if (reduce) return;
    parallaxEls = $$("[data-parallax]");
  }
  function parallaxUpdate(y) {
    if (!parallaxEls.length) return;
    var vh = window.innerHeight;
    parallaxEls.forEach(function (el) {
      var r = el.parentElement.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      var speed = parseFloat(el.getAttribute("data-parallax")) || 0.1;
      el.style.setProperty("--prx", ((r.top + r.height / 2 - vh / 2) * -speed).toFixed(1) + "px");
    });
  }

  /* ---------- Boot ---------- */
  applyConfig();
  initMenu();
  initReveal();
  initTransitions();
  initCursor();
  initMagnetic();
  initParallax();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  // Shared helper for page scripts
  window.FUZE = { reduce: reduce, finePointer: finePointer, $: $, $$: $$ };
})();
