# FRIENDZY — Development Log

## 2026-11-28 — Phase 0

**Inspection**
- Working directory `friendzy-application` was empty. No existing project or files to preserve.
- Node.js, npm, npx and Git were not installed. `winget` was available.
- Installed with winget: Node.js LTS **v26.13.1**, Git **2.56.1**.
- Verified npm/npx **11.20.0**. PowerShell blocks `npm.ps1`, so `npm.cmd` / `npx.cmd` are used.
- Checked npm registry: Expo **58.1.0** (stable), create-expo-app **5.0.0**. Expo 58 supports Node 26.

**Project creation**
- Ran `npx create-expo-app@latest . --template default --yes --no-agents-md`.
- Template generated Expo Router + TypeScript under `src/app`, with 559 packages installed.
- npm reported 3 moderate vulnerabilities — see Known Issues.

**Verification**
- `npx.cmd tsc --noEmit` initially reported 3 errors caused by missing Expo-generated CSS type declarations (`expo-env.d.ts` / `.expo/types`) and one template `ref` typing mismatch. Re-check after the dev server generates types.

**Fixes and configuration**
- Running Expo generated `expo-env.d.ts` and `.expo/types`, which resolved both CSS declaration errors naturally.
- Remaining `ref` type mismatch in `src/components/app-tabs.web.tsx` was fixed by typing the button with `Pressable`'s own props (`Omit<ComponentProps<typeof Pressable>, 'children'> & { children?: ReactNode; isFocused?: boolean }`). This is starter-tab code and will be replaced in Phase 1.
- `app.json`: name `FRIENDZY`, slug `friendzy`, scheme `friendzy`, light interface style, lavender `#F5F2FF` splash/adaptive-icon background.
- `.gitignore`: added `.env` so environment secrets cannot be committed.
- Git initialised; local placeholder identity `Friendzy Developer <developer@localhost>` (change with `git config user.name/user.email` if desired). First commit: `94b4834`.

**Verification (passed)**
- `npx.cmd tsc --noEmit` → no output, exit code 0.
- `Invoke-WebRequest http://localhost:8081` → HTTP 200, `text/html`.
- In-app browser → starter UI rendered ("Welcome to Expo", Home/Explore tabs), 0 console errors.
- Phase 0 marked COMPLETED in PROJECT_PLAN.md.

## Known issues

- `npm audit`: 3 moderate findings. `minimatch` (via `@expo/fingerprint`, used by Expo SDK 58) has a potential denial-of-service issue. npm's suggested "fix" downgrades to Expo 52 (breaking change), so we did **not** apply it. Review again before Phase 2; low risk for this local project.
- The running dev server was started with `CI=1`, which disables watch-mode reloads. Restart with plain `npm.cmd start` for normal development.
- Starter screens still contain Expo sample content; they are replaced in Phase 1.

## 2026-11-28 — Phase 1, Task 1.1 (design tokens)

- Added `src/constants/friendzy-theme.ts` with named colours (lavender/purple primary, light backgrounds, dark grey text), spacing, corner radii, font sizes/weights and subtle card/button shadows.
- Left the template's `src/constants/theme.ts` untouched so existing themed components keep working. The old theme is used only by starter components; new FRIENDZY components will import the new tokens.
- Verified with `npx.cmd tsc --noEmit` → clean, exit code 0.
- Visual testing will happen in Task 1.2 when real components start using these tokens.

## 2026-11-28 — Phase 1, Task 1.2 (reusable UI components)

- Added `src/components/ui/button.tsx` (primary/secondary/ghost, disabled, loading spinner, full width), `input.tsx` (label, hint, error text), `card.tsx` (padded by default), `loading.tsx`, `empty-state.tsx` and `error-message.tsx` (with optional retry button).
- All components use the new design tokens and include accessibility labels/roles.
- Verified with `npx.cmd tsc --noEmit` → clean, exit code 0.
- Created a temporary `src/app/ui-kit.tsx` screen, started the web server, opened `/ui-kit` and confirmed through the accessibility tree that all six components rendered with their labels and messages, with 0 console errors. The temporary screen was then deleted so it is not part of the app.
- Limitation: this model cannot view screenshots, so visual confirmation used the rendered accessibility text rather than an image.

## 2026-11-28 — Phase 1, Task 1.3 (splash and onboarding)

- Added `src/components/splash/friendzy-splash.tsx` (lavender/white screen, purple "F" logo, gentle fade, hides the native splash).
- Replaced `src/app/index.tsx` with a short splash gate that redirects to `/onboarding` after 1.6 seconds.
- Added `src/app/onboarding.tsx` with three sample slides, progress dots, Next/Skip/Get started buttons. Finishing goes to `/home`.
- Moved the starter Home and Explore screens into a new `src/app/(app)/` route group with `_layout.tsx` holding the tab bar. Root `_layout.tsx` now only provides the theme and a `Slot`, so onboarding has no tabs.
- Updated both tab bars: home trigger now targets `/home`; web bar shows "FRIENDZY" branding.
- Verification: regenerated typed routes by restarting Expo; `npx.cmd tsc --noEmit` clean. Browser flow confirmed: `/` shows splash → `/onboarding` slide 1 → Next → Next → Get started → `/home` with tabs, 0 console errors.
- Note: moving files while Metro was watching caused a temporary "unknown module 1268" cache error on the *old* server. Restarting Expo cleared it; source files were unaffected.
- Follow-up fix: the web log warned that `useNativeDriver` is unsupported on web. Changed the splash animation to `useNativeDriver: Platform.OS !== 'web'`; TypeScript re-checked clean.

## 2026-11-28 — Phase 1, Task 1.4 (authentication UI)

- Added `src/app/(auth)/_layout.tsx` (headerless stack, no tabs) and screens `login.tsx`, `register.tsx`, `forgot-password.tsx`.
- Forms use `FriendzyInput`, `FriendzyButton`, `FriendzyCard` and `FriendzyErrorMessage`. Validation is client-side only: required fields, email contains `@`, minimum 6-character password, matching confirmation. Valid submissions show a clearly-labelled "UI preview only" note; no Supabase calls exist yet.
- Onboarding's Next/Skip/Get started now lead to `/login` so the UI flow is reachable.
- Fixed a web hydration mismatch (server rendered light theme, client switched to dark) by pinning the root `ThemeProvider` to `DefaultTheme` and using `Colors.light` in both tab bars. This matches the light-only design.
- Verification: Expo restarted to regenerate typed routes; `npx.cmd tsc --noEmit` clean. Browser checks: login empty-field error and success note, register empty/mismatch errors and success note, forgot-password empty error and success note, onboarding → `/login`. Final console checks: 0 errors on all screens.
- Server log contained transient Metro "Failed to fetch"/hydration messages while pages were being bundled during rapid navigation; React recovered and the final rendered pages had no console errors.

## 2026-11-28 — Phase 1, Tasks 1.5 and 1.6 (main screens, verification)

- Replaced both template tab bars with one shared `src/components/app-tabs.tsx` using `expo-router/ui` on all platforms. Five tabs: Home, Groups, Explore, Games, Profile. Deleted `app-tabs.web.tsx`.
- Added a reusable `SampleDataNote` component so every placeholder screen is clearly labelled.
- Replaced starter Home and Explore; added Groups, Games and Profile screens. All use the FRIENDZY design tokens and reusable components.
- Fixed two type issues: `compass.fill` is not a valid SF Symbol (changed to `map.fill`) and tab `href` needs Expo Router's `Href` type.
- Active tab highlighting is derived from `usePathname()` through a separate `tabPath` prop (TabTrigger overwrites a prop named `href` when cloning its child). Verified in the DOM: the active tab's icon and label are purple (`rgb(124,92,252)`) and the other four are grey.
- Verification: `npx.cmd tsc --noEmit` clean. Browser checks on a fresh server: all five tabs navigate to the correct paths, all sample content renders, 0 console errors. Phase 1 marked COMPLETED.
- Known limitation: the accessibility tree still reports `selected=false` for all tabs because `expo-router/ui`'s TabTrigger wrapper link does not expose our accessibility state as `aria-selected`. Visual selection works correctly.
- Metro hot-reload occasionally reported "Requiring unknown module" after source edits; each time a freshly started dev server was clean. Source files were unaffected.

## 2026-11-28 — Phase 2, Task 2.1 (backend code preparation)

- Asked the developer how to handle the Supabase account; they chose to prepare the code first and connect a project afterwards. No account or project was created and no credentials were invented.
- Installed exact versions `@supabase/supabase-js@2.119.2` and `@react-native-async-storage/async-storage@3.1.1`. Did **not** run `npm audit fix --force` (it would downgrade Expo); the same 3 moderate minimatch findings remain.
- Added `.env.example` with the two `EXPO_PUBLIC_` placeholders. Existing `.gitignore` already ignores `.env` and `.env*.local`.
- Added `src/lib/supabase.ts`: one shared client that stays `null` when settings are missing, plus `isSupabaseConfigured` and a `getSupabase()` helper with a friendly error. Session persistence uses AsyncStorage.
- Type error found and fixed: in this SDK version `storage` at the top level means *file storage*. The package source confirms session options belong under `auth`: `auth: { storage: AsyncStorage, persistSession: true, autoRefreshToken: true }`.
- Added a small backend status line to the Profile screen so the developer can see "not connected yet" turn into "connected ✓" after filling `.env.local`.
- Updated README status (it was stale at Phase 0), project structure, PROJECT_PLAN task list and SETUP_GUIDE connection steps.
- Verification: `npx.cmd tsc --noEmit` clean. Fresh web server: HTTP 200 on `/profile`, the page shows "Backend: not connected yet — see SETUP_GUIDE.md", 0 console errors. The app works without credentials.
- Next step is Task 2.2 and requires the developer to create the free Supabase project and add the two public values locally.

## 2026-11-28 — Phase 2, Task 2.3 (database migration prepared)

- Checked for `.env.local` without reading or printing its contents: it is still missing, so Task 2.2 remains BLOCKED and no live Supabase connection was tested.
- Confirmed no Supabase MCP tool is available in this environment, so the migration is designed to be applied by the developer in the Supabase SQL Editor. I cannot create tables or projects without their credentials/clicks.
- Added `supabase/migrations/0001_profiles.sql`: creates `public.profiles` (id referencing `auth.users`, full_name, avatar_url, timestamps), an `updated_at` trigger, a `security definer` signup trigger that copies metadata into a profile, RLS enabled with three policies (select/insert/update own row only), and grants to `authenticated` only. It is idempotent so it can be re-run safely.
- Added `src/lib/types.ts` with the matching `Profile` type for later screens.
- Updated README, SETUP_GUIDE and PROJECT_PLAN. Task 2.3 is marked NEEDS TESTING because the SQL has not been applied to a real project yet.
- Verification so far: `npx.cmd tsc --noEmit` clean (no runtime change). Real verification requires the developer to create the project, apply the SQL and add `.env.local`.

## 2026-11-28 — Phase 2 compatibility fix (AsyncStorage version)

- A verification server log reported "1 package may need updating". `npx.cmd expo install --check` confirmed Expo SDK 58 expects `@react-native-async-storage/async-storage@2.2.0`, while the first install had picked the newer 3.1.1.
- Pinned the compatible version with `npm.cmd install @react-native-async-storage/async-storage@2.2.0 --save-exact`. Re-ran `npx.cmd expo install --check` → "Dependencies are up to date"; `npx.cmd tsc --noEmit` → clean.
- The Supabase auth storage API is the same (`getItem`/`setItem`/`removeItem`), so `src/lib/supabase.ts` did not need changes. This prevents future native build problems.

## 2026-11-28 — Phase 2, Task 2.4 (auth provider and route protection)

- Re-checked for `.env.local` without reading values: still missing, so live Supabase testing remains blocked. Continued with code that can be verified offline.
- Added `src/context/auth-context.tsx`: one `AuthProvider` holding `session`/`user`, a `loading` flag, and four actions (`signIn`, `signUp`, `signOut`, `sendPasswordReset`). It reads the saved session on mount and subscribes to `onAuthStateChange`. When Supabase is not configured every action returns a clear error instead of crashing.
- `signUp` passes `full_name` into user metadata so the database trigger can copy it into `profiles`. If email confirmation is enabled and no session is returned, it surfaces a "check your email" message.
- Wrapped the root layout in `AuthProvider`.
- Updated `(app)/_layout.tsx`: when Supabase is configured it shows a spinner while checking the session and redirects to `/login` if nobody is signed in. While unconfigured it deliberately keeps the Phase 1 sample screens reachable, so the UI is not locked before setup.
- Verification: `npx.cmd tsc --noEmit` clean. Fresh web server on port 8086: `/home` rendered all sample content and `/login` rendered the form, both with 0 console errors and no redirect. Live session persistence and the logged-out redirect are marked NEEDS TESTING until a real project is connected.

## 2026-11-28 — Phase 2, Task 2.5 (wire auth screens)

- Replaced the Phase 1 "UI preview only" messages in all three auth screens with real calls to `useAuth()`: `signIn`, `signUp` and `sendPasswordReset`. No placeholder success messages remain (`grep` confirmed no "UI preview only" in `src/`).
- Each screen keeps the local validation, clears old messages before submitting, shows a spinner via `FriendzyButton loading`, and routes to `/home` after a successful login or a signup that returns a session.
- Signup passes the entered name through to user metadata; if Supabase requires email confirmation, the screen shows a green "check your email" note instead of entering the app.
- Success notes now use the green `success` token; errors use `FriendzyErrorMessage`.
- Verification: `npx.cmd tsc --noEmit` clean. Fresh server on port 8087: empty-field errors still work on all three screens; valid submissions now show the honest "Supabase is not configured..." error instead of a fake success; 0 console errors. Actual signup/login/reset are NEEDS TESTING until a real project and `.env.local` exist.

## 2026-11-28 — Phase 2, Task 2.6 (real account data on Profile/Home)

- Profile now reads `user.user_metadata.full_name` and `user.email` from the auth context, with initials generated from the name. When Supabase is absent it falls back to the Phase 1 sample values, so the preview still works.
- Log out now calls `signOut()` and navigates to `/login` on success; failures show `FriendzyErrorMessage`. The button shows a spinner while signing out.
- "Edit profile" and "Settings" are now visibly disabled with a note that they arrive in a later phase, so no button pretends to work.
- Home greeting now uses the signed-in user's first name (or email prefix) with the same sample fallback.
- The three stat counters remain explicitly labelled as sample data.
- Verification: `npx.cmd tsc --noEmit` clean. Fresh server on port 8088: Profile renders the fallback name/email, both placeholder buttons report `disabled=true`, Log out shows the honest "Supabase is not configured..." error and stays on `/profile`, Home shows "Hi, Sai!", all with 0 console errors. Live logout and real account data are NEEDS TESTING.
- Phase 2 cannot be marked COMPLETED: Task 2.7 requires the developer's Supabase project, `.env.local` and the applied migration.

## 2026-11-28 — Local-only decision and final local verification

- The developer chose to avoid hosted Supabase setup for now and keep all work in the existing folder `C:\Users\Sai Chaturya\Downloads\friendzy-application`. No account, project or keys were created. An empty `.env.local` was created from `.env.example`; `git check-ignore -v` confirms it is ignored (`.gitignore:35:.env*.local`).
- Docker is not installed, so a local Supabase stack was not attempted (it would need permission to install Docker Desktop and the CLI). This option was explained to the developer, who chose local-only work instead.
- Final local checks: `npx.cmd tsc --noEmit` clean; `npx.cmd expo install --check` → "Dependencies are up to date"; `git status --short` clean with HEAD at `34f4f42`.
- Expo noted it loaded `.env.local` and exported the two `EXPO_PUBLIC_` names, but both values are blank, so `isSupabaseConfigured` stays false and the app keeps its sample-mode behaviour.
- Browser check on a fresh server (port 8089): all 10 routes rendered at the expected paths — `/`, `/onboarding`, `/login`, `/register`, `/forgot-password`, `/home`, `/groups`, `/explore`, `/games`, `/profile` — with non-empty content and 0 console errors.
- Phase 2 remains IN PROGRESS by design. Live backend verification is deferred, not failed.

## 2026-11-28 — Phase 2L, Tasks L1–L2 (local SQLite installed and verified)

- Installed `expo-sqlite@58.0.18` with `npx.cmd expo install expo-sqlite`. It added the `expo-sqlite` config plugin to `app.json`; `npx.cmd expo install --check` reports "Dependencies are up to date". The 3 pre-existing moderate minimatch findings remain — `npm audit fix --force` was not run because it would downgrade Expo.
- Added `src/lib/local-db.ts`: opens `friendzy.db` once via a cached promise, creates `local_users` (unique email, password hash + salt, created_at) and a one-row `local_session` table, and clears the cache so a failed open can be retried.
- Added a temporary `src/app/local-db-test.tsx` route to exercise real I/O, and removed it after the check passed. No dev-only route remains.
- Web bundling first failed with HTTP 500: Metro could not resolve `./wa-sqlite/wa-sqlite.wasm` from `expo-sqlite/web/worker.ts`. Root cause: Expo's default `resolver.assetExts` includes `db` but not `wasm`. Added `metro.config.js` that extends Expo's defaults and appends `wasm`; this is required for the SQLite web worker.
- Verification: `npx.cmd tsc --noEmit` clean. Fresh server on port 8091 (reached via `127.0.0.1`): `/local-db-test` showed `SQLITE_OK: inserted and read one row` with 0 console errors, proving the database opens and can write/read/delete on web.
- Next: Task L3, local auth actions with a persisted session. Supabase Tasks 2.2–2.7 remain open.

## 2026-11-28 — Phase 2L, Task L3 (local auth service)

- Installed `expo-crypto@58.0.9` (secure random salt bytes and UUIDs) and `@noble/hashes@1.8.0` (pure-JS PBKDF2, works on phone and web). `expo install` did not need a config plugin for `expo-crypto`.
- Added `src/lib/local-auth.ts` with `localSignUp`, `localSignIn`, `localSignOut` and `getCurrentLocalUser`, plus a result shape matching the Supabase auth result so screens can switch in Task L4.
- Passwords are stored as `pbkdf2-sha256$100000$<salt>$<hash>` with a fresh 16-byte random salt per account. Verification uses a constant-time hex comparison. The plain password is never written to the database. The account email is normalised to lowercase and uniqueness is checked before insert and on the database constraint.
- Sign-up and sign-in save a single-row session; `getCurrentLocalUser()` joins that session to the user so the account survives an app restart. Sign-out deletes only the session, not the account.
- Added a temporary `src/app/local-auth-test.tsx` route to exercise the service, then removed it after the check passed. No test route remains.
- Verification: `npx.cmd tsc --noEmit` clean. Fresh server on port 8093 showed `initial=logged_out | signup=ok | session_after_signup=ok | hash=ok | wrong_password=rejected | logout=ok | login=ok | duplicate=rejected`, with 0 console errors. The temporary test account and session were deleted during the check.
- Screens still use Supabase auth; wiring them to local auth is Task L4. This local path remains device-only and does not replace Supabase.

## 2026-11-28 — Phase 2L, Task L4 (screens use local auth)

- Reworked `src/context/auth-context.tsx` so `useAuth()` picks one backend automatically: Supabase when both public keys exist, otherwise the local SQLite service. Screens keep the same `signIn`/`signUp`/`signOut`/`sendPasswordReset` calls and result shape.
- Exposed one simple `AppUser` shape (`id`, `email`, `fullName`) instead of a Supabase-specific `User`; Home and Profile now read `fullName` directly. Added `mode: 'supabase' | 'local'` so the Profile status line can say "Local device account — data stays on this device" instead of "not connected".
- Password reset in local mode returns an honest error: no reset emails exist offline. Supabase mode still sends a reset email when configured.
- Updated `src/app/(app)/_layout.tsx`: the tab screens now require a signed-in user in **both** modes, and show a spinner while the saved session is being restored. Unauthenticated visits to `/home` redirect to `/login`.
- Verification on a fresh server (port 8094), 0 console errors throughout: unauthenticated `/home` → `/login`; sign up created a local account and opened `/home` with "Hi, Flow Tester!"; `/profile` showed the real name, initials and email plus the local-device status; logout returned to `/login`; `/home` then redirected to `/login`; a wrong password showed "Email or password is incorrect."; the correct password opened `/home` again.
- Session persistence was checked separately with a full page reload on `/profile`: the same user and email remained, with 0 console errors.
- A harmless Metro warning remains when `@noble/hashes` falls back to file-based resolution of its internal `crypto` module. It does not affect hashing or the browser console.
- Next: Task L5, real local data for the first module (groups).

## 2026-11-28 — Phase 2L, Task L5 (local groups)

- Added a `local_groups` table to `src/lib/local-db.ts` with `owner_id`, name, description and created timestamp, plus an owner index. `CREATE TABLE IF NOT EXISTS` upgrades the existing database safely on next open.
- Added `src/lib/local-groups.ts` with `listLocalGroups()` and `createLocalGroup()`. Groups belong to the current local user; the list is ordered newest first and never shows another account's groups.
- Replaced the Phase 1 sample groups in `src/app/(app)/groups.tsx`: the screen now has a real create form, a loading state, an empty state, red errors, and cards read from SQLite. It clearly says groups stay on this device only and shows "1 member · on this device" instead of pretending friends joined.
- Home's "New group" button now opens `/groups` instead of doing nothing.
- Verification on a fresh server (port 8095), 0 console errors throughout: signed up a new account; Home's "New group" button opened `/groups`; the empty state appeared; created "Weekend Crew" with a description and saw it in the list; a full page reload still showed the same group; logout returned to `/login`.
- `npx.cmd tsc --noEmit` clean. Outings, polls, Explore and Games remain labelled sample data.
- Next: Task L6, final end-to-end pass and documentation update for the local path.

## 2026-11-28 — Phase 2L, Task L6 (final local verification)

- Static checks: `npx.cmd tsc --noEmit` clean; `npx.cmd expo install --check` → "Dependencies are up to date"; `git status --short` clean at `dce76d6` before this documentation update.
- Confirmed the Groups screen no longer contains any `SampleDataNote` or "Sample groups" text.
- Fresh server (port 8096), logged-out pass, 0 console errors: `/`, `/onboarding`, `/login`, `/register` and `/forgot-password` rendered at their expected paths; `/home` redirected to `/login` as designed.
- Same session after signing up, 0 console errors: `/home`, `/groups`, `/explore`, `/games` and `/profile` all rendered with the real user name and the local-device status. The Groups screen showed its empty state and device-only note.
- Corrected two now-inaccurate labels: Home says "Sample outings and polls ... your groups are saved locally" and Profile says "real group counts, outings and memories arrive later". Rechecked on a fresh server (port 8097) after signing up again: all three pages rendered correctly with 0 console errors.
- Known harmless issue unchanged: Metro warns that `@noble/hashes` falls back to file-based resolution of its internal `crypto` module. It does not affect behaviour or the browser console.
- Phase 2L is marked COMPLETED as an offline prototype. Supabase Phase 2 (Tasks 2.2–2.7) stays IN PROGRESS/deferred; no keys or account were created.

## 2026-11-28 — Phase 4L/5L, Task O1 (local outings service)

- Added a `local_outings` table to `src/lib/local-db.ts` with owner, optional group link, title, free-form "when" text, notes and created timestamp. It uses `CREATE TABLE IF NOT EXISTS`, so the existing device database upgrades itself on next open.
- Added `src/lib/local-outings.ts` with `listLocalOutings()` and `createLocalOuting()`. The list joins `local_groups` so it can show the linked group name, and only returns rows belonging to the current local user. Creation rejects an empty title or "when" value, and verifies an optional `groupId` belongs to the same user before saving.
- `npx.cmd tsc --noEmit` clean.
- Verified with a temporary `/local-outing-test` screen (removed afterwards), 0 console errors: signed up a fresh account, empty list, created a group, created a trimmed outing linked to that group, list showed 1 outing with the correct group name, and empty title, empty "when" and a foreign group id were all rejected.
- Next: Task O2, wire Home to these real outings.

## 2026-11-28 — Phase 4L/5L, Task O2 (Home uses real outings)

- Rewrote `src/app/(app)/home.tsx`: the sample outing cards are gone. Home now loads saved outings with `listLocalOutings()` and the user's groups with `listLocalGroups()`, with a loading spinner, empty state and red error message.
- "Plan outing" opens a form with title, free-form "when" text and optional notes. If the user has groups, they appear as tappable chips; the selected group is saved as the outing's `group_id`. A hint explains that a group must exist first to link one.
- The sample-data note now says only polls and activity are samples; groups and outings are saved locally. The poll and activity sections are unchanged and still labelled.
- `npx.cmd tsc --noEmit` clean.
- Verification on a fresh server (port 8099), 0 console errors: signed up a new account; Home showed the empty outings state; created "Weekend Crew" on the Groups screen; opened "Plan outing", filled the form, selected the group chip and saved; the card showed "Coffee walk / Saturday, 9:00 AM / Group: Weekend Crew / Bring a friend"; a full page reload kept the same outing; saving an empty form showed "Please enter an outing title."; logout returned to `/login`.
- Next: Task O3, add poll and vote tables with one-vote-per-person services.

## 2026-11-28 — Phase 4L/5L, Tasks O3–O5 (local polls and final pass)

- Added `local_polls` (question, options stored as JSON, optional group link) and `local_votes` tables in `src/lib/local-db.ts`. A `UNIQUE (poll_id, voter_id)` rule in the database enforces one vote per local account even if the UI is bypassed.
- Added `src/lib/local-polls.ts` with `listLocalPolls()`, `createLocalPoll()` and `voteLocalPoll()`. The list computes counts per option and the current user's own choice; creation requires a question and at least two non-empty options; voting checks poll ownership and option range, and turns a UNIQUE conflict into the friendly "You have already voted in this poll." message.
- Home now has a third quick action, "New poll", with a form for a question and up to three options plus optional group chips. The sample poll card was replaced by real poll cards with one button per option, live counts, the user's selected option highlighted, and a "one vote per local account" note. Only the activity feed remains labelled sample data.
- A double-submission issue appeared in the first browser test (one vote recorded, but the error message also showed). Added a `useRef` lock in `handleVote` so a second tap while the first vote is saving is ignored. Retested: a single click records the vote cleanly; clicking another option then shows the duplicate-vote error.
- Verification on fresh servers (ports 8100 and 8101), 0 console errors: signed up a new account; empty outings and polls states; one-option poll rejected with "Please enter at least two options."; created "Tea or coffee?"; voted once (Tea · 1 vote, 1 total); a second vote was refused; a full page reload kept the poll and vote.
- Final pass (port 8101), 0 console errors: logged in, `/home`, `/groups`, `/explore`, `/games` and `/profile` all rendered with the correct sample/real labels; logout went to `/login`; a later visit to `/home` redirected to `/login`.
- `npx.cmd tsc --noEmit` clean throughout. Phase 4L/5L is marked COMPLETED as an offline prototype; Supabase Phase 2 is still deferred.

## 2026-11-28 — Phase 6L, Task G1 (playable offline games)

- Added `src/lib/local-games.ts` with five built-in decks (Truth or Dare, Would You Rather, Most Likely To, Quick Quiz, Random Questions), eight prompts each, and `pickGamePrompt()` which avoids repeating the previous prompt when possible. No database, internet or account is used.
- Replaced the static Games screen with real play: game selector chips, a current prompt card with deck name and round number, a "Next prompt" button, and a "Reveal answer"/"Hide answer" toggle for Quick Quiz. The screen honestly states that shared play between phones needs a backend.
- `npx.cmd tsc --noEmit` clean.
- Verification on a fresh server (port 8102), 0 console errors: signed up a local account; opened `/games`; saw a Truth or Dare prompt at round 1; "Next prompt" changed the prompt and advanced to round 2; selecting Quick Quiz reset to round 1 and showed a question; "Reveal answer" showed the answer and changed the button to "Hide answer"; selecting Would You Rather switched decks correctly; logout returned to `/login`.
- Next: decide between saved game history or Explore polish.

## 2026-11-28 — Phase 6L, Task G2 (offline Explore polish)

- Added `src/lib/local-places.ts` with 12 built-in place ideas across six categories. These are honest suggestions, not fake map results: no distances, ratings or live data. `filterPlaceIdeas()` searches names, summaries and categories.
- Added a `local_place_favourites` table in `src/lib/local-db.ts` (unique per user and place) and `src/lib/local-favourites.ts` with `listLocalFavouriteIds()` and `setLocalFavourite()`. Saved ideas belong to the current local account on this device.
- Replaced `src/app/(app)/explore.tsx`: real search, tappable category chips, a "Show saved only" toggle, expandable details/tips, and Save/Remove buttons. The note says live map search needs an API key and is not enabled.
- `npx.cmd tsc --noEmit` clean.
- Verification on a fresh server (port 8103), 0 console errors: signed up a local account; searched "picnic" and saw only Community Park Picnic; selected the Cafes category and saw the two cafe ideas; expanded details and saw the tip; saved an idea (button changed to "Remove"); "Show saved only" showed just that idea; a full page reload kept it saved; logout returned to `/login`.
- Browser-tool note: opening two tabs on the same origin at once makes expo-sqlite on web throw `createSyncAccessHandle` because only one tab can hold the storage handle. Verification was redone with a single tab. This is a test-tooling limitation, not an app bug.
- Next: optional saved game history, or stop here.

## 2026-11-28 — Phase 6L, Task G3 (real activity feed)

- Added `src/lib/local-activity.ts`. It builds the feed from real rows already in SQLite: created groups, outings and polls, votes, and saved place ideas. Nothing is invented, and no new table was needed. Items are sorted newest-first and limited to eight.
- Home now loads the feed through `listLocalActivity()` in the same `loadData()` call as the other lists. Replaced `useEffect` with `useFocusEffect` so the feed refreshes whenever Home comes back into view — this catches saves made on the Groups or Explore tabs.
- Removed the last `SampleDataNote` from Home and its import; the greeting now says everything below comes from what you saved on this device. Added an honest empty state and a short saved timestamp on each item.
- `npx.cmd tsc --noEmit` clean.
- Verification on a fresh server (port 8104), 0 console errors: new local account showed the empty feed; creating a group, outing, poll, casting a vote and saving a place each appeared as its own line in newest-first order; returning from Explore refreshed the feed without a manual reload; a full page reload kept all five items; logout returned to `/login`.
- All tabs now show real or clearly-labelled content. Supabase Phase 2 remains deferred; optional saved game history is not started.

## 2026-11-28 — Phase 6L, Task G4 (saved game history)

- Added a `local_game_rounds` table in `src/lib/local-db.ts` (user, game id, prompt text, optional quiz answer, timestamp) and `src/lib/local-game-history.ts` with `saveLocalGameRound()`, `listLocalGameHistory()` and `clearLocalGameHistory()`. Rows belong to the signed-in local account on this device.
- Games now saves only prompts the user explicitly asks for (choosing a game or tapping "Next prompt"), not the random prompt shown on first load. This keeps "Clear history" honest: after clearing and reloading, the list stays empty until a new prompt is requested.
- Added a "Recent prompts" section with game name, timestamp, prompt and quiz answer where relevant, plus a "Clear history" button and an honest empty state.
- `npx.cmd tsc --noEmit` clean.
- Verification on a fresh server (port 8107), 0 console errors: new local account; empty history; "Next prompt" added one Truth or Dare item; selecting Quick Quiz added a second item with its answer; reload kept both; "Clear history" emptied the list; reload after clearing stayed empty; logout returned to `/login`.
- Note: the first server run hit a cached Metro "Requiring unknown module" error after recent source edits. A fresh server with `--clear` resolved it; source was unaffected. This matches earlier Metro hot-reload notes.
- Phase 6L is now fully complete. Supabase Phase 2 remains deferred.

## 2026-11-28 — Phase 7, live map and place search (web)

- Developer chose OpenStreetMap (no API key, no billing) and web-first verification. No account, key or paid service was created.
- Installed `leaflet` plus `@types/leaflet`. Added `src/types/css.d.ts` so TypeScript accepts the Leaflet stylesheet import.
- Added `src/lib/live-places.ts`: `searchLivePlaces()` calls Nominatim (`format=jsonv2`, limit 6), requires at least 3 characters, and returns friendly errors for short queries, no results, failed responses or no internet. No key is sent.
- Added platform-specific `src/components/explore/live-map.web.tsx` and `live-map.tsx`. Web uses Leaflet with free OpenStreetMap tiles and attribution; native shows an honest message that the embedded map is web-only for now.
- Explore now has a "Live map and place search" section above the offline ideas: a search box, Search button, the map, a tappable list of real results, and validation messages. Offline ideas and favourites still work unchanged.
- First web attempt returned 500: Leaflet referenced `window` during Expo Router's server render. Fixed by moving the Leaflet import into a browser-only dynamic `import()` inside `useEffect`. A fresh server with `--clear` then rendered normally. Metro also warns that Leaflet's CSS references local marker images; this is cosmetic and the map, tiles, marker and popup all worked in testing.
- `npx.cmd tsc --noEmit` clean.
- Verification on a fresh server (port 8109), 0 console errors: signed up; `/explore` showed a `.leaflet-container` with 8 loaded tiles; searched "Paris" and got real Nominatim results including Paris, France and Paris, Texas; the first result placed a marker and opened a popup; a 2-character query showed "Type at least 3 characters to search."; logout returned to `/login`.
- Next: decide whether native map support is worth adding, or stop here.

## 2026-11-28 — Phase 7 follow-up, native map support

- Developer asked to finish the remaining work. The only actionable item was native map support; Supabase remains BLOCKED because no project or keys were provided.
- Installed `react-native-webview@14.0.1` via `npx.cmd expo install` (SDK 58 compatible version). No API key or billing involved.
- Replaced the native placeholder in `src/components/explore/live-map.tsx` with a `WebView` loading the free `https://www.openstreetmap.org/export/embed.html` page. When a place is selected, the URL includes a small bounding box plus a `marker` parameter; otherwise it shows a world view. Attribution text is shown below the map. The web build keeps using the existing Leaflet `live-map.web.tsx`.
- `npx.cmd tsc --noEmit` clean.
- Web smoke test on port 8111 confirmed the web build still serves and bundles correctly with the new native dependency installed.
- Native rendering is NEEDS TESTING: no simulator or physical device is available in this environment. Search itself uses plain `fetch`, so it should work on native with internet access.
- Supabase Phase 2 remains deferred and BLOCKED on the developer creating a project and supplying keys.

## 2026-11-30 — Final local-only cleanup and release

- Developer clarified that this app must be entirely local and that Supabase is not needed. Treated hosted work as **removed from scope**, not as unfinished work.
- Removed `src/lib/supabase.ts`, `.env.example`, the empty ignored `.env.local`, the `supabase/` SQL migration folder and the `@supabase/supabase-js` package (9 packages removed by npm).
- Rewrote `src/context/auth-context.tsx` to use local SQLite accounts only. It still exposes the same `useAuth()` interface (`signIn`, `signUp`, `signOut`, `updateProfile`) so screens needed minimal change. `AuthMode` and the Supabase user converter were deleted.
- Added `updateLocalUserName()` in `src/lib/local-auth.ts` and `AppUser.createdAt` so Profile can edit the display name and show the account creation date.
- Replaced the fake email-reset flow with an honest local "Forgot your password?" help screen explaining that no reset email can be sent offline.
- Added `src/lib/local-profile.ts` with `getLocalStats()` reading real group/outings/poll/favourite counts from SQLite.
- Rewrote `src/app/(app)/profile.tsx`: real counts, working "Edit profile" form, working "Settings" panel, no sample data note and no disabled buttons.
- Cleaned stale Supabase/backend wording in `local-auth.ts`, `(app)/_layout.tsx` and `games.tsx`.
- Rewrote `README.md`, `PROJECT_PLAN.md` and `SETUP_GUIDE.md` to describe a finished local-only app: no env vars, no keys, no hosted phases pending.
- `npx.cmd tsc --noEmit` clean after all changes.
- Browser verification on a fresh server (port 8112), 0 console errors: sign-up, Home, Explore with Leaflet map and tiles, Profile with real zero counts, Edit profile saving a new name and reflecting it on Home, Settings panel, and logout back to `/login`.
- Native map rendering remains NEEDS TESTING on a real device/simulator; everything else is COMPLETED.
- Final state: local-only FRIENDZY is a finished application.

## 2026-11-30 — Double-click launcher

- Developer asked how to open the app from the project folder. Added `START_APP.bat` so no terminal setup is needed: it moves to its own folder, puts Node on PATH, installs packages only when `node_modules` is missing, then runs `npm.cmd run web -- %*` so the browser opens automatically. Extra arguments can still be passed (for example `START_APP.bat --port 8114`).
- Verified by launching the batch file with `--port 8114`: Expo started and `http://127.0.0.1:8114/register` returned HTTP 200. The test server was then stopped.
- Documented the launcher in `README.md` and `SETUP_GUIDE.md`.

## 2026-11-30 — Launcher cache fix

- Developer reported a "Failed to fetch" overlay on the browser screen after clicking Log in. Investigation showed the error came from stale browser tabs pointing at test servers on ports 8081/8082/8115 that had already been stopped — not from app code. TypeScript was clean and a fresh page had 0 console errors.
- Changed `START_APP.bat` to run `npm.cmd run web -- --clear %*` so stale Metro cache is cleared on every start. Closed the stale tabs and started one fresh server on port 8081; login page loaded with 0 console errors.
- Commit: `ae0065a`.

## 2026-11-30 — Juicier Games

- Developer said the games felt too simple and boring. Expanded `src/lib/local-games.ts`: each deck now has an emoji icon and an accent colour, prompts grew from ~6 to 12 per deck, and a new `pickSurprisePrompt()` powers a "🎲 Surprise me" button that picks a random deck and prompt.
- Added `src/components/games/celebration.tsx`: a short local confetti burst (14 animated pieces) that replays every third streak via a `burstId` prop. Uses React Native `Animated`, no extra package.
- Rewrote `src/app/(app)/games.tsx`: prompt cards pop in with a spring animation, score/streak/best-stat chips, a hype meter that fills with each round, hype labels (READY → WARMING UP → ON FIRE → UNSTOPPABLE), "Nailed it!" scoring for conversation decks, Reveal answer + Got it/Not quite scoring for Quick Quiz, reset session, and the existing local history preserved.
- Fixed one TypeScript issue: React Native 0.88 exposes `StyleSheet.absoluteFill` but not `absoluteFillObject`, so the confetti overlay uses the array form `[StyleSheet.absoluteFill, styles.overlay]`.
- `npx.cmd tsc --noEmit` clean.
- Browser verification on port 8081, 0 console errors: initial READY state; "Nailed it!" moved to WARMING UP; Reset returned to READY; three consecutive scores showed 21 points, streak 3, best 3, "ON FIRE 🔥" and a confetti burst; Quick Quiz reveal/score and Surprise me both worked. Game history still saves only explicitly requested prompts.
- No new package, key or network call was added — all of it stays local on the device.

## 2026-11-30 — 100 unique prompts per game

- Developer asked for questions not to repeat and for at least 100 different questions in each game.
- Expanded `src/lib/local-games.ts` to exactly 100 prompts in each of the five decks: **500 unique prompts total**. Checked by counting entries per deck and confirming all 500 texts are distinct.
- Changed `pickGamePrompt(gameId, seenTexts)` and `pickSurprisePrompt(seenTexts)` to take the list of already-shown prompts and pick only from the ones not yet seen. When a deck is exhausted (after 100) the cycle restarts, so it can still be played forever.
- Games screen now keeps a `seenRef` set: it is seeded from saved local history on first load, updated on every prompt shown, cleared by "Clear history", and reset automatically when a deck is exhausted. If the starting prompt was already seen in an earlier session, it is swapped for a fresh one after history loads.
- Updated the on-screen note to say "500 unique prompts built in — no repeats until you have seen them all."
- `npx.cmd tsc --noEmit` clean.
- Browser verification on port 8081, 0 console errors: 30 consecutive "Next prompt" draws gave 30 unique Truth or Dare prompts; after a full page reload the shown prompt changed to another unseen one; 10 consecutive Would You Rather prompts were all unique; Quick Quiz still reveals its answer; UI reports 500.

## 2026-11-30 — Places near you (location-aware Explore)

- Developer asked the app to use your location and suggest places within your city. Installed `expo-location` with `npx.cmd expo install expo-location` (SDK 58 compatible) and added the `expo-location` config plugin with a clear "when in use" permission message in `app.json`. No API key or account was added.
- Added `src/lib/nearby-places.ts`. It asks for foreground location permission, reads the current position, reverse-geocodes the city name via Nominatim, then runs five bounded Nominatim searches (cafés, restaurants, parks, museums, cinemas) around the device. Results are deduplicated, distance-sorted with a haversine calculation and capped at 20. A 1.1 second gap between requests respects the free service's rate limit. Coordinates are held only in memory and are never stored or uploaded.
- Chose Nominatim over Overpass after testing: Overpass returned HTTP 406 from this environment, while Nominatim's `viewbox` + `bounded=1` returned real POIs with HTTP 200.
- Rewrote the top of `src/app/(app)/explore.tsx` with a "Places near you" section: distance chips (2/5/10/25 km), a "Find places near me" button, city label, friendly permission/network/empty errors, result cards with category and distance, and a "Show on map" action that feeds the existing `LiveMap`.
- Replaced Leaflet's default marker images in `live-map.web.tsx` with a built-in `divIcon` pin. This removed the three `/images/marker-*.png` 404s that were appearing in the browser console.
- `npx.cmd tsc --noEmit` clean.
- Browser verification on port 8081 using a simulated Paris location, 0 console errors and 0 failed requests: "Showing places near Paris" appeared with real venues (for example Le Paradis, Square Jean XXIII, Mineralogy Museum), categories and distances; "Show on map" opened the correct popup and loaded 8 tiles; a 2 km search returned only places within 1.9 km; a denied-permission simulation showed the friendly settings message.
- Native permission prompt and map rendering remain NEEDS TESTING on a real phone/simulator; everything else is COMPLETED.

## 2026-11-30 — GitHub Pages deployment (a link that runs the app)

- Developer clarified that pushing code to GitHub was not enough: they wanted the GitHub link to open the running app. Checked Expo SDK 58 static-rendering docs and the CLI source: `experiments.baseUrl` in the Expo config drives asset paths and router links, and GitHub Pages project sites live at `/REPO-NAME/`.
- Added `app.config.js`, which keeps `app.json` as the source of truth but sets `experiments.baseUrl` from `GITHUB_REPOSITORY` (automatically supplied by Actions) or an optional `EXPO_BASE_PATH`. Verified with `expo config --type public`: empty locally, `/friendzy` when `GITHUB_REPOSITORY=your-name/friendzy`.
- Changed `web.output` from `server` to `static`, added `npm.cmd run build:web`, and added `public/.nojekyll` so GitHub does not hide Expo's `_expo` asset folder.
- Added `.github/workflows/deploy-pages.yml`: checkout, Node 22 with npm cache, `npm ci`, `expo export --platform web`, upload `dist`, deploy to Pages on every push to `main`, with the required `pages: write` / `id-token: write` permissions.
- `npm.cmd run build:web` succeeded with the simulated base path: 20 static routes and 19 bundles, including the expo-sqlite worker at `/friendzy/_expo/static/js/web/worker-*.js`.
- Verified the exported files in a Pages-style subfolder (`http://127.0.0.1:8084/friendzy/`) with a small local static server that mimics clean URLs. Onboarding skip, registration, SQLite save, direct deep link to `/friendzy/explore`, simulated Paris nearby search and "Show on map" all worked with 0 console errors and 0 failed requests.
- Added `DEPLOY_GUIDE.md` with the exact GitHub steps (create public repo, push, set Pages source to GitHub Actions, open the published URL) and the note that the Pages site has its own separate local database. Updated README, SETUP_GUIDE and PROJECT_PLAN.
- The live GitHub publish itself is a developer step: this machine has no `git remote` configured yet.

## 2026-11-30 — Fix for the browser multi-tab database error

- Developer reported the exact browser error on the live site: `Failed to execute 'createSyncAccessHandle' ... another open Access Handle`. This happens when the app is open in two tabs on the same address; Expo SQLite's web storage allows only one owner.
- Added a Web Locks single-tab guard in `src/lib/local-db.ts`: the first tab claims the `friendzy-database` lock for its lifetime; a second tab receives the friendly message "FRIENDZY is already open in another tab. Close that tab, then reload this page to create your account." instead of crashing. Browsers without Web Locks fall back to a short retry that converts the raw error into the same message.
- `npx.cmd tsc --noEmit` clean.
- Browser verification: two tabs on port 8081 — the second showed the friendly message with 0 console errors; after closing all tabs, a single tab completed registration and reached Home with 0 console errors.
- Updated SETUP_GUIDE.md and DEPLOY_GUIDE.md with the one-tab rule and the friendly message.

## 2026-11-30 — Remove the stray dot on Games

- Developer spotted a random yellow dot on the Games screen. Cause: `Celebration` rendered 14 confetti pieces at full opacity even when `burstId` was 0 (before any streak), so the yellow piece was visible while idle.
- Changed the initial `fade` value to 0 in `src/components/games/celebration.tsx`; the existing effect still sets it to 1 and animates it out whenever a burst is triggered.
- `npx.cmd tsc --noEmit` clean.
- Browser verification: idle Games screen had 14 confetti pieces with opacity 0; three "Nailed it!" taps produced visible fading pieces, which returned to opacity 0 afterwards. 0 console errors.

## 2026-11-30 — Group join codes

- Added a unique six-character code to every group. Older databases are upgraded in place: a `join_code` column is added, a `local_group_members` table is created, owners become members, and existing groups receive codes.
- Groups screen now shows each code, a Copy code button, member names and a "Join with code" form. Another account on the same device can join and see the group's outings and polls; outings/polls and voting now check group membership instead of only ownership.
- Installed `expo-clipboard` for the Copy code button.
- `npx.cmd tsc --noEmit` clean.
- Browser verification on port 8081: created a group as one account, signed out, registered a second account, joined with the generated code, and saw 2 members with both names. 0 console errors.

## 2026-11-30 — Minimalist sage redesign

- Applied the supplied palette across the app: `#CAD2C5` light sage, `#84A98C` mid sage, `#52796F` deep sage, `#354F52` dark slate and `#2F3E46` darkest slate. `src/constants/friendzy-theme.ts` is the single source of truth, with the legacy `src/constants/theme.ts`, navigation theme, splash/icon colours and Leaflet popup styles aligned too.
- Simplified the visual language: softer corners, much lighter shadows, calm white surface with pale sage accents, dark-slate body text, and a quieter active tab treatment. Buttons, inputs, cards, errors and game accents all use the palette.
- Replaced the blue template gradients and the old purple theme with sage equivalents; removed the obsolete `lavender` token from game accents and confetti.
- `npx.cmd tsc --noEmit` clean.
- Browser verification on port 8081: Login and Home rendered on-palette with active tab `#354F52`, inactive tabs `#52796F`, cards with `#CAD2C5` borders, and 0 console errors.

## 2026-11-30 — Group leave and delete

- Added `leaveLocalGroup()` for joined members and `deleteLocalGroup()` for creators. Leaving only removes the current membership; deleting removes the group, its members, linked outings/polls and their votes in one transaction.
- Groups cards now show **Leave group** or **Delete group** with an inline confirmation and a dedicated danger button style.
- `npx.cmd tsc --noEmit` clean.
- Browser verification on port 8081: confirmed the leave prompt, left a joined group, rejoined with the code, created a group, confirmed the delete prompt, deleted it, and confirmed it stayed gone after reload. 0 console errors.

## 2026-11-30 — Local expense splitting and personal balances

- Added local-only expense splitting: record each person's contribution and share in integer cents, split equally in one tap, or enter custom shares. Added personal Split expense and Balances screens so every local account gets its own view.
- Added SQLite tables `local_expenses`, `local_expense_contributions` and `local_expense_shares`; group deletion now removes linked expenses too. Home activity includes saved expenses.
- Personal balances use a greedy settlement pass so each account sees only its own "who pays whom" rows.
- Browser verification on port 8081: created a group as account A, joined as account B, saved a 120.00 dinner paid by A with 60.00 shares, then confirmed B saw "You owe 60.00" and A saw "You are owed 60.00" with matching settlement rows. 0 console errors.
- `npx.cmd tsc --noEmit` clean and static web build passed.

## 2026-11-30 — Expense screens moved into Home

- Removed the Split and Balances bottom tabs after feedback. The bottom bar is back to Home, Groups, Explore, Games and Profile.
- Added "Split expense" and "My balances" quick actions to the Home screen. Both screens are reached from Home, include a Back to Home button, and keep their own auth guard outside the tab route group.
- Removed the duplicate expense buttons from the Groups screen.
- Browser verification on port 8081 with one tab: Home shows five tabs plus both new quick actions, each opens its own screen with no tab bar, Back to Home returns correctly, and the saved 120.00 expense still shows the same 60.00 settlement. 0 console errors. `npx.cmd tsc --noEmit` and the static web build passed.

