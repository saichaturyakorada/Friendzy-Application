// Extend Expo's default Metro config instead of replacing it.
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// expo-sqlite's web worker imports wa-sqlite.wasm as an asset. Metro does not
// treat .wasm as an asset by default, so web builds fail without this line.
config.resolver.assetExts.push('wasm');

module.exports = config;
