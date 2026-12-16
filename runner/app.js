import express from "express";
import { randomUUID } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { build } from "./build.js";

export function createApp(key, runTask, file, timeout = 30 * 60 * 1000) {
  if (!key || key.length < 24) throw new Error("Missing RUNNER_KEY in .env");

  const app = express();
  app.use(express.json());
  app.use((req, res, next) => {
    if (req.get("X-Runner-Key") !== key) {
      return res.status(401).json({ error: "Access denied" });
    }
    next();
  });

  // Gem kun det seneste resultat, indtil n8n har hentet det.
  let result = { status: "idle" };

  function save(data) {
    result = data;
    writeFileSync(file, JSON.stringify(result), { mode: 0o600 });
  }

  if (existsSync(file)) {
    result = JSON.parse(readFileSync(file, "utf8"));
    if (result.status === "running") {
      save({ ...result, status: "stuck", message: "Runner restarted. Check the branch." });
    }
  }

  async function start(job) {
    const run = { id: randomUUID(), number: job.number };
    save({ ...run, status: "running" });
    const signal = AbortSignal.timeout(timeout);

    try {
      const answer = await runTask(job, signal);
      signal.throwIfAborted();
      save({ ...run, status: answer.status, message: answer.message, tests: answer.tests });
    } catch (error) {
      console.error("Issue", job.number, error.name);
      const message = signal.aborted ? "Build timed out." : "Build failed. Check Codex and Git access.";
      save({ ...run, status: "stuck", message });
    }
  }

  app.post("/jobs", (req, res) => {
    if (!runTask) return res.status(403).json({ error: "Automatic builds are off" });
    if (result.status !== "idle") return res.status(409).json({ error: "Busy" });

    const job = req.body;
    if (job?.owner !== "arianitmurtezaj" || !Number.isSafeInteger(job.number) || job.number < 1 ||
        typeof job.title !== "string" || typeof job.task !== "string" || !job.task.trim()) {
      return res.status(400).json({ error: "Invalid task" });
    }

    // Svar n8n med det samme. Codex arbejder videre i baggrunden.
    start(job);
    res.status(202).json({ started: job.number });
  });

  app.get("/result", (req, res) => {
    res.json(result);
  });

  app.post("/ack", (req, res) => {
    if (!result.id || result.id !== req.body?.id || result.status === "running") {
      return res.status(409).json({ error: "No matching result" });
    }
    save({ status: "idle" });
    res.json(result);
  });

  return app;
}

if (import.meta.main) {
  const runTask = process.argv.includes("--allow-push") ? build : null;
  const app = createApp(process.env.RUNNER_KEY, runTask, ".runner-state.json");
  app.listen(8765, "127.0.0.1", () => {
    console.log("BudgetBoard runner on port 8765. Automatic builds:", Boolean(runTask));
  });
}
