(function () {
  "use strict";

  var root = document.documentElement;
  root.classList.remove("no-js");
  root.classList.add("js");

  function $(selector, scope) {
    return (scope || document).querySelector(selector);
  }

  function $$(selector, scope) {
    return Array.prototype.slice.call((scope || document).querySelectorAll(selector));
  }

  /* ----------------------------------------------------------------------
     Header, scroll progress and mobile navigation
     ---------------------------------------------------------------------- */

  var header = $("#siteHeader");
  var progressBar = $("#progressBar");
  var menuToggle = $("#menuToggle");
  var mobileNav = $("#mobileNav");
  var mobileScrim = $("#mobileScrim");
  var menuOpen = false;
  var scrollTicking = false;

  function updateScrollUI() {
    var y = window.scrollY || window.pageYOffset || 0;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var ratio = max > 0 ? Math.min(Math.max(y / max, 0), 1) : 0;
    if (header) header.classList.toggle("is-scrolled", y > 12);
    if (progressBar) progressBar.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
    scrollTicking = false;
  }

  function requestScrollUI() {
    if (scrollTicking) return;
    scrollTicking = true;
    window.requestAnimationFrame(updateScrollUI);
  }

  window.addEventListener("scroll", requestScrollUI, { passive: true });
  window.addEventListener("resize", requestScrollUI);
  updateScrollUI();

  function setMenu(open, options) {
    var next = Boolean(open);
    var opts = options || {};
    if (!menuToggle || !mobileNav || next === menuOpen) return;
    menuOpen = next;
    header.classList.toggle("is-open", next);
    document.body.classList.toggle("menu-open", next);
    menuToggle.setAttribute("aria-expanded", String(next));
    menuToggle.setAttribute("aria-label", next ? "关闭菜单" : "打开菜单");

    if (next) {
      window.setTimeout(function () {
        var firstLink = mobileNav.querySelector("a");
        if (firstLink) firstLink.focus({ preventScroll: true });
      }, 80);
    } else if (opts.returnFocus) {
      menuToggle.focus({ preventScroll: true });
    }
  }

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener("click", function () {
      setMenu(!menuOpen);
    });

    if (mobileScrim) {
      mobileScrim.addEventListener("click", function () {
        setMenu(false, { returnFocus: true });
      });
    }

    mobileNav.addEventListener("click", function (event) {
      if (event.target.closest("a")) setMenu(false);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && menuOpen) {
        setMenu(false, { returnFocus: true });
        return;
      }

      if (event.key === "Tab" && menuOpen) {
        var menuFocusables = [menuToggle].concat($$("a", mobileNav));
        var firstFocusable = menuFocusables[0];
        var lastFocusable = menuFocusables[menuFocusables.length - 1];

        if (event.shiftKey && document.activeElement === firstFocusable) {
          event.preventDefault();
          lastFocusable.focus();
        } else if (!event.shiftKey && document.activeElement === lastFocusable) {
          event.preventDefault();
          firstFocusable.focus();
        }
      }
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 980 && menuOpen) setMenu(false);
    });
  }

  /* ----------------------------------------------------------------------
     Scroll reveals
     ---------------------------------------------------------------------- */

  var revealElements = $$(".reveal");

  if ("IntersectionObserver" in window) {
    var revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -7% 0px", threshold: 0.05 }
    );

    revealElements.forEach(function (element) {
      revealObserver.observe(element);
    });
  } else {
    revealElements.forEach(function (element) {
      element.classList.add("is-visible");
    });
  }

  /* ----------------------------------------------------------------------
     Feature filters
     ---------------------------------------------------------------------- */

  var featureGrid = $("#featureGrid");
  var filterGroup = $("#featureFilters");
  var filterStatus = $("#filterStatus");
  var filterButtons = $$(".filter-btn", filterGroup);
  var featureCards = $$(".feature-card", featureGrid);
  var filterNames = {
    all: "全部改动",
    purity: "纯净",
    freedom: "自由",
    performance: "性能",
    experience: "体验"
  };

  function applyFilter(filter) {
    if (!featureGrid || !filterNames[filter]) return;

    filterButtons.forEach(function (button) {
      var active = button.dataset.filter === filter;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });

    featureGrid.dataset.filter = filter;
    var visibleCount = 0;

    featureCards.forEach(function (card) {
      var show = filter === "all" || card.dataset.category === filter;
      card.hidden = !show;
      if (show) visibleCount += 1;
    });

    if (filterStatus) {
      filterStatus.innerHTML =
        "正在显示 <strong>" + visibleCount + "</strong> 项 · " + filterNames[filter];
    }
  }

  if (filterGroup && featureGrid) {
    filterGroup.addEventListener("click", function (event) {
      var button = event.target.closest(".filter-btn");
      if (!button || button.classList.contains("is-active")) return;
      applyFilter(button.dataset.filter);
    });

    filterGroup.addEventListener("keydown", function (event) {
      var currentIndex = filterButtons.indexOf(document.activeElement);
      if (currentIndex < 0) return;

      var nextIndex = currentIndex;
      if (event.key === "ArrowRight") nextIndex = (currentIndex + 1) % filterButtons.length;
      else if (event.key === "ArrowLeft") nextIndex = (currentIndex - 1 + filterButtons.length) % filterButtons.length;
      else if (event.key === "Home") nextIndex = 0;
      else if (event.key === "End") nextIndex = filterButtons.length - 1;
      else return;

      event.preventDefault();
      var nextButton = filterButtons[nextIndex];
      nextButton.focus();
      applyFilter(nextButton.dataset.filter);
    });
  }

  /* ----------------------------------------------------------------------
     Active section in the desktop navigation
     ---------------------------------------------------------------------- */

  var navLinks = $$(".primary-nav a");
  var navEntries = [];

  navLinks.forEach(function (link) {
    var id = link.getAttribute("href").replace("#", "");
    var section = document.getElementById(id);
    if (section) navEntries.push({ link: link, section: section });
  });

  function updateActiveNav() {
    if (!navEntries.length) return;
    var probe = (window.scrollY || window.pageYOffset || 0) + window.innerHeight * 0.34;
    var activeEntry = null;

    navEntries.forEach(function (entry) {
      var top = entry.section.getBoundingClientRect().top + (window.scrollY || window.pageYOffset || 0);
      if (probe >= top) activeEntry = entry;
    });

    navEntries.forEach(function (entry) {
      var active = entry === activeEntry;
      entry.link.classList.toggle("is-active", active);
      if (active) entry.link.setAttribute("aria-current", "location");
      else entry.link.removeAttribute("aria-current");
    });
  }

  window.addEventListener("scroll", updateActiveNav, { passive: true });
  window.addEventListener("resize", updateActiveNav);
  updateActiveNav();

  /* ----------------------------------------------------------------------
     Subtle pointer tilt for the hero control deck
     ---------------------------------------------------------------------- */

  var deck = $("#heroDeck");
  var heroVisual = $(".hero-visual");
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  if (deck && heroVisual && finePointer.matches && !reducedMotion.matches) {
    heroVisual.addEventListener("pointermove", function (event) {
      if (event.pointerType === "touch") return;
      var rect = deck.getBoundingClientRect();
      var x = (event.clientX - rect.left) / rect.width - 0.5;
      var y = (event.clientY - rect.top) / rect.height - 0.5;
      deck.style.setProperty("--ry", (x * 5).toFixed(2) + "deg");
      deck.style.setProperty("--rx", (-y * 4).toFixed(2) + "deg");
    });

    heroVisual.addEventListener("pointerleave", function () {
      deck.style.setProperty("--ry", "0deg");
      deck.style.setProperty("--rx", "0deg");
    });
  }

  /* ----------------------------------------------------------------------
     Copy the kernel release string
     ---------------------------------------------------------------------- */

  var copyButton = $("#copyKernel");
  var copyLabel = $("#copyKernelText");
  var copyResetTimer;

  function legacyCopy(text) {
    var textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.top = "-1000px";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    var succeeded = false;
    try {
      succeeded = document.execCommand("copy");
    } catch (error) {
      succeeded = false;
    }
    textarea.remove();
    return succeeded;
  }

  function copyToClipboard(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      return navigator.clipboard.writeText(text).then(
        function () { return true; },
        function () { return legacyCopy(text); }
      );
    }
    return Promise.resolve(legacyCopy(text));
  }

  if (copyButton && copyLabel) {
    copyButton.addEventListener("click", function () {
      var text = copyButton.getAttribute("data-copy") || "";
      copyToClipboard(text).then(function (succeeded) {
        window.clearTimeout(copyResetTimer);
        copyButton.classList.toggle("is-copied", succeeded);
        copyButton.setAttribute(
          "aria-label",
          succeeded ? "已复制内核版本串" : "复制失败，请手动选择版本串"
        );
        copyLabel.textContent = succeeded ? "已复制" : "请手动复制";
        copyResetTimer = window.setTimeout(function () {
          copyButton.classList.remove("is-copied");
          copyButton.setAttribute("aria-label", "复制内核版本串");
          copyLabel.textContent = "复制";
        }, 2000);
      });
    });
  }

  /* ----------------------------------------------------------------------
     Footer year
     ---------------------------------------------------------------------- */

  var year = $("#year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
