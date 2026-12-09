/* =========================================================
   TrimaxSecure - site scripts
   Each feature is a small function, one statement per line.
   ========================================================= */

(function () {
  "use strict";

  /* ---------- 1. Mega navigation ---------- */
  var header = document.querySelector(".site-header");
  var nav = document.getElementById("nav");
  var toggle = document.querySelector(".nav-toggle");
  var triggers = document.querySelectorAll(".nav-trigger");
  var overlay = document.createElement("div");
  var closeTimer = null;

  overlay.className = "nav-overlay";
  document.body.appendChild(overlay);

  function isDesktop() {
    return window.matchMedia("(min-width: 961px)").matches;
  }

  function closeAll() {
    triggers.forEach(function (trigger) {
      var panel = document.getElementById(trigger.getAttribute("aria-controls"));
      trigger.setAttribute("aria-expanded", "false");
      panel.classList.remove("open");
    });
    overlay.classList.remove("show");
  }

  function openPanel(trigger) {
    var panel = document.getElementById(trigger.getAttribute("aria-controls"));
    closeAll();
    trigger.setAttribute("aria-expanded", "true");
    panel.classList.add("open");
    if (isDesktop()) {
      overlay.classList.add("show");
    }
  }

  triggers.forEach(function (trigger) {
    var item = trigger.parentElement;

    // Click or tap toggles the panel
    trigger.addEventListener("click", function () {
      var isOpen = trigger.getAttribute("aria-expanded") === "true";

      // On desktop, hover already opened it, so a click keeps it open
      if (isOpen && !isDesktop()) {
        closeAll();
      } else {
        openPanel(trigger);
      }
    });

    // Hover opens the panel on desktop (small delay avoids flicker)
    item.addEventListener("mouseenter", function () {
      if (!isDesktop()) return;
      clearTimeout(closeTimer);
      openPanel(trigger);
    });

    item.addEventListener("mouseleave", function () {
      if (!isDesktop()) return;
      closeTimer = setTimeout(closeAll, 180);
    });
  });

  // Hover over the overlay or outside the nav closes everything
  overlay.addEventListener("click", closeAll);

  document.addEventListener("click", function (event) {
    if (!header.contains(event.target)) {
      closeAll();
    }
  });

  // Escape closes the panel and returns focus to its button
  document.addEventListener("keydown", function (event) {
    if (event.key !== "Escape") return;
    var openTrigger = document.querySelector('.nav-trigger[aria-expanded="true"]');
    closeAll();
    if (openTrigger) {
      openTrigger.focus();
    }
  });

  function closeMobileMenu() {
    nav.classList.remove("open");
    document.body.classList.remove("menu-open");
    if (toggle) {
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Open menu");
    }
    closeAll();
  }

  // Mobile menu button
  if (toggle) {
    toggle.addEventListener("click", function () {
      var isOpen = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", isOpen);
      toggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
      document.body.classList.toggle("menu-open", isOpen);
      if (!isOpen) {
        closeAll();
      }
    });
  }

  // Choosing a link closes the menu
  nav.addEventListener("click", function (event) {
    if (event.target.closest("a")) {
      closeMobileMenu();
    }
  });

  // Reset the mobile menu when the window grows to desktop size
  window.addEventListener("resize", function () {
    if (isDesktop()) {
      closeMobileMenu();
    }
  });


  /* ---------- 2. Partner logo carousel ---------- */
  var track = document.querySelector(".track");
  var nextButton = document.getElementById("next");
  var position = 0;

  function slideCarousel() {
    var items = track.children;
    var itemWidth = items[0].offsetWidth + 20;
    var visible = Math.max(1, Math.floor(track.parentElement.offsetWidth / itemWidth));

    if (position + visible >= items.length) {
      position = 0;
    } else {
      position = position + 1;
    }

    track.style.transform = "translateX(" + -position * itemWidth + "px)";
  }

  if (track && nextButton) {
    nextButton.addEventListener("click", slideCarousel);

    var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduceMotion) {
      setInterval(slideCarousel, 4000);
    }
  }


  /* ---------- 3. Subscribe button focuses the footer field ---------- */
  var subscribeButton = document.querySelector("[data-focus-news]");

  if (subscribeButton) {
    subscribeButton.addEventListener("click", function (event) {
      var field = document.querySelector(".news input");
      event.preventDefault();
      field.scrollIntoView({ behavior: "smooth", block: "center" });
      field.focus();
    });
  }


  /* ---------- 4. Form validation (demo only, no backend) ---------- */
  var emailPattern = /^\S+@\S+\.\S+$/;

  document.querySelectorAll("form").forEach(function (form) {
    form.addEventListener("submit", function (event) {
      var message = form.parentElement.querySelector(".form-msg") || form.querySelector(".form-msg");
      var isValid = true;

      event.preventDefault();

      form.querySelectorAll("input, select, textarea").forEach(function (field) {
        var missing = field.required && !field.value.trim();
        var badEmail = field.type === "email" && field.value && !emailPattern.test(field.value);
        var badNewsletter = form.classList.contains("news") && !emailPattern.test(field.value);
        var hasError = missing || badEmail || badNewsletter;

        field.classList.toggle("invalid", hasError);
        if (hasError) {
          isValid = false;
        }
      });

      if (!message) return;

      if (isValid) {
        message.className = "form-msg ok";
        message.textContent = "Thank you! We will be in touch shortly.";
        form.reset();
      } else {
        message.className = "form-msg err";
        message.textContent = "Please complete the required fields with valid details.";
      }
    });
  });


  /* ---------- 5. Header shadow and back-to-top button ---------- */
  var topButton = document.createElement("button");

  topButton.className = "to-top";
  topButton.setAttribute("aria-label", "Back to top");
  topButton.textContent = "↑";
  document.body.appendChild(topButton);

  topButton.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  function onScroll() {
    var scrolled = window.scrollY;
    header.classList.toggle("scrolled", scrolled > 10);
    topButton.classList.toggle("show", scrolled > 600);
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();


  /* ---------- 6. Reveal sections as they scroll into view ---------- */
  var revealItems = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );

    revealItems.forEach(function (item) {
      observer.observe(item);
    });
  } else {
    revealItems.forEach(function (item) {
      item.classList.add("in");
    });
  }
})();
