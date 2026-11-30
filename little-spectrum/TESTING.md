# Testing

Two commands, one habit: run `check` before every commit, run `check:full` before the final push.

## Commands

| Command | What it runs | Needs |
|---|---|---|
| `pnpm check` | Formatting (oxfmt), type check, lint, unit tests (game logic, week math, photo processing, backend detection) | Nothing beyond `pnpm install` |
| `pnpm check:full` | Everything in `check`, the production build, database and policy tests against a local Supabase, then every browser journey against the production build on port 3100 | Docker, `pnpm supabase start`, `.env.local` pointing at it, Playwright's Chromium |

`check:full` fails if any step fails, and it refuses to run database tests against anything but a local Supabase unless `ALLOW_REMOTE_TEST_DB=1` is set for a disposable project you own.
Nothing is skipped silently: an unreachable backend is a failure, not a pass.
The production server it starts is stopped afterwards, even on failure.

Smaller slices while working:

```bash
pnpm test                # unit tests
pnpm test:db             # database and policy tests
pnpm test:e2e            # browser journeys against a running `pnpm dev` on port 3000
pnpm test:smoke          # navigation smoke only, phone and desktop
pnpm exec vitest run src/lib/games/hueKnew.test.ts   # one file
```

## Local prerequisites

1. Node 22 and pnpm (pinned in `.tool-versions` for asdf).
2. Docker, for the local Supabase stack: `pnpm supabase start`.
3. `.env.local` filled from `pnpm supabase status -o env` (URL, publishable key, secret key) plus `NEXT_PUBLIC_SITE_URL=http://localhost:3000`.
4. `pnpm exec playwright install chromium` once.

The account journey reads the sign-in email from the local Mailpit inbox at `http://127.0.0.1:54324`. Set `MAILPIT_URL` if yours differs.

## How CI runs

- `check` workflow: every push and pull request, about two minutes. Runs `pnpm check`.
- `check-full` workflow: pull requests, pushes to `main`, manual runs from the Actions tab, and a weekly scheduled run on Mondays to catch drift in dependencies and Supabase images. Starts a local Supabase on the runner with the Supabase CLI, writes `.env.local` from it, runs `pnpm check:full`, uploads Playwright traces and screenshots on failure, and stops the stack.
 On pull requests it runs only the journeys tagged `@critical` (`E2E_GREP=@critical`), about 30 seconds of browser time instead of about two minutes.
 Pushes to `main`, manual runs, and the weekly run cover every journey.
 Unit and database tests always run in full.
- `require-tests` workflow: pull requests only, a few seconds. Fails when the change touches `src/**/*.ts`, `src/**/*.tsx`, or `supabase/migrations` and adds or changes no test in `src/**/*.test.ts`, `tests/db`, or `tests/e2e`.
 Add the `no-tests-needed` label for a change that cannot affect behavior, such as a rename or a copy edit.
 Run it locally with `node scripts/require-tests.mjs origin/main`.

Superseded runs for the same commit are cancelled, and a pull request plus its push to `main` share one concurrency key so the same commit is not verified twice.
No production credentials are needed, and nothing deploys.

If you turn on branch protection for `main`, require these two checks: `Fast checks` and `Full verification`.

## Investigating a failure

- Unit or database test: the vitest output names the file and assertion. Database tests create their own users and gardens with unique names, so you can rerun one file with `pnpm exec vitest run --config vitest.db.config.mts tests/db/<file>`.
- Browser journey: look in `test-results/<test name>/` for `error-context.md` (an accessibility snapshot of the page at failure), screenshots, and `trace.zip`. Open the trace with `pnpm exec playwright show-trace test-results/<test name>/trace.zip`. In CI the same files are uploaded as the `playwright-results` artifact.
- A test that passed only on retry is reported as flaky and fails the run. Treat it as a real failure and find the race.
- A failing `check:full` step before the browser journeys stops the run early, and the summary lists what did not run.

## Adding a regression test

1. Reproduce the bug through the user-facing flow first, so the test proves the real problem.
2. Pick the lowest layer that can express it: a unit test for pure logic (`src/**/*.test.ts`), a database test for policies, capacity, or reveal rules (`tests/db`), a browser test only when the bug lives in the interaction.
3. Write the test so it fails on the current code, then fix the code, then confirm it passes.
4. Keep it focused on behavior, not on internal details, so a later refactor does not break it for the wrong reason.

## What protects what

| Behavior | Checks |
|---|---|
| Color Quest actions at 200% text with desktop fallback fonts: no page/button overflow, keyboard delete dialog, cancellation and focus return in waiting/revealed states | `tests/e2e/game-layout.spec.ts` |
| Shared game layout: phone/tablet/desktop, two/eight players, roles, active/waiting/reveal, larger text reflow, keyboard focus across resize, reduced motion, production sidebar width, no preview backend traffic | `tests/e2e/game-layout.spec.ts`, `tests/e2e/hue-knew.spec.ts` |
| Palette Picks preview status coexists with drag live regions; stable server-rendered drag instructions, accessible keyboard pickup/move/drop, focus retention and hydration checks on phone/desktop | `tests/e2e/game-fixtures.spec.ts` |
| Actual game screens with local actions: answering/waiting for either viewer, held pending, error/retry retaining input, photo upload/deletion, replay reset, and no network writes on phone/desktop | `src/lib/games/fixtures/localView.test.ts`, `src/lib/games/fixtures/fixtures.test.ts`, `tests/e2e/game-fixtures.spec.ts` |
| Fixture navigation, all six real reveal components, viewer switching, partial results, light/dark reduced-motion layouts on phone/desktop, no writes | `tests/e2e/game-fixtures.spec.ts` |
| All six games: deterministic two/three/eight-player fixtures, validated submissions, normal/early reveal, duplicate protection, active privacy, round advancement, removed photos, no signing | `src/lib/games/fixtures/fixtures.test.ts` |
| Shared game projection rejects outsiders before hydration and excludes raw session data | `src/lib/games/sessionView.test.ts` |
| Shared UI labels, descriptions, pending actions, feedback, radio navigation, settings confirmations, focus containment/return, dialog errors, light/dark reduced-motion examples on phone and desktop | `src/components/ui/primitives.test.ts`, `tests/e2e/ui.spec.ts` |
| Garden creation, invitations, joining, capacity, revoked links, existing members, isolation | `tests/db/capacity.test.ts`, `tests/db/permissions.test.ts`, `tests/e2e/hue-knew.spec.ts` |
| Starting sessions, participant selection, non-participant access, committed answers, refresh, normal and early reveals, late submissions, duplicate completions | `tests/db/permissions.test.ts`, `tests/db/sessions.test.ts`, `tests/db/rewards.test.ts`, `tests/e2e/all-games.spec.ts` |
| Secret targets and unrevealed answers at the database layer, using ordinary user credentials | `tests/db/permissions.test.ts`, `tests/db/sessions.test.ts` |
| Scoring, assignments, normalization, grid math, ranking similarity and ties | `src/lib/games/*.test.ts`, `src/lib/games/scoring.test.ts` |
| Each game's main flow in a browser | `tests/e2e/hue-knew.spec.ts`, `tests/e2e/all-games.spec.ts` |
| Growth once per session, multi-attempt once, three completions make one reward, concurrency, week boundaries in the garden timezone including daylight saving, rewards surviving a missed week | `tests/db/rewards.test.ts`, `tests/db/sessions.test.ts`, `src/lib/week.test.ts` |
| Photo validation, resizing, metadata removal, storage errors, upload and reveal, invalid files, access restrictions, deletion | `src/lib/photos/server.test.ts`, `tests/db/sessions.test.ts`, `tests/e2e/all-games.spec.ts` |
| Account portability with email links | `tests/e2e/account.spec.ts` |
| Recovery codes: creating and rotating, restoring on another device, refusing wrong and replaced codes, placeholder address hidden, code hashes hidden from users | `src/lib/recoveryCode.test.ts`, `tests/db/recovery.test.ts`, `tests/e2e/recovery.spec.ts` |
| Sharing a Hue Knew? reveal: the card content never holds a clue, name, photo, or invite link, the share sheet gets a 1080 by 1350 PNG, the download fallback works, and nothing is uploaded | `src/lib/shareCard.test.ts`, `tests/e2e/hue-knew.spec.ts` |
| Invite card design, join landing, link preview image, dead links | `src/lib/inviteCard.test.ts`, `tests/e2e/invite.spec.ts` |
| Memories visibility, reactions, notes, filters | `tests/e2e/memories.spec.ts` |
| Navigation, dialogs, controls not hidden by the tab bar, no unhandled errors, phone and desktop | `tests/e2e/smoke.spec.ts` |
| Backend unreachable detection | `src/lib/backend.test.ts` |

## Growing the pipeline with the product

Every feature lands with its checks, in the same change, so the pipeline keeps describing the whole app:

1. Pure logic (scoring, parsing, formatting) gets a unit test in `src/**/*.test.ts`. It runs in `pnpm check` on every push.
2. Anything that touches tables, policies, or the SECURITY DEFINER functions gets a database test in `tests/db`, written with ordinary user credentials where visibility matters.
3. Each new screen or flow gets one browser journey in `tests/e2e`, and the smoke spec gets a line if it adds primary navigation.
   Tag it `{ tag: "@critical" }` only when a failure would stop someone from playing, keeping their gardens, or joining, so the pull request check stays short.
4. Add the new row to the "What protects what" table above, and a capture to `tests/e2e/screenshots.spec.ts` if the journeys do not already photograph it.
5. Run `pnpm check:full` once locally before pushing, then let the `check-full` workflow confirm it on a clean runner.

If a check cannot run somewhere (for example no Docker on a laptop), say so in the pull request rather than skipping it quietly.

## Screenshot archive

`pnpm shots` runs the browser journeys with captures enabled and stores every page and game in `screenshots/<date>-<commit>/` at 390px CSS width, with a README listing the files. The shared-layout matrix also archives labelled 820px tablet, 1280px desktop and 200% text examples, and authenticated 1440px desktop/820px tablet captures.
Each set is about 7 MB and is committed so the design can be compared across versions.
Pass a label to name the set, for example `pnpm shots v0.3-dark`. For a bounded UI fix, pass test paths/options after the label to capture only the affected journey, for example `pnpm shots color-quest-text-reflow tests/e2e/game-layout.spec.ts --grep "photo deletion reflows"`.

## Habits

- Run focused checks while making changes, `pnpm check` before committing, `pnpm check:full` before the final push when Docker is available.
- When fixing a bug, reproduce it first and add a regression test.
- When adding or changing behavior, update its tests in the same change.
- Avoid tests that restate the implementation. Test what a person or another system can observe.
- Investigate failures rather than weakening assertions or deleting coverage.
- Review any screenshot or snapshot change on purpose. There are no pixel baselines to update automatically, and archived sets are never used as test oracles.
