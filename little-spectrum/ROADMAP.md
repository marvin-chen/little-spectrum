# Roadmap

## Next milestone: close the return loop and validate with real groups

Source: the founder reevaluation of December 29–30 (board: 3 FUND IF / 5.0 avg; competitor map; 20-buyer panel: 1 buy / 19 pass), checked against `main`.
Recovery codes (PR 1), honest guest copy (PR 2), Solo Turn 1 activation, the `huelet` brand/game renames, and desktop/landing/onboarding polish have all shipped.
The single biggest bottleneck is the **tab-close seam**: without out-of-band turn/reveal notifications or an effortless return path, async games stall in buried browser tabs.

Guardrails for every PR here:

- Free tiers only for now: no paid domain yet, no paid APIs, and no scheduled jobs for gameplay. Custom SMTP email stays ready in its own lane once a domain is purchased.
- The privacy promise stays intact: only the people in a round can see it.
- Guests stay first class. Nothing forces an email or a code before someone can play.
- **Freeze net-new games and secondary UI polish** until real-user retention is measured.

### Order of work

Priority and dependency decide the order.
With no paid domain yet, **$0 return-loop work goes first** (chat-native turn nudges, recovery-code safety net, real-group measurement, and free VAPID web push over HTTPS).
Organic reveal-card sharing runs next once the return loop holds.
Email notifications stay in a separate lane, unblocked as soon as a custom domain is added.

```
return loop ($0):  1 -> 2 -> 3 -> 4
sharing:           5 -> 6 -> 7            (after return loop holds)
email (domain):    8 -> 9 -> 10 -> 11 -> 12  (when custom SMTP + domain exist)
```

### PR sequence

Each row is one pull request, merged in this order unless the dependency column allows parallel work.
Sizes follow the backlog scale: S is an afternoon, M is a day or two, L is a week.

| # | Pull request | Size | Depends on |
|---|---|---|---|
| 1 | Add 1-tap post-turn Share / Nudge (Web Share API + `sms:` fallback) after submitting a turn | S | none |
| 2 | Nudge guests to save a recovery code from Home, with a stronger prompt for creators (old PR 3) | M | none |
| 3 | Instrument lightweight retention & per-game replay queries (SQL baseline in `PROGRESS.md`) and run 15–20 real friend groups | S | 1 and 2 |
| 4 | Add PWA install + Web Push with free VAPID keys, prompted only after a user's first completed reveal | L | 1 |
| 5 | Write the sharing privacy rule and build the text-only reveal card renderer | S | none |
| 6 | Add Share to the top-replayed game's reveal (starting with Hue Knew?) and count visits (`ref=share`) | S | 5 |
| 7 | Extend the reveal card to the other games | S | 6 and evidence that sharing is used |
| 8 | Set up custom SMTP on the hosted project (requires custom domain) and add the code to email templates | S | manual step, domain |
| 9 | Share the keep-account sheet and return people to the page they started from | S | 8 |
| 10 | Record when a reveal is seen and prepare notification storage | S | 2 and 9 |
| 11 | Add reveal email preferences and a one-click unsubscribe | S | 10 |
| 12 | Email turn and reveal notices to kept accounts | M | 11 |

### What each PR contains

1. Right after a player submits a clue, guess, ranking, or photo (and when a round reveals), surface a calm 1-tap **Nudge your friend** action using the native Web Share API with an `sms:` / copy-link fallback and a short prefilled message pointing back to the session (no clues, answers, or secrets in the message). Meets friends inside iMessage/WhatsApp at $0 with zero domain or SMS provider.
2. Show a dismissible card on Home for guests after their first revealed round, and right after creating a garden for creators. Snooze for three days with a cookie. The card opens the same recovery-code sheet as Settings. Cover appearance, dismissal across reloads, saving a code, and that a person who already saved one never sees it.
3. Add documented SQL queries (no paid analytics) to measure the core funnel: invite opened → Turn 1 → friend joined → Round 1 reveal → 3 rounds (Plant #1) → Week 2 / Week 4 active gardens, plus per-game replay rates. Recruit 15–20 real friend groups and record the baseline in `PROGRESS.md`. Also document/mitigate the 7-day Supabase Free inactivity pause during active testing.
4. Add a service worker, free VAPID keys, and a `push_subscriptions` table (works over HTTPS on `*.vercel.app` at $0). Ask for install / notification permission *only* after a user experiences their first completed reveal, never during onboarding. Trigger quiet "your turn" and "reveal ready" pushes from session transitions (no clue/answer/photo in the payload).
5. Add the sharing rule to `DESIGN.md`: sharing is always started by the person, nothing is posted anywhere, no photos, and links go to the landing page, never an invite link. Build the card in the browser with canvas and unit test that it never includes a photo or an invite token.
6. Add a Share action on the Hue Knew? reveal using the native share sheet with a download fallback, and a `ref=share` value on the landing page so shares can be counted. Prove in a browser test that sharing makes no upload.
7. Reuse the renderer for the other five games, text only.
8. Create a Resend or Brevo account, verify a sending domain, and enter the SMTP settings under Authentication. Add `{{ .Token }}` to the magic link and email change templates. Raise the emails-per-hour limit under Rate Limits. Manual step, documented in the README.
9. Extract the keep-account sheet from the settings account section so Settings and Home share it. Let `attachEmailAction` accept a return path validated with `safeNextPath`, so the confirmation link lands where the person started.
10. Add a `reveal_seen` signal and a `notifications` table with a unique key on person, kind, and session so sends are idempotent. Add the preference column, off by default.
11. Add the Settings toggle and an unsubscribe route that works without signing in. Pre-check the box in the keep-account sheet so new kept accounts opt in at the moment they give an email.
12. Send from the turn/reveal transition, never from a timer. Send at most one email per person per day and skip quiet hours in the garden timezone. The body names no clue, guess, or photo. Cover idempotence, the daily cap, quiet hours, and the unsubscribe link through Mailpit.

### Gates and manual steps

- **Real-user validation gate (before native app or monetization):** Run 15–20 real friend groups through the live deployment. Target: ≥50% of invited friends finish Turn 1, ≥30% of started gardens unlock Plant #1 within 14 days, and ≥30% remain active in Week 4. Use per-game replay data to decide whether to cut or demote weak games.
- **Native app gate (deferred):** Do **not** pivot to iOS / React Native / Expo until the validation gate passes and retained groups still hit Safari PWA / push friction. When earned, build a thin native shell specifically for reliable push + a Home/Lock Screen garden widget while keeping the web link as the zero-install entry door.
- **Custom SMTP (PR 8):** Required before any email feature ships. Until a custom domain is set up, email options stay hidden behind `EMAIL_SIGN_IN_ENABLED`.
- Success measures need no analytics service. Kept accounts come from `auth.users.is_anonymous`, recovery code saves from `recovery_codes`, push opt-ins from `push_subscriptions`, share visits from `ref=share`, and funnel/retention from `gardens`, `memberships`, and `sessions`.

### Deferred from the evaluation

- The $24–$39/yr group-sponsored Garden Pass conflicts with "Not planned: payments" and the free-tier rule, and has no real-world retention baseline yet. Revisit only after the real-user validation gate passes.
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
- Tooling and hardening: oxfmt formatting with pre-commit and pre-push hooks, Next.js 16.4.6, Node 24 Actions runtimes, a single Fast checks run per pull request, `@critical` PR browser journeys, `require-tests` PR workflow, atomic photo delete, and garden-timezone reveal dates.
- Brand & game renames: adopted `huelet` (6-petal bloom logo, Bricolage Grotesque + DM Sans, fine-line tab icons, lowercase chrome) and renamed Same Wavelength to Deja Hue and Color Quest to Point of Hue.
- Recovery codes & honest guest copy: create, rotate, and restore guest accounts across devices without email (PR 1 & PR 2); email forms hidden behind `EMAIL_SIGN_IN_ENABLED` until SMTP exists.
- Solo Turn 1 activation: creators can play Turn 1 of 5 games immediately before a friend joins, with auto-enroll on invite join (`20261129000000_solo_turn_one.sql`).
- Desktop, landing, and onboarding polish: two-column desktop layouts across all main routes, animated botanical landing page with falling flowers, live interactive onboarding previews with clickable breadcrumbs, Sonner glass toasts, velocity-aware sheet dismiss, and anchored desktop garden switcher.

## Decisions made

- Keep the free-only rule in `SPEC.md`, so the app adds no SMS provider, phone sign-in, or phone collection.
  Invites use `sms:` links that open the inviter's own messaging app, so the app never sends a text.
  Contact matching and SMS notifications stay out until that rule changes.

## Decisions pending

- Games filter: replace the color filter with play-style groups (All, Clue games, Everyone answers, Photos) or remove the row. The six game colors stay fixed as identities either way.
- Email provider for reveal notices (PR 8 and onward): Resend or Brevo, called from the server. Both need a sending domain you control, so this waits until a domain exists.
- Reveal card rendering (PRs 5 and 6): the plan renders in the browser so no public URL exists. Confirm that before PR 5, since it replaces the server-side card in Refinement 1.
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

- Install as an app (M). Service worker, offline shell, and optional web push with free VAPID keys for "your turn" nudges. Promoted to PR 4 in the next milestone (works over HTTPS on `*.vercel.app` at $0).
- Nudge a friend (S). A one-tap post-turn Share/Nudge (`Web Share API` + `sms:` fallback) promoted to PR 1 in the next milestone, upgrading to push once installed.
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
