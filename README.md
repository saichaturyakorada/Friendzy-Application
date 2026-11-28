# FRIENDZY

A private social application for friends and groups, built with React Native, Expo, TypeScript, Expo Router and Supabase.

**Current status:** Phase 1 (UI foundation) — COMPLETED. Phase 2 (Supabase integration) — IN PROGRESS (deferred by developer choice). Phase 2L (on-device SQLite backend) — COMPLETED as a local prototype. Local sign-up/login/logout and saved groups work offline; the tab screens require a local login. Outings and polls are real and saved on the device: plan an outing, link it to a group, create a poll and vote once per local account. Games are playable offline with built-in prompt decks and a local history of prompts you asked for. Explore has live OpenStreetMap place search and a map (Leaflet on web, a WebView on native), plus searchable offline place ideas with saved favourites, and the Home activity feed is built from your real local actions. All screens now use real or clearly-labelled content — no fake data is presented as real.

## Project structure

```
friendzy-application/
├── src/
│   ├── app/          # Screens and navigation (Expo Router, file-based)
│   ├── components/   # Reusable UI components (the design system will live here)
│   ├── constants/    # Colors, spacing, typography
│   ├── context/      # App-wide state (signed-in user)
│   ├── hooks/        # Reusable React hooks
│   ├── lib/          # Supabase client, SQLite database and local auth helpers
│   └── global.css    # Web-only font variables from the Expo template
├── assets/           # Images, icons, splash artwork
├── .env.example      # Template for the two public Supabase values
├── supabase/         # Database migrations (added in Phase 2)
├── app.json          # Expo app configuration
├── metro.config.js   # Adds .wasm support required by expo-sqlite on web
├── package.json      # Dependencies and commands
└── tsconfig.json     # TypeScript configuration
```

The `@/` alias points to `src/`, so `@/components/button` means `src/components/button.tsx`.

Database migrations live in `supabase/migrations/`. Apply them by pasting the SQL into the Supabase dashboard's SQL Editor — there is no automatic migration runner in this project.

The app also has an on-device SQLite path (`src/lib/local-db.ts`). It saves data on this device only — no account, no server and no sync between friends' phones — and does not replace Supabase.

## Commands

Run these in PowerShell from this folder:

```powershell
npm.cmd install       # install packages (only needed once, or after changes)
npm.cmd start         # start the Expo development server
npm.cmd run web       # open the app in a browser
npm.cmd run android   # open on Android emulator / device
npm.cmd run ios       # iOS simulator (requires macOS)
npx.cmd tsc --noEmit  # check TypeScript types
```

> On this Windows machine, PowerShell blocks `npm.ps1` scripts. Use `npm.cmd` and `npx.cmd` instead. A newly opened terminal after installation may allow plain `npm`; the `.cmd` form always works.

## Documentation

- [PROJECT_PLAN.md](./PROJECT_PLAN.md) — phase-by-phase checklist and statuses
- [DEVELOPMENT_LOG.md](./DEVELOPMENT_LOG.md) — what was done and verified
- [SETUP_GUIDE.md](./SETUP_GUIDE.md) — tool versions and setup/troubleshooting

## Safety note

Only public Supabase values (`EXPO_PUBLIC_SUPABASE_URL` and the **anon** key) will ever be placed in this app. The `service_role` key must never be committed or shipped in the app.
