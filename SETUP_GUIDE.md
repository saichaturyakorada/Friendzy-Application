# FRIENDZY — Setup Guide

## Installed tools (verified 2026-11-28)

| Tool | Version | Purpose |
|---|---|---|
| Node.js LTS | v26.13.1 | Runs JavaScript tooling |
| npm | 11.20.0 | Installs packages |
| npx | 11.20.0 | Runs packages without global install |
| Git | 2.56.1 | Version control |
| Expo SDK | 58.1.0 | React Native framework |

## Easiest way to open the app

Double-click `START_APP.bat` in this folder. It sets up Node, installs packages the first time, and starts FRIENDZY in your web browser. Press Ctrl+C in the terminal window to stop it.

To open the app from a **GitHub link** instead, follow [DEPLOY_GUIDE.md](./DEPLOY_GUIDE.md). The GitHub Action builds and publishes the real app to GitHub Pages automatically.

## Daily commands

If you prefer typing, open PowerShell in this folder and run:

```powershell
npm.cmd install       # first time, or after package changes
npm.cmd start         # development server with QR code
npm.cmd run web       # browser preview
npm.cmd run android   # Android emulator or connected device
npm.cmd run ios       # iOS simulator (requires macOS)
npm.cmd run build:web # build the static site into dist/ (for GitHub Pages)
npx.cmd tsc --noEmit  # type check
```

For the browser, open the address Expo prints, using `127.0.0.1` (for example `http://127.0.0.1:8111`). Create an account on the register screen, then use the five tabs.

To test on a real phone, install **Expo Go** and scan the QR code from `npm.cmd start`. The phone must be on the same network.

## Windows notes

- After installing Node/Git, **close and reopen** the terminal so PATH updates.
- If `npm` or `npx` is blocked by PowerShell execution policy, use `npm.cmd` and `npx.cmd`. This does not change any system security setting.

## No environment variables needed

This is a finished local-only app. There is no `.env` file, no API key and no account to create with an external service. Do not add Supabase keys to this project — that code was intentionally removed.

Internet is needed only for OpenStreetMap map tiles, place search and "Places near you" on the Explore tab. Everything else works offline. Location permission is asked only when you tap "Find places near me", and your coordinates are never saved.

## Where the data lives

- One SQLite database file, `friendzy.db`, created automatically on the device.
- Accounts, sessions, groups, outings, polls, votes, favourites and game prompts are all stored there.
- Logging out does not delete data. Creating a new account leaves the old account's data in the database but hidden.
- Clearing app data (or uninstalling) removes everything. There is no cloud backup.
- The GitHub Pages version uses the same app but a different browser address, so it has its **own separate database**. Create an account again there; your local data is not copied or uploaded.

## Troubleshooting

- **Web shows a black map or no tiles:** check your internet connection; OpenStreetMap tiles are loaded live.
- **"Location was not allowed":** allow location for this site in your browser (click the lock icon in the address bar, or check Windows location settings), then tap the button again.
- **"Could not get your location":** make sure location services are switched on. On web, browsers only allow location on `127.0.0.1` or HTTPS, not plain `http://localhost`.
- **Nearby list is empty:** try a bigger distance (10 or 25 km). The free OpenStreetMap search can also be rate-limited; wait a minute and try again.
- **"Could not reach OpenStreetMap":** the free service is temporarily unavailable or rate-limited; wait and try again.
- **"FRIENDZY is already open in another tab":** close the other tab/window of this app, then reload this page. The browser database allows only one tab at a time, and the app now tells you instead of crashing.
- **Joining a group:** open Groups → "Join with code" and enter the creator's 6-character code. This works for another account on the same device. There is no sync between phones, so a code cannot be used on a different phone or browser profile.
- **Sign-up says the account already exists:** use the log-in screen, or clear app data to start fresh.
- **Metro warns about `@noble/hashes` or Leaflet CSS images:** these are cosmetic warnings and do not stop the app working.
