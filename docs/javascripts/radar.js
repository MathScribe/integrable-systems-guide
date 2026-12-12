(() => {
  const PAGE_SIZE = 20;
  const { fold, compileQuery } = typeof module !== "undefined" && module.exports
    ? require("./paper-search.js") : window.paperSearch;
  const isoDate = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  const cleanDate = (value) => /^\d{4}-\d{2}-\d{2}$/.test(value || "") ? value : "";

  function defaultDateRange(from, to, earliest, today = isoDate(new Date())) {
    return { from: cleanDate(from) || earliest, to: cleanDate(to) || today };
  }

  function filterEntries(entries, filters, today = isoDate(new Date())) {
    const matches = compileQuery(filters.q);
    let from = filters.period === "custom" ? filters.from : "";
    let to = filters.period === "custom" ? filters.to : "";
    if (["30", "90"].includes(filters.period)) {
      const start = new Date(`${today}T12:00:00`);
      start.setDate(start.getDate() - Number(filters.period) + 1);
      from = isoDate(start);
      to = today;
    }
    if (from && to && from > to) return [];
    return entries.filter((entry) => (
      (!from || entry.date >= from) && (!to || entry.date <= to)
      && (!filters.topic || entry.directions.includes(filters.topic))
      && (!filters.batch || (filters.batch === "all" ? entry.batch : entry.batch === filters.batch))
      && matches(entry)
    ));
  }

  function paginate(entries, requestedPage, size = PAGE_SIZE) {
    const pages = Math.ceil(entries.length / size);
    const page = Math.min(Math.max(1, Number(requestedPage) || 1), Math.max(1, pages));
    const start = (page - 1) * size;
    return { page, pages, start, entries: entries.slice(start, start + size) };
  }

  function createCollection(index, firstPage, fetchJSON) {
    const entries = index.rows.map(([anchor, date, directions, batch], offset) => ({
      anchor, date, directions, batch, offset,
    }));
    let queries;
    const chunks = new Map();
    function loadSearch() {
      if (!queries) {
        queries = fetchJSON(index.search).then((rows) => {
          if (rows.length !== entries.length) throw new Error("Stale search index");
          rows.forEach(([text, identifiers], i) => {
            entries[i].search = fold(text);
            entries[i].identifiers = identifiers;
          });
        }).catch((error) => { queries = undefined; throw error; });
      }
      return queries;
    }
    async function markup(entry) {
      const group = Math.floor(entry.offset / index.size);
      if (!group) return firstPage[entry.offset];
      if (!chunks.has(group)) {
        const request = fetchJSON(index.pages[group - 1]).catch((error) => {
          if (chunks.get(group) === request) chunks.delete(group);
          throw error;
        });
        chunks.set(group, request);
      }
      const cards = await chunks.get(group);
      if (chunks.size > 8) chunks.delete(chunks.keys().next().value);
      return cards[entry.offset % index.size];
    }
    return { entries, loadSearch, markup };
  }

  if (typeof module !== "undefined" && module.exports) module.exports = { filterEntries, paginate, fold, defaultDateRange, createCollection };
  if (typeof document === "undefined") return;
  let teardown = () => {};
  const mobile = window.matchMedia("(max-width: 760px), (pointer: coarse)");

  async function copyLink(link) {
    const url = new URL(link.hash, location.href);
    url.search = "";
    try {
      await navigator.clipboard.writeText(url.href);
      link.textContent = "已复制";
      window.setTimeout(() => { link.textContent = "复制链接"; }, 1800);
    } catch (_) {
      const field = document.createElement("input");
      field.type = "text";
      field.readOnly = true;
      field.value = url.href;
      field.className = "radar-copy-field";
      field.setAttribute("aria-label", "复制本篇论文链接");
      link.after(field);
      link.textContent = "请手动复制";
      field.focus();
      field.select();
      field.addEventListener("blur", () => { field.remove(); link.textContent = "复制链接"; }, { once: true });
    }
  }

  function prepareCard(card) {
    const link = card.querySelector(".radar-permalink");
    const content = card.querySelector(".radar-expanded-content");
    const actions = document.createElement("div");
    actions.className = "radar-row-actions";
    if (content) {
      const label = document.createElement("span");
      const description = card.querySelector("time")?.title || "";
      label.textContent = description.replace(/(\d)-(?=\d)/g, "$1‑").replace("重大修订", "实质修订");
      actions.append(label);
    }
    link.textContent = "复制链接";
    link.title = "复制本篇论文链接";
    link.setAttribute("aria-label", "复制本篇论文链接");
    link.setAttribute("aria-live", "polite");
    actions.append(link);
    (content || card).append(actions);
    return card;
  }

  let mathQueue = Promise.resolve();
  function typeset(container) {
    if (!window.MathJax?.typesetPromise) return;
    mathQueue = mathQueue.then(async () => {
      await window.MathJax.startup.promise;
      if (container.isConnected) await window.MathJax.typesetPromise([container]);
    }).catch(() => { /* The original TeX remains readable if MathJax is offline. */ });
  }

  function enableDocking(button) {
    const storageKey = "radar-detail-toggle-position";
    function dock(side, heightFraction) {
      button.dataset.dock = side;
      button.style.setProperty("--dock-top", (heightFraction * 100) + "%");
    }
    try {
      const saved = JSON.parse(sessionStorage.getItem(storageKey));
      if (["left", "right"].includes(saved?.side) && Number.isFinite(saved.height) &&
          saved.height >= 0 && saved.height <= 1) dock(saved.side, saved.height);
    } catch (_) { /* Optional session preference. */ }

    let pointer;
    let dragged = false;
    button.addEventListener("pointerdown", (event) => {
      if (mobile.matches || !event.isPrimary || event.button !== 0) return;
      const rect = button.getBoundingClientRect();
      pointer = { id: event.pointerId, x: event.clientX, y: event.clientY, left: rect.left, top: rect.top };
      dragged = false;
      button.setPointerCapture(event.pointerId);
    });
    button.addEventListener("pointermove", (event) => {
      if (event.pointerId !== pointer?.id) return;
      const dx = event.clientX - pointer.x, dy = event.clientY - pointer.y;
      if (!dragged && Math.hypot(dx, dy) < 6) return;
      dragged = true;
      button.classList.add("is-dragging");
      button.style.setProperty("--drag-left", (pointer.left + dx) + "px");
      button.style.setProperty("--drag-top", (pointer.top + dy) + "px");
    });
    button.addEventListener("pointerup", (event) => {
      if (event.pointerId !== pointer?.id) return;
      if (dragged) {
        const rect = button.getBoundingClientRect();
        const side = rect.left + rect.width / 2 < document.documentElement.clientWidth / 2 ? "left" : "right";
        const height = rect.top / document.documentElement.clientHeight;
        dock(side, height);
        try { sessionStorage.setItem(storageKey, JSON.stringify({ side, height })); } catch (_) { /* Optional. */ }
      }
      pointer = null;
      button.classList.remove("is-dragging");
    });
    button.addEventListener("lostpointercapture", () => {
      pointer = null;
      button.classList.remove("is-dragging");
    });
    button.addEventListener("click", (event) => {
      // Keyboard and assistive activation also produce clicks, with detail zero.
      if (dragged && event.detail !== 0) event.stopImmediatePropagation();
      dragged = false;
    });
  }

  function setup(root) {
    const navigation = root.querySelector(":scope > .radar-browse-controls");
    if (!navigation || navigation.dataset.radarReady) return;
    teardown();
    navigation.dataset.radarReady = "true";
    root.classList.add("radar-home", "radar-compact");
    const skipLink = document.querySelector("a.md-skip");
    if (skipLink) skipLink.href = "#research-radar";
    const index = JSON.parse(root.querySelector("#radar-index").textContent);
    const list = root.querySelector(".radar-results");
    const first = [...list.children];
    const collection = createCollection(index, first.map((item) => item.outerHTML), async (file) => {
      const controller = new AbortController();
      const timer = window.setTimeout(() => controller.abort(), 15000);
      try {
        const response = await fetch(file, { credentials: "omit", signal: controller.signal });
        if (!response.ok) throw new Error(`Radar request failed: ${response.status}`);
        return await response.json();
      } finally {
        window.clearTimeout(timer);
      }
    });
    const entries = collection.entries;
    const batches = [...navigation.querySelectorAll("[data-radar-batch]")];
    const loadError = root.querySelector(".radar-load-error");
    first.forEach(prepareCard);
    list.addEventListener("click", (event) => {
      const link = event.target.closest(".radar-permalink");
      if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      copyLink(link);
    });
    const input = navigation.querySelector("#radar-paper-search");
    const period = navigation.querySelector("#radar-time-filter");
    const topic = navigation.querySelector("#radar-topic-filter");
    const from = navigation.querySelector("#radar-date-from");
    const to = navigation.querySelector("#radar-date-to");
    const customDates = navigation.querySelector(".radar-custom-dates");
    const toolbar = root.querySelector(":scope > .radar-filter-footer");
    const count = toolbar.querySelector(".radar-search-count");
    const reset = toolbar.querySelector('[data-radar-action="reset"]');
    const detailToggle = toolbar.querySelector(".radar-detail-toggle");
    enableDocking(detailToggle);
    const empty = root.querySelector(".radar-empty-state");
    const pagination = root.querySelector(".radar-pagination");
    const previous = pagination.querySelector('[data-radar-action="previous"]');
    const next = pagination.querySelector('[data-radar-action="next"]');
    const pageCurrent = pagination.querySelector("[data-radar-current-page]");
    const pageTotal = pagination.querySelector("[data-radar-total-pages]");
    const pageInfo = pagination.querySelector("[data-radar-page-info]");
    const pagePicker = pagination.querySelector(".radar-page-picker");
    const pageTrigger = pagination.querySelector("#radar-page-number");
    const pagePanel = pagination.querySelector("#radar-page-panel");
    const pageGrid = pagination.querySelector(".radar-page-grid");
    const returnToFilters = document.createElement("button");
    returnToFilters.type = "button";
    returnToFilters.className = "radar-return";
    returnToFilters.textContent = "↑ 返回筛选";
    returnToFilters.addEventListener("click", () => {
      navigation.tabIndex = -1;
      navigation.focus({ preventScroll: true });
      navigation.scrollIntoView({ block: "start" });
    });
    pageInfo.after(returnToFilters);
    const earliestDate = navigation.dataset.earliestDate;
    function initializeDates() {
      const range = defaultDateRange(from.value, to.value, earliestDate);
      from.value = range.from;
      to.value = range.to;
    }
    let page = 1;
    let batch = "";
    let request = 0;
    let retry;
    let opened = new Set();
    let totalPages = 0;
    let ready = false;
    let searchTimer;
    let pageDetails = [];
    let detailsFrame;

    function updateDetailControls() {
      detailToggle.hidden = pageDetails.length === 0;
      const action = pageDetails.some((details) => !details.open) ? "展开" : "收起";
      detailToggle.textContent = action + (mobile.matches ? "本页" : "");
      detailToggle.setAttribute("aria-label", action + "本页论文说明");
      detailToggle.title = action + "本页论文说明" + (mobile.matches ? "" : "（可拖动）");
    }

    detailToggle.addEventListener("click", () => {
      const open = pageDetails.some((details) => !details.open);
      for (const details of pageDetails) details.open = open;
      updateDetailControls();
    });

    function closePagePicker(restoreFocus = false) {
      pagePanel.hidden = true;
      pageTrigger.setAttribute("aria-expanded", "false");
      if (restoreFocus) pageTrigger.focus({ preventScroll: true });
    }

    function filters() {
      return { q: input.value, period: period.value, topic: topic.value, from: from.value, to: to.value, batch };
    }

    function readURL() {
      const params = new URLSearchParams(location.search);
      batch = batches.find((button) => button.dataset.radarBatch === params.get("batch"))?.dataset.radarBatch || "";
      input.value = (params.get("paper") ?? params.get("q") ?? "").slice(0, 300);
      const range = params.get("period") || "all";
      period.value = [...period.options].some((option) => option.value === range) ? range : "all";
      const tag = params.get("topic") || "";
      topic.value = [...topic.options].some((option) => option.value === tag) ? tag : "";
      // Old method-tag links now open a keyword search rather than silently losing their scope.
      if (tag && !topic.value) input.value = `${input.value} ${tag}`.trim().slice(0, 300);
      from.value = cleanDate(params.get("from"));
      to.value = cleanDate(params.get("to"));
      initializeDates();
      const requested = Number(params.get("page"));
      page = Number.isSafeInteger(requested) && requested > 0 ? requested : 1;
    }

    function writeURL(replace = false, preserveHash = false) {
      const url = new URL(location.href);
      const { q, ...other } = filters();
      const values = { ...other, paper: q, page: page > 1 ? String(page) : "" };
      url.searchParams.delete("q");
      if (values.period === "all") values.period = "";
      if (values.period !== "custom") { values.from = ""; values.to = ""; }
      Object.entries(values).forEach(([key, value]) => {
        if (value.trim()) url.searchParams.set(key, value.trim());
        else url.searchParams.delete(key);
      });
      if (!preserveHash) url.hash = "";
      if (url.href !== location.href) history[replace ? "replaceState" : "pushState"](null, "", url);
    }

    const storageKey = () => `radar-view-v1:${location.pathname}${location.search}`;
    function saveView() {
      if (!ready) return;
      for (const details of pageDetails) {
        const anchor = details.closest("article").dataset.radarAnchor;
        if (details.open) opened.add(anchor);
        else opened.delete(anchor);
      }
      try {
        sessionStorage.setItem(storageKey(), JSON.stringify({
          scroll: window.scrollY,
          open: [...opened],
        }));
      } catch (_) { /* Browser storage is optional. */ }
    }

    function readView() {
      try {
        const saved = JSON.parse(sessionStorage.getItem(storageKey()));
        if (Array.isArray(saved?.open)) return saved;
      } catch (_) { /* Invalid or unavailable storage does not block browsing. */ }
      return null;
    }

    function updateControls(current, filtered, result) {
      page = result.page;
      totalPages = result.pages;
      pageDetails = [...list.querySelectorAll(".radar-paper-details")];
      updateDetailControls();
      count.textContent = `${filtered.length} 篇论文`;
      empty.hidden = filtered.length !== 0;
      pagination.hidden = filtered.length === 0;
      const invalidRange = current.period === "custom" && current.from && current.to && current.from > current.to;
      empty.textContent = invalidRange ? "起始日期不能晚于结束日期，请调整日期范围。"
        : current.period !== "all" && !current.q && !current.topic ? "该时间范围暂无收录。可调整日期或查看全部已收录论文。"
        : "没有找到匹配论文。试试其他关键词，或清除筛选。";
      closePagePicker(pagePanel.contains(document.activeElement));
      pageCurrent.textContent = String(filtered.length ? page : 0);
      pageTotal.textContent = String(totalPages);
      pageTrigger.setAttribute("aria-label", `第 ${pageCurrent.textContent} 页，共 ${totalPages} 页，选择页码`);
      pageInfo.textContent = filtered.length ? `显示 ${result.start + 1}–${result.start + result.entries.length} / ${filtered.length} 篇` : "没有匹配论文";
      previous.disabled = page <= 1;
      next.disabled = page >= totalPages;
      if (pageGrid.childElementCount !== totalPages) {
        pageGrid.replaceChildren(...Array.from({ length: totalPages }, (_, index) => {
          const button = document.createElement("button");
          button.type = "button";
          button.dataset.page = button.textContent = String(index + 1);
          button.setAttribute("aria-label", `第 ${index + 1} 页`);
          return button;
        }));
      }
      [...pageGrid.children].forEach((button) => {
        if (Number(button.dataset.page) === page) button.setAttribute("aria-current", "page");
        else button.removeAttribute("aria-current");
      });
      pageTrigger.disabled = totalPages <= 1;
    }

    function clearFilters() {
      input.value = ""; period.value = "all"; topic.value = "";
      from.value = ""; to.value = ""; batch = "";
    }

    function hashTarget() {
      try {
        const anchor = decodeURIComponent(location.hash.slice(1));
        return entries.find((entry) => entry.anchor === anchor);
      } catch (_) { return undefined; }
    }

    async function mountPage(visible, token) {
      const existing = new Map([...list.children].map((card) => [card.id, card]));
      if (existing.size === visible.length &&
          visible.every((entry, i) => list.children[i]?.id === entry.anchor)) return;
      const cards = await Promise.all(visible.map(async (entry) => {
        if (existing.has(entry.anchor)) return existing.get(entry.anchor);
        // These are the same escaped cards used in the static page, never query text.
        const template = document.createElement("template");
        template.innerHTML = await collection.markup(entry);
        const card = template.content.firstElementChild;
        if (card?.id !== entry.anchor) throw new Error("Stale radar page");
        return prepareCard(card);
      }));
      if (request !== token) return;
      const removed = [...existing.values()].filter((card) => !cards.includes(card));
      if (removed.length) window.MathJax?.typesetClear?.(removed);
      list.replaceChildren(...cards);
      typeset(list);
    }

    async function render({ requestedPage = 1, replace = false, restore = false, onPage } = {}) {
      const token = ++request;
      clearTimeout(searchTimer);
      loadError.hidden = true;
      const target = restore && hashTarget();
      const saved = restore && readView();
      let current = filters();
      customDates.hidden = current.period !== "custom";
      for (const button of batches) button.setAttribute("aria-pressed", String(button.dataset.radarBatch === batch));
      reset.hidden = !current.q && current.period === "all" && !current.topic && !batch;
      list.setAttribute("aria-busy", "true");
      count.textContent = current.q ? "正在检索…" : "正在加载…";
      try {
        if (current.q) await collection.loadSearch();
        if (token !== request) return;
        let filtered = filterEntries(entries, current);
        if (target) {
          if (!filtered.includes(target)) {
            clearFilters();
            current = filters();
            filtered = entries;
            customDates.hidden = reset.hidden = true;
            for (const button of batches) button.setAttribute("aria-pressed", "false");
          }
          requestedPage = Math.floor(filtered.indexOf(target) / index.size) + 1;
        }
        const result = paginate(filtered, requestedPage, index.size);
        await mountPage(result.entries, token);
        if (token !== request) return;
        if (restore) opened = new Set(saved?.open || []);
        if (target) opened.add(target.anchor);
        for (const card of list.children) {
          const details = card.querySelector("details");
          if (details) details.open = opened.has(card.id);
        }
        updateControls(current, filtered, result);
        writeURL(restore || replace, restore);
        ready = true;
        if (target) {
          const card = document.getElementById(target.anchor);
          requestAnimationFrame(() => {
            if (token === request) card.scrollIntoView({ block: "start" });
          });
        } else if (Number.isFinite(saved?.scroll)) {
          requestAnimationFrame(() => {
            if (token === request) window.scrollTo(0, saved.scroll);
          });
        } else {
          onPage?.();
          saveView();
        }
      } catch (error) {
        if (token !== request) return;
        count.textContent = "未能更新列表";
        loadError.hidden = false;
        loadError.querySelector("a").hash = target?.anchor || "";
        retry = () => render({ requestedPage, replace, restore, onPage });
        console.warn("Radar results unavailable", error);
      } finally {
        if (token === request) list.setAttribute("aria-busy", "false");
      }
    }

    function changeFilters(replace = false) {
      saveView();
      render({ replace });
    }

    loadError.querySelector("button").addEventListener("click", () => retry?.());
    batches.forEach((button) => button.addEventListener("click", () => {
      batch = batch === button.dataset.radarBatch ? "" : button.dataset.radarBatch;
      changeFilters();
    }));
    input.addEventListener("input", () => {
      ++request; // Ignore results from an older query, even during the debounce.
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => changeFilters(true), 180);
    });
    period.addEventListener("change", () => { if (period.value === "custom") initializeDates(); changeFilters(); });
    [topic, from, to].forEach((control) => control.addEventListener("change", () => changeFilters()));
    reset.addEventListener("click", () => {
      clearFilters();
      changeFilters();
    });
    function goToPage(requestedPage, fromListShortcut = false) {
      const paginationTop = pagination.getBoundingClientRect().top;
      const readingPaper = document.activeElement?.closest(".radar-paper-card");
      saveView();
      render({ requestedPage, onPage() {
        if (fromListShortcut) {
          if (readingPaper) list.querySelector("summary, a[href]")?.focus({ preventScroll: true });
          if (navigation.getBoundingClientRect().top < 0) navigation.scrollIntoView({ block: "start" });
        } else {
          // Keep the page controls in place even when the new page is shorter.
          window.scrollBy({ top: pagination.getBoundingClientRect().top - paginationTop, behavior: "instant" });
        }
      } });
    }
    previous.addEventListener("click", () => goToPage(page - 1));
    next.addEventListener("click", () => goToPage(page + 1));
    function onPageArrow(event) {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      if (event.defaultPrevented || event.isComposing || event.repeat ||
          event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const target = event.target;
      if (!(target instanceof Element) || (target !== document.body && !root.contains(target))) return;
      if (!pagePanel.hidden || target.isContentEditable ||
          target.closest("input, textarea, select, [role=textbox], [role=slider], [role=dialog], dialog") ||
          !window.getSelection()?.isCollapsed) return;
      const forward = event.key === "ArrowRight";
      if ((forward ? next : previous).disabled) return;
      event.preventDefault();
      goToPage(page + (forward ? 1 : -1), !pagination.contains(target));
    }
    document.addEventListener("keydown", onPageArrow);
    pageTrigger.addEventListener("click", () => {
      if (!pagePanel.hidden) { closePagePicker(); return; }
      pagePanel.hidden = false;
      pageTrigger.setAttribute("aria-expanded", "true");
      pageGrid.querySelector('[aria-current="page"]')?.focus({ preventScroll: true });
    });
    pageGrid.addEventListener("click", (event) => {
      const button = event.target.closest("button[data-page]");
      if (button && pageGrid.contains(button)) goToPage(Number(button.dataset.page));
    });
    pagePicker.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !pagePanel.hidden) {
        event.preventDefault();
        event.stopPropagation();
        closePagePicker(true);
      }
    });
    pagePicker.addEventListener("focusout", (event) => {
      if (!pagePicker.contains(event.relatedTarget)) closePagePicker();
    });
    const onOutsidePointer = (event) => { if (!pagePicker.contains(event.target)) closePagePicker(); };
    document.addEventListener("pointerdown", onOutsidePointer);
    function onDetailsToggle() {
      if (detailsFrame !== undefined) return;
      detailsFrame = requestAnimationFrame(() => {
        detailsFrame = undefined;
        updateDetailControls();
        saveView();
      });
    }
    list.addEventListener("toggle", onDetailsToggle, true);
    mobile.addEventListener("change", updateDetailControls);
    const onPopState = () => {
      readURL();
      render({ restore: true, requestedPage: page });
    };
    const onHashChange = () => { if (hashTarget()) onPopState(); };
    const onPageHide = () => saveView();
    window.addEventListener("popstate", onPopState);
    window.addEventListener("hashchange", onHashChange);
    window.addEventListener("pagehide", onPageHide);
    teardown = () => {
      cancelAnimationFrame(detailsFrame);
      ++request;
      list.removeEventListener("toggle", onDetailsToggle, true);
      mobile.removeEventListener("change", updateDetailControls);
      clearTimeout(searchTimer);
      document.removeEventListener("pointerdown", onOutsidePointer);
      document.removeEventListener("keydown", onPageArrow);
      window.removeEventListener("popstate", onPopState);
      window.removeEventListener("hashchange", onHashChange);
      window.removeEventListener("pagehide", onPageHide);
    };
    onPopState();
  }

  const enhance = () => {
    const siteSearch = document.querySelector('[data-md-component="search-query"]');
    if (siteSearch) {
      siteSearch.placeholder = "全站搜索";
      siteSearch.setAttribute("aria-label", "全站搜索");
    }
    document.querySelector(".md-header label[for='__search']")?.setAttribute("aria-label", "全站搜索");
    const root = document.querySelector("article.md-content__inner");
    if (root?.querySelector(".radar-browse-controls")) setup(root);
    else teardown();
  };
  document.addEventListener("DOMContentLoaded", enhance);
  if (typeof document$ !== "undefined") document$.subscribe(enhance);
})();
