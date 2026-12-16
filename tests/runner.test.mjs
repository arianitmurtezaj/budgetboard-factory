import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { once } from "node:events";
import { setTimeout as wait } from "node:timers/promises";
import { createApp } from "../runner/app.js";

const key = "test-key-for-local-tests-only";
const job = { number: 1, title: "Dashboard", owner: "arianitmurtezaj", task: "Show the balance" };

// Brug en lokal testserver og en falsk agent. Ingen adgang til GitHub.
async function setup(t, agent, timeout) {
  const dir = await mkdtemp(join(tmpdir(), "runner-test-"));
  const app = createApp(key, agent, join(dir, "state.json"), timeout);
  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(async () => {
    server.close();
    await rm(dir, { recursive: true, force: true });
  });
  return (path, data, token = key) => fetch("http://127.0.0.1:" + server.address().port + path, {
    method: data ? "POST" : "GET",
    headers: { "Content-Type": "application/json", "X-Runner-Key": token },
    body: JSON.stringify(data)
  });
}

test("Reject a wrong key, another author and an invalid issue number", async t => {
  const call = await setup(t, () => assert.fail());
  assert.equal((await call("/result", undefined, "wrong")).status, 401);
  assert.equal((await call("/jobs", { ...job, owner: "other" })).status, 400);
  assert.equal((await call("/jobs", { ...job, number: -1 })).status, 400);
});

test("The default mode refuses to start any job", async t => {
  const call = await setup(t, null);
  assert.equal((await call("/jobs", job)).status, 403);
});

test("One task at a time, keep the result until n8n confirms it", async t => {
  const pending = Promise.withResolvers();
  const call = await setup(t, () => pending.promise);
  assert.equal((await call("/jobs", job)).status, 202);
  assert.equal((await call("/jobs", job)).status, 409);
  const current = await (await call("/result")).json();
  assert.equal(current.status, "running");
  pending.resolve({ status: "done", message: "Ready", tests: "Passed" });
  const result = await (await call("/result")).json();
  assert.equal(result.status, "done");
  assert.equal((await call("/ack", { id: "old" })).status, 409);
  assert.equal((await call("/jobs", job)).status, 409);
  assert.equal((await call("/ack", { id: result.id })).status, 200);
  assert.equal((await (await call("/result")).json()).status, "idle");
});

test("Forward a question from the agent", async t => {
  const call = await setup(t, async () => ({ status: "question", message: "Which currency?" }));
  await call("/jobs", job);
  const answer = await (await call("/result")).json();
  assert.equal(answer.status, "question");
  assert.equal(answer.message, "Which currency?");
});

test("Report a failed job as stuck", async t => {
  const call = await setup(t, async () => { throw new Error("Test error"); });
  await call("/jobs", job);
  assert.equal((await (await call("/result")).json()).status, "stuck");
});

test("Stop the job when time runs out", async t => {
  const call = await setup(t, (_, signal) => wait(5000, null, { signal }), 20);
  await call("/jobs", job);
  await wait(60);
  assert.equal((await (await call("/result")).json()).message, "Build timed out.");
});
