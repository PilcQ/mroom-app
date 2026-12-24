// Favourite shops, kept only on this phone. The name and city are stored too, so the row shows without network.
const KEY = "mroom.favorites";
const valid = (f) => f && /^\d{1,6}$/.test(String(f.id)) && typeof f.name === "string";

export function readFavorites(storage) {
  try {
    const list = JSON.parse(storage.getItem(KEY));
    if (!Array.isArray(list)) return [];
    const seen = new Set();
    return list
      .filter((f) => valid(f) && !seen.has(String(f.id)) && seen.add(String(f.id)))
      .map((f) => ({ id: String(f.id), name: f.name, city: String(f.city || "") }));
  } catch {
    return [];
  }
}

export function isFavorite(list, id) {
  return list.some((f) => f.id === String(id));
}

/** Adds or removes the shop and returns the new list. */
export function toggleFavorite(storage, list, shop) {
  const id = String(shop.id);
  const next = isFavorite(list, id) ? list.filter((f) => f.id !== id) : [...list, { id, name: shop.name, city: shop.city }];
  try {
    storage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* private browsing: the choice lasts for this visit */
  }
  return next;
}

/** The row helps only when it leads to another shop. */
export function showRow(list, currentId) {
  return list.some((f) => f.id !== String(currentId));
}
