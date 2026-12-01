# DENAI analytics: current state and prepared events

**Status: OFF.** `app/addmath/denai/src/v14/leaderboard/config.js` → `analytics.enabled: false`. Turning it on needs the owner's approval.

## What the product sends today (audited Dec 2026)

| What | Where | When | Data |
|---|---|---|---|
| Product analytics (`analytics.js`) | PlayFab events | **Never** while `enabled: false` | — |
| Level 1-1 leaderboard | PlayFab, anonymous device account | Only when the player opens the board / chooses to submit | Display name (player-chosen), best time |
| "Started a level" counter `denai_players` | PlayFab statistic, anonymous device account | Once per device identity, after a level starts (`engage.js`) | The number 1 |
| Co-op | `denai-coop` Worker | While a room is open | Seat, positions, station state; empty rooms deleted after 10 min |
| Learning Hub | nowhere | — | Stays in `localStorage` (`denai-hub-progress-v1`) |

The counter is an existing, earlier-approved write. It counts **device identities**, not people. It is no longer shown anywhere (Home, Play and Tentang show content counts only), and `denai/players.js` was removed.
Global Privacy Control and Do Not Track stop all analytics (`analytics.js` `privacySignal()`). Automated browsers never reach PlayFab.

## Prepared events (defined in `SCHEMA`, not called)

| Event | Fields | Definition | Use |
|---|---|---|---|
| `home_viewed` | `returning: bool` | Home loaded; `returning` = this browser has a Solo or Hub record | Entry funnel |
| `experience_selected` | `exp: hub/solo/coop`, `from: home/play/nav` | A door or Play action was followed | Which experience people choose |
| `coop_room_created` | — | The server answered `/api/new-room` | Co-op sessions |
| `coop_room_joined` | `result: ok/full/invalid` | A join attempt finished | Join friction |
| `coop_level_started` / `_completed` | `level`, `duration_s` (bucketed) | Both players entered / finished a co-op level | Co-op completion |

Already defined and wired (sent only when enabled): `game_started`, `level_started`, `level_replayed`, `level_completed`, `leaderboard_joined`, `result_shared`.

Every field is an enum, a bounded integer or a boolean; the unit test `tests/analytics.test.mjs` fails if any field could carry free text. No names, e-mail, free text, URLs, device or location data.

## Metrics, once enabled (internal only)

- **Game sessions** = `game_started` events. **Never** shown as players.
- **Active device identities per day** = distinct PlayFab entities with any event that day.
- **D1 / D7 / D30** = share of entities with a `game_started` on day N after their first one.
- **Level completion** = `level_completed` / `level_started` per level.

Public pages keep showing content counts only until the owner approves a definition and at least 30 days of data exist.
