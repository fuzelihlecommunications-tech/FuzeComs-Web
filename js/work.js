/* ==========================================================================
   FUZECOMS — WORK PAGE: category filtering
   Cards carry data-category="social creative ..."; filter buttons carry
   data-filter="social". "all" shows everything.
   ========================================================================== */
(function () {
  "use strict";
  var F = window.FUZE;
  if (!F) return;
  var $ = F.$, $$ = F.$$;

  var buttons = $$(".filter[data-filter]");
  var cards = $$(".archive-grid .work-card");
  var count = $("#filter-count");
  var empty = $("#filter-empty");
  if (!buttons.length || !cards.length) return;

  function apply(filter, pushState) {
    var shown = 0;
    cards.forEach(function (card) {
      var cats = (card.getAttribute("data-category") || "").split(/\s+/);
      var match = filter === "all" || cats.indexOf(filter) !== -1;
      card.classList.toggle("is-hidden", !match);
      if (match) shown++;
    });
    buttons.forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-filter") === filter));
    });
    if (count) {
      var label = filter === "all" ? "" : " in " + filter.toUpperCase();
      count.textContent = shown === 1 ? "Showing 1 project" + label : "Showing " + shown + " projects" + label;
    }
    if (empty) empty.classList.toggle("is-visible", shown === 0);
    if (pushState && window.history && history.replaceState) {
      var url = filter === "all" ? location.pathname : location.pathname + "?filter=" + filter;
      history.replaceState(null, "", url + location.hash);
    }
  }

  buttons.forEach(function (b) {
    b.addEventListener("click", function () { apply(b.getAttribute("data-filter"), true); });
  });

  // Deep link: work.html?filter=web
  var q = /[?&]filter=([a-z]+)/.exec(location.search);
  var valid = q && buttons.some(function (b) { return b.getAttribute("data-filter") === q[1]; });
  apply(valid ? q[1] : "all", false);
})();
