import { copyFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const docsDir = dirname(dirname(fileURLToPath(import.meta.url)));
const rootDir = dirname(docsDir);
const pubDir = join(docsDir, "public");

mkdirSync(join(pubDir, "assets"), { recursive: true });
copyFileSync(join(rootDir, "assets", "logo.svg"), join(pubDir, "assets", "logo.svg"));
copyFileSync(join(rootDir, "tokens.json"), join(pubDir, "tokens.json"));
copyFileSync(join(rootDir, "globals.css"), join(pubDir, "globals.css"));
console.log("Synced canonical brand assets into docs/public/");
