import { test } from "node:test";
import assert from "node:assert/strict";
import { weeklyUsers } from "../app/users.js";

function memory(init = {}) {
  const m = new Map(Object.entries(init));
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v), m };
}

function server(body, status = 200) {
  const calls = [];
  const fetchFn = async (url, init) => {
    calls.push({ url, body: JSON.parse(init.body) });
    return new Response(JSON.stringify(body), { status });
  };
  return { fetchFn, calls };
}

const now = new Date("2026-12-23T08:00:00Z");

test("records a visit once a day and sends only the random id", async () => {
  const s = memory();
  const a = server(42);
  assert.equal(await weeklyUsers(s, a.fetchFn, now), 42);
  assert.equal(await weeklyUsers(s, a.fetchFn, now), 42);
  assert.equal(a.calls.length, 1);
  assert.match(a.calls[0].url, /\/rpc\/record_mroom_visit$/);
  assert.deepEqual(a.calls[0].body, { device: s.m.get("mroom.device") });

  const b = server(43);
  assert.equal(await weeklyUsers(s, b.fetchFn, new Date("2026-12-24T08:00:00Z")), 43);
  assert.deepEqual(b.calls[0].body, a.calls[0].body);
});

test("an error shows the previous count or nothing", async () => {
  const fail = server("", 500).fetchFn;
  assert.equal(await weeklyUsers(memory(), fail, now), null);
  const s = memory({ "mroom.users": JSON.stringify({ day: "2026-12-22", n: 7 }) });
  assert.equal(await weeklyUsers(s, fail, now), 7);
  assert.equal(await weeklyUsers(memory(), server("x").fetchFn, now), null);
});

test("nothing is recorded without storage", async () => {
  const a = server(1);
  const broken = { getItem: () => { throw new Error("private"); }, setItem: () => {} };
  assert.equal(await weeklyUsers(broken, a.fetchFn, now), null);
  assert.equal(a.calls.length, 0);
});
