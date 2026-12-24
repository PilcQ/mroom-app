import { API_URL } from "./config.js?v=__V__";
import { isFavorite, readFavorites, showRow, toggleFavorite } from "./favorites.js?v=__V__";
import { weeklyUsers } from "./users.js?v=__V__";

const TZ = "Europe/Helsinki";
const GREEN_BELOW = 20;
const YELLOW_BELOW = 60;
const REFRESH_MS = 60_000;
const STORE_KEY = "mroom.shop";
const WEEKDAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];

const LANG = (navigator.language || "fi").toLowerCase().startsWith("fi") ? "fi" : "en";
const T = {
  fi: {
    loading: "Ladataan…",
    pick_title: "Valitse M Room -liike",
    pick_intro: "Valitse liike. Kun tallennat sivun kotinäytölle, se aukeaa aina tämän liikkeen tietoihin.",
    nearest: "Lähin liike",
    nearest_found: "Lähin: {shop}, {km}",
    city: "Kaupunki",
    shop: "Liike",
    show_queue: "Näytä jono",
    cancel: "Peruuta",
    locating: "Haetaan sijaintia…",
    no_location: "Sijaintia ei saatu.",
    change: "Vaihda liike",
    favorites: "Suosikkiliikkeet",
    add_favorite: "Lisää suosikkeihin",
    remove_favorite: "Poista suosikeista",
    refresh: "Päivitä",
    min: "min",
    wait: "Arvioitu odotus",
    in_queue: "Jonossa",
    in_service: "Palveltavana",
    barbers: "Partureita töissä",
    join: "Liity jonoon",
    open_now: "Auki, sulkeutuu klo {t}",
    closing_soon: "Sulkeutuu pian, klo {t}",
    queue_full: "Jono on täynnä. Liikkeestä voi kysyä vapaita aikoja.",
    closed: "Suljettu",
    opens: "Aukeaa {t}",
    closed_week: "Ei aukioloaikoja tiedossa",
    night_title: "Nyt on kiinni",
    night_text: "Aukeaa {t}. Tervetuloa silloin!",
    soon_title: "Kohta aukeaa!",
    soon_text: "Ovet aukeavat klo {t}, noin {n} min päästä. Jonoon pääsee, kun liike aukeaa.",
    barbers_title: "Parturit",
    barber_wait: "jono {n} min",
    barber_free: "vapaana",
    barber_out: "ei jonossa",
    barbers_empty: "Parturit näkyvät tässä, kun liike on auki.",
    shortest: "Lyhin jono: {name}, {n} min",
    hours_title: "Aukioloajat",
    today: "tänään",
    tomorrow: "huomenna",
    closed_day: "suljettu",
    contact_title: "Yhteystiedot",
    route: "Reittiohjeet",
    call: "Soita",
    email: "Sähköposti",
    prices_title: "Palvelut ja hinnat",
    about_title: "Tietoa liikkeestä",
    updated: "Päivitetty klo {t}",
    stale: "Ei yhteyttä. Tiedot klo {t}.",
    error: "Tietoja ei saatu haettua.",
    retry: "Yritä uudelleen",
    not_found: "Liikettä ei löytynyt.",
    install_title: "Lisää puhelimen aloitusnäytölle",
    install_ios: "Avaa Jaa-valikko ja valitse Lisää Koti-valikkoon. Kuvake avaa aina {shop}.",
    install_android: "Kuvake avaa aina {shop}.",
    install_btn: "Asenna",
    install_other: "Avaa selaimen valikko ⋮ ja valitse Lisää aloitusnäytölle. Kuvake avaa aina {shop}.",
    close: "Sulje",
    users_one: "≈ 1 käyttäjä viimeisen 7 päivän aikana",
    users_many: "≈ {n} käyttäjää viimeisen 7 päivän aikana",
    unofficial: "Epävirallinen sovellus. Tiedot: M Room.",
    coffee: "Tarjoa kahvi",
    duration: "{n} min",
  },
  en: {
    loading: "Loading…",
    pick_title: "Choose an M Room shop",
    pick_intro: "Pick a shop. When you add the page to your home screen, it always opens this shop.",
    nearest: "Nearest shop",
    nearest_found: "Nearest: {shop}, {km}",
    city: "City",
    shop: "Shop",
    show_queue: "Show queue",
    cancel: "Cancel",
    locating: "Locating…",
    no_location: "Location not available.",
    change: "Change shop",
    favorites: "Favourite shops",
    add_favorite: "Add to favourites",
    remove_favorite: "Remove from favourites",
    refresh: "Refresh",
    min: "min",
    wait: "Estimated wait",
    in_queue: "In queue",
    in_service: "Being served",
    barbers: "Barbers working",
    join: "Join the queue",
    open_now: "Open, closes at {t}",
    closing_soon: "Closing soon, at {t}",
    queue_full: "The queue is full. You can ask the shop for free slots.",
    closed: "Closed",
    opens: "Opens {t}",
    closed_week: "No opening hours known",
    night_title: "Closed for now",
    night_text: "Opens {t}. See you then!",
    soon_title: "Opening soon!",
    soon_text: "Doors open at {t}, in about {n} min. The queue opens with the shop.",
    barbers_title: "Barbers",
    barber_wait: "queue {n} min",
    barber_free: "free",
    barber_out: "not taking queue",
    barbers_empty: "Barbers appear here when the shop is open.",
    shortest: "Shortest queue: {name}, {n} min",
    hours_title: "Opening hours",
    today: "today",
    tomorrow: "tomorrow",
    closed_day: "closed",
    contact_title: "Contact",
    route: "Directions",
    call: "Call",
    email: "E-mail",
    prices_title: "Services and prices",
    about_title: "About the shop",
    updated: "Updated at {t}",
    stale: "Offline. Data from {t}.",
    error: "Could not load the data.",
    retry: "Try again",
    not_found: "Shop not found.",
    install_title: "Add to your home screen",
    install_ios: "Open the Share menu and choose Add to Home Screen. The icon always opens {shop}.",
    install_android: "The icon always opens {shop}.",
    install_btn: "Install",
    install_other: "Open the browser menu ⋮ and choose Add to Home screen. The icon always opens {shop}.",
    close: "Close",
    users_one: "≈ 1 user in the last 7 days",
    users_many: "≈ {n} users in the last 7 days",
    unofficial: "Unofficial app. Data: M Room.",
    coffee: "Buy me a coffee",
    duration: "{n} min",
  },
}[LANG];
document.documentElement.lang = LANG;

function t(key, vars = {}) {
  return (T[key] ?? key).replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ""));
}

/** Build an element. Text always goes in as textContent, never as HTML. */
function h(tag, attrs = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === null || v === undefined || v === false) continue;
    if (k === "class") el.className = v;
    else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? "" : v);
  }
  for (const c of children.flat()) {
    if (c === null || c === undefined || c === false) continue;
    el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  return el;
}

function safeUrl(u) {
  try {
    const url = new URL(u);
    return url.protocol === "https:" ? url.href : null;
  } catch {
    return null;
  }
}

// ---------- time (shop hours are Helsinki time) ----------

function helsinkiParts(date = new Date()) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: TZ,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      weekday: "long",
      hourCycle: "h23",
    })
      .formatToParts(date)
      .map((p) => [p.type, p.value]),
  );
  return {
    y: +parts.year,
    m: +parts.month,
    d: +parts.day,
    minutes: +parts.hour * 60 + +parts.minute,
    weekday: parts.weekday.toLowerCase(),
  };
}

function toMinutes(hhmmss) {
  const [hh, mm] = String(hhmmss || "").split(":").map(Number);
  return Number.isFinite(hh) ? hh * 60 + (mm || 0) : null;
}

function clock(hhmmss) {
  const m = toMinutes(hhmmss);
  if (m === null) return "";
  const hh = Math.floor(m / 60);
  const mm = String(m % 60).padStart(2, "0");
  return LANG === "fi" ? `${hh}.${mm}` : `${String(hh).padStart(2, "0")}:${mm}`;
}

function nowClock(date = new Date()) {
  return new Intl.DateTimeFormat(LANG === "fi" ? "fi-FI" : "en-GB", {
    timeZone: TZ,
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

/** The next seven days, today first, each with its hours or null when closed. */
function week(openTimes, now = new Date()) {
  const byDay = new Map((openTimes || []).map((o) => [o.weekday, o]));
  const today = helsinkiParts(now);
  const days = [];
  for (let i = 0; i < 7; i++) {
    const date = new Date(Date.UTC(today.y, today.m - 1, today.d + i, 12));
    const weekday = WEEKDAYS[date.getUTCDay()];
    days.push({ i, date, weekday, hours: byDay.get(weekday) || null });
  }
  return days;
}

function dayLabel(day) {
  if (day.i === 0) return t("today");
  if (day.i === 1) return t("tomorrow");
  return new Intl.DateTimeFormat(LANG === "fi" ? "fi-FI" : "en-GB", {
    weekday: "short",
    day: "numeric",
    month: "numeric",
    timeZone: "UTC",
  }).format(day.date);
}

function shortWeekday(day) {
  return new Intl.DateTimeFormat(LANG === "fi" ? "fi-FI" : "en-GB", { weekday: "short", timeZone: "UTC" }).format(day.date);
}

/** Open / closing soon / closed with the next opening, computed from the hours. */
function openStatus(shop, now = new Date()) {
  const days = week(shop.open_times, now);
  const minutes = helsinkiParts(now).minutes;
  const today = days[0].hours;
  const opens = today && toMinutes(today.open);
  const closes = today && toMinutes(today.close);
  const openByHours = today && minutes >= opens && minutes < closes;
  if (shop.open || openByHours) {
    if (!today) return { open: true, text: t("open_now", { t: "" }).replace(/[,\s]+$/, "") };
    const soon = closes - minutes <= 30 || shop.closing_soon;
    return { open: true, soon, text: t(soon ? "closing_soon" : "open_now", { t: clock(today.close) }) };
  }
  if (today && minutes < opens) return { open: false, opensIn: opens - minutes, at: clock(today.open), when: `${t("today")} ${clock(today.open)}`, text: t("opens", { t: clock(today.open) }) };
  const next = days.slice(1).find((d) => d.hours);
  if (!next) return { open: false, text: t("closed_week") };
  const when = next.i === 1 ? `${t("tomorrow")} ${clock(next.hours.open)}` : `${shortWeekday(next)} ${clock(next.hours.open)}`;
  return { open: false, when, text: `${t("closed")} · ${t("opens", { t: when })}` };
}

function level(shop) {
  // Before the doors open the queue can read open with a wait, but nobody can join yet.
  if (shop.queue_state !== "open" || shop.wait === null || !openStatus(shop).open) return "none";
  if (shop.wait < GREEN_BELOW) return "green";
  if (shop.wait < YELLOW_BELOW) return "yellow";
  return "red";
}

function price(cents) {
  if (cents === null) return "";
  return new Intl.NumberFormat(LANG === "fi" ? "fi-FI" : "en-GB", { style: "currency", currency: "EUR" }).format(cents / 100);
}

// ---------- data ----------

const REQUEST_TIMEOUT = 12_000; // a silent server shows the saved queue or an error, not endless loading

async function getJson(url) {
  const res = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(REQUEST_TIMEOUT) });
  if (res.status === 404) {
    const err = new Error("not_found");
    err.notFound = true;
    throw err;
  }
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

function cacheKey(id) {
  return `mroom.cache.${id}`;
}

function readCache(id) {
  try {
    return JSON.parse(localStorage.getItem(cacheKey(id)));
  } catch {
    return null;
  }
}

function writeCache(id, data) {
  try {
    localStorage.setItem(cacheKey(id), JSON.stringify(data));
  } catch {
    /* storage full or blocked */
  }
}

// ---------- shop selection that survives "add to home screen" ----------

function selectedShop() {
  const fromUrl = new URLSearchParams(location.search).get("shop");
  if (fromUrl && /^\d{1,6}$/.test(fromUrl)) return fromUrl;
  const stored = localStorage.getItem(STORE_KEY);
  if (stored && /^\d{1,6}$/.test(stored)) {
    history.replaceState(null, "", `?shop=${stored}`);
    return stored;
  }
  return null;
}

function lockToShop(shop) {
  localStorage.setItem(STORE_KEY, String(shop.id));
  const title = `M Room ${shop.name}`;
  document.title = title;
  document.querySelector('meta[name="apple-mobile-web-app-title"]')?.setAttribute("content", shop.city || shop.name);
  // A manifest per shop makes Android's installed app start at this shop.
  document.querySelector('link[rel="manifest"]')?.setAttribute("href", `manifests/${shop.id}.webmanifest`);
}

// ---------- favourite shops ----------

let favorites = readFavorites({ getItem: (k) => localStorage.getItem(k) });
let favoriteShops = new Map(); // latest queue data of all shops, by id

const STAR = "M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z";

function starButton(s) {
  const saved = isFavorite(favorites, s.id);
  const label = t(saved ? "remove_favorite" : "add_favorite");
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", STAR);
  svg.append(path);
  const btn = h("button", { type: "button", class: `icon star ${saved ? "saved" : ""}`, "aria-label": label, title: label }, svg);
  btn.addEventListener("click", () => {
    favorites = toggleFavorite({ setItem: (k, v) => localStorage.setItem(k, v) }, favorites, s);
    const next = starButton(s);
    btn.replaceWith(next);
    next.focus({ preventScroll: true });
    drawFavorites(s.id);
    refreshFavorites(s.id);
  });
  return btn;
}

/** One chip per favourite with its own wait, so the queues can be compared without opening each shop. */
function favoritesRow(currentId) {
  const chips = favorites.map((f) => {
    const s = favoriteShops.get(f.id);
    const lvl = s ? level(s) : "none";
    const wait = !s ? "" : lvl === "none" ? t("closed").toLowerCase() : `${s.wait} ${t("min")}`;
    const current = f.id === String(currentId);
    return h(
      "a",
      { class: `fav ${lvl}`, href: `?shop=${f.id}`, "aria-current": current ? "page" : null },
      h("strong", {}, f.name),
      h("span", {}, wait || f.city),
    );
  });
  return h("nav", { id: "favorites", class: "favorites", "aria-label": t("favorites"), hidden: !showRow(favorites, currentId) }, chips);
}

function drawFavorites(currentId) {
  const old = document.getElementById("favorites");
  if (!old) return;
  const x = old.scrollLeft;
  const next = favoritesRow(currentId);
  old.replaceWith(next);
  next.scrollLeft = x;
}

async function refreshFavorites(currentId) {
  if (!showRow(favorites, currentId)) return;
  try {
    const { shops } = await getJson(API_URL);
    favoriteShops = new Map(shops.map((s) => [String(s.id), s]));
  } catch {
    favoriteShops = new Map(); // an old wait would mislead, the names stay
  }
  drawFavorites(currentId);
}

// ---------- views ----------

const app = document.getElementById("app");
const setView = (...nodes) => app.replaceChildren(...nodes.flat().filter(Boolean));
let timer = null;
let installEvent = null;

window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  installEvent = e;
  document.querySelectorAll(".install-btn").forEach((b) => (b.hidden = false));
  const text = document.querySelector(".install-text");
  if (text && text.dataset.shop) text.textContent = t("install_android", { shop: text.dataset.shop });
});
window.addEventListener("appinstalled", () => document.getElementById("install")?.remove());

function isStandalone() {
  return matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
}

function message(text, retry) {
  setView(
    h("div", { class: "message", role: "status" }, h("p", {}, text), retry ? h("button", { type: "button", onclick: retry }, t("retry")) : null),
  );
}

async function showPicker() {
  clearInterval(timer);
  document.title = "M Room -jono";
  setView(h("p", { class: "loading" }, t("loading")));
  let data;
  try {
    data = await getJson(API_URL);
  } catch {
    message(t("error"), showPicker);
    return;
  }
  const shops = data.shops.slice().sort((a, b) => a.city.localeCompare(b.city, "fi") || a.name.localeCompare(b.name, "fi"));
  const cities = [...new Set(shops.map((s) => s.city))];
  const current = localStorage.getItem(STORE_KEY);
  const currentShop = shops.find((s) => String(s.id) === current);
  let origin = null;

  const citySel = h("select", { id: "city" }, cities.map((c) => h("option", { value: c }, c)));
  const shopSel = h("select", { id: "shop" });
  const status = h("p", { class: "hint", role: "status" });
  const nearBtn = h("button", { type: "button", class: "ghost near" }, `📍 ${t("nearest")}`);
  const okBtn = h("button", { type: "button" }, t("show_queue"));

  const km = (s) => (origin && s.lat && s.lon ? distanceKm(origin, s) : null);
  const label = (s) => {
    const parts = [s.name];
    const d = km(s);
    if (d !== null) parts.push(formatKm(d));
    parts.push(level(s) === "none" ? t("closed").toLowerCase() : `${s.wait} ${t("min")}`);
    return parts.join(" · ");
  };
  const fillShops = (selectId) => {
    const rows = shops.filter((s) => s.city === citySel.value);
    shopSel.replaceChildren(...rows.map((s) => h("option", { value: s.id, selected: String(s.id) === String(selectId) }, label(s))));
  };
  const cityLabel = (c) => {
    if (!origin) return c;
    const d = Math.min(...shops.filter((s) => s.city === c).map((s) => km(s) ?? Infinity));
    return Number.isFinite(d) ? `${c} · ${formatKm(d)}` : c;
  };

  citySel.addEventListener("change", () => fillShops());
  okBtn.addEventListener("click", () => {
    if (shopSel.value) location.href = `?shop=${shopSel.value}`;
  });
  nearBtn.addEventListener("click", () => {
    if (!navigator.geolocation) return (status.textContent = t("no_location"));
    status.textContent = t("locating");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        origin = { lat: pos.coords.latitude, lon: pos.coords.longitude };
        const nearest = shops.filter((s) => s.lat && s.lon).sort((a, b) => km(a) - km(b))[0];
        // Cities nearest first, so the next closest options are at the top.
        const ordered = cities.slice().sort((a, b) => {
          const da = Math.min(...shops.filter((s) => s.city === a).map((s) => km(s) ?? Infinity));
          const db = Math.min(...shops.filter((s) => s.city === b).map((s) => km(s) ?? Infinity));
          return da - db;
        });
        citySel.replaceChildren(...ordered.map((c) => h("option", { value: c }, cityLabel(c))));
        if (nearest) citySel.value = nearest.city;
        fillShops(nearest?.id);
        status.textContent = nearest ? t("nearest_found", { shop: `${nearest.city}, ${nearest.name}`, km: formatKm(km(nearest)) }) : "";
      },
      () => (status.textContent = t("no_location")),
      { timeout: 10000, maximumAge: 300000, enableHighAccuracy: false },
    );
  });

  if (currentShop) citySel.value = currentShop.city;
  fillShops(currentShop?.id);

  setView(
    h("header", { class: "top" }, h("p", { class: "brand" }, "M Room"), h("h1", {}, t("pick_title"))),
    h("p", { class: "intro" }, t("pick_intro")),
    h(
      "section",
      { class: "panel picker" },
      nearBtn,
      status,
      h("label", {}, h("span", {}, t("city")), citySel),
      h("label", {}, h("span", {}, t("shop")), shopSel),
      h("div", { class: "picker-buttons" }, currentShop ? h("a", { class: "button ghost", href: `?shop=${currentShop.id}` }, t("cancel")) : null, okBtn),
    ),
    footer(),
  );
}

function distanceKm(a, b) {
  const rad = (x) => (x * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLon = rad(b.lon - a.lon);
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(x));
}

function formatKm(km) {
  return `${new Intl.NumberFormat(LANG === "fi" ? "fi-FI" : "en-GB", { maximumFractionDigits: km < 10 ? 1 : 0 }).format(km)} km`;
}

async function showShop(id) {
  const cached = readCache(id);
  if (cached) renderShop(cached, { stale: true });
  else setView(h("p", { class: "loading" }, t("loading")));
  await refreshShop(id);
  clearInterval(timer);
  timer = setInterval(() => document.visibilityState === "visible" && refreshShop(id), REFRESH_MS);
}

async function refreshShop(id) {
  try {
    const data = await getJson(`${API_URL}?shop=${encodeURIComponent(id)}`);
    writeCache(id, data);
    renderShop(data);
    refreshFavorites(id);
  } catch (err) {
    if (err.notFound) {
      localStorage.removeItem(STORE_KEY);
      setView(
        h("div", { class: "message" }, h("p", {}, t("not_found")), h("a", { href: "./?pick=1", class: "button" }, t("change"))),
      );
      return;
    }
    const cached = readCache(id);
    if (cached) renderShop(cached, { offline: true });
    else message(t("error"), () => refreshShop(id));
  }
}

function renderShop(data, { stale = false, offline = false } = {}) {
  const s = data.shop;
  lockToShop(s);
  const lvl = level(s);
  const status = openStatus(s);
  // Join and the wait only while the doors are open: an early queue is just a guess.
  const queueOpen = s.queue_state === "open" && status.open;
  const updated = nowClock(new Date(data.updated));

  const scrollY = window.scrollY;
  const openDetails = new Set([...app.querySelectorAll("details[open]")].map((d) => d.dataset.key));

  const asleep = !status.open;
  const hero = asleep ? closedHero(status) : h(
    "section",
    { class: `hero ${lvl}` },
    h(
      "div",
      { class: "hero-wait" },
      h("span", { class: "label" }, t("wait")),
      lvl === "none"
        ? h("span", { class: "value" }, "–")
        : h("span", { class: "value" }, String(s.wait), h("span", { class: "unit" }, ` ${t("min")}`)),
    ),
    h("p", { class: `hero-status ${status.open ? (status.soon ? "soon" : "open") : "closed"}` }, status.text),
    s.queue_state === "full" && status.open ? h("p", { class: "hero-note" }, t("queue_full")) : null,
    s.shortest && queueOpen && s.shortest.barber ? h("p", { class: "hero-note" }, t("shortest", { name: firstName(s.shortest.barber), n: s.shortest.wait })) : null,
  );

  const stats = h(
    "section",
    { class: "stats" },
    stat(t("in_queue"), s.in_queue),
    stat(t("in_service"), s.in_service),
    stat(t("barbers"), s.barbers),
  );

  const join = queueOpen
    ? h("a", { class: "button join", href: `https://my.mroom.com/barbershop/${s.id}`, target: "_blank", rel: "noopener" }, t("join"))
    : null;

  const favX = document.getElementById("favorites")?.scrollLeft || 0;
  // The shown shop's own data is always the newest.
  if (favoriteShops.has(String(s.id)) && !offline && !stale) favoriteShops.set(String(s.id), s);

  setView(
    favoritesRow(s.id),
    h(
      "header",
      { class: "top shop" },
      h("p", { class: "brand" }, "M Room"),
      h("h1", {}, `${s.name}`),
      h("p", { class: "sub" }, `${s.address}, ${s.city}`),
      h(
        "div",
        { class: "top-actions" },
        starButton(s),
        h("button", { type: "button", class: "icon", "aria-label": t("refresh"), title: t("refresh"), onclick: () => refreshShop(String(s.id)) }, "↻"),
      ),
    ),
    installBanner(s),
    hero,
    asleep ? null : stats,
    join,
    asleep ? null : barbersSection(s),
    hoursSection(s),
    contactSection(s),
    pricesSection(s, openDetails),
    aboutSection(s, openDetails),
    h("p", { class: `updated ${offline ? "offline" : ""}` }, offline ? t("stale", { t: updated }) : stale ? t("loading") : t("updated", { t: updated })),
    h("p", { class: "change" }, h("a", { href: "./?pick=1" }, t("change"))),
    footer(),
  );
  window.scrollTo(0, scrollY);
  document.getElementById("favorites").scrollLeft = favX;
}

const OPENING_SOON_MIN = 60;

/** Closed: a night scene, or a sunrise when the doors open within the hour. */
function closedHero(status) {
  const soon = status.opensIn !== undefined && status.opensIn <= OPENING_SOON_MIN;
  const lines = soon
    ? [t("soon_title"), t("soon_text", { t: status.at, n: status.opensIn })]
    : [t("night_title"), status.when ? t("night_text", { t: status.when }) : t("closed_week")];
  return h(
    "section",
    { class: `scene ${soon ? "dawn" : "night"}` },
    h("img", { src: soon ? "opening.svg" : "closed.svg", alt: "", width: 320, height: 180 }),
    h("p", { class: "scene-title" }, lines[0]),
    h("p", { class: "scene-text" }, lines[1]),
  );
}

function firstName(name) {
  return String(name || "").trim().split(/\s+/)[0];
}

function stat(label, value) {
  return h("div", { class: "stat" }, h("span", { class: "stat-value" }, value === null ? "–" : String(value)), h("span", { class: "stat-label" }, label));
}

function barbersSection(s) {
  const queues = s.queues.slice().sort((a, b) => Number(b.open) - Number(a.open) || (a.wait ?? 999) - (b.wait ?? 999));
  return h(
    "section",
    { class: "panel" },
    h("h2", {}, t("barbers_title")),
    queues.length
      ? h(
          "ul",
          { class: "barbers" },
          queues.map((b) => {
            const photo = b.photo && safeUrl(b.photo);
            const initial = firstName(b.name).charAt(0).toUpperCase() || "?";
            return h(
              "li",
              { class: b.open ? "in" : "out" },
              photo ? h("img", { src: photo, alt: "", loading: "lazy", width: 44, height: 44 }) : h("span", { class: "avatar" }, initial),
              h("span", { class: "barber-name" }, firstName(b.name)),
              h("span", { class: "barber-wait" }, !b.open ? t("barber_out") : b.wait ? t("barber_wait", { n: b.wait }) : t("barber_free")),
            );
          }),
        )
      : h("p", { class: "hint" }, t("barbers_empty")),
  );
}

function hoursSection(s) {
  const days = week(s.open_times);
  return h(
    "section",
    { class: "panel" },
    h("h2", {}, t("hours_title")),
    h(
      "ul",
      { class: "hours" },
      days.map((d) =>
        h(
          "li",
          { class: d.i === 0 ? "today" : "" },
          h("span", {}, dayLabel(d)),
          h("span", {}, d.hours ? `${clock(d.hours.open)}–${clock(d.hours.close)}` : t("closed_day")),
        ),
      ),
    ),
  );
}

function contactSection(s) {
  const maps = s.lat && s.lon ? `https://www.google.com/maps/dir/?api=1&destination=${s.lat},${s.lon}` : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${s.address}, ${s.postalcode} ${s.city}`)}`;
  const tel = s.phone ? s.phone.replace(/[^\d+]/g, "") : null;
  return h(
    "section",
    { class: "panel" },
    h("h2", {}, t("contact_title")),
    h("p", { class: "address" }, s.address, h("br"), `${s.postalcode || ""} ${s.postoffice || s.city}`.trim()),
    h(
      "div",
      { class: "actions" },
      h("a", { class: "button ghost", href: maps, target: "_blank", rel: "noopener" }, t("route")),
      tel ? h("a", { class: "button ghost", href: `tel:${tel}` }, `${t("call")} ${s.phone}`) : null,
      s.email && /^[^\s@<>"]+@[^\s@<>"]+$/.test(s.email) ? h("a", { class: "button ghost", href: `mailto:${s.email}` }, t("email")) : null,
    ),
  );
}

function pricesSection(s, openDetails) {
  if (!s.services?.length) return null;
  return h(
    "section",
    { class: "panel" },
    h("h2", {}, t("prices_title")),
    s.services.map((g) =>
      h(
        "details",
        { "data-key": `g${g.id}`, open: openDetails.has(`g${g.id}`) },
        h("summary", {}, g.title),
        h(
          "ul",
          { class: "prices" },
          g.services.map((x) =>
            h(
              "li",
              {},
              h("span", { class: "svc" }, h("strong", {}, x.title), x.details ? h("small", {}, x.details) : null),
              h("span", { class: "svc-price" }, price(x.price), x.duration ? h("small", {}, t("duration", { n: x.duration })) : null),
            ),
          ),
        ),
      ),
    ),
  );
}

function aboutSection(s, openDetails) {
  if (!s.details && !s.image) return null;
  const img = s.image && safeUrl(s.image);
  // The shop texts lack spaces after full stops ("miehille.Palveluihin").
  const text = (s.details || "").replace(/([.!?])(?=[A-ZÅÄÖ])/g, "$1 ");
  return h(
    "section",
    { class: "panel" },
    h(
      "details",
      { "data-key": "about", open: openDetails.has("about") },
      h("summary", {}, t("about_title")),
      img ? h("img", { class: "shop-img", src: img, alt: "", loading: "lazy" }) : null,
      text ? h("p", {}, text) : null,
    ),
  );
}

// Like the Sveitsi app: a small banner at the top, only on phones and tablets that have not
// installed the app yet. Closing it is remembered.
const INSTALL_CLOSED = "mroom-install-closed";
const touch = matchMedia("(pointer: coarse)").matches;

function installClosed() {
  try {
    return localStorage.getItem(INSTALL_CLOSED) === "1";
  } catch {
    return false;
  }
}

function installBanner(s) {
  if (!touch || isStandalone() || installClosed()) return null;
  const name = `${s.city}, ${s.name}`;
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const text = ios ? t("install_ios", { shop: name }) : installEvent ? t("install_android", { shop: name }) : t("install_other", { shop: name });
  const banner = h("section", { class: "install", id: "install" });
  const btn = h("button", { type: "button", class: "install-btn", hidden: ios || !installEvent }, t("install_btn"));
  btn.addEventListener("click", async () => {
    if (!installEvent) return;
    installEvent.prompt();
    await installEvent.userChoice;
    installEvent = null;
    banner.remove();
  });
  const close = h("button", { type: "button", class: "install-close", "aria-label": t("close"), title: t("close") }, "×");
  close.addEventListener("click", () => {
    try {
      localStorage.setItem(INSTALL_CLOSED, "1");
    } catch {
      /* private browsing */
    }
    banner.remove();
  });
  banner.append(h("div", {}, h("strong", {}, t("install_title")), h("span", { class: "install-text", "data-shop": name }, text)), btn, close);
  return banner;
}

// Rough number of users in a rolling 7 days, the same counter as in the Sveitsi and Antell apps.
let userCount = null;

function usersText() {
  if (!userCount) return "";
  return t(userCount === 1 ? "users_one" : "users_many", { n: userCount.toLocaleString(LANG === "fi" ? "fi-FI" : "en") });
}

function footer() {
  const ext = { target: "_blank", rel: "noopener" };
  return h(
    "footer",
    {},
    h("p", { class: "users", hidden: !userCount }, usersText()),
    h("p", { class: "about" }, t("unofficial")),
    h(
      "div",
      { class: "signature" },
      h("a", { class: "kulppa", href: "https://www.kulppalabs.fi/", ...ext }, h("img", { src: "kulppa-labs.svg", alt: "Kulppa Labs", width: 34, height: 34 })),
      h(
        "a",
        { class: "maker", href: "https://github.com/PilcQ/mroom-app", ...ext },
        h(
          "picture",
          {},
          h("source", { srcset: "made-by-pilcq-dark.svg", media: "(prefers-color-scheme: dark)" }),
          h("img", { src: "made-by-pilcq.svg", alt: "made by PilcQ", height: 30 }),
        ),
      ),
      h("a", { class: "coffee", href: "https://buymeacoffee.com/pilcq", ...ext }, h("img", { src: "buy-me-a-coffee.png", alt: t("coffee"), width: 28, height: 28 })),
    ),
  );
}

// ---------- start ----------

function route() {
  const params = new URLSearchParams(location.search);
  if (params.has("pick")) return showPicker();
  const id = selectedShop();
  return id ? showShop(id) : showPicker();
}

document.addEventListener("visibilitychange", () => {
  if (document.visibilityState !== "visible") return;
  const id = new URLSearchParams(location.search).get("shop");
  if (id) refreshShop(id);
});

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}

route();

// Runs beside the page: the count must never slow the queue down or break it.
weeklyUsers(localStorage)
  .then((n) => {
    if (!n) return;
    userCount = n;
    document.querySelectorAll(".users").forEach((el) => {
      el.textContent = usersText();
      el.hidden = false;
    });
  })
  .catch(console.warn);
