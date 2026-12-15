# TaskFlow requirements

## Purpose

TaskFlow is a small static task management application for demonstrating
AI-assisted development and the Software Factory concept.

## Functional requirements

- Add a task with the button or Enter, trim its description, and reject blank input.
- Display tasks in creation order, or show an empty-state message.
- Delete a selected task and update the list immediately.
- Toggle completion with a checkbox, strike through completed tasks, and display
  the number of incomplete tasks.
- Persist additions, deletions, and completion status as a JSON array under `taskflow.tasks` in
  localStorage, and restore valid data on reload. Missing or invalid data must
  not crash the application.
- Each task has an ID generated with `crypto.randomUUID()`, a title, and an
  ISO 8601 creation timestamp. New and previously saved tasks without a
  completion status are incomplete.

## Non-functional requirements

- Use HTML5, CSS3, and vanilla JavaScript ES Modules; host as a static site
  compatible with GitHub Pages repository paths.
- Provide a responsive, keyboard-accessible interface with semantic controls,
  accessible labels, visible focus, sufficient contrast, and safe text rendering.
- Keep task logic independent of the DOM and cover it with Vitest.
- Run tests in GitHub Actions and deploy to GitHub Pages only after tests pass.
- Do not rely on frontend frameworks, external CDNs, APIs, backends, or databases.

## Acceptance criteria

- Tasks can be added, completed, marked incomplete, and deleted; their state
  and the incomplete count remain correct after reload.
- Blank tasks are rejected and an empty list has an appropriate message.
- The interface works on desktop and mobile.
- Unit tests pass, CI and GitHub Pages deployment are configured, and the
  README and agent instructions are available.

## Explicitly excluded

Filtering, editing, authentication, backend APIs, and database integration are excluded.
