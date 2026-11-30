# FRIENDZY

A finished, local-only social app for private friend groups, built with React Native, Expo, TypeScript, Expo Router and on-device SQLite. Each group gets a unique 6-character join code; another account on the same device can join with it and see the group's outings and polls. Codes cannot work across different phones because there is no server or sync.

The interface uses a calm, minimalist sage palette (`#CAD2C5`, `#84A98C`, `#52796F`, `#354F52`, `#2F3E46`) with light surfaces, soft corners and restrained accents.

**Status: COMPLETED.** Every screen works with real data saved on this device. There is no server, no account sync and no API key to configure. Internet is only used for the OpenStreetMap map, place search and nearby places.

## ▶ Open the live app

**<https://saichaturyakorada.github.io/Friendzy-Application/>**

Click that link to use the running app. The GitHub repository address (`github.com/...`) only shows the code files.

A GitHub Action builds and publishes the app to that address on every push; see [DEPLOY_GUIDE.md](./DEPLOY_GUIDE.md) for details.

## What you can do

- Create a local account, log in, log out and change your display name. Passwords are hashed, never stored as plain text.
- Create groups, join with a local code, leave joined groups, delete groups you created, plan outings linked to groups, and make polls with one vote per account.
- Split expenses inside a group from the Home screen: record what each person contributed, split equally or set custom shares, and open My balances to see who pays whom.
- See a Home feed built from your own real actions.
- Play offline games with built-in prompt decks and save/clear prompt history.
- Find real places near you: allow location once, choose a distance (2–25 km), and get cafés, food, parks, museums and cinemas sorted by distance. "Show on map" centres the map on any result.
- Search real places on a live OpenStreetMap map (Leaflet on web, WebView on native), save offline place ideas as favourites, and filter them by category.
- See real counts and account settings on the Profile tab.

All data stays in `friendzy.db` on this device. Other phones cannot see it. That is intentional: this is a finished single-device app, not a hosted social network.

## Project structure

```
friendzy-application/
├── src/
│   ├── app/          # Screens and navigation (Expo Router, file-based)
│   ├── components/   # Reusable UI components and the Explore map
│   ├── constants/    # Colours, spacing, typography
│   ├── context/      # Signed-in user state
│   ├── lib/          # SQLite database and local services
│   └── global.css    # Web-only font variables from the Expo template
├── assets/           # Images, icons, splash artwork
├── app.json          # Expo app configuration
├── app.config.js     # Adds the GitHub Pages base path only during publishing
├── public/           # Static files copied into the web build (.nojekyll)
├── .github/workflows/ # GitHub Action that deploys to Pages
├── metro.config.js   # Adds .wasm support required by expo-sqlite on web
├── package.json      # Dependencies and commands
└── tsconfig.json     # TypeScript configuration
```

The `@/` alias points to `src/`, so `@/components/button` means `src/components/button.tsx`.

## Easiest way to start

Double-click `START_APP.bat` in this folder. It opens a terminal, installs packages on first run, starts the app in your web browser and keeps the window open. Press Ctrl+C in that window to stop it.

Or open the app from its GitHub Pages link (see [DEPLOY_GUIDE.md](./DEPLOY_GUIDE.md)). Both versions are the same app, but each address has its own private local data.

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

> On this Windows machine, PowerShell blocks `npm.ps1` scripts. Use `npm.cmd` and `npx.cmd` instead.

Open the web app at `http://127.0.0.1:<port>` (for example `http://127.0.0.1:8111`), create an account, then use the five tabs.

## Documentation

- [PROJECT_PLAN.md](./PROJECT_PLAN.md) — final checklist and statuses
- [DEVELOPMENT_LOG.md](./DEVELOPMENT_LOG.md) — what was built and verified
- [SETUP_GUIDE.md](./SETUP_GUIDE.md) — tool versions, setup and troubleshooting
- [DEPLOY_GUIDE.md](./DEPLOY_GUIDE.md) — publish the app so a GitHub link runs it

## Privacy and limits

- Nothing is uploaded. There are no secrets, keys or `.env` files to set up.
- OpenStreetMap tile and search requests leave the device; no account data is included in them. Search is button-triggered to respect free usage limits.
- Your location is read only when you tap "Find places near me". It is never saved, uploaded or included in backups. Only the place names returned by OpenStreetMap appear in the app. Web browsers require `127.0.0.1` or HTTPS for location permission.
- Password reset by email is impossible offline; the Forgot password screen explains the options.
- Native map rendering is type-checked but still NEEDS TESTING on a real phone or simulator.
