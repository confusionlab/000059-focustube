(function focusTube() {
  const ROOT_ID = "focustube-root";
  const TOP_SEARCH_ID = "focustube-top-search";
  const ROUTE_EVENTS = [
    "focustube-location-change",
    "yt-navigate-start",
    "yt-navigate-finish",
    "yt-page-data-updated",
    "popstate"
  ];
  let observer;
  let lastUrl = "";
  let renderFrame = 0;
  let didFocusHomeInput = false;

  function currentPath() {
    return window.location.pathname.replace(/\/+$/, "") || "/";
  }

  function isHomeLike() {
    const path = currentPath();
    return path === "/" || path === "/feed/explore" || path === "/feed/trending";
  }

  function isResults() {
    return currentPath() === "/results";
  }

  function isWatch() {
    return currentPath() === "/watch" || currentPath() === "/shorts";
  }

  function queryValue() {
    return new URLSearchParams(window.location.search).get("search_query") || "";
  }

  function searchUrl(query) {
    return `https://www.youtube.com/results?search_query=${encodeURIComponent(query.trim())}`;
  }

  function submitSearch(event) {
    event.preventDefault();
    const input = event.currentTarget.querySelector("input");
    const query = input ? input.value.trim() : "";
    if (!query) {
      input?.focus();
      return;
    }
    window.location.assign(searchUrl(query));
  }

  function searchIcon() {
    return `
      <svg class="ft-search-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="2"></circle>
        <path d="m16.5 16.5 4 4" stroke="currentColor" stroke-width="2" stroke-linecap="round"></path>
      </svg>
    `;
  }

  function arrowIcon() {
    return `
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M5 12h14" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"></path>
        <path d="m13 6 6 6-6 6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"></path>
      </svg>
    `;
  }

  function makeSearchForm({ compact = false } = {}) {
    const form = document.createElement("form");
    form.className = compact ? "ft-search-form ft-search-form-compact" : "ft-search-form";
    form.setAttribute("role", "search");
    form.innerHTML = `
      ${searchIcon()}
      <input
        class="ft-search-input"
        name="search_query"
        type="search"
        enterkeyhint="search"
        autocomplete="off"
        autocapitalize="none"
        spellcheck="false"
        placeholder="Search YouTube"
        aria-label="Search YouTube"
        value="${escapeHtml(queryValue())}"
      />
      <button class="ft-search-button" type="submit" aria-label="Search YouTube" title="Search">
        ${arrowIcon()}
      </button>
    `;
    form.addEventListener("submit", submitSearch);
    return form;
  }

  function escapeHtml(value) {
    return value.replace(/[&<>"']/g, (character) => {
      return {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
      }[character];
    });
  }

  function ensureHomeShell() {
    if (!document.body) return;

    let root = document.getElementById(ROOT_ID);
    if (!root) {
      root = document.createElement("div");
      root.id = ROOT_ID;
      root.className = "ft-shell";
      document.body.appendChild(root);
    }

    root.innerHTML = "";
    const card = document.createElement("main");
    card.className = "ft-card";
    card.innerHTML = `
      <div class="ft-logo" aria-label="FocusTube">
        <span class="ft-mark" aria-hidden="true"></span>
        <span>FocusTube</span>
      </div>
    `;
    card.appendChild(makeSearchForm());
    root.appendChild(card);

    if (didFocusHomeInput) return;
    didFocusHomeInput = true;
    requestAnimationFrame(() => {
      root.querySelector("input")?.focus();
    });
  }

  function removeHomeShell() {
    document.getElementById(ROOT_ID)?.remove();
    didFocusHomeInput = false;
  }

  function ensureTopSearch() {
    if (!isResults()) {
      removeTopSearch();
      return;
    }

    const parent = document.querySelector("ytd-page-manager, ytm-app, body");
    if (!parent) return;

    let topSearch = document.getElementById(TOP_SEARCH_ID);
    if (!topSearch) {
      topSearch = document.createElement("div");
      topSearch.id = TOP_SEARCH_ID;
      topSearch.className = "ft-top-search";
      topSearch.appendChild(makeSearchForm({ compact: true }));
      parent.prepend(topSearch);
      return;
    }

    const input = topSearch.querySelector("input");
    if (input && document.activeElement !== input) {
      input.value = queryValue();
    }
  }

  function removeTopSearch() {
    document.getElementById(TOP_SEARCH_ID)?.remove();
  }

  function setModeClasses() {
    const html = document.documentElement;
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const youtubeDark =
      html.hasAttribute("dark") ||
      document.body?.hasAttribute("dark") ||
      Boolean(document.querySelector("ytd-app[dark], ytm-app[dark]"));
    html.classList.add("ft-active");
    html.classList.toggle("ft-theme-dark", youtubeDark || prefersDark);
    html.classList.toggle("ft-theme-light", !youtubeDark && !prefersDark);
    html.classList.toggle("ft-search-shell-active", isHomeLike());
    html.classList.toggle("ft-results-focus", isResults());
    html.classList.toggle("ft-watch-focus", isWatch());
  }

  function render() {
    if (renderFrame) return;
    renderFrame = window.requestAnimationFrame(() => {
      renderFrame = 0;
      setModeClasses();
      if (isHomeLike()) {
        removeTopSearch();
        ensureHomeShell();
      } else {
        removeHomeShell();
        ensureTopSearch();
      }

      lastUrl = window.location.href;
    });
  }

  function startObserver() {
    if (observer) return;
    observer = new MutationObserver(() => {
      if (
        window.location.href !== lastUrl ||
        (isHomeLike() && !document.getElementById(ROOT_ID)) ||
        (isResults() && !document.getElementById(TOP_SEARCH_ID))
      ) {
        handleRouteChange();
      }
    });
    observer.observe(document.documentElement, {
      childList: true,
      subtree: true
    });
  }

  function patchHistoryNavigation() {
    const notify = () => window.dispatchEvent(new Event("focustube-location-change"));
    for (const method of ["pushState", "replaceState"]) {
      const original = history[method];
      history[method] = function patchedHistoryMethod(...args) {
        const result = original.apply(this, args);
        notify();
        return result;
      };
    }
  }

  function handleRouteChange() {
    setModeClasses();
    if (!isResults()) {
      removeTopSearch();
    }
    if (!isHomeLike()) {
      removeHomeShell();
    }
    render();
  }

  ROUTE_EVENTS.forEach((eventName) => {
    window.addEventListener(eventName, handleRouteChange, true);
  });

  setModeClasses();
  patchHistoryNavigation();
  render();
  if (document.body) {
    startObserver();
  } else {
    document.addEventListener(
      "DOMContentLoaded",
      () => {
        render();
        startObserver();
      },
      { once: true }
    );
  }
})();
