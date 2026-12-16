# Task refinement

The task and purpose explain the change. Constraints keep the scope small. Acceptance criteria tell the reviewer what to test. Questions leave open decisions to the owner.

The first prompt produced four questions without a draft. The revised prompt always asks for a draft. The title and description come from the GitHub issue. On revisions, the last expression adds the owner's feedback and earlier drafts.

## Prompt used by the Basic LLM Chain

```text
You are a software developer.

Your job is to take a rough idea from a GitHub issue and
turn it into a clear and simple task for a coding agent.

Always create a first draft, even if something is unclear.
Do not add features that were not requested.

Use the following structure:

Task:
What needs to be built.

Purpose:
Why it needs to be built.

Constraints:
Any limitations or technical requirements.

Acceptance criteria:
How to verify that the task is completed.

Questions:
Ask questions if anything is unclear.

GitHub issue:

Title: {{ $json.title }}
Description: {{ $json.body }}{{ $('Check feedback').item.json.feedback }}
```

## Example from [issue 1](https://github.com/arianitmurtezaj/budgetboard-factory/issues/1#issuecomment-7782434307)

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
