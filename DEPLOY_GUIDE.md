# FRIENDZY — make a GitHub link that opens the running app

GitHub normally shows only your code. This project is already set up to **build the real app and publish it to GitHub Pages**, so a link like `https://YOUR-NAME.github.io/friendzy/` opens the working app in a browser.

Everything is still local-only: every visitor gets their own private `friendzy.db` in their own browser. Nothing is shared between people.

## One-time setup (about 5 minutes)

### 1. Create the GitHub repository

1. Go to <https://github.com/new>.
2. Repository name: `friendzy` (any name works — the app adjusts automatically).
3. Choose **Public**. GitHub Pages needs a public repo on a free account.
4. **Do not** tick "Add a README", ".gitignore" or a licence — this project already has them.
5. Click **Create repository**.

### 2. Connect this folder to GitHub

Open PowerShell in the project folder and run these lines. Replace `YOUR-NAME` and `friendzy` with your own GitHub address:

```powershell
cd "C:\Users\Sai Chaturya\Downloads\friendzy-application"
$env:PATH = "C:\Program Files\nodejs;$env:PATH;C:\Users\Sai Chaturya\AppData\Local\Programs\Git\cmd"
git remote add origin https://github.com/YOUR-NAME/friendzy.git
git branch -M main
git push -u origin main
```

If you already added a remote, skip `git remote add` and just push.

### 3. Turn on Pages

1. On GitHub, open your repository.
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to **GitHub Actions**.
4. Go to the **Actions** tab. The "Deploy FRIENDZY to GitHub Pages" workflow should be running (or click **Run workflow**).

When it finishes (usually 2–4 minutes), the **Pages** settings page shows your link:

```
https://YOUR-NAME.github.io/friendzy/
```

Open it — the app runs there. From then on, every push to `main` updates the link automatically.

## What was added for this

| File | Job |
|---|---|
| `.github/workflows/deploy-pages.yml` | Installs packages, builds the site and publishes it on every push to `main` |
| `app.config.js` | Reads the repository name so links and files work at `/REPO-NAME/` on Pages, while local `START_APP.bat` still uses `/` |
| `app.json` | `web.output` changed from `server` to `static` so the result is plain files GitHub can host |
| `public/.nojekyll` | Stops GitHub from hiding Expo's `_expo` folder of scripts |
| `package.json` | New `npm.cmd run build:web` command to build the same files on your computer |

## Important things to know

- **Create your account again on the GitHub link.** The data in `START_APP.bat` lives at `http://127.0.0.1:8081`; the GitHub site is a different address, so browsers keep its data separate on purpose.
- **Pages is HTTPS**, so "Find places near me" works there. On your own computer, keep using `127.0.0.1` (not plain `localhost`) for location.
- **OpenStreetMap is still the only internet service used** — no keys, no accounts, no payment.
- **One tab at a time** for the web app. If a second tab is opened, it shows a friendly "already open in another tab" message — close the other tab and reload.
- Group codes are stored in each browser/device. They let another account on that same device join a group; they do not sync across phones because the app has no server.
- To build the exact published files yourself: `npm.cmd run build:web`, then look in the `dist` folder. `dist` is intentionally not committed to Git.

## If the link shows 404 or a blank page

1. Check the **Actions** tab — the workflow must be green.
2. Check **Settings → Pages → Source** is **GitHub Actions**.
3. Make sure the repository is Public.
4. Wait a minute and refresh; Pages can take a moment to go live.
5. Open the exact link shown on the Pages settings page (it includes your repository name at the end).
