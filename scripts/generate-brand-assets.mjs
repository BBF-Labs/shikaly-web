import fs from "fs";
import path from "path";
import { chromium } from "@playwright/test";
import { execSync } from "child_process";

const ROOT = process.cwd();

// 1. The Canonical Shikaly Vector SVG
const shikalyIconSvg = `<svg width="512" height="512" viewBox="0 0 512 512" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <!-- Background Forest Gradient -->
    <linearGradient id="forestBg" x1="48" y1="32" x2="464" y2="480" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#0E3022" />
      <stop offset="60%" stop-color="#091F16" />
      <stop offset="100%" stop-color="#05130D" />
    </linearGradient>

    <!-- Subtle Emerald Border Glow -->
    <linearGradient id="borderGlow" x1="32" y1="32" x2="480" y2="480" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#93E2BB" stop-opacity="0.35" />
      <stop offset="50%" stop-color="#10B981" stop-opacity="0.15" />
      <stop offset="100%" stop-color="#93E2BB" stop-opacity="0.25" />
    </linearGradient>

    <!-- Center Ember Ambient Glow -->
    <radialGradient id="centerGlow" cx="256" cy="256" r="180" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#EA580C" stop-opacity="0.28" />
      <stop offset="65%" stop-color="#EA580C" stop-opacity="0.08" />
      <stop offset="100%" stop-color="#EA580C" stop-opacity="0" />
    </radialGradient>

    <!-- Ember Diamond Spark Gradient -->
    <linearGradient id="sparkGrad" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#FF7A1A" />
      <stop offset="50%" stop-color="#EA580C" />
      <stop offset="100%" stop-color="#C2410C" />
    </linearGradient>

    <!-- Drop Shadow for Dimensionality -->
    <filter id="sparkShadow" x="-20%" y="-20%" width="140%" height="140%" filterUnits="userSpaceOnUse">
      <feDropShadow dx="0" dy="8" stdDeviation="12" flood-color="#000000" flood-opacity="0.45" />
      <feDropShadow dx="0" dy="2" stdDeviation="4" flood-color="#EA580C" flood-opacity="0.3" />
    </filter>
  </defs>

  <!-- Squircle Base -->
  <rect x="28" y="28" width="456" height="456" rx="116" fill="url(#forestBg)" stroke="url(#borderGlow)" stroke-width="6" />

  <!-- Center Ambient Radial Glow -->
  <circle cx="256" cy="256" r="170" fill="url(#centerGlow)" />

  <!-- Canonical Shikaly Spark / Diamond (Centered at 256, 256) -->
  <!-- 24x24 box scaled by 14x = 336x336. Translate by (88, 88) places center exactly at 88 + 168 = 256 -->
  <g transform="translate(88, 88) scale(14)" filter="url(#sparkShadow)">
    <path
      d="M12 0L15.2 8.8L24 12L15.2 15.2L12 24L8.8 15.2L0 12L8.8 8.8L12 0Z"
      fill="url(#sparkGrad)"
    />
    <!-- Subtle Inner Facet Highlight -->
    <path
      d="M12 2L14.6 9.4L22 12L14.6 14.6L12 22L9.4 14.6L2 12L9.4 9.4L12 2Z"
      fill="#FFFFFF"
      opacity="0.12"
    />
  </g>
</svg>
`;

async function main() {
  console.log("Generating Shikaly brand vector and raster assets...");

  // Write SVGs
  const svgTargets = [
    path.join(ROOT, "public", "icon.svg"),
    path.join(ROOT, "app", "icon.svg"),
    path.join(ROOT, "public", "assets", "logo", "shikaly-icon.svg"),
  ];

  for (const target of svgTargets) {
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, shikalyIconSvg.trim(), "utf8");
    console.log(`✓ Wrote ${path.relative(ROOT, target)}`);
  }

  // Render PNGs with Playwright Chromium for pristine sub-pixel accuracy
  const browser = await chromium.launch();
  const page = await browser.newPage();

  const tempHtml = path.join(ROOT, ".temp-icon-render.html");
  fs.writeFileSync(
    tempHtml,
    `<!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8" />
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { background: transparent; overflow: hidden; display: flex; align-items: center; justify-content: center; }
          svg { width: 100vw; height: 100vh; }
        </style>
      </head>
      <body>
        ${shikalyIconSvg}
      </body>
    </html>`,
    "utf8"
  );

  await page.goto(`file://${tempHtml}`);

  // 1. 512x512 Master PNG
  await page.setViewportSize({ width: 512, height: 512 });
  const png512Buffer = await page.screenshot({ omitBackground: true });
  fs.writeFileSync(path.join(ROOT, "public", "icon.png"), png512Buffer);
  fs.writeFileSync(path.join(ROOT, "app", "icon.png"), png512Buffer);
  fs.writeFileSync(path.join(ROOT, "public", "assets", "logo", "shikaly-icon.png"), png512Buffer);
  console.log("✓ Generated 512x512 icon.png");

  // 2. 180x180 Apple Touch Icon
  await page.setViewportSize({ width: 180, height: 180 });
  const appleIconBuffer = await page.screenshot({ omitBackground: false });
  fs.writeFileSync(path.join(ROOT, "public", "apple-icon.png"), appleIconBuffer);
  fs.writeFileSync(path.join(ROOT, "app", "apple-icon.png"), appleIconBuffer);
  console.log("✓ Generated 180x180 apple-icon.png");

  // 3. 48x48 PNG for favicon conversion
  const temp48Path = path.join(ROOT, ".temp-48.png");
  await page.setViewportSize({ width: 48, height: 48 });
  const png48Buffer = await page.screenshot({ omitBackground: true });
  fs.writeFileSync(temp48Path, png48Buffer);

  await browser.close();
  fs.unlinkSync(tempHtml);

  // 4. Convert 48x48 PNG to multi-platform ICO via macOS sips
  const tempIcoPath = path.join(ROOT, ".temp-favicon.ico");
  execSync(`sips -s format ico "${temp48Path}" --out "${tempIcoPath}"`, { stdio: "pipe" });

  const icoBuffer = fs.readFileSync(tempIcoPath);
  fs.writeFileSync(path.join(ROOT, "public", "favicon.ico"), icoBuffer);
  fs.writeFileSync(path.join(ROOT, "app", "favicon.ico"), icoBuffer);
  console.log("✓ Generated crisp favicon.ico");

  fs.unlinkSync(temp48Path);
  fs.unlinkSync(tempIcoPath);

  console.log("All brand icon assets generated successfully!");
}

main().catch((err) => {
  console.error("Asset generation failed:", err);
  process.exit(1);
});
