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

  function escapeHTML(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  /* ----------------------------------------------------------------------
     Header, reading progress & mobile navigation
     ---------------------------------------------------------------------- */

  var header = $("#siteHeader");
  var progressBar = $("#progressBar");
  var menuToggle = $("#menuToggle");
  var mobileNav = $("#mobileNav");
  var mobileScrim = $("#mobileScrim");
  var menuOpen = false;
  var scrollTicking = false;

  function updateChrome() {
    var y = window.scrollY || window.pageYOffset || 0;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var ratio = max > 0 ? Math.min(Math.max(y / max, 0), 1) : 0;
    if (header) header.classList.toggle("is-scrolled", y > 10);
    if (progressBar) progressBar.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
    scrollTicking = false;
  }

  function requestChromeUpdate() {
    if (scrollTicking) return;
    scrollTicking = true;
    window.requestAnimationFrame(updateChrome);
  }

  window.addEventListener("scroll", requestChromeUpdate, { passive: true });
  window.addEventListener("resize", requestChromeUpdate);
  updateChrome();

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

    window.addEventListener("resize", function () {
      if (window.innerWidth > 900 && menuOpen) setMenu(false);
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
      { rootMargin: "0px 0px -6% 0px", threshold: 0.05 }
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
     Code copy buttons
     ---------------------------------------------------------------------- */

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

  function copyText(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      return navigator.clipboard.writeText(text).then(
        function () { return true; },
        function () { return legacyCopy(text); }
      );
    }
    return Promise.resolve(legacyCopy(text));
  }

  document.addEventListener("click", function (event) {
    var button = event.target.closest(".code-copy");
    if (!button) return;
    var block = button.closest(".code-block");
    var code = block ? block.querySelector("code") : null;
    if (!code) return;
    var text = code.innerText.replace(/\n$/, "");
    copyText(text).then(function (succeeded) {
      window.clearTimeout(button._copyResetTimer);
      button.classList.toggle("is-copied", succeeded);
      button.textContent = succeeded ? "已复制" : "请手动复制";
      button.setAttribute("aria-label", succeeded ? "已复制代码" : "复制失败，请手动选择代码");
      button._copyResetTimer = window.setTimeout(function () {
        button.classList.remove("is-copied");
        button.textContent = "复制";
        button.setAttribute("aria-label", "复制代码");
      }, 1800);
    });
  });

  /* ----------------------------------------------------------------------
     Archive filters
     ---------------------------------------------------------------------- */

  var filterGroup = $("#archiveFilters");
  var archiveItems = $$(".archive-item");
  var archiveStatus = $("#archiveStatus");
  var archiveEmpty = $("#archiveEmpty");
  var filterButtons = filterGroup ? $$(".filter-btn", filterGroup) : [];
  var filterNames = { all: "全部", tutorial: "教程", note: "记录", essay: "随笔" };

  function applyArchiveFilter(filter) {
    if (!filterGroup || !filterNames[filter]) return;
    var visible = 0;
    filterButtons.forEach(function (button) {
      var active = button.dataset.filter === filter;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    archiveItems.forEach(function (item) {
      var show = filter === "all" || item.dataset.category === filter;
      item.hidden = !show;
      if (show) visible += 1;
    });
    if (archiveStatus) {
      archiveStatus.innerHTML = "正在显示 <strong>" + visible + "</strong> 篇 · " + filterNames[filter];
    }
    if (archiveEmpty) archiveEmpty.hidden = visible !== 0;
  }

  if (filterGroup) {
    filterGroup.addEventListener("click", function (event) {
      var button = event.target.closest(".filter-btn");
      if (!button || button.classList.contains("is-active")) return;
      applyArchiveFilter(button.dataset.filter);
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
      filterButtons[nextIndex].focus();
      applyArchiveFilter(filterButtons[nextIndex].dataset.filter);
    });
  }

  /* ----------------------------------------------------------------------
     Table of contents — scroll spy
     ---------------------------------------------------------------------- */

  var tocLinks = $$(".toc a[href^='#']");
  var tocTargets = [];

  tocLinks.forEach(function (link) {
    var id = link.getAttribute("href").slice(1);
    var target = document.getElementById(id);
    if (target) tocTargets.push({ link: link, target: target });
  });

  function updateToc() {
    if (!tocTargets.length) return;
    var probe = (window.scrollY || window.pageYOffset || 0) + window.innerHeight * 0.28;
    var activeHref = "";
    tocTargets.forEach(function (entry) {
      var top = entry.target.getBoundingClientRect().top + (window.scrollY || window.pageYOffset || 0);
      if (top <= probe) activeHref = "#" + entry.target.id;
    });
    tocLinks.forEach(function (link) {
      link.classList.toggle("is-active", link.getAttribute("href") === activeHref);
    });
  }

  if (tocTargets.length) {
    window.addEventListener("scroll", updateToc, { passive: true });
    window.addEventListener("resize", updateToc);
    updateToc();
  }

  /* ----------------------------------------------------------------------
     Search dialog
     ---------------------------------------------------------------------- */

  var searchDialog = $("#searchDialog");
  var searchInput = $("#searchInput");
  var searchResults = $("#searchResults");
  var searchEmpty = $("#searchEmpty");
  var searchIndex = Array.isArray(window.WHICE_BLOG_INDEX) ? window.WHICE_BLOG_INDEX : [];
  var searchOpener = null;
  var selectedResult = 0;
  var currentMatches = [];

  function searchNormalize(value) {
    return String(value || "").toLowerCase().replace(/\s+/g, " ").trim();
  }

  function updateSelectedResult() {
    if (!searchResults) return;
    var links = $$(".search-result", searchResults);
    links.forEach(function (link, index) {
      var active = index === selectedResult;
      link.classList.toggle("is-selected", active);
      link.setAttribute("aria-selected", String(active));
      if (active) link.scrollIntoView({ block: "nearest" });
    });
  }

  function renderSearch(query) {
    if (!searchResults) return;
    var normalized = searchNormalize(query);
    var terms = normalized ? normalized.split(" ") : [];
    currentMatches = searchIndex.filter(function (entry) {
      if (!terms.length) return true;
      var haystack = searchNormalize([entry.title, entry.excerpt, entry.category, entry.readTime, entry.slug].join(" "));
      return terms.every(function (term) { return haystack.indexOf(term) !== -1; });
    });

    selectedResult = 0;
    searchResults.innerHTML = currentMatches.map(function (entry) {
      return (
        '<a class="search-result' + (currentMatches.indexOf(entry) === 0 ? " is-selected" : "") + '" href="' + escapeHTML(entry.url) + '" role="option" aria-selected="' + (currentMatches.indexOf(entry) === 0 ? "true" : "false") + '">' +
          '<span class="search-result-cat">' + escapeHTML(entry.category) + '</span>' +
          '<h3>' + escapeHTML(entry.title) + '</h3>' +
          '<p>' + escapeHTML(entry.excerpt) + '</p>' +
          '<span class="search-result-go" aria-hidden="true">→</span>' +
        "</a>"
      );
    }).join("");

    if (searchEmpty) searchEmpty.hidden = currentMatches.length !== 0;
    searchResults.hidden = currentMatches.length === 0;
  }

  function openSearch(opener) {
    if (!searchDialog || !searchInput) return;
    searchOpener = opener || document.activeElement;
    if (typeof searchDialog.showModal === "function") {
      if (!searchDialog.open) searchDialog.showModal();
    } else {
      searchDialog.setAttribute("open", "");
    }
    searchInput.value = "";
    renderSearch("");
    window.setTimeout(function () {
      searchInput.focus();
    }, 30);
  }

  function closeSearch() {
    if (!searchDialog) return;
    if (searchDialog.open && typeof searchDialog.close === "function") searchDialog.close();
    else searchDialog.removeAttribute("open");
  }

  $$("[data-search-open]").forEach(function (button) {
    button.addEventListener("click", function () {
      openSearch(button);
    });
  });

  $$("[data-search-close]").forEach(function (button) {
    button.addEventListener("click", closeSearch);
  });

  if (searchDialog && searchInput) {
    searchInput.addEventListener("input", function () {
      renderSearch(searchInput.value);
    });

    searchInput.addEventListener("keydown", function (event) {
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        if (!currentMatches.length) return;
        var direction = event.key === "ArrowDown" ? 1 : -1;
        selectedResult = (selectedResult + direction + currentMatches.length) % currentMatches.length;
        updateSelectedResult();
      } else if (event.key === "Enter") {
        var chosen = currentMatches[selectedResult] || currentMatches[0];
        if (chosen) {
          event.preventDefault();
          closeSearch();
          window.location.href = chosen.url;
        }
      }
    });

    searchResults.addEventListener("click", function (event) {
      if (event.target.closest(".search-result")) closeSearch();
    });

    searchDialog.addEventListener("click", function (event) {
      if (event.target === searchDialog) closeSearch();
    });

    searchDialog.addEventListener("close", function () {
      document.body.classList.remove("search-open");
      if (searchOpener && typeof searchOpener.focus === "function") {
        searchOpener.focus({ preventScroll: true });
      }
    });
  }

  /* Global keyboard shortcuts */
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && searchDialog && searchDialog.open) {
      event.preventDefault();
      closeSearch();
      return;
    }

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
      return;
    }

    var target = event.target;
    var isTyping = target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT" || target.isContentEditable);
    var searchAlreadyOpen = searchDialog && searchDialog.hasAttribute("open");

    if (event.key === "/" && !isTyping && !searchAlreadyOpen && !event.metaKey && !event.ctrlKey && !event.altKey) {
      event.preventDefault();
      openSearch(document.activeElement);
    }
  });
})();
