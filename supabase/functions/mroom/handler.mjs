// M Room queue proxy: adds CORS and trims the public M Room data to what the app shows.
// GET ?shop=72  -> one shop with barbers' queues, opening hours and prices
// GET           -> all shops, short form, for the shop picker
// Only public shop data passes through: no staff phone numbers or e-mails.

const UPSTREAM = "https://mcloud-backend-suomi.mroompos.com";
const MAX_AGE = 30;

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "content-type",
};

function json(body, status = 200, maxAge = MAX_AGE) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...CORS,
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": `public, max-age=${maxAge}`,
    },
  });
}

function photo(p) {
  if (!p) return null;
  if (p.avatar_active && p.has_avatar && p.avatar) return p.avatar;
  if (p.has_image && p.image) return p.image;
  return null;
}

function num(v) {
  const n = typeof v === "number" ? v : parseInt(v, 10);
  return Number.isFinite(n) ? n : null;
}

function waitOf(shop) {
  const est = Array.isArray(shop.service_time_estimates) ? [...shop.service_time_estimates] : [];
  est.sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0));
  return est.length ? num(est[0].wait_time) : null;
}

// M Room's own test shops (city "M Company") are not real shops.
const HIDDEN_CITIES = new Set(["m company"]);

export function isHidden(shop) {
  return HIDDEN_CITIES.has(String(shop.city || "").trim().toLowerCase());
}

function base(shop) {
  const q = shop.queue_info || {};
  const loc = shop.location || {};
  return {
    id: shop.id,
    name: shop.name,
    city: shop.city,
    address: shop.address,
    open: !!shop.open,
    queue_state: shop.queue_state ?? null,
    wait: waitOf(shop),
    in_queue: num(q.clients_in_queue),
    in_service: num(q.clients_in_service),
    barbers: num(q.queue_employees),
    lat: parseFloat(loc.latitude) || null,
    lon: parseFloat(loc.longitude) || null,
    open_times: (shop.open_times || []).map((t) => ({
      weekday: t.weekday,
      open: t.open,
      close: t.close,
    })),
  };
}

function detail(shop) {
  const groups = new Map(
    (shop.service_groups || []).map((g) => [g.id, { id: g.id, title: g.title, details: g.details || "", order: g.display_order ?? 0, services: [] }]),
  );
  for (const s of shop.services || []) {
    const g = groups.get(s.group_id);
    if (!g) continue;
    g.services.push({
      title: s.title,
      details: s.details || "",
      price: num(s.price),
      duration: num(s.duration),
      order: s.display_order ?? 0,
    });
  }
  const services = [...groups.values()]
    .filter((g) => g.services.length)
    .sort((a, b) => a.order - b.order)
    .map((g) => ({ ...g, services: g.services.sort((a, b) => a.order - b.order) }));

  const sq = shop.shortest_queue || {};
  return {
    ...base(shop),
    postalcode: shop.postalcode,
    postoffice: shop.postoffice,
    phone: shop.phone || null,
    email: shop.email || null,
    details: shop.details || "",
    image: shop.image || null,
    closing_soon: !!shop.closing_soon,
    shortest: sq.barber && sq.barber.id ? { barber: sq.barber.name || sq.barber.full_name || "", wait: num(sq.wait_time) } : null,
    queues: (shop.queues || [])
      .filter((q) => q && q.barber && q.barber.id)
      .map((q) => ({
        id: q.barber.id,
        // The shop's queues call it full_name, shortest_queue calls it name.
        name: q.barber.full_name || q.barber.name || "",
        photo: photo(q.barber),
        open: !!q.queue_open,
        wait: num(q.wait_time),
      })),
    services,
  };
}

const UPSTREAM_TIMEOUT = 8_000; // shorter than the app's own limit, so the app gets a clear error

export async function handle(request, fetchImpl = fetch) {
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
  if (request.method !== "GET") return json({ error: "method" }, 405, 0);

  const url = new URL(request.url);
  const shop = url.searchParams.get("shop");
  if (shop !== null && !/^\d{1,6}$/.test(shop)) return json({ error: "shop" }, 400, 0);

  const path = shop ? `/pobs/${shop}/` : "/pobs/";
  let res;
  try {
    res = await fetchImpl(UPSTREAM + path, { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(UPSTREAM_TIMEOUT) });
  } catch {
    return json({ error: "upstream" }, 502, 0);
  }
  if (res.status === 404 || (shop && res.status === 400)) return json({ error: "not_found" }, 404, 60);
  if (!res.ok) return json({ error: "upstream", status: res.status }, 502, 0);

  let data;
  try {
    data = await res.json(); // the time limit covers the body too
  } catch {
    return json({ error: "upstream" }, 502, 0);
  }
  const now = new Date().toISOString();
  if (shop) return json({ updated: now, shop: detail(data) });
  return json({ updated: now, shops: data.filter((s) => !isHidden(s)).map(base) }, 200, 60);
}
