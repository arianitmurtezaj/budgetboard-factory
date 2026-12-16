# BudgetBoard Factory

A software factory for BudgetBoard, a personal finance dashboard. Label a GitHub issue `Ideas` and n8n uses Ollama to draft a [task](docs/refinement.md). You approve the task and review the pull request.

```mermaid
flowchart LR
  GitHub <--> n8n <--> Ollama
  n8n <--> Runner --> Codex
  Runner --> GitHub
```

## Setup

Use Node.js 24 and sign in to Git and Codex CLI.

```sh
ollama pull qwen3.5:9b
cd runner
npm ci
npm test
cp -n .env.example .env
```

Import the four [workflows](workflows) into n8n. Connect Ollama and give the GitHub token read and write access to issues and pull requests.

Set `RUNNER_KEY` in `.env` to a random key of at least 24 characters. Use it for `X-Runner-Key` in n8n.

For automatic commits and pushes, run `npm start -- --allow-push`, set `automatic` to `true` in **Start task → Build mode** and publish the workflows.
