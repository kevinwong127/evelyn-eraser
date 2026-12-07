import test from "node:test";
import assert from "node:assert/strict";
import { app } from "./main.ts";

test("health endpoint identifies the Cloudflare backend", async () => {
  const response = await app(new Request("https://example.test/health"));
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.status, "ok");
  assert.equal(body.backend, "cloudflare");
});

test("Supabase-compatible route is accepted", async () => {
  const response = await app(new Request("https://example.test/functions/v1/erase-handwriting", {
    method: "OPTIONS",
  }));
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("access-control-allow-origin"), "*");
});

test("unknown functions return JSON 404", async () => {
  const response = await app(new Request("https://example.test/not-a-function"));
  assert.equal(response.status, 404);
  assert.deepEqual(await response.json(), { error: "Function not found" });
});
