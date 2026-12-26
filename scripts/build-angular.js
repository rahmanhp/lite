/**
 * Compiles packages/angular/src with ngc: for the npm package (`partial`, which every Angular version from this one on can
 * link) and for the tests (`full`, ready to run). The aliases become relative paths, because they mean nothing elsewhere.
 */
const {
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} = require("node:fs");
const { dirname, join, relative } = require("node:path");
const { execFileSync } = require("node:child_process");

const ROOT = join(__dirname, "..");
const PACKAGE = join(ROOT, "packages/angular");
const PLACES = {
  "@/lib/": "lib/",
  "@/components/ui/": "ui/",
  "@/components/blocks/": "blocks/",
};

/** `folders` of `src` compiled into `dist`; `index` adds one file that exports all components. */
function compileAngular({ dist, stage, folders, mode, index = false }) {
  rmSync(stage, { recursive: true, force: true });
  const put = (file, text) => {
    mkdirSync(dirname(join(stage, file)), { recursive: true });
    writeFileSync(join(stage, file), text);
  };
  for (const folder of folders)
    for (const name of readdirSync(join(PACKAGE, "src", folder))) {
      const text = readFileSync(
        join(PACKAGE, "src", folder, name),
        "utf8",
      ).replace(
        /(from ")((?:@|\.\.?)\/[^"]+)(")/g,
        (_, before, path, after) => {
          const alias = Object.keys(PLACES).find((one) => path.startsWith(one));
          const target = alias
            ? PLACES[alias] + path.slice(alias.length)
            : join(folder, path);
          const short = relative(folder, target).replaceAll("\\", "/");
          return `${before}${short.startsWith(".") ? "" : "./"}${short}.js${after}`;
        },
      );
      put(`${folder}/${name}`, text);
    }
  if (index) {
    const names = readdirSync(join(stage, "ui")).map((name) =>
      name.replace(/\.ts$/, ""),
    );
    const lib = ["cn", "render", "icon", "overlay"];
    put(
      "index.ts",
      [
        ...names.sort().map((name) => `export * from "./ui/${name}.js";`),
        ...lib.map((name) => `export * from "./lib/${name}.js";`),
        "",
      ].join("\n"),
    );
  }
  const config = JSON.parse(
    readFileSync(join(PACKAGE, "tsconfig.json"), "utf8"),
  );
  Object.assign(config.compilerOptions, {
    noEmit: false,
    declaration: index,
    outDir: dist,
    rootDir: stage,
    paths: {},
  });
  config.angularCompilerOptions.compilationMode = mode;
  put("tsconfig.json", JSON.stringify({ ...config, include: ["**/*.ts"] }));
  execFileSync(
    process.execPath,
    [
      join(ROOT, "node_modules/@angular/compiler-cli/bundles/src/bin/ngc.js"),
      "-p",
      join(stage, "tsconfig.json"),
    ],
    { stdio: "inherit" },
  );
}

module.exports = { compileAngular };
