import { existsSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const project = fileURLToPath(new URL("../", import.meta.url));
const dist = join(project, "dist");
const web = existsSync(join(dist, "catalog.html")) ? dist : project;

await build({
  stdin: {
    contents: 'export { createElement, Fragment, useEffect, useLayoutEffect, useRef, useState } from "react";\nexport { createRoot } from "react-dom/client";',
    resolveDir: project,
  },
  bundle: true,
  format: "iife",
  globalName: "MicrophoneStoreReact",
  define: { "process.env.NODE_ENV": '"production"' },
  minify: true,
  target: "es2019",
  legalComments: "linked",
  outfile: join(web, "vendor/react/react-runtime.js"),
});

await build({
  absWorkingDir: web,
  entryPoints: {
    "catalog.bundle": "js/catalog.jsx",
    "favorites-page.bundle": "js/favorites-page.jsx",
    "compare-page.bundle": "js/compare-page.jsx",
    "cart-page.bundle": "js/cart-page.jsx",
    "theme-toggle.bundle": "js/theme-toggle.jsx",
    "order-history.bundle": "js/order-history.jsx",
  },
  bundle: true,
  format: "iife",
  jsx: "transform",
  target: "es2019",
  outdir: "js",
});
