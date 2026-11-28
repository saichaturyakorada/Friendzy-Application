# FRIENDZY — Setup Guide

## Installed tools (verified 2026-11-28)

| Tool | Version | Purpose |
|---|---|---|
| Node.js LTS | v26.13.1 | Runs JavaScript tooling |
| npm | 11.20.0 | Installs packages |
| npx | 11.20.0 | Runs packages without global install |
| Git | 2.56.1 | Version control |
| Expo SDK | 58.1.0 | React Native framework |

## Daily commands

Open PowerShell in this folder and run:

```powershell
npm.cmd start         # development server
npm.cmd run web       # browser preview
npm.cmd run android   # Android emulator or connected device
npx.cmd tsc --noEmit  # type check
```

To open the app on a real phone, install **Expo Go** from the Play Store / App Store and scan the QR code printed by `npm.cmd start`. An Android emulator (Android Studio) is optional and can be set up later.

## Windows notes

- After installing Node/Git, **close and reopen** the terminal so PATH updates.
- If `npm` or `npx` is blocked by PowerShell execution policy, use `npm.cmd` and `npx.cmd`. This does not change any system security setting.

## Environment variables (Phase 2)

The SDK and a template file `.env.example` are already installed. Real values go in a local `.env.local` file, which Git ignores.

```text
EXPO_PUBLIC_SUPABASE_URL=
EXPO_PUBLIC_SUPABASE_ANON_KEY=
```

The `anon` key is safe for a client app **only** when Row Level Security is configured. The `service_role` key must never be placed in this folder or in the app.

## Supabase (Phase 2)

**Status:** the client code is ready, but no Supabase project exists yet. The developer chose to work locally in this folder and defer hosted setup, so no credentials have been invented or stored. The steps below remain available for whenever a backend is wanted.

When you are ready to connect it:

1. Go to <https://supabase.com> and sign up (the free plan is enough).
2. Click **New project**, choose a name and a database password, then wait for it to finish creating.
3. Open **Project Settings → API**. Copy the **Project URL** and the **anon / public key**.
4. Copy `.env.example` to `.env.local` in this folder and paste those two values after the `=` signs.
5. **Restart Expo** (`npm.cmd start`) — environment variables are read at startup.
6. Open the Profile tab. It should say **"Backend: connected ✓"** in green.

Until those values are added, the app keeps running and the Profile tab says "Backend: not connected yet". Nothing is broken.

## Database tables (Task 2.3)

`supabase/migrations/0001_profiles.sql` is written but **not yet applied**. To apply it:

1. In the Supabase dashboard open **SQL Editor → New query**.
2. Open `supabase/migrations/0001_profiles.sql` in this folder, copy everything, and paste it into the query box.
3. Click **Run**. You should see "Success. No rows returned".
4. Check **Table Editor → profiles** — columns should be `id`, `full_name`, `avatar_url`, `created_at`, `updated_at`.
5. Check that Row Level Security is enabled and three policies exist: view / insert / update own profile.

The file is safe to run again if something goes wrong: it uses `IF NOT EXISTS` and `DROP POLICY IF EXISTS`.
