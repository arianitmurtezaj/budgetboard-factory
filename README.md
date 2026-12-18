# BudgetBoard Factory

A software factory for BudgetBoard, a personal finance dashboard. Label a GitHub issue `Ideas` and n8n uses Ollama to draft a [task](docs/refinement.md). You approve the task and review the pull request.

## Architecture

![BudgetBoard Basic B: The owner approves tasks and reviews pull requests on GitHub. n8n coordinates Ollama and the runner. The runner starts Codex CLI and pushes an issue branch. n8n opens the pull request.](docs/architecture.svg)

In Basic A, you start the coding agent manually. The diagram shows Basic B, where the runner starts Codex CLI after you approve the task.

| Workflow | Responsibility |
| --- | --- |
| [Task Refinement](workflows/task-refinement.json) | Ask Ollama to draft or revise the specification. Post it on the issue for you to review before setting `Approved`. |
| [Start task](workflows/start-task.json) | Set one approved issue to `Building` and send its specification to the runner. The runner clones the repo, starts Codex CLI and pushes successful changes to `issue-N`. |
| [Collect results](workflows/collect-results.json) | Poll the runner every minute. On success, find or open a pull request and set `Your QA`. Report questions or failures on the issue. |
| [Track pull requests](workflows/track-pull-requests.json) | Check GitHub for review and merge status. You test the changes and decide whether to merge. n8n updates the issue label. |

Example: [issue #11](https://github.com/arianitmurtezaj/budgetboard-factory/issues/11) → `issue-11` → [PR #12](https://github.com/arianitmurtezaj/budgetboard-factory/pull/12) → `Done`.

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
