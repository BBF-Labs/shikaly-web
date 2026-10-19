import fs from "fs";
import path from "path";
import sharp from "sharp";

const ROOT = process.cwd();

// Colors from brand sheet
const FOREST_GREEN = "#0B3E26";
const ORANGE = "#F4511E";
const KENTE_GOLD = "#F2B632";
const CREAM = "#FAF7F2";

/**
 * 1. Cowrie Shell Central Kente Pattern
 */
function getKenteStripSvg(x, y, w, h) {
  return `
    <g transform="translate(${x}, ${y})">
      <defs>
        <pattern id="kenteWeave" width="20" height="40" patternUnits="userSpaceOnUse">
          <!-- Block 1: Gold with Orange bars -->
          <rect x="0" y="0" width="20" height="13" fill="${KENTE_GOLD}" />
          <rect x="3" y="2" width="3" height="9" fill="${ORANGE}" />
          <rect x="8.5" y="2" width="3" height="9" fill="${FOREST_GREEN}" />
          <rect x="14" y="2" width="3" height="9" fill="${ORANGE}" />

          <!-- Block 2: Orange with Chevron / Zigzag -->
          <rect x="0" y="13" width="20" height="14" fill="${ORANGE}" />
          <path d="M 0 20 L 5 15 L 10 20 L 15 15 L 20 20 L 15 25 L 10 20 L 5 25 Z" fill="${KENTE_GOLD}" />

          <!-- Block 3: Forest Green with Gold steps -->
          <rect x="0" y="27" width="20" height="13" fill="${FOREST_GREEN}" />
          <rect x="2" y="29" width="4" height="9" fill="${KENTE_GOLD}" />
          <rect x="8" y="31" width="4" height="7" fill="${ORANGE}" />
          <rect x="14" y="29" width="4" height="9" fill="${KENTE_GOLD}" />
        </pattern>
      </defs>
      <rect x="0" y="0" width="${w}" height="${h}" fill="url(#kenteWeave)" />
    </g>
  `;
}

/**
 * 2. Primary Cowrie Shell Icon (Standalone Vector)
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

  return `
<svg width="${width}" height="${height}" viewBox="0 0 100 120" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <!-- Kente Pattern Definition -->
    <linearGradient id="kenteGrad" x1="0" y1="0" x2="0" y2="120" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${ORANGE}" />
      <stop offset="25%" stop-color="${KENTE_GOLD}" />
      <stop offset="50%" stop-color="${FOREST_GREEN}" />
      <stop offset="75%" stop-color="${KENTE_GOLD}" />
      <stop offset="100%" stop-color="${ORANGE}" />
    </linearGradient>

    <!-- Detailed Woven Kente Pattern -->
    <pattern id="cowrieKente" width="24" height="36" patternUnits="userSpaceOnUse">
      <!-- Section 1: Gold with vertical Orange stitches -->
      <rect x="0" y="0" width="24" height="12" fill="${KENTE_GOLD}" />
      <rect x="3" y="2" width="3" height="8" fill="${ORANGE}" />
      <rect x="8.5" y="2" width="3" height="8" fill="${FOREST_GREEN}" />
      <rect x="14" y="2" width="3" height="8" fill="${ORANGE}" />
      <rect x="19.5" y="2" width="2.5" height="8" fill="${FOREST_GREEN}" />

      <!-- Section 2: Orange with Gold Diamond & Chevrons -->
      <rect x="0" y="12" width="24" height="12" fill="${ORANGE}" />
      <path d="M 0 18 L 6 13 L 12 18 L 18 13 L 24 18 L 18 23 L 12 18 L 6 23 Z" fill="${KENTE_GOLD}" />
      <circle cx="12" cy="18" r="2.2" fill="${FOREST_GREEN}" />

      <!-- Section 3: Forest Green with Gold & Orange weave bars -->
      <rect x="0" y="24" width="24" height="12" fill="${FOREST_GREEN}" />
      <rect x="2" y="26" width="4" height="8" fill="${KENTE_GOLD}" />
      <rect x="8" y="27" width="3" height="6" fill="${ORANGE}" />
      <rect x="13" y="26" width="4" height="8" fill="${KENTE_GOLD}" />
      <rect x="19" y="27" width="3" height="6" fill="${ORANGE}" />
    </pattern>

    <clipPath id="apertureClip">
      <path d="M 45 16 C 41 35, 40 55, 41 72 C 43 88, 46 100, 50 106 C 54 100, 57 88, 59 72 C 60 55, 59 35, 55 16 C 52 14, 48 14, 45 16 Z" />
    </clipPath>
  </defs>

  <!-- Outer Shell Silhouette (Organic Oval) -->
  <path
    d="M 50 8 C 26 8, 13 32, 13 56 C 13 80, 25 112, 50 112 C 75 112, 87 80, 87 56 C 87 32, 74 8, 50 8 Z"
    fill="${shellColor}"
  />

  <!-- Subtle Inner Shell Ridge / Depth Rim -->
  <path
    d="M 50 13 C 30 13, 19 35, 19 56 C 19 77, 29 106, 50 106 C 71 106, 81 77, 81 56 C 81 35, 70 13, 50 13 Z"
    fill="${shellColor}"
    opacity="0.95"
  />

  <!-- Central Aperture Background with Kente Weave -->
  ${
    showKente
      ? `
  <g clip-path="url(#apertureClip)">
    <rect x="36" y="10" width="28" height="100" fill="url(#cowrieKente)" />
    <!-- Center Slit Shadow for Realism -->
    <path d="M 50 12 L 50 108" stroke="${FOREST_GREEN}" stroke-width="1.5" opacity="0.6" />
  </g>`
      : `<path d="M 45 16 C 41 35, 40 55, 41 72 C 43 88, 46 100, 50 106 C 54 100, 57 88, 59 72 C 60 55, 59 35, 55 16 C 52 14, 48 14, 45 16 Z" fill="${teethColor}" />`
  }

  <!-- Left Serrated Cowrie Teeth (6 Teeth) -->
  <g fill="${teethColor}">
    <!-- Tooth 1 (Top) -->
    <path d="M 44 26 C 44 26, 49 28, 48.5 30.5 C 48 33, 43.5 34, 43.5 34 C 42 31, 42.5 28, 44 26 Z" />
    <!-- Tooth 2 -->
    <path d="M 42.5 37 C 42.5 37, 48.5 39, 48 42 C 47.5 44.5, 41.5 45.5, 41.5 45.5 C 40.5 42.5, 41 39.5, 42.5 37 Z" />
    <!-- Tooth 3 (Mid-upper) -->
    <path d="M 41 48 C 41 48, 48 50, 47.5 53.5 C 47 56.5, 40.5 57, 40.5 57 C 39.5 54, 39.8 51, 41 48 Z" />
    <!-- Tooth 4 (Mid-lower) -->
    <path d="M 41 60 C 41 60, 48 62, 47.5 65.5 C 47 68.5, 41 69.5, 41 69.5 C 40 66.5, 40 63, 41 60 Z" />
    <!-- Tooth 5 -->
    <path d="M 42.5 73 C 42.5 73, 48.5 75, 48 78 C 47.5 80.5, 42.5 81.5, 42.5 81.5 C 41.5 78.5, 41.8 75.5, 42.5 73 Z" />
    <!-- Tooth 6 (Bottom) -->
    <path d="M 44.5 85 C 44.5 85, 49.5 87, 49 89.5 C 48.5 92, 44 93, 44 93 C 43 90, 43.5 87.5, 44.5 85 Z" />
  </g>

  <!-- Right Serrated Cowrie Teeth (6 Teeth) -->
  <g fill="${teethColor}">
    <!-- Tooth 1 (Top) -->
    <path d="M 56 26 C 56 26, 51 28, 51.5 30.5 C 52 33, 56.5 34, 56.5 34 C 58 31, 57.5 28, 56 26 Z" />
    <!-- Tooth 2 -->
    <path d="M 57.5 37 C 57.5 37, 51.5 39, 52 42 C 52.5 44.5, 58.5 45.5, 58.5 45.5 C 59.5 42.5, 59 39.5, 57.5 37 Z" />
    <!-- Tooth 3 (Mid-upper) -->
    <path d="M 59 48 C 59 48, 52 50, 52.5 53.5 C 53 56.5, 59.5 57, 59.5 57 C 60.5 54, 60.2 51, 59 48 Z" />
    <!-- Tooth 4 (Mid-lower) -->
    <path d="M 59 60 C 59 60, 52 62, 52.5 65.5 C 53 68.5, 59 69.5, 59 69.5 C 60 66.5, 60 63, 59 60 Z" />
    <!-- Tooth 5 -->
    <path d="M 57.5 73 C 57.5 73, 51.5 75, 52 78 C 52.5 80.5, 57.5 81.5, 57.5 81.5 C 58.5 78.5, 58.2 75.5, 57.5 73 Z" />
    <!-- Tooth 6 (Bottom) -->
    <path d="M 55.5 85 C 55.5 85, 50.5 87, 51 89.5 C 51.5 92, 56 93, 56 93 C 57 90, 56.5 87.5, 55.5 85 Z" />
  </g>
</svg>
`;
}

/**
 * 3. App Icon (Squircle with Woven Kente Ribbon & White Cowrie Shell)
 * viewBox: 0 0 512 512
 */
export function getAppIconSvg() {
  return `
<svg width="512" height="512" viewBox="0 0 512 512" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <!-- Background Forest Gradient -->
    <linearGradient id="appBg" x1="64" y1="32" x2="448" y2="480" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#0E4A2F" />
      <stop offset="60%" stop-color="#0B3E26" />
      <stop offset="100%" stop-color="#072B1A" />
    </linearGradient>

    <!-- Subtle Golden Edge Glow -->
    <linearGradient id="edgeGlow" x1="32" y1="32" x2="480" y2="480" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${KENTE_GOLD}" stop-opacity="0.25" />
      <stop offset="50%" stop-color="${FOREST_GREEN}" stop-opacity="0.1" />
      <stop offset="100%" stop-color="${ORANGE}" stop-opacity="0.2" />
    </linearGradient>

    <!-- Detailed Woven Kente Pattern for Flanking Wings -->
    <pattern id="kenteWingPattern" width="48" height="96" patternUnits="userSpaceOnUse">
      <!-- Row 1: Orange base with Gold Chevron -->
      <rect x="0" y="0" width="48" height="32" fill="${ORANGE}" />
      <path d="M 0 16 L 12 4 L 24 16 L 36 4 L 48 16 L 36 28 L 24 16 L 12 28 Z" fill="${KENTE_GOLD}" />
      <circle cx="24" cy="16" r="4.5" fill="${FOREST_GREEN}" />

      <!-- Row 2: Gold base with Vertical Forest Green & Orange Reeds -->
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

    <!-- Shell Drop Shadow -->
    <filter id="shellShadow" x="-20%" y="-20%" width="140%" height="140%" filterUnits="userSpaceOnUse">
      <feDropShadow dx="0" dy="12" stdDeviation="16" flood-color="#000000" flood-opacity="0.45" />
      <feDropShadow dx="0" dy="3" stdDeviation="6" flood-color="#000000" flood-opacity="0.25" />
    </filter>

    <!-- Center Cowrie Shell Clip for Aperture -->
    <clipPath id="appCowrieAperture">
      <path d="M 238 155 C 224 205, 222 256, 224 300 C 230 342, 242 372, 256 388 C 270 372, 282 342, 288 300 C 290 256, 288 205, 274 155 C 266 150, 246 150, 238 155 Z" />
    </clipPath>
  </defs>

  <!-- Squircle Base Canvas (radius 116 for Apple & Android standards) -->
  <rect x="28" y="28" width="456" height="456" rx="116" fill="url(#appBg)" stroke="url(#edgeGlow)" stroke-width="4" />

  <!-- Horizontal Woven Kente Cloth Ribbon Behind Shell -->
  <g>
    <!-- Left Kente Wing -->
    <rect x="62" y="196" width="134" height="120" rx="6" fill="url(#kenteWingPattern)" />
    <!-- Wing Border Inks -->
    <rect x="62" y="196" width="134" height="120" rx="6" fill="none" stroke="${FOREST_GREEN}" stroke-width="4" opacity="0.6" />

    <!-- Right Kente Wing -->
    <rect x="316" y="196" width="134" height="120" rx="6" fill="url(#kenteWingPattern)" />
    <rect x="316" y="196" width="134" height="120" rx="6" fill="none" stroke="${FOREST_GREEN}" stroke-width="4" opacity="0.6" />
  </g>

  <!-- White Cowrie Shell with Shadow -->
  <g filter="url(#shellShadow)">
    <!-- Outer White Shell Silhouette -->
    <path
      d="M 256 126 C 178 126, 142 195, 142 256 C 142 322, 178 402, 256 402 C 334 402, 370 322, 370 256 C 370 195, 334 126, 256 126 Z"
      fill="#FFFFFF"
    />

    <!-- Subtle Ivory/Cream Inner Lip Gradation -->
    <path
      d="M 256 136 C 190 136, 158 198, 158 256 C 158 316, 190 388, 256 388 C 322 388, 354 316, 354 256 C 354 198, 322 136, 256 136 Z"
      fill="#F9F9F8"
    />
  </g>

  <!-- Kente Cloth Woven Visible Inside Shell Aperture -->
  <g clip-path="url(#appCowrieAperture)">
    <rect x="210" y="140" width="92" height="260" fill="url(#kenteWingPattern)" />
    <path d="M 256 145 L 256 395" stroke="${FOREST_GREEN}" stroke-width="2.5" opacity="0.5" />
  </g>

  <!-- Left Serrated White Teeth (Scaled to 512 canvas) -->
  <g fill="#FFFFFF">
    <!-- Tooth 1 -->
    <path d="M 234 180 C 234 180, 250 186, 248 194 C 246 202, 232 205, 232 205 C 228 196, 230 186, 234 180 Z" />
    <!-- Tooth 2 -->
    <path d="M 230 215 C 230 215, 248 221, 246 230 C 244 238, 226 241, 226 241 C 222 232, 224 222, 230 215 Z" />
    <!-- Tooth 3 (Mid-upper) -->
    <path d="M 226 250 C 226 250, 247 256, 245 267 C 243 277, 224 278, 224 278 C 220 268, 222 258, 226 250 Z" />
    <!-- Tooth 4 (Mid-lower) -->
    <path d="M 226 288 C 226 288, 247 294, 245 305 C 243 315, 226 318, 226 318 C 222 308, 222 298, 226 288 Z" />
    <!-- Tooth 5 -->
    <path d="M 230 328 C 230 328, 248 334, 246 344 C 244 352, 228 355, 228 355 C 224 345, 226 335, 230 328 Z" />
    <!-- Tooth 6 -->
    <path d="M 236 364 C 236 364, 252 370, 250 378 C 248 386, 234 388, 234 388 C 230 380, 232 371, 236 364 Z" />
  </g>

  <!-- Right Serrated White Teeth (Scaled to 512 canvas) -->
  <g fill="#FFFFFF">
    <!-- Tooth 1 -->
    <path d="M 278 180 C 278 180, 262 186, 264 194 C 266 202, 280 205, 280 205 C 284 196, 282 186, 278 180 Z" />
    <!-- Tooth 2 -->
    <path d="M 282 215 C 282 215, 264 221, 266 230 C 268 238, 286 241, 286 241 C 290 232, 288 222, 282 215 Z" />
    <!-- Tooth 3 (Mid-upper) -->
    <path d="M 286 250 C 286 250, 265 256, 267 267 C 269 277, 288 278, 288 278 C 292 268, 290 258, 286 250 Z" />
    <!-- Tooth 4 (Mid-lower) -->
    <path d="M 286 288 C 286 288, 265 294, 267 305 C 269 315, 286 318, 286 318 C 290 308, 290 298, 286 288 Z" />
    <!-- Tooth 5 -->
    <path d="M 282 328 C 282 328, 264 334, 266 344 C 268 352, 284 355, 284 355 C 288 345, 286 335, 282 328 Z" />
    <!-- Tooth 6 -->
    <path d="M 276 364 C 276 364, 260 370, 262 378 C 264 386, 278 388, 278 388 C 282 380, 280 371, 276 364 Z" />
  </g>
</svg>
`;
}

// Generate sample renders to verify
async function run() {
  const shellSvg = getCowrieShellSvg({ width: 200, height: 240 });
  const appSvg = getAppIconSvg();

  fs.writeFileSync(path.join(ROOT, "public", "assets", "logo", "test-cowrie.svg"), shellSvg);
  fs.writeFileSync(path.join(ROOT, "public", "assets", "logo", "test-app-icon.svg"), appSvg);

  await sharp(Buffer.from(appSvg)).png().toFile(path.join(ROOT, "public", "assets", "logo", "test-app-icon.png"));
  await sharp(Buffer.from(shellSvg)).png().toFile(path.join(ROOT, "public", "assets", "logo", "test-cowrie.png"));

  console.log("Rendered test assets successfully.");
}

run();
