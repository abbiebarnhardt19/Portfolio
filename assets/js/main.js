/* =====================================================================
   main.js: small optional enhancements.
   The site works fully WITHOUT this file. JavaScript only adds:
     1. Cursor spotlight on the background (desktop)
     2. Highlighting the current section in the home-page nav
     3. A full-screen viewer when you click a screenshot
     4. The current year in the footer
   ===================================================================== */

(function () {
  "use strict";

  /* Respect "reduce motion" device settings */
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var canHover = window.matchMedia("(hover: hover)").matches;

  /* -------------------------------------------------------------------
     1. CURSOR SPOTLIGHT
     Updates two CSS variables (--x, --y) that style.css uses for the
     soft white glow behind the page. requestAnimationFrame keeps it smooth.
     ------------------------------------------------------------------- */
  if (canHover && !reduceMotion) {
    var ticking = false;
    window.addEventListener("mousemove", function (e) {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        document.body.style.setProperty("--x", e.clientX + "px");
        document.body.style.setProperty("--y", e.clientY + "px");
        ticking = false;
      });
    });
  }

  /* -------------------------------------------------------------------
     2. ACTIVE NAV LINK
     Watches each home-page section. When a section crosses the middle
     of the screen, its nav link gets the "active" class.
     Only runs on pages that have .side-nav (the home page).
     ------------------------------------------------------------------- */
  var navLinks = document.querySelectorAll(".side-nav a[href^='#']");
  if (navLinks.length && "IntersectionObserver" in window) {
    var byId = {};
    navLinks.forEach(function (a) { byId[a.getAttribute("href").slice(1)] = a; });

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (a) { a.classList.remove("active"); a.removeAttribute("aria-current"); });
        var link = byId[entry.target.id];
        if (link) { link.classList.add("active"); link.setAttribute("aria-current", "true"); }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });  /* a thin band across the middle of the screen */

    Object.keys(byId).forEach(function (id) {
      var section = document.getElementById(id);
      if (section) observer.observe(section);
    });
  }

  /* -------------------------------------------------------------------
     3. SCREENSHOT LIGHTBOX
     Any <img> inside <figure class="shot"> opens full-size when clicked.
     Close with the X button, by clicking the dark background, or Escape.
     ------------------------------------------------------------------- */
  var shots = document.querySelectorAll(".shot img");
  if (shots.length) {
    var box = document.createElement("div");
    box.className = "lightbox";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    box.setAttribute("aria-label", "Enlarged screenshot");
    box.innerHTML = '<button type="button" aria-label="Close">&times;</button>' +
                    '<div><img alt=""><p></p></div>';
    document.body.appendChild(box);

    var bigImg = box.querySelector("img");
    var caption = box.querySelector("p");
    var closeBtn = box.querySelector("button");
    var lastFocus = null;

    function open(img) {
      lastFocus = img;
      bigImg.src = img.currentSrc || img.src;
      bigImg.alt = img.alt;
      var cap = img.closest("figure").querySelector("figcaption");
      caption.textContent = cap ? cap.textContent : "";
      box.classList.add("open");
      closeBtn.focus();
    }
    function close() {
      box.classList.remove("open");
      if (lastFocus) lastFocus.focus();
    }

    shots.forEach(function (img) {
      img.tabIndex = 0;                      /* reachable by keyboard */
      img.setAttribute("role", "button");
      img.addEventListener("click", function () { open(img); });
      img.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(img); }
      });
    });
    closeBtn.addEventListener("click", close);
    box.addEventListener("click", function (e) { if (e.target === box) close(); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && box.classList.contains("open")) close();
    });
  }

  /* -------------------------------------------------------------------
     4. FOOTER YEAR
     ------------------------------------------------------------------- */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
})();