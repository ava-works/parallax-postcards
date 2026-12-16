// Parallax Postcards — hand-in program.
// Copies game/ and screenshots/ from this repository into the output
// directory and writes dossier.json with the kit's own library, byte
// for byte the way the gate rebuilds it. The output directory itself
// is never removed: on the grader it is a mount point.
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
};

function clearContents(dir: string): void {
  for (const entry of readdirSync(dir)) {
    rmSync(join(dir, entry), { recursive: true, force: true });
  }
}

function copyTree(name: string): void {
  const from = join(repoRoot, name);
  const to = join(outputDir, name);
  if (!existsSync(from)) {
    throw new Error("missing " + name + "/ in repository");
  }
  cpSync(from, to, { recursive: true });
}

mkdirSync(outputDir, { recursive: true });
clearContents(outputDir);
copyTree("game");
copyTree("screenshots");
const dossier = buildDossier(outputDir, DOSSIER_CAPS);
writeFileSync(join(outputDir, "dossier.json"), dossier);
console.log("Parallax Postcards handed in: game/, screenshots/, dossier.json (" +
  dossier.length + " bytes)");
