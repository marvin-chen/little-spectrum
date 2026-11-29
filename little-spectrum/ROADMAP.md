# Roadmap

## Next milestone: recovery, activation, and reveals

Source: the founder evaluation of November 28, checked against `main`.
Its five design items and the landing showcase already shipped, so this milestone covers the three product moves plus the account recovery work they depend on.

Guardrails for every PR here:

- Free tiers only, no paid APIs, and no scheduled jobs for gameplay.
- The privacy promise stays intact: only the people in a round can see it.
- Guests stay first class. Nothing forces an email before someone can play.

### Order of work

Priority and dependency decide the order.
Recovery comes first because email notifications only reach people who kept an account.
Activation comes second because an empty lobby is the largest drop-off the code already admits.
Reveal sharing is independent and can run beside activation.
Notifications come last because they need kept accounts, an email provider, and a settled privacy rule.

```
recovery:    1, #9 -> 2 -> 3 -> 10 -> 11 -> 12 -> 13
activation:  baseline -> 4 -> 5 -> 6
sharing:     7 -> 8 -> 9
```

The three lanes are independent of each other except that notifications (10 to 13) wait for recovery (3).
Within a lane, merge in order.
Across lanes, recovery goes first, then activation, with sharing slotted in whenever review capacity allows.

### PR sequence

Each row is one pull request, merged in this order unless the dependency column allows parallel work.
Sizes follow the backlog scale: S is an afternoon, M is a day or two.

| # | Pull request | Size | Depends on |
|---|---|---|---|
| 0 | Merge the open fixes: #9 sign-in redirect, #10 growth at scale, #11 memories paging, #12 creator rule tests | S | #9 first, the rest in any order |
| 1 | Put the sign-in code in emails and say plainly which guests cannot be recovered | S | none |
| 2 | Share the keep-account sheet and return people to the page they started from | S | #9 |
| 3 | Nudge guests to keep their account from Home, with a stronger prompt for creators | M | 2 |
| 4 | Store a creator's first turn as a draft and claim it when a friend joins | M | baseline gate |
| 5 | Let a solo creator play the first Hue Knew? turn | M | 4 |
| 6 | Show the waiting turn to the invited friend | M | 5 |
| 7 | Write the sharing privacy rule and build the text-only reveal card renderer | S | none |
| 8 | Add Share to the Hue Knew? reveal and count visits from shared cards | S | 7 |
| 9 | Extend the reveal card to the other games | S | 8 and evidence that sharing is used |
| 10 | Record when a reveal is seen and prepare notification storage | S | 3 |
| 11 | Add reveal email preferences and a one-click unsubscribe | S | 10 |
| 12 | Email a reveal notice to kept accounts | M | 11 and the email provider decision |
| 13 | Add web push for installed apps and Android browsers | L | 12 |

### What each PR contains

1. Add custom magic link and email change templates that include the 6-digit code, wire them in `supabase/config.toml`, and cover them in the account journey through Mailpit. Reword the unknown-email error and the welcome link so they say a guest account without an email cannot be restored. Update the README, which still says no email provider is needed.
2. Extract the keep-account sheet from the settings account section so Settings and Home share it. Let `attachEmailAction` accept a return path validated with `safeNextPath`, so the confirmation link lands where the person started.
3. Show a dismissible card on Home for guests after their first revealed round, and right after creating a garden for creators. Snooze for three days with a cookie, which matches the guest-lives-in-this-browser model and needs no migration. Cover appearance, dismissal across reloads, attaching an email, and kept accounts never seeing it.
4. Add a `pending_turns` table with row level security and no policies, written only through the service role. Claim the draft inside the join transaction so a retry cannot create a second session. Expire unclaimed drafts after 14 days. Cover claim once, capacity, and expiry in database tests, and run a mutation check on the claim lock.
5. Relax the "Invite a friend first" guard for the first turn only. Confirm the Hue Knew? turn shape in `hueKnew.ts` before fixing the draft payload. Show "Waiting for a friend" on Home with the turn already done.
6. Read the draft on the join page so the copy can say the creator already locked in a clue. Keep the clue out of the invite card and link metadata, because link preview bots fetch them. Cover the whole journey in a browser test with screenshots.
7. Add the sharing rule to `DESIGN.md`: sharing is always started by the person, nothing is posted anywhere, no photos, and links go to the landing page, never an invite link. Build the card in the browser with canvas and unit test that it never includes a photo or an invite token.
8. Add a Share action on the Hue Knew? reveal using the native share sheet with a download fallback, and a `ref=share` value on the landing page so shares can be counted. Prove in a browser test that sharing makes no upload.
9. Reuse the renderer for the other five games, text only.
10. Add a `reveal_seen` signal and a `notifications` table with a unique key on person, kind, and session so sends are idempotent. Add the preference column, off by default.
11. Add the Settings toggle and an unsubscribe route that works without signing in. Pre-check the box in the keep-account sheet so new kept accounts opt in at the moment they give an email.
12. Send from the reveal transition, never from a timer. Send at most one email per person per day and skip quiet hours in the garden timezone. The body names no clue, guess, or photo. Cover idempotence, the daily cap, quiet hours, and the unsubscribe link through Mailpit.
13. Add a service worker, free VAPID keys, and a subscription table. Ask only after an explicit install step. This is the existing "Install as an app" stretch goal.

### Gates and manual steps

- Run the SQL from #10 on the hosted project before deploying it.
- Configure custom SMTP on the hosted project (Resend or Brevo free tier) before PR 3 ships. The built-in sender allows only a couple of emails per hour, and PR 3 will increase email volume.
- Baseline gate for PR 4: the time from garden creation to the first joiner, taken from `gardens.created_at` and `memberships.joined_at`, plus the count of gardens that never get a joiner. Record the result in `PROGRESS.md`. Build PR 4 to 6 only if the wait is long enough to matter.
- Success measures need no analytics service. Kept accounts come from `auth.users.is_anonymous`, share visits from the `ref` value, and seen reveals from the PR 10 signal.

### Deferred from the evaluation

- The $24 Garden Pass conflicts with "Not planned: payments" and the free-tier rule, and the model assumes 150 paid gardens a month with no demand evidence. Revisit after PRs 3, 6, and 8 produce real numbers.
- Moving sharing to a server-rendered image with a public URL. It would give chat link previews but breaks the privacy promise, so it needs a separate decision.

## Current milestone: game contributor foundation

1. Completed: shared typed engine contract, participant-safe projection, responsibility boundaries, and game admission checklist.
2. Completed Priority 2: actual play screens with local actions, viewer-specific answering/waiting snapshots for two, three, and eight participants, pending/error/retry examples, local photo operations, and replay reset. Verification and screenshot evidence are tracked in `PROGRESS.md`.
3. Completed: migrate the six current engines and session projection; share reveal rendering between Memories and fixture previews. Interactive previews also share the production play dispatcher and action interface.
4. Completed: shared game layout for interaction, instructions and named player status across all six games. Production and previews share the same responsive structure; phone/tablet single-column flow switches to two columns when the content area permits. Adoption and boundaries are documented in UI.md.

See [GAME_CONTRACT.md](GAME_CONTRACT.md) and `/styleguide/games`. Remaining collaborator-readiness priorities are the targeted six-game accessibility audit (next), backend reliability/recovery review, and contributor integration rehearsal. The layout now provides the finished shared structure for that audit. An external contributor setup trial remains pending.

## Completed foundation: shared UI

The internal component library is ready for feature contributions. Implementation and checks are tracked in `PROGRESS.md`; contributor-facing contracts live in `UI.md`.

1. Completed: standardize primitive APIs, accessible fields, icon actions, and feedback; migrate legacy button variants.
2. Completed: extract reusable answer selection and confirmation patterns; migrate a game and settings flow.
3. Completed: expand the style guide with documented states and examples, browser tests on phone/desktop, and a reviewed screenshot archive.

Completed: designer handoff guide and current asset inventory (`DESIGN.md`, `ASSETS.md`).

Contributor foundation: setup guide, ownership map, issue/PR templates, and a first-contribution walkthrough are implemented; clean-snapshot dependency installation, fast checks, demo loading, and six demo-only browser checks passed. An external contributor trial remains the usability acceptance step.

Keep the six-game catalog focused; new mechanics need a separate admission decision. The broader accessibility audit below remains separate from the shared-control coverage completed here.

The feature backlog below remains available for later prioritization.
Sizes are rough: S is an afternoon, M is a day or two, L is a week.

## Done since the first release

- Liquid glass redesign: tokens, floating glass tab bar, motif tiles, richer garden scene, memories feed.
- Account portability: attach an email in Settings, sign in anywhere with a link or code.
- Realtime presence: instant session updates and "here now" rings, polling as the fallback.
- Shared-element view transitions, automatic dark appearance, scroll-aware tab bar.
- Garden themes as personalization: six themes, chrome tinting, time-of-day skies, creator theme picker.
- Invite cards: creator-designed card (poster, postcard, ticket, headline, note, sticker, accent) shown on the join page and as the link preview image, with a screenshot archive command.
- Quality checks: `check` on every push and pull request; `check:full` on pull requests, pushes to `main`, manual dispatches, and a weekly drift run.
- Design polish from the founder evaluation: dark-mode glass hover and focus ring fix, specular edges on pastel cards, softer secondary heading weights, a live garden and game motif showcase on the landing page, and `DESIGN.md` in the nine-section format.
- Tooling and hardening: oxfmt formatting with pre-commit and pre-push hooks, Next.js 16.4.6, Node 24 Actions runtimes, a single Fast checks run per pull request, atomic photo delete, and garden-timezone reveal dates.

## Decisions pending

- Games filter: replace the color filter with play-style groups (All, Clue games, Everyone answers, Photos) or remove the row. The six game colors stay fixed as identities either way.
- Email provider for reveal notices (PR 12): Resend or Brevo free tier, called from the server. Supabase's auth mailer cannot send non-auth email, so this needs its own provider and a documented free-tier limit.
- Reveal card rendering (PRs 7 and 8): the plan renders in the browser so no public URL exists. Confirm that before PR 7, since it replaces the server-side card in Refinement 1.
- Garden Pass pricing: deferred, see the next milestone.

## Refinements

Polish that makes what already exists feel more finished.

1. Reveal moments (M). One restrained celebration for a full-group match or a perfect guess, a light haptic on supported phones, and a shareable reveal card for group chats. The card is now planned as PRs 7 to 9 and renders in the browser rather than server side, so it never gets a public URL.
2. Garden life (M). Cloud drift, a butterfly that lands when tapped, milestone scenery such as a pond at the tenth keepsake, seasonal touches by month.
3. Photos (M). Lightbox with pinch zoom, dominant-color placeholders computed at upload, gallery layouts that respect portrait and landscape.
4. Completed: desktop game composition, including shared instructions and player status. See the contributor foundation above.
5. Empty states with motif illustrations (S), and a Sunday-night weekly recap card on Home (S).
6. Accessibility audit (S). VoiceOver pass over every game, larger text settings, high contrast mode.
7. Manual appearance switch (S). Light, dark, or follow the system, remembered per device.

## Stretch goals

Capabilities that change what the product can do. All stay within free tiers.

- Install as an app (M). Service worker, offline shell, and optional web push with free VAPID keys for "your turn" nudges. Web push is PR 13 in the next milestone, after email notices.
- Nudge a friend (S). A one-tap "your move" that becomes a push once the app is installable, and a quiet in-app badge until then.
- Invite card refinements (S). Draw the sticker as the real motif glyph in the preview image, show more of the garden scene behind the card, add a "copy image" action that works inside chat apps, and let the creator pick a keepsake as the sticker.
- Member management (S). Leave a garden, remove a member, hand over the creator role.
- More games on the same engine (M each). "Caption This" (everyone captions one photo), "Two Truths" (spot the made-up answer), a small drawing game, and team variants of Hue Knew?.
- Yearly recap (M). A Memories view that gathers a year of rounds, best scores, and favorite photos, with a downloadable album.
- Garden journal (S). One optional line per week from anyone, shown on the keepsake sheet for that week.
- Streak keepsakes (S). Special items at four, twelve, and fifty-two consecutive weeks.
- Offline resilience (M). Queue a submission while offline and send it when the connection returns.
- Localization (L). Copy extracted for translation, starting with one additional language.

## Platform and upkeep

- Database-backed throttling (S) so limits hold across serverless instances.
- Opportunistic orphan photo cleanup with Supabase's free scheduler (S).
- Error reporting on a free tier (S), only if it stays free and private.

## Not planned

- Public matchmaking, payments, external AI, voice or video, and gardens larger than eight. These stay out by design. The paid Garden Pass from the founder evaluation is deferred under this rule.
