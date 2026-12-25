const { join } = require("node:path");

const root = join(__dirname, "..");
/** Everything runs twice: as an iPhone and as an Android phone. */
const project = (os) => ({
  preset: `jest-expo/${os}`,
  rootDir: root,
  testMatch: ["<rootDir>/__tests__/**/*.test.tsx"],
  modulePaths: ["<rootDir>/gallery/node_modules"],
  setupFiles: [join(__dirname, "jest.setup.js"), join(__dirname, "node_modules/react-native-gesture-handler/jestSetup.js")],
  transform: { "\\.[jt]sx?$": ["babel-jest", { caller: { name: "metro", bundler: "metro", platform: os }, configFile: join(__dirname, "babel.config.js") }] },
  transformIgnorePatterns: ["node_modules/(?!((jest-)?react-native|@react-native|expo|@expo|@liteds)|tokens-react-native)"],
  moduleNameMapper: { "^@/lib/(.*)$": "<rootDir>/src/lib/$1", "^@/components/(ui|blocks)/(.*)$": "<rootDir>/src/$1/$2" },
});
module.exports = { projects: [project("ios"), project("android")] };
