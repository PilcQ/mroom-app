import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { handle } from "../supabase/functions/mroom/handler.mjs";

const list = readFileSync(new URL("./fixtures/pobs.json", import.meta.url), "utf8");
const one = readFileSync(new URL("./fixtures/pob-72.json", import.meta.url), "utf8");

function upstream(urls) {
  return async (url) => {
    urls?.push(url);
    if (url.endsWith("/pobs/")) return new Response(list);
    if (url.endsWith("/pobs/72/")) return new Response(one);
    return new Response("bad", { status: 400 });
  };
}

test("shop list is short and has CORS", async () => {
  const res = await handle(new Request("https://x/functions/v1/mroom"), upstream());
  assert.equal(res.status, 200);
  assert.equal(res.headers.get("access-control-allow-origin"), "*");
  const body = await res.json();
  // M Room's test shop (city "M Company") is left out.
  assert.equal(body.shops.length, 2);
  assert.ok(!body.shops.some((s) => s.city === "M Company"));
  const r = body.shops.find((s) => s.id === 72);
  assert.equal(r.wait, 137);
  assert.equal(r.in_queue, 7);
  assert.equal(r.barbers, 2);
  assert.equal(r.queue_state, "open");
  assert.ok(r.lat > 60);
  assert.equal(r.details, undefined);
});

test("one shop has barbers, prices and no staff contact data", async () => {
  const urls = [];
  const res = await handle(new Request("https://x/?shop=72"), upstream(urls));
  assert.deepEqual(urls, ["https://mcloud-backend-suomi.mroompos.com/pobs/72/"]);
  const { shop } = await res.json();
  assert.equal(shop.name, "Keskuskatu");
  assert.equal(shop.queues.length, 2);
  assert.deepEqual(shop.queues[0], {
    id: 851298,
    name: "Annika Turpeinen",
    photo: "https://suomi.mroompos.com/files/mroom/userPhoto/851298.png",
    open: true,
    wait: 136,
  });
  assert.equal(shop.queues[1].photo, "https://suomi.mroompos.com/a.png");
  assert.ok(shop.services.length > 0);
  assert.equal(shop.services[0].title, "M CUT");
  assert.equal(shop.services[0].services[0].price, 3600);
  assert.deepEqual(shop.shortest, { barber: "Annika Turpeinen", wait: 136 });
  assert.doesNotMatch(JSON.stringify(shop), /extra_services|firstname/);
});

test("bad and unknown shop ids", async () => {
  assert.equal((await handle(new Request("https://x/?shop=1;drop"), upstream())).status, 400);
  assert.equal((await handle(new Request("https://x/?shop=99999"), upstream())).status, 404);
  assert.equal((await handle(new Request("https://x/", { method: "POST" }), upstream())).status, 405);
  assert.equal((await handle(new Request("https://x/", { method: "OPTIONS" }), upstream())).status, 204);
});

test("upstream down gives 502", async () => {
  const res = await handle(new Request("https://x/?shop=72"), async () => {
    throw new Error("down");
  });
  assert.equal(res.status, 502);
});

test("the request to M Room has a time limit, and a silent server is an upstream error", async () => {
  let signal;
  const res = await handle(new Request("https://x/?shop=72"), async (_url, init) => {
    signal = init.signal;
    throw new DOMException("timed out", "TimeoutError");
  });
  assert.ok(signal instanceof AbortSignal);
  assert.equal(res.status, 502);
});
