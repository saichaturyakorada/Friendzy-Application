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

## Environment variables (added in Phase 2)

A template file `.env.example` will be added later. Real values go in a local `.env.local` file, which Git ignores.

```text
EXPO_PUBLIC_SUPABASE_URL=
EXPO_PUBLIC_SUPABASE_ANON_KEY=
```

The `anon` key is safe for a client app **only** when Row Level Security is configured. The `service_role` key must never be placed in this folder or in the app.

## Supabase (Phase 2)

Not created yet. No credentials have been invented or stored. You will be asked before creating any account or project.
