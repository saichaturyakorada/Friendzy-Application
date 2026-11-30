# FRIENDZY — Project Plan (final)

Statuses: NOT STARTED · IN PROGRESS · NEEDS TESTING · COMPLETED · BLOCKED

A phase only becomes COMPLETED after its checks are run and the result is recorded in DEVELOPMENT_LOG.md.

## Scope decision

The developer confirmed this is a **local-only** application. Hosted/multi-user work (Supabase, realtime, push notifications, live shared play, deployment) is deliberately **out of scope** and was removed from the project — it is not pending work.

## Phase 0 — Project analysis and environment setup — COMPLETED

- [x] Inspect working directory, check and install Node/npm/npx/Git, verify versions
- [x] Create Expo SDK 58 project with Expo Router + TypeScript
- [x] Configure app name, slug, scheme and lavender splash colours
- [x] Confirm the app starts and renders (HTTP 200, browser UI, no console errors)
- [x] Initialize Git and make regular commits at stable milestones

## Phase 1 — UI foundation — COMPLETED

- [x] Design tokens and reusable UI components (Button, Input, Card, error/loading states)
- [x] Splash, onboarding, login/register/password-help screens and bottom tabs
- [x] Accessible lavender light theme with rounded cards and subtle shadows

## Phase 2L — On-device SQLite backend — COMPLETED

- [x] Expo-compatible `expo-sqlite`, config plugin and web `.wasm` support
- [x] Database tables for users, sessions, groups, outings, polls, votes, favourites and game history
- [x] Local accounts with PBKDF2-SHA-256 password hashing and a saved session
- [x] Protected tabs, real sign-up/login/logout and persisted reload
- [x] Real local groups with create/list, unique join codes, leaving joined groups and deleting created groups (with group outings/polls)
- [x] Local expense splitting with per-person contributions, custom or equal shares, and a personal "who pays whom" balance screen

## Phase 4L/5L — Local outings and polls — COMPLETED

- [x] Outings with group links and validation
- [x] Polls with one vote per local account (database UNIQUE rule plus service checks)
- [x] Home activity feed built from real saved actions

## Phase 6L — Offline games, Explore and activity — COMPLETED

- [x] Playable built-in game decks with answer reveal
- [x] Saved game prompt history with clear action
- [x] Searchable offline place ideas, categories and saved favourites
- [x] Live OpenStreetMap place search and map: Leaflet on web, embed WebView on native (native rendering NEEDS TESTING on a device)
- [x] Location-aware "Places near you": city lookup, 2/5/10/25 km radius, distance-sorted real places, "Show on map" integration (native permission prompt NEEDS TESTING on a device)

## Phase 8 — Finished profile and cleanup — COMPLETED

- [x] Remove all unused Supabase code, environment files, SQL migration and package
- [x] Make auth purely local and remove the fake password-reset flow
- [x] Replace Profile sample counters with real counts from SQLite
- [x] Add working "Edit profile" (change display name) and "Settings" panels
- [x] Final TypeScript check, web browser verification with zero console errors, final commit

## Phase 9 — Shareable GitHub Pages link — COMPLETED

- [x] Switch `web.output` to `static` so Expo produces hostable files in `dist/`
- [x] Add `app.config.js` to use the repository name as the base path on Pages, with an empty base path locally
- [x] Add `public/.nojekyll` so GitHub serves Expo's `_expo` scripts
- [x] Add `.github/workflows/deploy-pages.yml` to build and publish on every push to `main`
- [x] Add `npm.cmd run build:web` and `DEPLOY_GUIDE.md` with push/enable-Pages steps
- [x] Verify the built site under a Pages-style `/friendzy/` subfolder: sign-up, SQLite, nearby places and map all worked with 0 console errors
- Note: the final publish happens on the developer's GitHub account after they push (documented in DEPLOY_GUIDE.md)

## Verification summary

- `npx.cmd tsc --noEmit` — clean
- `npx.cmd expo install --check` — dependencies up to date
- Browser checks: sign-up, login, logout, protected routes, groups, outings, polls/voting, games/history, Explore search/map, favourites and Profile — all working with 0 console errors
- Nearby places verified with a simulated location: city detected, real venues returned, radius respected, permission-denied message shown, results opened on the map
- Native map and native location permission type-check; device/simulator run is NEEDS TESTING
- Static export (`npm.cmd run build:web`) succeeded; Pages-style subfolder test passed sign-up, registration, local SQLite, deep link `/friendzy/explore`, simulated nearby search and map popup with 0 console errors and 0 failed requests
- Web SQLite is now single-tab safe: a second tab shows a friendly message instead of the `createSyncAccessHandle` browser error; single-tab registration re-verified with 0 console errors

## Explicitly not part of this app

Supabase, cross-device sync, realtime, push notifications, shared play, live map APIs requiring keys, photo storage, store deployment. Group codes and expense balances work only between accounts on the same device. Group join codes work only between accounts on the same device, which matches the local-only design.
