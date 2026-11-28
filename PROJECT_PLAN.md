# FRIENDZY — Project Plan

Statuses: NOT STARTED · IN PROGRESS · NEEDS TESTING · COMPLETED · BLOCKED

A phase only becomes COMPLETED after its checks are run and the result is recorded in DEVELOPMENT_LOG.md.

## Phase 0 — Project analysis and environment setup — COMPLETED

- [x] Inspect working directory (was empty)
- [x] Check installed tools (Node, npm, npx, Git were missing)
- [x] Install Node.js LTS and Git
- [x] Verify versions
- [x] Identify missing dependencies
- [x] Create Expo SDK 58 project with Expo Router + TypeScript
- [x] Present proposed project structure (see README.md)
- [x] Create this practical development checklist
- [x] Configure app name, slug, scheme and lavender splash colors in `app.json`
- [x] Fix the starter template's TypeScript ref typing error
- [x] Confirm the app starts and renders (HTTP 200, browser UI, no console errors)
- [x] Initialize Git and make the first commit
- [x] Explain the folder structure and first setup step to the developer

## Phase 1 — UI foundation — COMPLETED

Theme, reusable UI components, splash, onboarding, login/register UI, bottom navigation, and Home/Groups/Explore/Games/Profile screens using clearly-labelled sample data.

- [x] Task 1.1: Create FRIENDZY design tokens (`src/constants/friendzy-theme.ts`)
- [x] Task 1.2: Build reusable UI components (Button, Input, Card, Loading, Empty/Error states)
- [x] Task 1.3: Splash and onboarding screens, plus tab route group setup
- [x] Task 1.4: Login, registration and password-reset UI (no backend yet)
- [x] Task 1.5: Bottom navigation and the five main screens with labelled sample data
- [x] Task 1.6: Verify layouts and navigation, then mark Phase 1 COMPLETED

## Phase 2 — Supabase integration — IN PROGRESS

Create Supabase project, environment variables, client, profiles table, authentication, Row Level Security, signup/login/logout/session persistence.

- [x] Task 2.1: Install Supabase SDK, add `.env.example` and a shared client that tolerates missing settings
- [ ] Task 2.2: Create the free Supabase project and put the two public values in local `.env.local` — DEFERRED (developer chose to work locally in this folder for now; no keys entered)
- [ ] Task 2.3: Create the `profiles` table, signup trigger and Row Level Security policies — NEEDS TESTING (SQL prepared in `supabase/migrations/0001_profiles.sql`, not applied yet)
- [ ] Task 2.4: Add an auth provider with session persistence and protected routes — NEEDS TESTING (code done; live session/redirect path requires `.env.local`)
- [ ] Task 2.5: Connect login, register and password-reset screens to Supabase Auth — NEEDS TESTING (code done; live signup/login/reset requires `.env.local` and a project)
- [ ] Task 2.6: Show real user name/email and working Log out on Profile, real name on Home — NEEDS TESTING (offline fallback verified)
- [ ] Task 2.7: Verify signup / login / logout / session persistence live, then mark Phase 2 COMPLETED — BLOCKED (needs Supabase project, `.env.local` and applied migration)

Developer decision (2026-11-28): keep all work in the existing project folder and skip hosted Supabase setup for now. Tasks 2.2, 2.3 and 2.7 remain open until a backend is connected; the app runs in clearly-labelled sample mode.

## Phase 2L — On-device SQLite backend — COMPLETED (local prototype)

Local prototype path chosen by the developer: data is saved on this device only. It does NOT replace Supabase — there is no sync between phones, no server and no server-side security.

- [x] Task L1: Install Expo-compatible `expo-sqlite`, add the config plugin and make the web worker resolve its `.wasm` file — COMPLETED
- [x] Task L2: Create `src/lib/local-db.ts` with the user/session tables and verify a real insert/read/delete — COMPLETED
- [x] Task L3: Add local auth actions (sign up, log in, log out, persisted session) — COMPLETED (service layer verified; screens not wired yet)
- [x] Task L4: Connect the login/register screens and Profile to local auth — COMPLETED (end-to-end signup/login/logout/redirect verified in browser)
- [x] Task L5: Add real local data for the first module (groups) — COMPLETED (create/list and reload persistence verified in browser)
- [x] Task L6: Verify the local flows end to end, update docs and mark Phase 2L COMPLETED — COMPLETED (all routes and protected tabs checked with a real local account)

Phase 2L is complete as an offline prototype: data stays on this device only. Supabase Phase 2 is still deferred and remains IN PROGRESS.

## Phase 4L/5L — Local outings and polls — COMPLETED (local prototype)

More offline modules built on the device-only SQLite backend. No account, server or sync is involved.

- [x] Task O1: Add the `local_outings` table and a create/list service tied to the signed-in user and their groups — COMPLETED (verified with a temporary test screen, then removed)
- [x] Task O2: Replace Home's sample outings with real outings and a "Plan outing" form — COMPLETED (create, group link, reload persistence and validation verified in browser)
- [x] Task O3: Add poll and vote tables with create/vote services, including one vote per person — COMPLETED (database UNIQUE rule plus service checks verified in browser)
- [x] Task O4: Replace Home's sample poll with real polls and working vote buttons — COMPLETED (create, vote counts, duplicate refusal and reload persistence verified)
- [x] Task O5: Final end-to-end verification and documentation update — COMPLETED (all routes checked with a real local account; zero console errors)

Local limits stay the same: one device, no other voters, no live updates and no server-side security.

## Phase 6L — Offline games, Explore and activity — COMPLETED

- [x] Task G1: Add built-in prompt decks and make the Games screen playable offline (choose a game, next prompt, quiz answer reveal) — COMPLETED (verified in browser with a real local account)
- [x] Task G2: Polish Explore with searchable offline place ideas, category filters, details and locally saved favourites — COMPLETED (search, filter, save and reload persistence verified in browser)
- [x] Task G3: Replace the Home sample activity feed with real actions from local groups, outings, polls, votes and saved places — COMPLETED (newest-first, focus refresh and reload persistence verified in browser)
- [x] Task G4: Saved game history — COMPLETED (prompts requested by the user are stored locally, shown newest-first, and can be cleared; reload persistence verified)
- [x] Task G5: Live map and place search using OpenStreetMap — COMPLETED (real tiles, marker popup, search results and validation verified on web with Leaflet; no API key needed). Native platforms render the free OpenStreetMap embed page in a WebView with a marker for the selected place — NEEDS TESTING on a real device/simulator (no native device available here).

Shared play between phones still needs a backend and is not part of this offline prototype.

## Phase 3 — Group management — NOT STARTED

Create/join groups, unique invite codes, members list, admin permissions, membership removal, leaving groups, group isolation policies. Test with two accounts.

## Phase 4 — Outing planner — NOT STARTED

Create/edit/cancel outings, upcoming and past lists, group linking, permissions.

## Phase 5 — Live polling — NOT STARTED

Poll tables, creation, voting with duplicate prevention, live results via Realtime, progress bars, expiry and closing.

## Phase 6 — Explore and games — NOT STARTED

Categories, secure place search integration with graceful fallback, place details, Truth or Dare, Would You Rather, Most Likely To, Quiz, Random Questions.

## Phase 7 — Expenses and memories — NOT STARTED

Expense splitting with correct rounding, balances, history, photo upload, galleries, Storage policies.

## Phase 8 — Notifications and realtime — NOT STARTED

Push tokens, Expo Notifications configuration, in-app notifications, real-time activity.

## Phase 9 — Complete testing and security — NOT STARTED

Every module, invalid inputs, loading/error states, offline behaviour, permissions, multiple users/groups, data isolation.

## Phase 10 — Deployment — NOT STARTED

App icon, splash, Android/iOS builds, store metadata, production environment variables, store submission guidance. Deployment is never claimed as complete unless actually performed.
