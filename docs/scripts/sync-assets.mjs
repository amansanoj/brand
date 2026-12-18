import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const docsDir = dirname(dirname(fileURLToPath(import.meta.url)));
const rootDir = dirname(docsDir);
const pubDir = join(docsDir, "public");

mkdirSync(join(pubDir, "assets"), { recursive: true });
copyFileSync(join(rootDir, "assets", "logo.svg"), join(pubDir, "assets", "logo.svg"));
copyFileSync(join(rootDir, "tokens.json"), join(pubDir, "tokens.json"));
copyFileSync(join(rootDir, "globals.css"), join(pubDir, "globals.css"));

const tokens = JSON.parse(readFileSync(join(rootDir, "tokens.json"), "utf8"));
const logoSvg = readFileSync(join(rootDir, "assets", "logo.svg"), "utf8");
const lightPrimary = tokens.color.hex.light.base.primary; // #263450
const darkPrimary = tokens.color.hex.dark.base.primary; // #afbdd9

writeFileSync(
  join(pubDir, "assets", "favicon-light.svg"),
  logoSvg.replaceAll('fill="#263450"', `fill="${lightPrimary}"`),
);
writeFileSync(
  join(pubDir, "assets", "favicon-dark.svg"),
  logoSvg.replaceAll('fill="#263450"', `fill="${darkPrimary}"`),
);

console.log("Synced canonical brand assets and system-theme favicons into docs/public/");
