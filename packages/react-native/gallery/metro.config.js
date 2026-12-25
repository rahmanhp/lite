const { join } = require("node:path");
const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);
// The source of the package and of the tokens lives outside this app, and finds everything it imports here.
const here = join(__dirname, "node_modules");
config.watchFolders = [join(__dirname, "../src"), join(__dirname, "../../tokens-react-native")];
config.resolver.nodeModulesPaths = [here];
const src = join(__dirname, "../src");
const ALIASES = { "@/lib/": "lib", "@/components/ui/": "ui", "@/components/blocks/": "blocks" };
config.resolver.resolveRequest = (context, name, platform) => {
  const alias = Object.keys(ALIASES).find((start) => name.startsWith(start));
  return context.resolveRequest(context, alias ? join(src, ALIASES[alias], name.slice(alias.length)) : name, platform);
};
module.exports = config;
