/* =========================================================
   Qorbozor — asosiy logika
   ========================================================= */
(() => {
  "use strict";

  /* ---------- Yordamchilar ---------- */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  const store = {
    get(key, fallback) {
      try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
      catch { return fallback; }
    },
    set(key, value) { localStorage.setItem(key, JSON.stringify(value)); },
  };

  const escapeHTML = (str) =>
    String(str).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));

  const formatPrice = (n) =>
    n === 0 ? "Kelishiladi" : `${Number(n).toLocaleString("ru-RU").replace(/,/g, " ")} so'm`;

  const DAY = 86400000;
  const daysAgo = (item) => item.createdAt ? Math.floor((Date.now() - item.createdAt) / DAY) : item.daysAgo;
  /* Demo e'lonlar uchun taxminiy vaqt: kun boshidan id bo'yicha surilgan */
  const timestamp = (item) => item.createdAt || Date.now() - item.daysAgo * DAY - item.id * 60000;
  const dateLabel =(d) => d <= 0 ? "Bugun" : d === 1 ? "Kecha" : `${d} kun oldin`;

  const catById = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));
  const initials = (name) => name.split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
  const catStyle = (cat) => `--c1:${cat.c1};--c2:${cat.c2}`;

  /* ---------- Holat ---------- */
  const PAGE_SIZE = 9;
  const DEFAULT_FILTERS = { query: "", type: "all", category: "all", city: "all", min: "", max: "", featured: false, onlyNew: false };

  const state = {
    filters: { ...DEFAULT_FILTERS },
    sort: "new",
    view: store.get("qb_view", "grid"),
    shown: PAGE_SIZE,
    favorites: new Set(store.get("qb_favs", [])),
    userListings: store.get("qb_user_listings", []),
    addType: "elon",
  };

  const allListings = () => [...state.userListings, ...LISTINGS];

  /* ---------- Selectlarni to'ldirish ---------- */
  function fillSelect(select, items, allLabel) {
    const opts = allLabel ? [`<option value="all">${allLabel}</option>`] : [];
    items.forEach(({ value, label }) => opts.push(`<option value="${escapeHTML(value)}">${escapeHTML(label)}</option>`));
    select.innerHTML = opts.join("");
  }

  function initSelects() {
    const cats = CATEGORIES.map((c) => ({ value: c.id, label: `${c.icon}  ${c.name}` }));
    const cities = CITIES.map((c) => ({ value: c, label: c }));
    fillSelect($("#heroCategory"), cats, "Barcha kategoriyalar");
    fillSelect($("#heroCity"), cities, "Butun O'zbekiston");
    fillSelect($("#fCategory"), cats, "Barchasi");
    fillSelect($("#fCity"), cities, "Barchasi");
    fillSelect($("#addCategory"), cats);
    fillSelect($("#addCity"), cities);
  }

  /* ---------- Kategoriyalar ---------- */
  function renderCategories() {
    const counts = allListings().reduce((acc, l) => ((acc[l.category] = (acc[l.category] || 0) + 1), acc), {});
    $("#categoryGrid").innerHTML = CATEGORIES.map((c, i) => `
      <button class="category glass reveal ${state.filters.category === c.id ? "active" : ""}"
              data-cat="${c.id}" style="${catStyle(c)};transition-delay:${i * 40}ms">
        <span class="category__icon">${c.icon}</span>
        <span class="category__name">${c.name}</span>
        <span class="category__count">${counts[c.id] || 0} ta e'lon</span>
      </button>`).join("");
    observeReveal($$("#categoryGrid .reveal"));
  }

  function renderPopularTags() {
    $("#popularTags").innerHTML =
      `<span style="color:var(--muted);font-size:.85rem;align-self:center">Ko'p qidiriladi:</span>` +
      POPULAR_TAGS.map((t) => `<button type="button" data-tag="${escapeHTML(t)}">${escapeHTML(t)}</button>`).join("");
  }

  /* ---------- Filtrlash / saralash ---------- */
  function getFiltered() {
    const f = state.filters;
    const q = f.query.trim().toLowerCase();
    const min = f.min === "" ? -Infinity : Number(f.min);
    const max = f.max === "" ? Infinity : Number(f.max);

    const list = allListings().filter((l) => {
      if (f.type !== "all" && l.type !== f.type) return false;
      if (f.category !== "all" && l.category !== f.category) return false;
      if (f.city !== "all" && l.city !== f.city) return false;
      if (l.price < min || l.price > max) return false;
      if (f.featured && !l.featured) return false;
      if (f.onlyNew && l.condition !== "Yangi") return false;
      if (q) {
        const hay = `${l.title} ${l.description} ${l.city} ${catById[l.category]?.name || ""} ${l.seller}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sorters = {
      new: (a, b) => timestamp(b) - timestamp(a),
      cheap: (a, b) => a.price - b.price,
      expensive: (a, b) => b.price - a.price,
      popular: (a, b) => b.views - a.views,
      rating: (a, b) => b.rating - a.rating,
    };
    return list.sort(sorters[state.sort]);
  }

  /* ---------- Kartalar ---------- */
  function cardHTML(l, i) {
    const cat = catById[l.category] || CATEGORIES[0];
    const fav = state.favorites.has(l.id);
    return `
      <article class="card glass" data-id="${l.id}" style="${catStyle(cat)};animation-delay:${(i % PAGE_SIZE) * 50}ms">
        <div class="card__media">
          <div class="card__badges">
            ${l.featured ? `<span class="tag tag--top">TOP</span>` : ""}
            ${l.type === "xizmat" ? `<span class="tag tag--service">Xizmat</span>` : `<span class="tag">${escapeHTML(l.condition === "—" ? cat.name : l.condition)}</span>`}
          </div>
          <button class="fav-btn ${fav ? "active" : ""}" data-fav="${l.id}" aria-label="Sevimlilarga qo'shish">${fav ? "♥" : "♡"}</button>
          <span class="card__emoji">${l.icon || cat.icon}</span>
        </div>
        <div class="card__body">
          <div class="card__price">${formatPrice(l.price)}${l.type === "xizmat" && l.price ? ` <small>dan</small>` : ""}</div>
          <h3 class="card__title">${escapeHTML(l.title)}</h3>
          <p class="card__desc">${escapeHTML(l.description)}</p>
          <div class="card__meta">
            <span>📍 ${escapeHTML(l.city)}</span>
            <span class="rating">★ ${l.rating.toFixed(1)}</span>
            <span>${dateLabel(daysAgo(l))}</span>
          </div>
        </div>
      </article>`;
  }

  function renderCards() {
    const list = getFiltered();
    const visible = list.slice(0, state.shown);
    const cards = $("#cards");

    cards.classList.toggle("list", state.view === "list");
    cards.innerHTML = visible.map(cardHTML).join("");
    $("#resultCount").textContent = list.length;
    $("#empty").classList.toggle("hidden", list.length > 0);
    $("#loadMore").classList.toggle("hidden", list.length <= state.shown);
    renderActiveFilters();
  }

  function renderActiveFilters() {
    const f = state.filters;
    const chips = [];
    if (f.query) chips.push(["query", `“${f.query}”`]);
    if (f.type !== "all") chips.push(["type", f.type === "elon" ? "E'lonlar" : "Xizmatlar"]);
    if (f.category !== "all") chips.push(["category", catById[f.category].name]);
    if (f.city !== "all") chips.push(["city", f.city]);
    if (f.min !== "") chips.push(["min", `${formatPrice(f.min)} dan`]);
    if (f.max !== "") chips.push(["max", `${formatPrice(f.max)} gacha`]);
    if (f.featured) chips.push(["featured", "TOP"]);
    if (f.onlyNew) chips.push(["onlyNew", "Yangi"]);
    $("#activeFilters").innerHTML = chips
      .map(([key, label]) => `<button class="chip" data-clear="${key}">${escapeHTML(label)} ✕</button>`)
      .join("");
  }

  /* Filtrlar holatini forma elementlariga yozish */
  function syncFilterInputs() {
    const f = state.filters;
    $("#fQuery").value = f.query;
    $("#fCategory").value = f.category;
    $("#fCity").value = f.city;
    $("#fMin").value = f.min;
    $("#fMax").value = f.max;
    $("#fFeatured").checked = f.featured;
    $("#fNew").checked = f.onlyNew;
    $$("#fType button").forEach((b) => b.classList.toggle("active", b.dataset.value === f.type));
    $$("#categoryGrid .category").forEach((b) => b.classList.toggle("active", b.dataset.cat === f.category));
  }

  function applyFilters(patch = {}, { scroll = false } = {}) {
    Object.assign(state.filters, patch);
    state.shown = PAGE_SIZE;
    syncFilterInputs();
    renderCards();
    if (scroll) $("#catalog").scrollIntoView({ behavior: "smooth" });
  }

  /* ---------- Xizmat ko'rsatuvchilar ---------- */
  function renderProviders() {
    $("#providers").innerHTML = PROVIDERS.map((p, i) => `
      <div class="provider glass reveal" style="--c1:${p.c1};--c2:${p.c2};transition-delay:${i * 80}ms">
        <div class="provider__top">
          <div class="avatar">${initials(p.name)}</div>
          <div>
            <div class="provider__name">${escapeHTML(p.name)}</div>
            <div class="provider__role">${escapeHTML(p.role)}</div>
            <div class="verified">✓ Tasdiqlangan</div>
          </div>
        </div>
        <div class="provider__stats">
          <div><b class="rating">★ ${p.rating.toFixed(1)}</b>reyting</div>
          <div><b>${p.jobs}</b>bajarilgan</div>
          <div><b>${p.years} yil</b>tajriba</div>
        </div>
        <button class="btn btn--ghost btn--sm" data-provider="${escapeHTML(p.name)}">Xizmatlarini ko'rish</button>
      </div>`).join("");
  }

  /* ---------- Modal va drawer ---------- */
  let lastFocus = null;
  function openLayer(el) {
    lastFocus = document.activeElement;
    el.classList.add("open");
    el.setAttribute("aria-hidden", "false");
    document.body.classList.add("lock");
    setTimeout(() => $("input, button:not([data-close]), [data-close]", el)?.focus(), 50);
  }
  function closeLayer(el) {
    el.classList.remove("open");
    el.setAttribute("aria-hidden", "true");
    if (!$(".modal.open, .drawer.open")) document.body.classList.remove("lock");
    lastFocus?.focus?.();
  }

  function openDetail(id) {
    const l = allListings().find((x) => x.id === id);
    if (!l) return;
    const cat = catById[l.category];
    const fav = state.favorites.has(l.id);
    l.views++;
    $("#detailBody").innerHTML = `
      <div class="detail" style="${catStyle(cat)}">
        <div class="card__media detail__media">
          <div class="card__badges">
            ${l.featured ? `<span class="tag tag--top">TOP</span>` : ""}
            <span class="tag ${l.type === "xizmat" ? "tag--service" : ""}">${l.type === "xizmat" ? "Xizmat" : "E'lon"}</span>
          </div>
          <span class="card__emoji">${l.icon || cat.icon}</span>
        </div>
        <div class="detail__info">
          <span class="chip" style="align-self:flex-start">${cat.icon} ${cat.name}</span>
          <h2 id="detailTitle">${escapeHTML(l.title)}</h2>
          <div class="detail__price">${formatPrice(l.price)}</div>
          <p class="detail__desc">${escapeHTML(l.description)}</p>
          <div class="detail__props">
            <div><span>Shahar</span>📍 ${escapeHTML(l.city)}</div>
            <div><span>Joylangan</span>${dateLabel(daysAgo(l))}</div>
            <div><span>Holati</span>${escapeHTML(l.condition)}</div>
            <div><span>Ko'rishlar</span>👁 ${l.views}</div>
          </div>
          <div class="detail__seller">
            <div class="avatar">${initials(l.seller)}</div>
            <div>
              <b>${escapeHTML(l.seller)}</b>
              <div class="rating">★ ${l.rating.toFixed(1)}</div>
            </div>
          </div>
          <div class="detail__actions">
            <button class="btn btn--primary" id="showPhone" data-phone="${escapeHTML(l.phone)}">📞 Raqamni ko'rsatish</button>
            <button class="btn btn--ghost" data-fav="${l.id}">${fav ? "♥ Sevimlida" : "♡ Sevimliga"}</button>
          </div>
        </div>
      </div>`;
    openLayer($("#detailModal"));
  }

  /* ---------- Sevimlilar ---------- */
  function toggleFav(id) {
    if (state.favorites.has(id)) {
      state.favorites.delete(id);
      toast("Sevimlilardan olib tashlandi");
    } else {
      state.favorites.add(id);
      toast("♥ Sevimlilarga qo'shildi");
    }
    store.set("qb_favs", [...state.favorites]);
    updateFavUI(id);
  }

  function updateFavUI(id) {
    const fav = state.favorites.has(id);
    $$(`[data-fav="${id}"]`).forEach((btn) => {
      if (btn.classList.contains("fav-btn")) {
        btn.classList.toggle("active", fav);
        btn.textContent = fav ? "♥" : "♡";
      } else {
        btn.textContent = fav ? "♥ Sevimlida" : "♡ Sevimliga";
      }
    });
    const count = state.favorites.size;
    const badge = $("#favCount");
    badge.textContent = count;
    badge.classList.toggle("show", count > 0);
    renderFavList();
  }

  function renderFavList() {
    const items = allListings().filter((l) => state.favorites.has(l.id));
    $("#favList").innerHTML = items.length
      ? items.map((l) => {
          const cat = catById[l.category];
          return `
            <div class="fav-item" data-open="${l.id}" style="${catStyle(cat)}">
              <div class="fav-item__thumb">${l.icon || cat.icon}</div>
              <div class="fav-item__info">
                <b>${escapeHTML(l.title)}</b>
                <span>${formatPrice(l.price)}</span>
              </div>
              <button class="fav-item__remove" data-fav="${l.id}" aria-label="O'chirish">✕</button>
            </div>`;
        }).join("")
      : `<div class="drawer__empty"><div>❄</div>Hozircha sevimlilar yo'q.<br/>Yoqqan e'lonlarda ♡ ni bosing.</div>`;
  }

  /* ---------- E'lon qo'shish ---------- */
  const validators = {
    title: (v) => v.trim().length >= 5 || "Kamida 5 ta belgi kiriting",
    category: (v) => !!v || "Kategoriyani tanlang",
    city: (v) => !!v || "Shaharni tanlang",
    price: (v) => (v !== "" && Number(v) >= 0) || "Narxni kiriting (0 — kelishiladi)",
    description: (v) => v.trim().length >= 20 || "Kamida 20 ta belgi yozing",
    seller: (v) => v.trim().length >= 2 || "Ismingizni kiriting",
    phone: (v) => /^\+?998[\s-]?\d{2}[\s-]?\d{3}[\s-]?\d{2}[\s-]?\d{2}$/.test(v.trim()) || "Format: +998 90 123 45 67",
  };

  function validateField(input) {
    const rule = validators[input.name];
    if (!rule) return true;
    const result = rule(input.value);
    const field = input.closest(".field");
    field.classList.toggle("invalid", result !== true);
    $(".field__error", field).textContent = result === true ? "" : result;
    return result === true;
  }

  function handleAddSubmit(e) {
    e.preventDefault();
    const form = e.target;
    const inputs = $$("[name]", form);
    const ok = inputs.map(validateField).every(Boolean);
    if (!ok) {
      toast("Iltimos, xatolarni to'g'rilang");
      $(".field.invalid [name]", form)?.focus();
      return;
    }
    const data = Object.fromEntries(new FormData(form));
    const cat = catById[data.category];
    const listing = {
      id: Date.now(),
      type: state.addType,
      category: data.category,
      title: data.title.trim(),
      price: Number(data.price),
      city: data.city,
      createdAt: Date.now(),
      views: 0,
      condition: state.addType === "xizmat" ? "—" : data.condition,
      featured: false,
      seller: data.seller.trim(),
      phone: data.phone.trim(),
      rating: 5,
      icon: cat.icon,
      description: data.description.trim(),
      mine: true,
    };
    state.userListings.unshift(listing);
    store.set("qb_user_listings", state.userListings);

    form.reset();
    closeLayer($("#addModal"));
    renderCategories();
    applyFilters({ ...DEFAULT_FILTERS }, { scroll: true });
    state.sort = "new";
    $("#sort").value = "new";
    renderCards();
    toast("✓ E'loningiz joylandi!");
  }

  /* ---------- Toast ---------- */
  let toastTimer;
  function toast(msg) {
    const el = $("#toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2400);
  }

  /* ---------- Mavzu ---------- */
  function initTheme() {
    const saved = store.get("qb_theme", null);
    const theme = saved || (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");
    document.documentElement.dataset.theme = theme;
    $("#themeToggle").addEventListener("click", () => {
      const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      document.documentElement.dataset.theme = next;
      store.set("qb_theme", next);
    });
  }

  /* ---------- Qor yog'ishi (canvas) ---------- */
  function initSnow() {
    const canvas = $("#snow");
    const ctx = canvas.getContext("2d");
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let w, h, flakes = [];
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    function resize() {
      w = canvas.width = innerWidth * dpr;
      h = canvas.height = innerHeight * dpr;
      const count = Math.round(Math.min(160, innerWidth / 9));
      flakes = Array.from({ length: count }, () => makeFlake(true));
    }
    function makeFlake(randomY) {
      const r = (Math.random() * 2.4 + 0.6) * dpr;
      return {
        x: Math.random() * w,
        y: randomY ? Math.random() * h : -10,
        r,
        vy: (Math.random() * 0.6 + 0.35) * dpr * (r / dpr / 2 + 0.5),
        sway: Math.random() * Math.PI * 2,
        swaySpeed: Math.random() * 0.01 + 0.004,
        o: Math.random() * 0.5 + 0.35,
      };
    }
    let wind = 0;
    addEventListener("mousemove", (e) => { wind = (e.clientX / innerWidth - 0.5) * 0.8; });

    function tick() {
      ctx.clearRect(0, 0, w, h);
      const rgb = getComputedStyle(document.documentElement).getPropertyValue("--snow").trim() || "255,255,255";
      for (const f of flakes) {
        f.sway += f.swaySpeed;
        f.y += f.vy;
        f.x += Math.sin(f.sway) * 0.4 * dpr + wind * dpr;
        if (f.y > h + 10) Object.assign(f, makeFlake(false));
        if (f.x > w + 10) f.x = -10;
        if (f.x < -10) f.x = w + 10;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb},${f.o})`;
        ctx.fill();
      }
      requestAnimationFrame(tick);
    }
    resize();
    addEventListener("resize", resize);
    requestAnimationFrame(tick);
  }

  /* ---------- Scroll effektlari ---------- */
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) {
        en.target.classList.add("visible");
        revealObserver.unobserve(en.target);
      }
    });
  }, { threshold: 0.12 });
  const observeReveal = (els) => els.forEach((el) => revealObserver.observe(el));

  function animateCounters() {
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const el = en.target;
        const target = Number(el.dataset.count);
        const start = performance.now();
        const dur = 1600;
        const step = (now) => {
          const p = Math.min((now - start) / dur, 1);
          const eased = 1 - Math.pow(1 - p, 3);
          el.textContent = Math.round(target * eased).toLocaleString("ru-RU").replace(/,/g, " ");
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
        obs.unobserve(el);
      });
    }, { threshold: 0.5 });
    $$("[data-count]").forEach((el) => obs.observe(el));
  }

  function initScroll() {
    const header = $("#header");
    const toTop = $("#toTop");
    const links = $$(".nav__link");
    const sections = links.map((a) => $(a.getAttribute("href")));
    const onScroll = () => {
      header.classList.toggle("scrolled", scrollY > 20);
      toTop.classList.toggle("show", scrollY > 600);
      let current = null;
      sections.forEach((s, i) => { if (s && s.getBoundingClientRect().top < 140) current = i; });
      links.forEach((a, i) => a.classList.toggle("active", i === current));
    };
    addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    toTop.addEventListener("click", () => scrollTo({ top: 0, behavior: "smooth" }));
  }

  /* ---------- Hodisalar ---------- */
  function debounce(fn, ms = 250) {
    let t;
    return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), ms); };
  }

  function bindEvents() {
    // Hero qidiruv
    $("#heroSearch").addEventListener("submit", (e) => {
      e.preventDefault();
      applyFilters({
        query: $("#heroQuery").value.trim(),
        category: $("#heroCategory").value,
        city: $("#heroCity").value,
      }, { scroll: true });
    });
    $("#popularTags").addEventListener("click", (e) => {
      const tag = e.target.closest("[data-tag]");
      if (!tag) return;
      $("#heroQuery").value = tag.dataset.tag;
      applyFilters({ query: tag.dataset.tag }, { scroll: true });
    });

    // Kategoriyalar
    $("#categoryGrid").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-cat]");
      if (!btn) return;
      const id = btn.dataset.cat;
      applyFilters({ category: state.filters.category === id ? "all" : id }, { scroll: true });
    });

    // Filtrlar
    $("#fQuery").addEventListener("input", debounce((e) => applyFilters({ query: e.target.value })));
    $("#fCategory").addEventListener("change", (e) => applyFilters({ category: e.target.value }));
    $("#fCity").addEventListener("change", (e) => applyFilters({ city: e.target.value }));
    $("#fMin").addEventListener("input", debounce((e) => applyFilters({ min: e.target.value })));
    $("#fMax").addEventListener("input", debounce((e) => applyFilters({ max: e.target.value })));
    $("#fFeatured").addEventListener("change", (e) => applyFilters({ featured: e.target.checked }));
    $("#fNew").addEventListener("change", (e) => applyFilters({ onlyNew: e.target.checked }));
    $("#fType").addEventListener("click", (e) => {
      const b = e.target.closest("[data-value]");
      if (b) applyFilters({ type: b.dataset.value });
    });
    $("#resetFilters").addEventListener("click", () => {
      $("#heroQuery").value = "";
      applyFilters({ ...DEFAULT_FILTERS });
    });
    $("#activeFilters").addEventListener("click", (e) => {
      const chip = e.target.closest("[data-clear]");
      if (chip) applyFilters({ [chip.dataset.clear]: DEFAULT_FILTERS[chip.dataset.clear] });
    });

    // Mobil filtr paneli
    const filters = $("#filters");
    $("#filtersToggle").addEventListener("click", (e) => { e.stopPropagation(); filters.classList.toggle("open"); });
    document.addEventListener("click", (e) => {
      if (filters.classList.contains("open") && !filters.contains(e.target)) filters.classList.remove("open");
    });

    // Saralash va ko'rinish
    $("#sort").addEventListener("change", (e) => { state.sort = e.target.value; renderCards(); });
    $$("#viewToggle button").forEach((b) => {
      b.classList.toggle("active", b.dataset.view === state.view);
      b.addEventListener("click", () => {
        state.view = b.dataset.view;
        store.set("qb_view", state.view);
        $$("#viewToggle button").forEach((x) => x.classList.toggle("active", x === b));
        renderCards();
      });
    });
    $("#loadMore").addEventListener("click", () => { state.shown += PAGE_SIZE; renderCards(); });

    // Kartalar: sevimli yoki batafsil
    document.addEventListener("click", (e) => {
      const favBtn = e.target.closest("[data-fav]");
      if (favBtn) {
        e.stopPropagation();
        toggleFav(Number(favBtn.dataset.fav));
        return;
      }
      const card = e.target.closest(".card[data-id]");
      if (card) return openDetail(Number(card.dataset.id));

      const favItem = e.target.closest("[data-open]");
      if (favItem) {
        closeLayer($("#favDrawer"));
        return openDetail(Number(favItem.dataset.open));
      }

      const provider = e.target.closest("[data-provider]");
      if (provider) {
        const firstWord = provider.dataset.provider.split(" ")[0];
        $("#heroQuery").value = firstWord;
        applyFilters({ ...DEFAULT_FILTERS, query: firstWord }, { scroll: true });
      }

      if (e.target.id === "showPhone") {
        const btn = e.target;
        const phone = btn.dataset.phone;
        btn.outerHTML = `<a class="btn btn--primary" href="tel:${phone.replace(/\s/g, "")}">📞 ${escapeHTML(phone)}</a>`;
      }

      if (e.target.closest("[data-close]")) {
        const layer = e.target.closest(".modal, .drawer");
        if (layer) closeLayer(layer);
      }
    });

    // E'lon qo'shish
    const openAdd = (e) => { e?.preventDefault(); openLayer($("#addModal")); };
    ["#addOpen", "#ctaAdd", "#emptyAdd"].forEach((s) => $(s).addEventListener("click", openAdd));
    $$('[data-action="add"]').forEach((el) => el.addEventListener("click", openAdd));
    $("#addType").addEventListener("click", (e) => {
      const b = e.target.closest("[data-value]");
      if (!b) return;
      state.addType = b.dataset.value;
      $$("#addType button").forEach((x) => x.classList.toggle("active", x === b));
    });
    const addForm = $("#addForm");
    addForm.addEventListener("submit", handleAddSubmit);
    addForm.addEventListener("input", (e) => {
      if (e.target.closest(".field.invalid")) validateField(e.target);
    });
    addForm.addEventListener("focusout", (e) => { if (e.target.name && e.target.value) validateField(e.target); });

    // Sevimlilar
    const openFav = (e) => { e?.preventDefault(); renderFavList(); openLayer($("#favDrawer")); };
    $("#favOpen").addEventListener("click", openFav);
    $('[data-action="fav"]').addEventListener("click", openFav);

    // Escape bilan yopish
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      const layer = $(".modal.open, .drawer.open");
      if (layer) closeLayer(layer);
      filters.classList.remove("open");
    });

    // Burger menyu
    const burger = $("#burger");
    const nav = $("#nav");
    burger.addEventListener("click", () => {
      burger.classList.toggle("open");
      nav.classList.toggle("open");
    });
    nav.addEventListener("click", (e) => {
      if (e.target.closest("a")) { burger.classList.remove("open"); nav.classList.remove("open"); }
    });
  }

  /* ---------- Ishga tushirish ---------- */
  function init() {
    initTheme();
    initSelects();
    renderPopularTags();
    renderCategories();
    renderProviders();
    renderCards();
    updateFavUI(-1);
    bindEvents();
    initSnow();
    initScroll();
    animateCounters();
    observeReveal($$(".reveal"));
    $("#year").textContent = new Date().getFullYear();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
