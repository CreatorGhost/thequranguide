const { getDefaultConfig } = require("expo/metro-config");
const path = require("path");

const config = getDefaultConfig(__dirname);
// Surah names, insights, duas and the checked Quran text live in the website's folders and are shared
config.watchFolders = [...(config.watchFolders ?? []), path.resolve(__dirname, "../src/data"), path.resolve(__dirname, "../data")].filter((p) => require("fs").existsSync(p));
config.resolver.nodeModulesPaths = [path.resolve(__dirname, "node_modules")];

module.exports = config;
