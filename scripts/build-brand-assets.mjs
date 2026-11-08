import fs from "fs";
import path from "path";
import sharp from "sharp";

const ROOT = process.cwd();

// Canonical colors from Shikaly logo sheet
const FOREST_GREEN = "#0B3E26";
const ORANGE = "#F4511E";
const KENTE_GOLD = "#F2B632";
const CREAM = "#FAF7F2";

/**
 * 1. Cowrie Shell Vector with Kente Aperture
 * viewBox: 0 0 100 120
 */
export function getCowrieShellSvg(options = {}) {
  const {
    shellColor = FOREST_GREEN,
    teethColor = CREAM,
    width = 100,
    height = 120,
    showKente = true,
  } = options;

  return `<svg width="${width}" height="${height}" viewBox="0 0 100 120" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <!-- Detailed Woven Ghanaian Kente Cloth Motif -->
    <pattern id="cowrieKente" width="24" height="36" patternUnits="userSpaceOnUse">
      <!-- Section 1: Kente Gold with Orange & Green Reeds -->
      <rect x="0" y="0" width="24" height="12" fill="${KENTE_GOLD}" />
      <rect x="3" y="2" width="3" height="8" fill="${ORANGE}" />
      <rect x="8.5" y="2" width="3" height="8" fill="${FOREST_GREEN}" />
      <rect x="14" y="2" width="3" height="8" fill="${ORANGE}" />
      <rect x="19.5" y="2" width="2.5" height="8" fill="${FOREST_GREEN}" />

      <!-- Section 2: Orange with Gold Diamond Weave -->
      <rect x="0" y="12" width="24" height="12" fill="${ORANGE}" />
      <path d="M 0 18 L 6 13 L 12 18 L 18 13 L 24 18 L 18 23 L 12 18 L 6 23 Z" fill="${KENTE_GOLD}" />
      <circle cx="12" cy="18" r="2.2" fill="${FOREST_GREEN}" />

      <!-- Section 3: Forest Green with Gold & Orange Stepped Bars -->
      <rect x="0" y="24" width="24" height="12" fill="${FOREST_GREEN}" />
      <rect x="2" y="26" width="4" height="8" fill="${KENTE_GOLD}" />
      <rect x="8" y="27" width="3" height="6" fill="${ORANGE}" />
      <rect x="13" y="26" width="4" height="8" fill="${KENTE_GOLD}" />
      <rect x="19" y="27" width="3" height="6" fill="${ORANGE}" />
    </pattern>

    <clipPath id="cowrieApertureClip">
      <path d="M 45 16 C 41 35, 40 55, 41 72 C 43 88, 46 100, 50 106 C 54 100, 57 88, 59 72 C 60 55, 59 35, 55 16 C 52 14, 48 14, 45 16 Z" />
    </clipPath>
  </defs>

  <!-- Outer Cowrie Silhouette -->
  <path
    d="M 50 8 C 26 8, 13 32, 13 56 C 13 80, 25 112, 50 112 C 75 112, 87 80, 87 56 C 87 32, 74 8, 50 8 Z"
    fill="${shellColor}"
  />

  <!-- Inner Depth Lip -->
  <path
    d="M 50 13 C 30 13, 19 35, 19 56 C 19 77, 29 106, 50 106 C 71 106, 81 77, 81 56 C 81 35, 70 13, 50 13 Z"
    fill="${shellColor}"
    opacity="0.96"
  />

  <!-- Central Aperture revealing Kente Weave -->
  ${
    showKente
      ? `<g clip-path="url(#cowrieApertureClip)">
    <rect x="36" y="10" width="28" height="100" fill="url(#cowrieKente)" />
    <path d="M 50 12 L 50 108" stroke="${FOREST_GREEN}" stroke-width="1.5" opacity="0.6" />
  </g>`
      : `<path d="M 45 16 C 41 35, 40 55, 41 72 C 43 88, 46 100, 50 106 C 54 100, 57 88, 59 72 C 60 55, 59 35, 55 16 C 52 14, 48 14, 45 16 Z" fill="${teethColor}" />`
  }

  <!-- Left Serrated Denticles (Cowrie Teeth) -->
  <g fill="${teethColor}">
    <path d="M 44 26 C 44 26, 49 28, 48.5 30.5 C 48 33, 43.5 34, 43.5 34 C 42 31, 42.5 28, 44 26 Z" />
    <path d="M 42.5 37 C 42.5 37, 48.5 39, 48 42 C 47.5 44.5, 41.5 45.5, 41.5 45.5 C 40.5 42.5, 41 39.5, 42.5 37 Z" />
    <path d="M 41 48 C 41 48, 48 50, 47.5 53.5 C 47 56.5, 40.5 57, 40.5 57 C 39.5 54, 39.8 51, 41 48 Z" />
    <path d="M 41 60 C 41 60, 48 62, 47.5 65.5 C 47 68.5, 41 69.5, 41 69.5 C 40 66.5, 40 63, 41 60 Z" />
    <path d="M 42.5 73 C 42.5 73, 48.5 75, 48 78 C 47.5 80.5, 42.5 81.5, 42.5 81.5 C 41.5 78.5, 41.8 75.5, 42.5 73 Z" />
    <path d="M 44.5 85 C 44.5 85, 49.5 87, 49 89.5 C 48.5 92, 44 93, 44 93 C 43 90, 43.5 87.5, 44.5 85 Z" />
  </g>

  <!-- Right Serrated Denticles (Cowrie Teeth) -->
  <g fill="${teethColor}">
    <path d="M 56 26 C 56 26, 51 28, 51.5 30.5 C 52 33, 56.5 34, 56.5 34 C 58 31, 57.5 28, 56 26 Z" />
    <path d="M 57.5 37 C 57.5 37, 51.5 39, 52 42 C 52.5 44.5, 58.5 45.5, 58.5 45.5 C 59.5 42.5, 59 39.5, 57.5 37 Z" />
    <path d="M 59 48 C 59 48, 52 50, 52.5 53.5 C 53 56.5, 59.5 57, 59.5 57 C 60.5 54, 60.2 51, 59 48 Z" />
    <path d="M 59 60 C 59 60, 52 62, 52.5 65.5 C 53 68.5, 59 69.5, 59 69.5 C 60 66.5, 60 63, 59 60 Z" />
    <path d="M 57.5 73 C 57.5 73, 51.5 75, 52 78 C 52.5 80.5, 57.5 81.5, 57.5 81.5 C 58.5 78.5, 58.2 75.5, 57.5 73 Z" />
    <path d="M 55.5 85 C 55.5 85, 50.5 87, 51 89.5 C 51.5 92, 56 93, 56 93 C 57 90, 56.5 87.5, 55.5 85 Z" />
  </g>
</svg>`;
}

/**
 * 2. Official Shikaly App Icon (Squircle with Woven Kente Ribbon & White Shell)
 * viewBox: 0 0 512 512
 */
export function getAppIconSvg() {
  return `<svg width="512" height="512" viewBox="0 0 512 512" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <!-- Background Forest Deep Gradient -->
    <linearGradient id="appBgGrad" x1="64" y1="32" x2="448" y2="480" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#0E4A2F" />
      <stop offset="60%" stop-color="#0B3E26" />
      <stop offset="100%" stop-color="#072B1A" />
    </linearGradient>

    <!-- Edge Border Luxury Sheen -->
    <linearGradient id="appEdgeGrad" x1="32" y1="32" x2="480" y2="480" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${KENTE_GOLD}" stop-opacity="0.3" />
      <stop offset="50%" stop-color="${FOREST_GREEN}" stop-opacity="0.1" />
      <stop offset="100%" stop-color="${ORANGE}" stop-opacity="0.25" />
    </linearGradient>

    <!-- Woven Kente Pattern for Flanking Wings -->
    <pattern id="appKentePattern" width="48" height="96" patternUnits="userSpaceOnUse">
      <!-- Row 1: Orange base with Gold Chevron -->
      <rect x="0" y="0" width="48" height="32" fill="${ORANGE}" />
      <path d="M 0 16 L 12 4 L 24 16 L 36 4 L 48 16 L 36 28 L 24 16 L 12 28 Z" fill="${KENTE_GOLD}" />
      <circle cx="24" cy="16" r="4.5" fill="${FOREST_GREEN}" />

      <!-- Row 2: Gold base with Vertical Forest Green & Orange Weft Reeds -->
      <rect x="0" y="32" width="48" height="32" fill="${KENTE_GOLD}" />
      <rect x="6" y="36" width="6" height="24" fill="${FOREST_GREEN}" rx="1" />
      <rect x="18" y="36" width="6" height="24" fill="${ORANGE}" rx="1" />
      <rect x="30" y="36" width="6" height="24" fill="${FOREST_GREEN}" rx="1" />
      <rect x="42" y="36" width="4" height="24" fill="${ORANGE}" rx="1" />

      <!-- Row 3: Forest Green base with Gold Diamond Stairs -->
      <rect x="0" y="64" width="48" height="32" fill="${FOREST_GREEN}" />
      <rect x="4" y="68" width="8" height="24" fill="${KENTE_GOLD}" />
      <rect x="16" y="72" width="6" height="16" fill="${ORANGE}" />
      <rect x="26" y="68" width="8" height="24" fill="${KENTE_GOLD}" />
      <rect x="38" y="72" width="6" height="16" fill="${ORANGE}" />
    </pattern>

    <!-- Shell Depth Shadow -->
    <filter id="appShellShadow" x="-20%" y="-20%" width="140%" height="140%" filterUnits="userSpaceOnUse">
      <feDropShadow dx="0" dy="12" stdDeviation="16" flood-color="#000000" flood-opacity="0.45" />
      <feDropShadow dx="0" dy="3" stdDeviation="6" flood-color="#000000" flood-opacity="0.25" />
    </filter>

    <!-- Aperture Clip for Shell -->
    <clipPath id="appApertureClip">
      <path d="M 238 155 C 224 205, 222 256, 224 300 C 230 342, 242 372, 256 388 C 270 372, 282 342, 288 300 C 290 256, 288 205, 274 155 C 266 150, 246 150, 238 155 Z" />
    </clipPath>
  </defs>

  <!-- Squircle Base Canvas (App icon standard) -->
  <rect x="28" y="28" width="456" height="456" rx="116" fill="url(#appBgGrad)" stroke="url(#appEdgeGrad)" stroke-width="4" />

  <!-- Horizontal Woven Kente Ribbon Passing Behind Shell -->
  <g>
    <!-- Left Wing -->
    <rect x="62" y="196" width="134" height="120" rx="6" fill="url(#appKentePattern)" />
    <rect x="62" y="196" width="134" height="120" rx="6" fill="none" stroke="${FOREST_GREEN}" stroke-width="4" opacity="0.5" />

    <!-- Right Wing -->
    <rect x="316" y="196" width="134" height="120" rx="6" fill="url(#appKentePattern)" />
    <rect x="316" y="196" width="134" height="120" rx="6" fill="none" stroke="${FOREST_GREEN}" stroke-width="4" opacity="0.5" />
  </g>

  <!-- White Cowrie Shell with Depth Shadow -->
  <g filter="url(#appShellShadow)">
    <path
      d="M 256 126 C 178 126, 142 195, 142 256 C 142 322, 178 402, 256 402 C 334 402, 370 322, 370 256 C 370 195, 334 126, 256 126 Z"
      fill="#FFFFFF"
    />
    <path
      d="M 256 136 C 190 136, 158 198, 158 256 C 158 316, 190 388, 256 388 C 322 388, 354 316, 354 256 C 354 198, 322 136, 256 136 Z"
      fill="#F9F9F8"
    />
  </g>

  <!-- Woven Kente Visible in Central Aperture -->
  <g clip-path="url(#appApertureClip)">
    <rect x="210" y="140" width="92" height="260" fill="url(#appKentePattern)" />
    <path d="M 256 145 L 256 395" stroke="${FOREST_GREEN}" stroke-width="2.5" opacity="0.5" />
  </g>

  <!-- Left Serrated White Teeth -->
  <g fill="#FFFFFF">
    <path d="M 234 180 C 234 180, 250 186, 248 194 C 246 202, 232 205, 232 205 C 228 196, 230 186, 234 180 Z" />
    <path d="M 230 215 C 230 215, 248 221, 246 230 C 244 238, 226 241, 226 241 C 222 232, 224 222, 230 215 Z" />
    <path d="M 226 250 C 226 250, 247 256, 245 267 C 243 277, 224 278, 224 278 C 220 268, 222 258, 226 250 Z" />
    <path d="M 226 288 C 226 288, 247 294, 245 305 C 243 315, 226 318, 226 318 C 222 308, 222 298, 226 288 Z" />
    <path d="M 230 328 C 230 328, 248 334, 246 344 C 244 352, 228 355, 228 355 C 224 345, 226 335, 230 328 Z" />
    <path d="M 236 364 C 236 364, 252 370, 250 378 C 248 386, 234 388, 234 388 C 230 380, 232 371, 236 364 Z" />
  </g>

  <!-- Right Serrated White Teeth -->
  <g fill="#FFFFFF">
    <path d="M 278 180 C 278 180, 262 186, 264 194 C 266 202, 280 205, 280 205 C 284 196, 282 186, 278 180 Z" />
    <path d="M 282 215 C 282 215, 264 221, 266 230 C 268 238, 286 241, 286 241 C 290 232, 288 222, 282 215 Z" />
    <path d="M 286 250 C 286 250, 265 256, 267 267 C 269 277, 288 278, 288 278 C 292 268, 290 258, 286 250 Z" />
    <path d="M 286 288 C 286 288, 265 294, 267 305 C 269 315, 286 318, 286 318 C 290 308, 290 298, 286 288 Z" />
    <path d="M 282 328 C 282 328, 264 334, 266 344 C 268 352, 284 355, 284 355 C 288 345, 286 335, 282 328 Z" />
    <path d="M 276 364 C 276 364, 260 370, 262 378 C 264 386, 278 388, 278 388 C 282 380, 280 371, 276 364 Z" />
  </g>
</svg>`;
}

async function main() {
  console.log("Generating canonical Shikaly brand assets...");

  const appIconSvg = getAppIconSvg();
  const cowrieMarkSvg = getCowrieShellSvg({ width: 100, height: 120 });
  const cowrieWhiteSvg = getCowrieShellSvg({ shellColor: "#FFFFFF", teethColor: "#FAF7F2", width: 100, height: 120 });

  // 1. Write SVG vectors
  const targets = [
    { file: path.join(ROOT, "public", "icon.svg"), content: appIconSvg },
    { file: path.join(ROOT, "app", "icon.svg"), content: appIconSvg },
    { file: path.join(ROOT, "public", "assets", "logo", "shikaly-icon.svg"), content: appIconSvg },
    { file: path.join(ROOT, "public", "assets", "logo", "shikaly-cowrie.svg"), content: cowrieMarkSvg },
    { file: path.join(ROOT, "public", "assets", "logo", "shikaly-cowrie-white.svg"), content: cowrieWhiteSvg },
  ];

  for (const t of targets) {
    fs.mkdirSync(path.dirname(t.file), { recursive: true });
    fs.writeFileSync(t.file, t.content.trim(), "utf8");
    console.log(`✓ Wrote ${path.relative(ROOT, t.file)}`);
  }

  // 2. Generate PNG rasters with sharp
  const appIconBuffer = Buffer.from(appIconSvg);

  // 512x512
  await sharp(appIconBuffer).resize(512, 512).png().toFile(path.join(ROOT, "public", "icon.png"));
  await sharp(appIconBuffer).resize(512, 512).png().toFile(path.join(ROOT, "public", "assets", "logo", "shikaly-icon.png"));
  console.log("✓ Generated 512x512 icon.png");

  // 180x180 Apple touch icon
  await sharp(appIconBuffer).resize(180, 180).png().toFile(path.join(ROOT, "public", "apple-icon.png"));
  console.log("✓ Generated 180x180 apple-icon.png");

  // 32x32 Favicon (save PNG and as favicon.ico)
  const faviconBuffer = await sharp(appIconBuffer).resize(32, 32).png().toBuffer();
  fs.writeFileSync(path.join(ROOT, "public", "favicon.ico"), faviconBuffer);
  console.log("✓ Generated favicon.ico");

  console.log("Brand vector and raster generation complete!");
}

main().catch((err) => {
  console.error("Failed to build brand assets:", err);
  process.exit(1);
});
