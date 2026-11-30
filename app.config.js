/**
 * Expo config for local development AND GitHub Pages.
 *
 * app.json holds the normal settings. This file only adds a "base path" when a
 * GitHub build is detected, because a Pages project site lives at
 * https://username.github.io/REPO-NAME/ instead of the site root.
 *
 * On your own computer the base path stays empty, so START_APP.bat still works
 * exactly as before.
 */

const appJson = require('./app.json').expo;

const repositoryName = process.env.GITHUB_REPOSITORY?.split('/')[1];
const basePath = process.env.EXPO_BASE_PATH || (repositoryName ? `/${repositoryName}` : '');

module.exports = ({ config }) => ({
  ...config,
  ...appJson,
  experiments: {
    ...appJson.experiments,
    baseUrl: basePath,
  },
});
