// Hand-in program for "Japan in Figures", a national statistics explorer.
//
// The grader runs this file twice with Node. Each run:
//   1. copies the finished static site from app/ into the output folder,
//   2. copies the screenshots from screenshots/ into the output folder,
//   3. measures both and writes dossier.json next to them.
// Outside the grader, MAKEFUN_OUTPUT_DIR names the output folder; inside it,
// the folder is /output. The copies are plain file copies, so both runs
// produce byte-identical output.

import { cpSync, rmSync, mkdirSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const root = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// Start from an empty output folder so stale files can never leak in.
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

cpSync(join(root, "app"), join(out, "app"), { recursive: true });
cpSync(join(root, "screenshots"), join(out, "screenshots"), { recursive: true });

const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(out, "dossier.json"), dossier);
