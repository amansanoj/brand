import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { inflateSync } from "node:zlib";

const docsDir = dirname(dirname(fileURLToPath(import.meta.url)));
const rootDir = dirname(docsDir);
const distDir = join(docsDir, "dist");
const contentDir = join(docsDir, "content/docs");
const canonicalTokens = JSON.parse(readFileSync(join(rootDir, "tokens.json"), "utf8"));

const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

function hexToRgb(hex) {
  const h = hex.replace("#", "");
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}

function paeth(a, b, c) {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  if (pb <= pc) return b;
  return c;
}

function decodePng(buf) {
  if (!buf.subarray(0, 8).equals(PNG_MAGIC)) {
    throw new Error("Invalid PNG magic bytes");
  }
  let offset = 8;
  let width = 0;
  let height = 0;
  let bitDepth = 0;
  let colorType = 0;
  const idatChunks = [];
  while (offset < buf.length) {
    const len = buf.readUInt32BE(offset);
    const type = buf.subarray(offset + 4, offset + 8).toString("ascii");
    const data = buf.subarray(offset + 8, offset + 8 + len);
    if (type === "IHDR") {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      bitDepth = data[8];
      colorType = data[9];
    } else if (type === "IDAT") {
      idatChunks.push(data);
    } else if (type === "IEND") {
      break;
    }
    offset += 12 + len;
  }
  if (bitDepth !== 8 || (colorType !== 6 && colorType !== 2)) {
    throw new Error(`Unsupported PNG format: bitDepth=${bitDepth}, colorType=${colorType}`);
  }
  const bpp = colorType === 6 ? 4 : 3;
  const stride = width * bpp;
  const raw = inflateSync(Buffer.concat(idatChunks));
  const pixels = Buffer.alloc(height * stride);
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)];
    const rowStart = y * (stride + 1) + 1;
    const outStart = y * stride;
    for (let x = 0; x < stride; x++) {
      const val = raw[rowStart + x];
      const left = x >= bpp ? pixels[outStart + x - bpp] : 0;
      const up = y > 0 ? pixels[outStart - stride + x] : 0;
      const upLeft = y > 0 && x >= bpp ? pixels[outStart - stride + x - bpp] : 0;
      let recon = val;
      if (filter === 1) recon = (val + left) & 0xff;
      else if (filter === 2) recon = (val + up) & 0xff;
      else if (filter === 3) recon = (val + ((left + up) >> 1)) & 0xff;
      else if (filter === 4) recon = (val + paeth(left, up, upLeft)) & 0xff;
      pixels[outStart + x] = recon;
    }
  }
  return {
    width,
    height,
    rgb(x, y) {
      const i = (y * width + x) * bpp;
      return [pixels[i], pixels[i + 1], pixels[i + 2]];
    },
  };
}

function colorClose(a, b, tol = 2) {
  return Math.abs(a[0] - b[0]) <= tol && Math.abs(a[1] - b[1]) <= tol && Math.abs(a[2] - b[2]) <= tol;
}

const OG_COLORS = {
  bg: hexToRgb(canonicalTokens.color.hex.dark.base.background),
  fg: hexToRgb(canonicalTokens.color.hex.dark.base.text),
  pBase: hexToRgb(canonicalTokens.color.hex.light.base.primary),
  pDark: hexToRgb(canonicalTokens.color.hex.dark.base.primary),
  gold: hexToRgb(canonicalTokens.color.hex.dark.base.secondary),
};

function verifyCoverPng(filePath, label, expectedWidth, expectedHeight, maxBytes) {
  const buf = readFileSync(filePath);
  if (buf.length < 1000) {
    throw new Error(`Invalid or empty PNG artifact: ${label} (${buf.length} bytes)`);
  }
  if (maxBytes && buf.length >= maxBytes) {
    throw new Error(`PNG exceeds ${maxBytes} bytes: ${label} (${buf.length} bytes)`);
  }
  const img = decodePng(buf);
  if (img.width !== expectedWidth || img.height !== expectedHeight) {
    throw new Error(
      `Unexpected PNG dimensions for ${label}: ${img.width}x${img.height} (expected ${expectedWidth}x${expectedHeight})`,
    );
  }
  const editorialWidth = Math.round(expectedWidth * (5 / 8));
  const rowH = expectedHeight / 3;
  const artW = expectedWidth - editorialWidth;
  const checks = [
    ["top-row primary", editorialWidth + Math.round(artW * 0.5), Math.round(rowH * 0.5), OG_COLORS.pBase],
    ["middle-left bg", editorialWidth + Math.round(artW * 0.25), Math.round(rowH * 1.5), OG_COLORS.bg],
    ["middle-right fg", editorialWidth + Math.round(artW * 0.75), Math.round(rowH * 1.5), OG_COLORS.fg],
    ["bottom-left primary", editorialWidth + Math.round(artW * 0.3), Math.round(rowH * 2.5), OG_COLORS.pDark],
    ["bottom-right secondary", editorialWidth + Math.round(artW * 0.8), Math.round(rowH * 2.5), OG_COLORS.gold],
  ];
  for (const [region, x, y, expected] of checks) {
    const actual = img.rgb(x, y);
    if (!colorClose(actual, expected)) {
      throw new Error(
        `Artwork color mismatch in ${label} (${region}): got rgb(${actual.join(",")}), expected rgb(${expected.join(",")})`,
      );
    }
  }
  let navyPx = 0;
  let lightBluePx = 0;
  let secondaryPx = 0;
  let neutralDarkPx = 0;
  let neutralLightPx = 0;
  for (let y = 0; y < img.height; y++) {
    for (let x = editorialWidth; x < img.width; x++) {
      const c = img.rgb(x, y);
      if (colorClose(c, OG_COLORS.pBase, 4)) navyPx++;
      else if (colorClose(c, OG_COLORS.pDark, 4)) lightBluePx++;
      else if (colorClose(c, OG_COLORS.gold, 4)) secondaryPx++;
      else if (colorClose(c, OG_COLORS.bg, 4)) neutralDarkPx++;
      else if (colorClose(c, OG_COLORS.fg, 4)) neutralLightPx++;
    }
  }
  const chromaticTotal = navyPx + lightBluePx + secondaryPx;
  const primaryShare = (navyPx + lightBluePx) / chromaticTotal;
  const navyShare = navyPx / chromaticTotal;
  const lightBlueShare = lightBluePx / chromaticTotal;
  const neutralTotal = neutralDarkPx + neutralLightPx;
  const chromaticToNeutral = chromaticTotal / neutralTotal;
  if (Math.abs(primaryShare - 0.8) > 0.005) {
    throw new Error(
      `Chromatic 80:20 ratio drift in ${label}: primary=${(primaryShare * 100).toFixed(2)}%`,
    );
  }
  if (Math.abs(navyShare - 0.5) > 0.008 || Math.abs(lightBlueShare - 0.3) > 0.008) {
    throw new Error(
      `Chromatic 5:3:2 ratio drift in ${label}: navy=${(navyShare * 100).toFixed(2)}%, lightBlue=${(lightBlueShare * 100).toFixed(2)}%`,
    );
  }
  if (Math.abs(chromaticToNeutral - 2) > 0.05) {
    throw new Error(
      `Chromatic:neutral 2:1 ratio drift in ${label}: got ${chromaticToNeutral.toFixed(3)}`,
    );
  }
  // The canonical OG canvas has integral boundaries: its area ratios must be exact.
  // Shorter banners and the GitHub card retain the existing rasterization tolerance.
  if (expectedHeight % 3 === 0 && artW % 10 === 0) {
    const rowArea = artW * rowH;
    if (navyPx !== rowArea || lightBluePx !== rowArea * 0.6 || secondaryPx !== rowArea * 0.4 ||
        neutralDarkPx !== rowArea / 2 || neutralLightPx !== rowArea / 2) {
      throw new Error(`Non-exact canonical graphic geometry in ${label}`);
    }
  }
  // Verify deterministic non-visible PNG tEXt construction metadata, placement before IDAT, and CRC-32
  const textEntries = [];
  let seenIdat = false;
  let chunkOffset = 8;
  const crcTable = (() => {
    const t = new Uint32Array(256);
    for (let i = 0; i < 256; i++) {
      let c = i;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      t[i] = c >>> 0;
    }
    return t;
  })();
  const calcCrc = (data) => {
    let c = 0xffffffff;
    for (let i = 0; i < data.length; i++) c = crcTable[(c ^ data[i]) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  };
  while (chunkOffset + 12 <= buf.length) {
    const len = buf.readUInt32BE(chunkOffset);
    const typeBuf = buf.subarray(chunkOffset + 4, chunkOffset + 8);
    const type = typeBuf.toString("ascii");
    const payload = buf.subarray(chunkOffset + 8, chunkOffset + 8 + len);
    const storedCrc = buf.readUInt32BE(chunkOffset + 8 + len);
    const computedCrc = calcCrc(buf.subarray(chunkOffset + 4, chunkOffset + 8 + len));
    if (storedCrc !== computedCrc) {
      throw new Error(`PNG CRC-32 mismatch in ${label} chunk ${type} at offset ${chunkOffset}`);
    }
    if (type === "IDAT") seenIdat = true;
    if (type === "tEXt") {
      if (seenIdat) {
        throw new Error(`tEXt chunk appears after IDAT in ${label} (offset ${chunkOffset})`);
      }
      const nul = payload.indexOf(0);
      if (nul === -1) throw new Error(`Malformed tEXt chunk in ${label}`);
      textEntries.push([
        payload.subarray(0, nul).toString("latin1"),
        payload.subarray(nul + 1).toString("latin1"),
      ]);
    }
    if (type === "IEND") break;
    chunkOffset += 12 + len;
  }
  const softwareEntries = textEntries.filter(([k]) => k === "Software");
  const descEntries = textEntries.filter(([k]) => k === "Description");
  if (softwareEntries.length !== 1 || descEntries.length !== 1) {
    throw new Error(
      `Expected exactly 1 Software and 1 Description tEXt chunk in ${label}, got ${softwareEntries.length} and ${descEntries.length}`,
    );
  }
  if (softwareEntries[0][1] !== "@amansanoj/brand") {
    throw new Error(`Unexpected tEXt Software value in ${label}: ${softwareEntries[0][1]}`);
  }
  const parsedSpec = JSON.parse(descEntries[0][1]);
  if ("schemaVersion" in parsedSpec || "generatorVersion" in parsedSpec || "packageVersion" in parsedSpec) {
    throw new Error(`Unexpected version fields in tEXt metadata for ${label}`);
  }
  if (parsedSpec.canvas?.[0] !== expectedWidth || parsedSpec.canvas?.[1] !== expectedHeight) {
    throw new Error(`Metadata canvas mismatch in ${label}`);
  }
  if (parsedSpec.artwork?.rectangles?.length !== 5) {
    throw new Error(`Expected 5 artwork rectangles in ${label}`);
  }
  const rectAreaSum = parsedSpec.artwork.rectangles.reduce((s, r) => s + r.area, 0);
  if (Math.abs(rectAreaSum - parsedSpec.regions.graphic.area) > 0.1) {
    throw new Error(`Artwork rectangle area sum mismatch in ${label}: ${rectAreaSum} vs ${parsedSpec.regions.graphic.area}`);
  }
  if (parsedSpec.ratios?.contentToGraphic !== "5:3" || parsedSpec.ratios?.chromaticDistribution !== "5:3:2") {
    throw new Error(`Unexpected tEXt construction spec in ${label}`);
  }
  if (parsedSpec.colorsOklch?.lightPrimary !== canonicalTokens.color.light.base.primary ||
      parsedSpec.colors?.lightPrimary?.hex !== canonicalTokens.color.hex.light.base.primary) {
    throw new Error(`Canonical color mismatch in tEXt metadata for ${label}`);
  }
  if (!parsedSpec.principles?.contentToGraphic || !parsedSpec.safeArea || !parsedSpec.text?.title) {
    throw new Error(`Missing required schema sections in ${label}`);
  }
  const expectedPaddingY = expectedHeight === 400 ? 48 : 64;
  const expectedBottomY = expectedHeight - expectedPaddingY;
  const bottomBlock = parsedSpec.text.url ?? parsedSpec.text.description;
  const actualBottomY = bottomBlock
    ? bottomBlock.y + bottomBlock.blockHeight
    : parsedSpec.text.title.bottomAnchorY;
  if (parsedSpec.text.title.availableWidth !== editorialWidth - 128 ||
      Math.abs(actualBottomY - expectedBottomY) > 0.5) {
    throw new Error(`Text anchor mismatch in ${label}: got ${actualBottomY}, expected ${expectedBottomY}`);
  }
  if (parsedSpec.lockup?.packageName !== null) {
    throw new Error(`Expected monogram-only lockup (packageName: null) in ${label}`);
  }
  if (!parsedSpec.text.description?.lines?.length) {
    throw new Error(`Missing page description in OG image metadata for ${label}`);
  }
  if (parsedSpec.text.description.truncated) {
    throw new Error(`OG description unexpectedly truncated in ${label}: ${parsedSpec.text.description.lines.join(" ")}`);
  }
  if (parsedSpec.text.url?.lines?.[0] !== "brand.amansanoj.com") {
    throw new Error(`Expected brand.amansanoj.com URL in ${label}, got ${parsedSpec.text.url?.lines?.[0]}`);
  }
  const layout = parsedSpec.typography;
  if (![1, 2].includes(layout?.titleLineCount) ||
      layout.titleLineWidths?.length !== layout.titleLineCount ||
      layout.titleLineWidths.some(w => !Number.isFinite(w) || w <= 0 || w > editorialWidth - 128 - 4)) {
    throw new Error(`Invalid measured title layout in ${label}`);
  }
  // The 64px frame (48px vertical in the short banner) allows up to one 8px
  // grid unit of optical glyph overhang. Verify the complete perimeter, not just a scanline.
  const minX = 56;
  const minY = (expectedHeight === 400 ? 48 : 64) - 8;
  for (let y = 0; y < expectedHeight; y++) {
    for (let x = 0; x < editorialWidth; x++) {
      if (x >= minX && x < editorialWidth - minX && y >= minY && y < expectedHeight - minY) continue;
      if (!colorClose(img.rgb(x, y), OG_COLORS.bg)) {
        throw new Error(`Editorial safe-margin overflow in ${label} at (${x}, ${y})`);
      }
    }
  }
}

function discoverMdxSlugs(dir, base = dir) {
  const slugs = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      slugs.push(...discoverMdxSlugs(full, base));
    } else if (entry.endsWith(".mdx")) {
      const rel = relative(base, full).replace(/\\/g, "/").replace(/\.mdx$/, "");
      slugs.push(rel === "index" ? "" : rel.replace(/\/index$/, ""));
    }
  }
  return slugs.sort();
}

const mdxSlugs = discoverMdxSlugs(contentDir);
const requiredFiles = [
  // Dynamically discovered HTML, Markdown, and OG PNGs for every MDX page
  ...mdxSlugs.flatMap((slug) =>
    slug === ""
      ? ["index.html", "index.md", "og.png"]
      : [`${slug}/index.html`, `${slug}.md`, `og/${slug}.png`],
  ),
  "404.html",
  // Legacy redirects
  "foundations/layout/index.html",
  "foundations/elevation-motion/index.html",
  "resources/components/index.html",
  "resources/accessibility/index.html",
  "resources/tokens/index.html",
  // Search, LLMs, SEO, Assets, App icons
  "api/search.json",
  "apple-touch-icon.png",
  "manifest.webmanifest",
  ...["brand", "asset-studio", "portfolio", "design-notes"].flatMap((slug) =>
    ["dark", "light"].flatMap((theme) => [
      `icons/${slug}-${theme}.svg`,
      `icons/${slug}-${theme}-1024.png`,
      `icons/${slug}-${theme}-512.png`,
      `icons/${slug}-${theme}-192.png`,
      `icons/${slug}-${theme}-180.png`,
      `icons/${slug}-${theme}-maskable-512.png`,
    ]),
  ),
  "llms.txt",
  "llms-full.txt",
  "getting-started/llms-full.txt",
  "integrations/llms-full.txt",
  "foundations/llms-full.txt",
  "identity/llms-full.txt",
  "patterns/llms-full.txt",
  "guidelines/llms-full.txt",
  "engineering/llms-full.txt",
  "agents/llms-full.txt",
  "reference/llms-full.txt",
  "CNAME",
  "sitemap-index.xml",
  "robots.txt",
  "tokens.json",
  "globals.css",
  "assets/logo.svg",
  "assets/favicon-light.svg",
  "assets/favicon-dark.svg",
];

for (const rel of requiredFiles) {
  const full = join(distDir, rel);
  if (!existsSync(full)) {
    throw new Error(`Missing built documentation file: ${rel}`);
  }
  if (rel.startsWith("og/") && rel.endsWith(".png")) {
    verifyCoverPng(full, rel, 1200, 630);
  } else if (rel === "apple-touch-icon.png") {
    const img = decodePng(readFileSync(full));
    if (img.width !== 180 || img.height !== 180) {
      throw new Error(`Unexpected apple-touch-icon.png dimensions: ${img.width}x${img.height}`);
    }
  } else if (rel.startsWith("icons/") && rel.endsWith(".png")) {
    const m = rel.match(/-(\d+)\.png$/);
    const expected = Number(m?.[1]);
    const img = decodePng(readFileSync(full));
    if (img.width !== expected || img.height !== expected) {
      throw new Error(`Unexpected app icon dimensions for ${rel}: ${img.width}x${img.height} (expected ${expected}x${expected})`);
    }
  }
}

// Verify repository OG image (served at /og.png)
const repoOgPath = join(distDir, "og.png");
if (!existsSync(repoOgPath)) {
  throw new Error("Missing repository OG image: og.png");
}
const repoOgBuf = readFileSync(repoOgPath);
const pngSig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
if (!repoOgBuf.subarray(0, 8).equals(pngSig)) {
  throw new Error("Invalid PNG signature in og.png");
}
const repoOgWidth = repoOgBuf.readUInt32BE(16);
const repoOgHeight = repoOgBuf.readUInt32BE(20);
if (repoOgWidth !== 1200 || repoOgHeight !== 630 || repoOgBuf.length > 1_000_000) {
  throw new Error(`Unexpected og.png dimensions/size: ${repoOgWidth}x${repoOgHeight} (${repoOgBuf.length} bytes)`);
}

const searchRaw = readFileSync(join(distDir, "api/search.json"), "utf8");
const searchJson = JSON.parse(searchRaw);
if (!searchJson || typeof searchJson !== "object") {
  throw new Error("Invalid api/search.json output");
}
if (!searchRaw.includes("/foundations/colors")) {
  throw new Error("api/search.json missing /foundations/colors route");
}

const llmsFull = readFileSync(join(distDir, "llms-full.txt"), "utf8");
for (const rawTag of [
  "<ColorPalette",
  "<TokenExplorer",
  "<TypographyPlayground",
  "<ContrastChecker",
  "<CopyAgentInstructions",
]) {
  if (llmsFull.includes(rawTag)) {
    throw new Error(`Unexpanded JSX tag ${rawTag} found in llms-full.txt`);
  }
}

const retiredHexPattern = /#(652023|8b2c30|8f5d14|be3d43)\b/i;
if (retiredHexPattern.test(llmsFull)) {
  throw new Error("Retired v3 hex literal found in llms-full.txt");
}

// Technical SEO verification across all 34 production HTML routes
const seenTitles = new Set();
const seenDescs = new Set();
const sitemapXml = readFileSync(join(distDir, "sitemap-0.xml"), "utf8");

function getMeta(html, attr, key) {
  const re = new RegExp(`<meta\\s+${attr}="${key}"\\s+content="([^"]*)"`, "i");
  const m = html.match(re);
  if (m) return m[1];
  const reRev = new RegExp(`<meta\\s+content="([^"]*)"\\s+${attr}="${key}"`, "i");
  return html.match(reRev)?.[1];
}

function getLink(html, rel, type) {
  const typeClause = type ? `(?=[^>]*type="${type}")` : "";
  const re = new RegExp(`<link\\s+${typeClause}[^>]*rel="${rel}"[^>]*href="([^"]*)"`, "i");
  const m = html.match(re);
  if (m) return m[1];
  const reRev = new RegExp(`<link\\s+${typeClause}[^>]*href="([^"]*)"[^>]*rel="${rel}"`, "i");
  return html.match(reRev)?.[1];
}

for (const slug of mdxSlugs) {
  const htmlRel = slug === "" ? "index.html" : `${slug}/index.html`;
  const html = readFileSync(join(distDir, htmlRel), "utf8");
  const expectedCanonical = `https://brand.amansanoj.com/${slug === "" ? "" : `${slug}/`}`;

  const title = html.match(/<title>([^<]*)<\/title>/i)?.[1]?.trim();
  const desc = getMeta(html, "name", "description")?.trim();
  const robots = getMeta(html, "name", "robots");
  const canonical = getLink(html, "canonical");
  const llmsAlt = getLink(html, "alternate", "text/plain");
  const mdAlt = getLink(html, "alternate", "text/markdown");

  const ogType = getMeta(html, "property", "og:type");
  const ogSite = getMeta(html, "property", "og:site_name");
  const ogTitle = getMeta(html, "property", "og:title");
  const ogDesc = getMeta(html, "property", "og:description");
  const ogUrl = getMeta(html, "property", "og:url");
  const ogImage = getMeta(html, "property", "og:image");
  const ogImageAlt = getMeta(html, "property", "og:image:alt");
  const twCard = getMeta(html, "name", "twitter:card");
  const twTitle = getMeta(html, "name", "twitter:title");
  const twDesc = getMeta(html, "name", "twitter:description");
  const twImage = getMeta(html, "name", "twitter:image");
  const twImageAlt = getMeta(html, "name", "twitter:image:alt");

  if (!title) throw new Error(`Missing <title> in ${htmlRel}`);
  if (!desc) throw new Error(`Missing meta description in ${htmlRel}`);
  if (seenTitles.has(title)) throw new Error(`Duplicate <title> "${title}" in ${htmlRel}`);
  if (seenDescs.has(desc)) throw new Error(`Duplicate meta description in ${htmlRel}`);
  seenTitles.add(title);
  seenDescs.add(desc);

  if (robots !== "index, follow") throw new Error(`Unexpected robots meta "${robots}" in ${htmlRel}`);
  if (canonical !== expectedCanonical) {
    throw new Error(`Canonical mismatch in ${htmlRel}: got "${canonical}", expected "${expectedCanonical}"`);
  }
  if (ogUrl !== canonical) throw new Error(`og:url != canonical in ${htmlRel}`);
  if (ogSite !== "@amansanoj/brand") throw new Error(`Unexpected og:site_name "${ogSite}" in ${htmlRel}`);
  if (!ogType || !ogTitle || !ogDesc || !ogImage || !ogImageAlt) {
    throw new Error(`Incomplete Open Graph metadata in ${htmlRel}`);
  }
  if (ogDesc !== desc || twDesc !== desc) {
    throw new Error(`Description mismatch (meta/og/twitter) in ${htmlRel}`);
  }
  const expectedOgImage =
    slug === ""
      ? "https://brand.amansanoj.com/og.png"
      : `https://brand.amansanoj.com/og/${slug}.png`;
  if (ogImage !== expectedOgImage) {
    throw new Error(`og:image mismatch in ${htmlRel}: got "${ogImage}", expected "${expectedOgImage}"`);
  }
  if (twImage !== expectedOgImage) {
    throw new Error(`twitter:image mismatch in ${htmlRel}: got "${twImage}", expected "${expectedOgImage}"`);
  }
  if (twCard !== "summary_large_image" || !twTitle || !twDesc || !twImageAlt) {
    throw new Error(`Incomplete Twitter Card metadata in ${htmlRel}`);
  }
  if (!llmsAlt || !llmsAlt.endsWith("/llms.txt")) {
    throw new Error(`Missing LLMs index alternate link in ${htmlRel}`);
  }
  if (!html.includes('rel="apple-touch-icon"') || !html.includes('href="/apple-touch-icon.png"')) {
    throw new Error(`Missing apple-touch-icon link in ${htmlRel}`);
  }
  if (!html.includes('rel="manifest"') || !html.includes('href="/manifest.webmanifest"')) {
    throw new Error(`Missing manifest link in ${htmlRel}`);
  }
  if (!mdAlt || !mdAlt.endsWith(".md")) {
    throw new Error(`Missing Markdown alternate link in ${htmlRel}`);
  }
  if (!sitemapXml.includes(`<loc>${expectedCanonical}</loc>`)) {
    throw new Error(`Canonical URL missing from sitemap-0.xml: ${expectedCanonical}`);
  }

  const ldMatch = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/i);
  if (!ldMatch) throw new Error(`Missing JSON-LD structured data in ${htmlRel}`);
  const ld = JSON.parse(ldMatch[1]);
  if (ld["@context"] !== "https://schema.org" || !Array.isArray(ld["@graph"]) || ld["@graph"].length < 2) {
    throw new Error(`Invalid JSON-LD @graph in ${htmlRel}`);
  }
  if (ld["@graph"][0]?.name !== "Aman Sanoj Brand" || ld["@graph"][0]?.alternateName !== "@amansanoj/brand") {
    throw new Error(`Unexpected JSON-LD WebSite name/alternateName in ${htmlRel}`);
  }

  if (slug === "") {
    if (title !== "Overview | Aman Sanoj Brand") {
      throw new Error(`Unexpected homepage <title>: ${title}`);
    }
    if (ogTitle !== "Overview") {
      throw new Error(`Unexpected homepage og:title: ${ogTitle}`);
    }
    if (twTitle !== "Overview") {
      throw new Error(`Unexpected homepage twitter:title: ${twTitle}`);
    }
    if (ogImageAlt !== "Brand, @amansanoj/brand" || twImageAlt !== ogImageAlt) {
      throw new Error("Homepage image alt must describe the Brand artwork");
    }
    if (ogSite !== "@amansanoj/brand") {
      throw new Error(`Unexpected homepage og:site_name: ${ogSite}`);
    }
    if (desc !== "Design tokens, visual identity, interface patterns and engineering standards for Aman Sanoj&#39;s digital products." &&
        desc !== "Design tokens, visual identity, interface patterns and engineering standards for Aman Sanoj's digital products.") {
      throw new Error(`Unexpected homepage description: ${desc}`);
    }
  }
}

// An error document is a recovery surface, not an indexable docs page.
const notFound = readFileSync(join(distDir, "404.html"), "utf8");
if (getMeta(notFound, "name", "robots") !== "noindex, follow") {
  throw new Error("404.html missing noindex, follow");
}
if (getLink(notFound, "canonical") || getMeta(notFound, "property", "og:title") ||
    getLink(notFound, "alternate", "text/markdown")) {
  throw new Error("404.html must not advertise indexable documentation metadata");
}
if (getMeta(notFound, "property", "og:image") !== "https://brand.amansanoj.com/og.png" ||
    getMeta(notFound, "name", "twitter:image") !== "https://brand.amansanoj.com/og.png") {
  throw new Error("404.html must serve https://brand.amansanoj.com/og.png as og:image/twitter:image");
}
if (!notFound.includes("Page not found") || !notFound.includes("Back to overview") ||
    !notFound.includes("Search documentation") || !notFound.includes('href="/"') ||
    !notFound.includes('href="/globals.css"')) {
  throw new Error("404.html missing branded recovery controls or styling");
}
if (existsSync(join(distDir, "llms.mdx"))) {
  throw new Error("Retired /llms.mdx/ directory must not exist in docs/dist");
}

// Guard against retired OG Studio / og.amansanoj.com / repo-og-generator references
const retiredPattern = /og\.amansanoj\.com|\bog[-_ ]studio\b|repo[-_ ]og/i;
if (existsSync(join(distDir, "icons"))) {
  for (const file of readdirSync(join(distDir, "icons"))) {
    if (retiredPattern.test(file)) {
      throw new Error(`Retired icon filename found in docs/dist/icons: ${file}`);
    }
  }
}
for (const rel of ["llms.txt", "llms-full.txt", "api/search.json", "404.html", "index.html", "identity/application-icons/index.html", "identity/application-icons.md", "guidelines/documentation-design/index.html", "guidelines/documentation-design.md"]) {
  const full = join(distDir, rel);
  if (existsSync(full) && retiredPattern.test(readFileSync(full, "utf8"))) {
    throw new Error(`Retired identifier leaked into docs/dist/${rel}`);
  }
}

if (/\/404(?:\.html|\/)?<\/loc>/.test(sitemapXml) ||
    /"(?:https:\/\/brand\.amansanoj\.com)?\/404(?:\.html|\/)?"/.test(searchRaw) ||
    /https:\/\/brand\.amansanoj\.com\/404(?:\.html|\/)?(?:\s|\)|$)/.test(llmsFull) ||
    existsSync(join(distDir, "og/404.png")) || existsSync(join(distDir, "404.md"))) {
  throw new Error("404 leaked into indexable documentation artifacts");
}

for (const redirectRel of [
  "foundations/layout/index.html",
  "foundations/elevation-motion/index.html",
  "resources/components/index.html",
  "resources/accessibility/index.html",
  "resources/tokens/index.html",
]) {
  const html = readFileSync(join(distDir, redirectRel), "utf8");
  if (!html.includes('content="noindex"')) {
    throw new Error(`Redirect missing noindex: ${redirectRel}`);
  }
}

console.log(
  `Verified ${requiredFiles.length} built documentation artifacts (${mdxSlugs.length} MDX pages, ${mdxSlugs.length} OG PNGs, SEO/OG/JSON-LD/sitemap) in docs/dist.`,
);
