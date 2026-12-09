# Roadmap

## Next milestone: recovery, sharing, and email

Source: the founder evaluation of November 28, checked against `main`.
Its five design items and the landing showcase already shipped.
Custom SMTP is not set up on the hosted project, so recovery comes first and does not depend on email.
The activation move is deferred until there are real users to measure, see "Later" below.

Guardrails for every PR here:

- Free tiers only, with no paid domain, no paid APIs, and no scheduled jobs for gameplay.
- The privacy promise stays intact: only the people in a round can see it.
- Guests stay first class. Nothing forces an email or a code before someone can play.

### Order of work

Priority and dependency decide the order.
Recovery comes first because a guest who loses their browser loses their gardens.
Sharing has no dependency on recovery and can run alongside it.
Email comes last because it needs a custom SMTP provider and a sending domain, and recovery codes already cover the gap.

```
recovery:  0 -> 1 -> 2 -> 3
sharing:   4 -> 5 -> 5b -> 6  (alongside recovery)
email:     7 -> 8 -> 9 -> 10 -> 11 -> 12   (after recovery, once SMTP exists)
```

Within each lane, merge in order.
Across lanes, recovery goes first, with sharing slotted in whenever review capacity allows.

### PR sequence

Each row is one pull request, merged in this order unless the dependency column allows parallel work.
Sizes follow the backlog scale: S is an afternoon, M is a day or two, L is a week.

| # | Pull request | Size | Depends on |
|---|---|---|---|
| 0 | Merge the open fixes: #9 sign-in redirect, #10 growth at scale, #11 memories paging, #12 creator rule tests | S | #9 first, the rest in any order |
| 1 | Add recovery codes: create, rotate, and restore a guest account on another device | M | none |
| 2 | Say plainly that a guest without a code or email cannot be recovered, across the copy and README | S | 1 |
| 3 | Nudge guests to save a recovery code from Home, with a stronger prompt for creators | M | 1 |
| 4 | Write the sharing privacy rule and build the text-only reveal card renderer | S | none |
| 5 | Add Share to the Hue Knew? reveal, with a share sheet and a download fallback | S | 4 |
| 5b | Count visits from shared cards | S | 5 and a decision on where counts live |
| 6 | Extend the reveal card to the other games | S | 5b and evidence that sharing is used |
| 7 | Set up custom SMTP on the hosted project and add the code to the email templates | S | manual step, no code |
| 8 | Share the keep-account sheet and return people to the page they started from | S | 0 (#9) and 7 |
| 9 | Record when a reveal is seen and prepare notification storage | S | 3 and 8 |
| 10 | Add reveal email preferences and a one-click unsubscribe | S | 9 |
| 11 | Email a reveal notice to kept accounts | M | 10 |
| 12 | Add web push for installed apps and Android browsers | L | 11 |

### What each PR contains

1. Add a `recovery_codes` table keyed by user, storing only a hash of the code, with row level security on and no policies, so only the service role can read it.
 Generate a 16-character random code (about 80 bits), show it once in Settings, and let the person rotate it, which invalidates the old one.
 Restore on the sign-in page by entering the code.
 Supabase needs an identity for the user before it can create a session, so spike first to confirm which placeholder email keeps an anonymous account anonymous and hidden in the UI.
 Restore then signs in server side through `generateLink` and `verifyOtp`, which does not send mail, so it works with or without SMTP.
 Throttle restore attempts per IP.
 Tests: database tests for the table policies, unit tests for code normalization and hashing, and an e2e journey that saves a code, clears cookies, restores on a fresh browser to the same garden, rejects a wrong code, and shows that rotation invalidates the old code.
2. Update the guest copy on the welcome page, the landing page, Settings, and the sign-in error for unknown addresses, so each says a guest without a saved code or kept email cannot be restored. Replace "Keep a guest account from its Settings page first" with the recovery code wording. Cover the new copy in the existing account journey.
3. Show a dismissible card on Home for guests after their first revealed round, and right after creating a garden for creators. Snooze for three days with a cookie. The card opens the same sheet as Settings. Cover appearance, dismissal across reloads, saving a code, and that a person who already saved one never sees it.
4. Add the sharing rule to `DESIGN.md`: sharing is always started by the person, nothing is posted anywhere, no photos, and links go to the landing page, never an invite link. Build the card in the browser with canvas and unit test that it never includes a photo or an invite token.
5. Add a Share action on the Hue Knew? reveal using the native share sheet with a download fallback. The card link already carries `ref=share`. Prove in a browser test that sharing makes no upload.
   5b. Count landing visits that carry `ref=share`. This needs a place to store counts, either a table with a migration that must also run on the hosted project, or request logs that expire quickly, so decide that first.
6. Reuse the renderer for the other five games, text only.
7. Create a Resend or Brevo account, verify a sending domain, and enter the SMTP settings under Authentication. Add `{{ .Token }}` to the magic link and email change templates. Raise the emails-per-hour limit under Rate Limits. This needs a domain, so it is a manual step, documented in the README.
8. Extract the keep-account sheet from the settings account section so Settings and Home share it. Let `attachEmailAction` accept a return path validated with `safeNextPath`, so the confirmation link lands where the person started.
9. Add a `reveal_seen` signal and a `notifications` table with a unique key on person, kind, and session so sends are idempotent. Add the preference column, off by default.
10. Add the Settings toggle and an unsubscribe route that works without signing in. Pre-check the box in the keep-account sheet so new kept accounts opt in at the moment they give an email.
11. Send from the reveal transition, never from a timer. Send at most one email per person per day and skip quiet hours in the garden timezone. The body names no clue, guess, or photo. Cover idempotence, the daily cap, quiet hours, and the unsubscribe link through Mailpit.
12. Add a service worker, free VAPID keys, and a subscription table. Ask only after an explicit install step. This is the existing "Install as an app" stretch goal.

### Gates and manual steps

- Run the SQL from PR 0 (#10) on the hosted project before deploying it.
- Custom SMTP (PR 7) is required before any email feature ships. It is not set up on the hosted project as of November 28, so the email options (keeping an account and signing in by email) stay hidden behind `EMAIL_SIGN_IN_ENABLED` until then.
- Success measures need no analytics service. Kept accounts come from `auth.users.is_anonymous`, recovery code saves from the `recovery_codes` table, share visits from the `ref` value, and seen reveals from the PR 9 signal.

### Later, after real users

Deferred until there is real play data to decide from.

- Activation: store a creator's first turn as a draft that is claimed when a friend joins, relax the "Invite a friend first" guard for that first turn only, and show the waiting turn on the join page. This adds a `pending_turns` table with row level security and no policies, claimed inside the join transaction so a retry cannot create a second session.
- Baseline gate before starting activation: the time from garden creation to the first joiner, taken from `gardens.created_at` and `memberships.joined_at`, plus the count of gardens that never get a joiner. Record the result in `PROGRESS.md` and build only if the wait is long enough to matter.

### Deferred from the evaluation

- The $24 Garden Pass conflicts with "Not planned: payments" and the free-tier rule, and the model assumes 150 paid gardens a month with no demand evidence. Revisit after PRs 3, 5, and the activation data produce real numbers.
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

## Decisions made

- Keep the free-only rule in `SPEC.md`, so the app adds no SMS provider, phone sign-in, or phone collection.
  Invites use `sms:` links that open the inviter's own messaging app, so the app never sends a text.
  Contact matching and SMS notifications stay out until that rule changes.

## Decisions pending

- Games filter: replace the color filter with play-style groups (All, Clue games, Everyone answers, Photos) or remove the row. The six game colors stay fixed as identities either way.
- Email provider for reveal notices (PR 9 and onward): Resend or Brevo, called from the server. Both need a sending domain you control, so this waits until a domain exists.
- Reveal card rendering (PRs 4 and 5): the plan renders in the browser so no public URL exists. Confirm that before PR 4, since it replaces the server-side card in Refinement 1.
- Garden Pass pricing: deferred, see the next milestone.

## Refinements

Polish that makes what already exists feel more finished.

1. Reveal moments (M). One restrained celebration for a full-group match or a perfect guess, a light haptic on supported phones, and a shareable reveal card for group chats. The card is now planned as PRs 4 to 6 and renders in the browser rather than server side, so it never gets a public URL.
2. Garden life (M). Cloud drift, a butterfly that lands when tapped, milestone scenery such as a pond at the tenth keepsake, seasonal touches by month.
3. Photos (M). Lightbox with pinch zoom, dominant-color placeholders computed at upload, gallery layouts that respect portrait and landscape.
4. Completed: desktop game composition, including shared instructions and player status. See the contributor foundation above.
5. Empty states with motif illustrations (S), and a Sunday-night weekly recap card on Home (S).
6. Accessibility audit (S). VoiceOver pass over every game, larger text settings, high contrast mode.
7. Manual appearance switch (S). Light, dark, or follow the system, remembered per device.

## Stretch goals

Capabilities that change what the product can do. All stay within free tiers.

- Install as an app (M). Service worker, offline shell, and optional web push with free VAPID keys for "your turn" nudges. Web push is PR 12 in the next milestone, after email notices.
- Nudge a friend (S). A one-tap "your move" that becomes a push once the app is installable, and a quiet in-app badge until then.
- Text invites (S). An `sms:` link on the invite screen opens the inviter's own messaging app with the invite prefilled.
  It needs no provider, phone collection, or stored contacts.
  Picking a friend from device contacts on Android Chrome is a later step.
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
