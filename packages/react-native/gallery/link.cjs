// The package next door has no node_modules of its own: its source finds React Native and the rest here.
const { existsSync, lstatSync, symlinkSync } = require("node:fs");
const { join } = require("node:path");

const link = join(__dirname, "../node_modules");
if (!lstatSync(link, { throwIfNoEntry: false }) && existsSync(join(__dirname, "node_modules"))) symlinkSync("gallery/node_modules", link, "junction");
