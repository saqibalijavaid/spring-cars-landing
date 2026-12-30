/* ==========================================================================
   Spring Cars — behaviour
   Plain ES5-compatible JS, no build step, no dependencies.
   ========================================================================== */

(function () {
  "use strict";

  /* ------------------------------------------------------------------------
     Config — the only values you need to touch when rebranding this page.
     WHATSAPP_NUMBER is digits only: country code, no "+", no spaces.
     0300 1234567  ->  923001234567
     ------------------------------------------------------------------------ */

  var WHATSAPP_NUMBER = "";   // empty while this is a pitch: every contact button is a placeholder
  var BUSINESS_NAME   = "Spring Cars";

  var doc  = document;
  var root = doc.documentElement;

  root.classList.remove("no-js");

  /* ------------------------------------------------------------------------
     Header — hairline border appears once the page has moved.
     ------------------------------------------------------------------------ */

  var header = doc.querySelector(".header");

  if (header) {
    var setStuck = function () {
      header.classList.toggle("is-stuck", window.scrollY > 8);
    };
    setStuck();
    window.addEventListener("scroll", setStuck, { passive: true });
  }

  /* ------------------------------------------------------------------------
     Mobile navigation
     ------------------------------------------------------------------------ */

  var burger = doc.getElementById("burger");
  var nav    = doc.getElementById("nav");

  if (burger && nav) {
    var setNav = function (open) {
      nav.classList.toggle("is-open", open);
      burger.setAttribute("aria-expanded", String(open));
      // Stop the page scrolling behind the full-screen panel.
      doc.body.style.overflow = open ? "hidden" : "";
    };

    burger.addEventListener("click", function () {
      setNav(!nav.classList.contains("is-open"));
    });

    // Any link inside the panel closes it — they are all same-page anchors.
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) setNav(false);
    });

    doc.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("is-open")) {
        setNav(false);
        burger.focus();
      }
    });

    // Returning to desktop width must not leave the body scroll-locked.
    var mq = window.matchMedia("(min-width: 861px)");
    var onChange = function (e) { if (e.matches) setNav(false); };
    if (mq.addEventListener) mq.addEventListener("change", onChange);
    else if (mq.addListener) mq.addListener(onChange);
  }

  /* ------------------------------------------------------------------------
     Reveal on scroll — staggered by a --d delay set in the markup.
     ------------------------------------------------------------------------ */

  var revealables = doc.querySelectorAll(".reveal");

  if (!window.IntersectionObserver ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    Array.prototype.forEach.call(revealables, function (el) {
      el.classList.add("in");
    });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("in");
        io.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -10% 0px", threshold: 0.06 });

    Array.prototype.forEach.call(revealables, function (el) { io.observe(el); });
  }

  /* ------------------------------------------------------------------------
     Booking form -> WhatsApp
     There is no server behind this page. The form composes a message and
     hands it to WhatsApp; nothing is sent until the guest presses send in
     WhatsApp itself. This is how bookings actually happen in this market,
     and it means the prototype is fully working from day one.
     ------------------------------------------------------------------------ */

  var form = doc.getElementById("bookForm");

  if (form) {
    // Stop anyone picking a date in the past.
    var dateEl = form.querySelector("#bDate");
    if (dateEl && !dateEl.min) {
      var now = new Date();
      var pad = function (n) { return String(n).padStart(2, "0"); };
      dateEl.min = now.getFullYear() + "-" + pad(now.getMonth() + 1) + "-" + pad(now.getDate());
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();

      var get = function (id) {
        var el = doc.getElementById(id);
        return el && el.value ? el.value.trim() : "";
      };

      var lines = [
        "Assalam o Alaikum, I'd like to book a car with " + BUSINESS_NAME + ".",
        "",
        "Name: "       + (get("bName")  || "-"),
        "Mobile: "     + (get("bPhone") || "-"),
        "Service: "    + (get("bService") || "-"),
        "Vehicle: "    + (get("bCar")   || "Any"),
        "Pick-up: "    + (get("bFrom")  || "-"),
        "Drop-off: "   + (get("bTo")    || "-"),
        "Date: "       + (get("bDate")  || "-"),
        "Time: "       + (get("bTime")  || "-"),
        "Passengers: " + (get("bPax")   || "-")
      ];

      var note = get("bNote");
      if (note) lines.push("Notes: " + note);

      var url = "https://wa.me/" + WHATSAPP_NUMBER +
                "?text=" + encodeURIComponent(lines.join("\n"));

      if (!WHATSAPP_NUMBER) return;
      window.open(url, "_blank", "noopener");
    });
  }

  /* ------------------------------------------------------------------------
     Footer year
     ------------------------------------------------------------------------ */

  var year = doc.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  /* ------------------------------------------------------------------------
     Placeholder links: while the contact details are placeholders, links
     pointing at "#" do nothing instead of jumping to the top of the page.
     ------------------------------------------------------------------------ */
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href="#"]');
    if (a) e.preventDefault();
  }, true);
})();
