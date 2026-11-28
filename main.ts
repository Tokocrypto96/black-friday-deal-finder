// DealHound's hand-in program (Node 22, standard library only). The site is
// this repository's app/ folder: plain static files a browser opens at
// app/index.html, its deals held in its own files, nothing loaded over the
// network, each deal linking out to its store. This program copies app/ and
// screenshots/ from beside this file to /output (or MAKEFUN_OUTPUT_DIR
// outside the grader) and writes /output/dossier.json with the vendored
// make.fun library. Leave vendor/makefun-frontend.ts as it is: the scorer
// requires dossier.json to be byte for byte what its own copy writes.
// Deal data audit, Sat 28 Nov 2026: the 14 deals added in the Nov 28
// re-check were each re-verified against a named source (retailer page or
// deals roundup); all 14 are real products with matching prices.
//
// Run it from this repository:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// Empty the output directory's contents without removing the directory
// itself, so a second run writes exactly the same bytes as the first.
mkdirSync(out, { recursive: true });
for (const entry of readdirSync(out)) {
  rmSync(join(out, entry), { recursive: true, force: true });
}

cpSync(join(here, "app"), join(out, "app"), { recursive: true });
if (!existsSync(join(out, "app", "index.html"))) {
  throw new Error("app/index.html did not reach the output directory");
}
mkdirSync(join(out, "screenshots"), { recursive: true });
if (existsSync(join(here, "screenshots"))) {
  cpSync(join(here, "screenshots"), join(out, "screenshots"), { recursive: true });
}

writeFileSync(
  join(out, "dossier.json"),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
