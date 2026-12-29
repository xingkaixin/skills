import { cp, mkdir, rm, writeFile } from "node:fs/promises";

const outputRoot = new URL("./.cloudflare/output/", import.meta.url);
const output = new URL("v1/", outputRoot);
const worker = new URL("workers/default/", output);
await rm(outputRoot, { recursive: true, force: true });
await mkdir(new URL("bundle/", worker), { recursive: true });
await cp(new URL("./dist/", import.meta.url), new URL("assets/", worker), { recursive: true });
await cp(new URL("./worker.js", import.meta.url), new URL("bundle/worker.js", worker));
await writeFile(new URL("config.json", output), JSON.stringify({
  buildContext: { isPreview: false },
}, null, 2));
await writeFile(new URL("worker.config.json", worker), JSON.stringify({
  name: "skills",
  compatibilityDate: "2026-07-29",
  workersDev: false,
  previewUrls: false,
  domains: ["skills.xingkaixin.me"],
  assets: {
    htmlHandling: "drop-trailing-slash",
    notFoundHandling: "404-page",
    runWorkerFirst: [
      "/",
      "/skills/*",
      "/categories/*",
      "/zh",
      "/zh/skills/*",
      "/zh/categories/*",
      "/ja",
      "/ja/skills/*",
      "/ja/categories/*",
      "/.well-known/api-catalog",
    ],
  },
  env: { ASSETS: { type: "assets" }, VERSION: { type: "version-metadata" } },
  manifest: {
    type: "complete",
    mainModule: "worker.js",
    modules: { "worker.js": { type: "esm" } },
  },
}, null, 2));
