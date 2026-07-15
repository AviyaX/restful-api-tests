# restful-api.dev test framework

Playwright + TypeScript tests for the REST API and web UI at
[restful-api.dev](https://restful-api.dev). Covers the public `/objects` CRUD,
the authenticated `/collections` CRUD, the register/login flow, and a small set
of UI/E2E checks.

## Stack

- Playwright Test + TypeScript (strict)
- Zod for response and env validation
- Page Object Model + custom fixtures
- ESLint + Prettier
- CI for GitHub Actions and Azure Pipelines

## Requirements

Node 18.19+ (Playwright 1.61 needs it). An `.nvmrc` pins Node 22 — run `nvm use`.

## Setup

```bash
nvm use                    # or install Node 18.19+
npm install
npx playwright install chromium
cp .env.example .env       # then fill in the values below
```

### Environment variables (`.env`)

| Variable                               | Needed for                             |
| -------------------------------------- | -------------------------------------- |
| `ENV`                                  | environment select (defaults `local`)  |
| `BASE_URL` / `API_BASE_URL`            | override the UI / API hosts (optional) |
| `X_API_KEY`                            | auth + collections suites              |
| `API_USER_EMAIL` / `API_USER_PASSWORD` | API login (auth + collections)         |
| `UI_EMAIL` / `UI_PASSWORD`             | UI + integration suites                |

Get `X_API_KEY` from the [dashboard](https://restful-api.dev/dashboard) after
signing up. The API user store is separate from the web account, so register an
API user once (the `register` test already does this for fresh users) and put its
credentials in `API_USER_EMAIL` / `API_USER_PASSWORD`.

The public API suite needs no secrets; those are only asserted by the suites that
use them, so `npm run test:api` works with zero config against `/objects`.

## Running the tests

```bash
npm test                   # setup + API + UI
npm run test:api           # API only (no browser)
npm run test:ui            # UI/E2E only (chromium)

# by tag
npm run test:smoke
npm run test:regression
npm run test:accessibility
npm run test:e2e

# helpers
npm run test:headed        # headed browser
npm run test:debug         # Playwright inspector
npm run test:ui-mode       # Playwright UI mode
npm run report             # open the HTML report

# by environment
npm run test:local
npm run test:dev
npm run test:staging
```

Quality gates: `npm run typecheck`, `npm run lint`, `npm run format`.

> Rate limits: the public `/objects` route allows 50 requests/day **per IP**;
> the authenticated endpoints use the account's 100/day (shown on the dashboard).
> Run the API suite sparingly while iterating.

## Coverage

The five required CRUD scenarios are in
[`tests/api/objects.api.spec.ts`](tests/api/objects.api.spec.ts):

| #   | Scenario                   | Test                                                            |
| --- | -------------------------- | --------------------------------------------------------------- |
| 1   | List all objects           | `1) GET returns the list of all objects`                        |
| 2   | Add an object (POST)       | `2) POST adds a new object`                                     |
| 3   | Get single object by id    | `3) GET returns the single object by the created id`            |
| 4   | Update the object (PUT)    | `4) PUT updates the created object`                             |
| 5   | Delete the object (DELETE) | `5) DELETE removes the object and a subsequent GET returns 404` |

Also covered: PATCH, multi-id filtering, 404 handling, schema checks, the
register/login flow with negatives, authenticated collections CRUD, UI login
(valid / invalid / empty), sign-up validation, the dashboard, one accessibility
scan, and a UI + API integration test.

## Project structure

```text
config/       env.schema.ts (Zod env validation), environments.ts
fixtures/     api.fixture.ts (API clients), test.fixture.ts (+ page objects)
pages/        sign-in / sign-up / dashboard + components/
api/          api-client.ts + auth / objects / collections modules
schemas/      Zod schemas          models/  types inferred from them
test-data/    static data + factories/
utils/        logger, assertions
tests/        setup/  api/  ui/  accessibility/  integration/
auth/         storageState output (git-ignored)
```

## How it works

- **API client** — `api/api-client.ts` wraps `APIRequestContext` with header/token
  handling, secret-redacting logs, and Zod-validated typed responses. Auth is
  immutable (`withToken` returns a new client). Domain modules hold the actions;
  assertions stay in the tests.
- **Auth** — `setup` logs into the UI once and saves the `auth_token` cookie to
  `auth/user.json`; the `ui-chromium` project reuses it. The API suites skip the
  UI entirely: a worker-scoped fixture logs in once and reuses the JWT. Login-flow
  tests reset to an empty session so they stay independent.
- **Test data** — factories generate unique payloads/users (timestamp + counter +
  random), so tests are parallel-safe; created objects are auto-cleaned on teardown.
- **Fixture scopes** — worker scope for the request context and JWT, test scope for
  page objects, clients and cleanup trackers.
- **Scope** — no cross-browser or visual suites: the UI is only sign-in/sign-up/
  dashboard, and the API tests are browser-agnostic.

## Reports

HTML (`npm run report`), JUnit (`test-results/junit.xml`), and a console list.
Traces are captured on first retry, screenshots and video on failure.

## CI

[GitHub Actions](.github/workflows/playwright.yml) and
[Azure Pipelines](azure-pipelines.yml) run deterministic gates on every push/PR:
install → lint → typecheck → format check → **compile & list tests**
(`playwright test --list`, which loads the config and every spec, so config, type,
and spec breakages fail CI without hitting the network).

The suite itself is **not** executed on the shared CI runners on purpose.
restful-api.dev is a shared public service rate limited to **50 requests/day per
IP** (100/day authenticated), so on GitHub/Azure shared runner IPs the tests would
`405` intermittently, and the authenticated suites need secrets. Run the suite
**locally** with a real `.env` (see [Running the tests](#running-the-tests)), or
point CI at a **self-hosted runner** with its own IP and these secrets configured
(`X_API_KEY`, `API_USER_EMAIL`, `API_USER_PASSWORD`, `UI_EMAIL`, `UI_PASSWORD`) —
add a `playwright test` step and publish `test-results/junit.xml`.

## Accessibility

The axe scan fails on serious/critical WCAG A/AA violations. The target's sign-in
page has one known upstream `color-contrast` issue on the "Forgot password?" link;
since we don't own that CSS it's disabled in the spec (on an owned app we'd fix the
app instead). Adjust with `.withTags()`, `.disableRules()`, or `.exclude()`.

## Troubleshooting

| Symptom                                   | Fix                                                                            |
| ----------------------------------------- | ------------------------------------------------------------------------------ |
| `Invalid environment configuration`       | A required var is missing/invalid — check the message and `.env.example`.      |
| Auth/collections error on missing creds   | Set `X_API_KEY`, `API_USER_EMAIL/PASSWORD` in `.env`.                          |
| `setup` fails / UI tests skipped          | Check `UI_EMAIL`/`UI_PASSWORD`; the dashboard must load after login.           |
| `401` on collections                      | JWT missing/expired — the worker re-logs in on the next run.                   |
| `405` "daily request limit" on `/objects` | Public 50/day-per-IP limit hit — wait for the reset or run from CI/another IP. |
| `429` / quota errors                      | Authenticated 100/day limit hit — run `test:api` sparingly or wait.            |

## Security

`.env` and `auth/*.json` are git-ignored (only `.env.example` is committed), the
logger redacts `x-api-key` / `authorization` / `token` / `password`, and CI reads
secrets from pipeline variables.
