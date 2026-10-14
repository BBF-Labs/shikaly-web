/* eslint-disable @typescript-eslint/no-require-imports */
const path = require('path');
const sharp = require(path.join(__dirname, '../node_modules/sharp'));
const fs = require('fs');

// 1. Standalone Icon SVG (512x512)
const iconSvg = `<svg width="512" height="512" viewBox="0 0 512 512" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bgGrad" x1="40" y1="40" x2="472" y2="472" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#0F172A" />
      <stop offset="60%" stop-color="#090D1A" />
      <stop offset="100%" stop-color="#020617" />
    </linearGradient>
    <linearGradient id="borderGrad" x1="40" y1="40" x2="472" y2="472" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#10B981" stop-opacity="0.9" />
      <stop offset="40%" stop-color="#059669" stop-opacity="0.4" />
      <stop offset="100%" stop-color="#10B981" stop-opacity="0.15" />
    </linearGradient>
    <linearGradient id="sGrad" x1="160" y1="120" x2="350" y2="400" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#FFFFFF" />
      <stop offset="50%" stop-color="#F8FAFC" />
      <stop offset="100%" stop-color="#E2E8F0" />
    </linearGradient>
    <linearGradient id="dotGrad" x1="340" y1="350" x2="410" y2="420" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#34D399" />
      <stop offset="100%" stop-color="#059669" />
    </linearGradient>
    <radialGradient id="ambientGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#10B981" stop-opacity="0.25" />
      <stop offset="100%" stop-color="#10B981" stop-opacity="0" />
    </radialGradient>
  </defs>

  <!-- Ambient Glow -->
  <rect x="0" y="0" width="512" height="512" fill="url(#ambientGlow)" />

  <!-- Squircle Base -->
  <rect x="36" y="36" width="440" height="440" rx="116" fill="url(#bgGrad)" stroke="url(#borderGrad)" stroke-width="6" />

  <!-- Geometric "S" Monogram -->
  <path d="M 324 196 C 324 152 292 130 256 130 C 210 130 182 158 182 198 C 182 254 246 270 278 284 C 320 302 342 328 342 368 C 342 414 304 442 252 442 C 200 442 168 410 168 368"
        fill="none"
        stroke="url(#sGrad)"
        stroke-width="46"
        stroke-linecap="round"
        stroke-linejoin="round" />

  <!-- Currency / Commerce Velocity Bar -->
  <path d="M 210 148 L 302 148"
        fill="none"
        stroke="#10B981"
        stroke-width="14"
        stroke-linecap="round"
        opacity="0.8" />

  <!-- Signature Emerald ".ly" Dot -->
  <circle cx="384" cy="386" r="34" fill="url(#dotGrad)" />
  <circle cx="384" cy="386" r="14" fill="#FFFFFF" opacity="0.85" />
</svg>`;

// 2. Landscape SVG (Shika.ly Wordmark) (600x150)
const landscapeSvg = `<svg width="600" height="150" viewBox="0 0 600 150" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="lBg" x1="10" y1="10" x2="130" y2="130" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#0F172A" />
      <stop offset="100%" stop-color="#020617" />
    </linearGradient>
    <linearGradient id="lBorder" x1="10" y1="10" x2="130" y2="130" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#10B981" stop-opacity="0.8" />
      <stop offset="100%" stop-color="#059669" stop-opacity="0.2" />
    </linearGradient>
    <linearGradient id="lS" x1="45" y1="40" x2="105" y2="110" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#FFFFFF" />
      <stop offset="100%" stop-color="#E2E8F0" />
    </linearGradient>
    <linearGradient id="lDot" x1="105" y1="100" x2="125" y2="120" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#34D399" />
      <stop offset="100%" stop-color="#059669" />
    </linearGradient>
  </defs>

  <!-- Container background for crisp presentation across all surfaces -->
  <rect x="0" y="0" width="600" height="150" rx="28" fill="#090D1A" stroke="#1E293B" stroke-width="2" />

  <!-- Left Icon Emblem (110x110 at x=20, y=20) -->
  <rect x="20" y="20" width="110" height="110" rx="30" fill="url(#lBg)" stroke="url(#lBorder)" stroke-width="2.5" />
  <path d="M 90 58 C 90 48 83 42 73 42 C 61 42 54 50 54 60 C 54 75 70 79 79 83 C 90 88 96 95 96 106 C 96 117 85 125 72 125 C 58 125 50 116 50 105"
        fill="none" stroke="url(#lS)" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" />
  <path d="M 62 47 L 82 47" fill="none" stroke="#10B981" stroke-width="3.5" stroke-linecap="round" opacity="0.8" />
  <circle cx="106" cy="108" r="9" fill="url(#lDot)" />
  <circle cx="106" cy="108" r="4" fill="#FFFFFF" opacity="0.9" />

  <!-- Wordmark Text: "Shika" in White, ".ly" in Emerald -->
  <text x="156" y="94" font-family="system-ui, -apple-system, 'Inter', 'Geist', 'Plus Jakarta Sans', sans-serif" font-size="70" font-weight="800" letter-spacing="-1.5px">
    <tspan fill="#FFFFFF">Shika</tspan><tspan fill="#10B981">.ly</tspan>
  </text>

  <!-- Subtitle Tagline -->
  <text x="160" y="123" font-family="system-ui, -apple-system, 'Inter', 'Geist', 'Plus Jakarta Sans', sans-serif" font-size="12" font-weight="700" fill="#64748B" letter-spacing="4px">
    COMMERCE OS
  </text>
</svg>`;

// 3. Portrait SVG (400x400)
const portraitSvg = `<svg width="400" height="400" viewBox="0 0 400 400" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="pBg" x1="110" y1="30" x2="290" y2="210" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#0F172A" />
      <stop offset="100%" stop-color="#020617" />
    </linearGradient>
    <linearGradient id="pBorder" x1="110" y1="30" x2="290" y2="210" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#10B981" stop-opacity="0.8" />
      <stop offset="100%" stop-color="#059669" stop-opacity="0.2" />
    </linearGradient>
    <linearGradient id="pS" x1="150" y1="70" x2="250" y2="180" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#FFFFFF" />
      <stop offset="100%" stop-color="#E2E8F0" />
    </linearGradient>
    <linearGradient id="pDot" x1="250" y1="160" x2="280" y2="190" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#34D399" />
      <stop offset="100%" stop-color="#059669" />
    </linearGradient>
  </defs>

  <!-- Dark Background Container -->
  <rect x="0" y="0" width="400" height="400" rx="36" fill="#090D1A" stroke="#1E293B" stroke-width="2" />

  <!-- Top Center Icon Emblem (170x170 at x=115, y=35) -->
  <rect x="115" y="35" width="170" height="170" rx="46" fill="url(#pBg)" stroke="url(#pBorder)" stroke-width="3" />
  <path d="M 224 94 C 224 80 213 72 198 72 C 181 72 170 83 170 100 C 170 120 194 127 207 133 C 224 140 234 151 234 168 C 234 185 217 197 198 197 C 177 197 165 183 165 166"
        fill="none" stroke="url(#pS)" stroke-width="18" stroke-linecap="round" stroke-linejoin="round" />
  <path d="M 183 79 L 213 79" fill="none" stroke="#10B981" stroke-width="5" stroke-linecap="round" opacity="0.8" />
  <circle cx="251" cy="172" r="14" fill="url(#pDot)" />
  <circle cx="251" cy="172" r="6" fill="#FFFFFF" opacity="0.9" />

  <!-- Wordmark Text Centered -->
  <text x="200" y="286" text-anchor="middle" font-family="system-ui, -apple-system, 'Inter', 'Geist', 'Plus Jakarta Sans', sans-serif" font-size="64" font-weight="800" letter-spacing="-1.5px">
    <tspan fill="#FFFFFF">Shika</tspan><tspan fill="#10B981">.ly</tspan>
  </text>

  <!-- Subtitle Tagline -->
  <text x="200" y="324" text-anchor="middle" font-family="system-ui, -apple-system, 'Inter', 'Geist', 'Plus Jakarta Sans', sans-serif" font-size="13" font-weight="700" fill="#64748B" letter-spacing="5px">
    COMMERCE OS
  </text>
</svg>`;

async function main() {
  const logoDir = path.join(__dirname, '../public/assets/logo');
  const appDir = path.join(__dirname, '../app');

  // Save SVGs
  fs.writeFileSync(path.join(logoDir, 'shikaly-icon.svg'), iconSvg);
  fs.writeFileSync(path.join(logoDir, 'shikaly-landscape.svg'), landscapeSvg);
  fs.writeFileSync(path.join(logoDir, 'shikaly-portrait.svg'), portraitSvg);

  // Rasterize PNGs for public/assets/logo
  await sharp(Buffer.from(iconSvg)).resize(512, 512).png().toFile(path.join(logoDir, 'shikaly-icon.png'));
  await sharp(Buffer.from(landscapeSvg)).resize(600, 150).png().toFile(path.join(logoDir, 'shikaly-landscape.png'));
  await sharp(Buffer.from(portraitSvg)).resize(400, 400).png().toFile(path.join(logoDir, 'shikaly-portrait.png'));

  // Rasterize PNGs for app (Next.js app router favicon / apple-icon)
  await sharp(Buffer.from(iconSvg)).resize(512, 512).png().toFile(path.join(appDir, 'icon.png'));
  await sharp(Buffer.from(iconSvg)).resize(512, 512).png().toFile(path.join(appDir, 'apple-icon.png'));
  await sharp(Buffer.from(iconSvg)).resize(32, 32).png().toFile(path.join(appDir, 'favicon.ico'));

  console.log('Successfully generated all Shika.ly vector and raster brand assets!');
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
