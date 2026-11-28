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

**Files created so far**
- `README.md`, `PROJECT_PLAN.md`, `DEVELOPMENT_LOG.md`, `SETUP_GUIDE.md`.

## Known issues

- 3 moderate npm audit findings from template dependencies — to be reviewed before Phase 2.
- TypeScript errors listed above — to be re-checked after the first Expo run.
