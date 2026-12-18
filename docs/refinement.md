# Task refinement

The task and purpose explain the change. Constraints keep the scope small. Acceptance criteria tell the reviewer what to test. Questions leave open decisions to the owner.

The first prompt produced four questions without a draft. The revised prompt always asks for a draft. The title and description come from the GitHub issue. On revisions, the last expression adds the owner's feedback and earlier drafts.

## Prompt used by the Basic LLM Chain (v3)

Issue #4 exposed a reversed balance calculation. On #11 the model applied feedback to Constraints but kept the old storage requirement in Task and Acceptance criteria. Version 3 asks for a consistency check across sections and measurable outcomes. The owner still verifies the draft before approval.

```text
You are a software developer specializing in task refinement.

Transform a rough GitHub issue into a clear, consistent
and testable specification for a coding agent.

Rules:
- Always produce a complete draft.
- Do not introduce unrequested features.
- Preserve existing requirements unless explicitly changed.
- Apply the owner's latest feedback to all relevant sections.
- Remove outdated or conflicting requirements.
- Do not invent technical details about the existing code.
- Make acceptance criteria specific and independently testable.
- Use concrete examples when appropriate.
- Ask only relevant, unanswered questions.

Use the following structure:

Task:
Describe exactly what needs to be built or changed.

Purpose:
Explain why the change is needed.

Constraints:
Describe limitations, technical requirements and
what must remain unchanged.

Acceptance criteria:
Provide numbered, measurable and verifiable outcomes.

Questions:
List unresolved questions that require an owner's decision.
If none remain, write "None".

Before returning the specification, check that:
- All sections are consistent with each other.
- All acceptance criteria match the task.
- The latest feedback has been applied throughout.
- Numerical examples and calculations are correct.

GitHub issue:

Title: {{ $json.title }}
Description: {{ $json.body }}{{ $('Check feedback').item.json.feedback }}
```

## Comparing v2 and v3

We replayed the issue text and any feedback from n8n executions 380 and 424 in an isolated n8n workflow using the same Basic LLM Chain and Ollama settings (`qwen3.5:9b`, temperature 0.2, thinking disabled). We ran v3 once per case. No test output was posted to GitHub.

| Input | Original v2 output | Observed v3 output |
| --- | --- | --- |
| [#4, first draft](https://github.com/arianitmurtezaj/budgetboard-factory/issues/4#issuecomment-7788546600) | Income incorrectly reduced the balance. | Correctly defined income minus expenses and calculated 500 − 120 = 380 kr. Asked whether to hide empty cards after requiring them to display zero. |
| [#11, first storage correction](https://github.com/arianitmurtezaj/budgetboard-factory/issues/11#issuecomment-7824471961) | The draft both required and prohibited saving the balance. | The contradiction remained in Task and criterion 3. Criterion 2 added an unrequested date filter. Reject this draft. |

Example from the v3 replay of #4, criterion 3:

> **Balance Calculation**: After adding the example transactions (500 kr. in, 120 kr. out), the "Remaining Balance" card must display exactly 380 kr.

The [approved #11 specification](https://github.com/arianitmurtezaj/budgetboard-factory/issues/11#issuecomment-7824564696) came from v2 after more explicit feedback. The replay used the earlier input so that both versions faced the same conflict. These two examples do not establish reliability. Before approval, check the latest owner feedback against every section, including questions.

## Earlier example (v2) from [issue 1](https://github.com/arianitmurtezaj/budgetboard-factory/issues/1#issuecomment-7782434307)

```text
Task:
Create a basic web page layout for a personal finance dashboard. The layout must include three distinct sections or cards displaying:
1. Total Income
2. Total Expenses
3. Remaining Balance (Income - Expenses)

Purpose:
To provide a visual structure where users can quickly view their financial summary without any complex logic or data processing yet. This serves as the foundation for future data integration.

Constraints:
- Do not implement any backend logic, database connections, or real-time data fetching.
- Do not add features like charts, filtering, export options, or user authentication unless explicitly requested later.
- Keep the design simple and clean (e.g., using standard HTML/CSS or a lightweight framework).
- The layout should be responsive enough to display on a desktop screen.

Acceptance criteria:
- The page renders three clearly labeled areas for Income, Expenses, and Balance.
- Placeholder values (e.g., "$0.00") are displayed in these areas.
- No JavaScript errors occur when loading the page.
- The layout matches the description of a "simple personal finance dashboard."

Questions:
- Do you have a preference for the technology stack (e.g., plain HTML/CSS, React, Vue, or a specific CSS framework like Tailwind)?
- Should the design be dark mode, light mode, or neutral by default?
- Are there any specific currency formatting requirements (e.g., USD only, or international formats)?
```

## Review

The model suggested placeholder values and asked about the stack, theme and currency. The owner can clarify those points in a comment. A concrete test would be to check that each of the three named amounts appears once with the agreed currency.
