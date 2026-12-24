import { test } from "node:test";
import assert from "node:assert/strict";
import { isFavorite, readFavorites, showRow, toggleFavorite } from "../app/favorites.js";

function memory(init = {}) {
  const m = new Map(Object.entries(init));
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v) };
}
const A = { id: 72, name: "Keskuskatu", city: "Riihimäki" };
const B = { id: 25, name: "Panorama Tower", city: "Espoo" };

test("adds, remembers and removes a favourite", () => {
  const s = memory();
  let list = toggleFavorite(s, readFavorites(s), A);
  list = toggleFavorite(s, list, B);
  assert.deepEqual(readFavorites(s).map((f) => f.id), ["72", "25"]);
  assert.ok(isFavorite(list, 72));
  list = toggleFavorite(s, list, A);
  assert.deepEqual(readFavorites(s), [{ id: "25", name: "Panorama Tower", city: "Espoo" }]);
});

test("broken storage never stops the app", () => {
  assert.deepEqual(readFavorites(memory({ "mroom.favorites": "{oops" })), []);
  assert.deepEqual(readFavorites(memory({ "mroom.favorites": '[null,{"id":"x","name":"a"},{"id":1,"name":"ok"},{"id":"1","name":"twice"}]' })), [
    { id: "1", name: "ok", city: "" },
  ]);
  const blocked = { getItem() { throw new Error("no"); }, setItem() { throw new Error("no"); } };
  assert.deepEqual(readFavorites(blocked), []);
  assert.equal(toggleFavorite(blocked, [], A).length, 1);
});

test("the row shows only when it leads to another shop", () => {
  const only = [{ id: "72", name: "Keskuskatu", city: "" }];
  assert.equal(showRow([], 72), false);
  assert.equal(showRow(only, 72), false);
  assert.equal(showRow(only, 25), true);
});
