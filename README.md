# TaskFlow

TaskFlow is a small static task manager for demonstrating AI-assisted software
development and the Software Factory concept.

## Technology

HTML5, CSS3, vanilla JavaScript ES Modules, localStorage, Vitest, GitHub Actions,
and GitHub Pages. Vite is used only as a local development server.

## Features

- Add tasks using the button or Enter; blank descriptions are rejected.
- View tasks in creation order and delete individual tasks.
- Mark tasks complete or incomplete and see the number of incomplete tasks.
- Restore tasks and completion status from browser localStorage after a reload.
- Use the responsive interface with a keyboard or on mobile.

Tasks are stored locally in the current browser and are not synchronized across
devices. If browser storage is unavailable or full, changes work for the current
session but cannot be persisted. `crypto.randomUUID()` requires a secure context
(HTTPS or localhost).

## Project structure

```text
index.html                 Application page
css/style.css              Responsive styling
js/app.js                  UI and DOM interactions
js/tasks.js                Task management and persistence
tests/tasks.test.js        Unit tests
docs/requirements.md       Requirements and exclusions
.github/copilot-instructions.md  Agent guidance
.github/workflows/ci.yml    Pull request and main-branch tests
.github/workflows/deploy.yml  Tested GitHub Pages deployment
package.json               npm scripts and development dependencies
```

## Local development

Install Node.js 22 (22.12 or newer) and npm, then run:

```sh
npm ci
npm run dev
```

Open the localhost URL printed by Vite. No production build is needed.

## Testing

Run `npm test` for a single test run or `npm run test:watch` while developing.

## GitHub Pages deployment

In the repository's **Settings → Pages**, set the build and deployment source
to **GitHub Actions**. Push to `main` or run **Deploy to GitHub Pages** manually
from the Actions tab. The workflow tests first, then publishes the static files
with the official Pages actions. If the `github-pages` environment has protection
rules, satisfy any required approvals. The resulting URL is shown in the
deployment and normally takes the form `https://<username>.github.io/<repository>/`.

## Future roadmap

Filtering and editing may be considered in later issues.
See [requirements](docs/requirements.md) for the initial scope.
