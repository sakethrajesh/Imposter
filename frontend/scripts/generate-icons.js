const sharp = require("sharp");
const fs = require("fs");
const path = require("path");

const svg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <defs>
    <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#00fff7"/>
      <stop offset="100%" style="stop-color:#ff00ff"/>
    </linearGradient>
  </defs>
  <rect width="512" height="512" rx="64" fill="#050508"/>
  <rect x="56" y="56" width="400" height="400" rx="48" fill="none" stroke="url(#g)" stroke-width="8"/>
  <text x="256" y="280" font-family="sans-serif" font-size="120" font-weight="bold" fill="url(#g)" text-anchor="middle">?</text>
</svg>
`;

const iconsDir = path.join(__dirname, "../public/icons");
if (!fs.existsSync(iconsDir)) fs.mkdirSync(iconsDir, { recursive: true });

async function gen() {
  const buffer = Buffer.from(svg);
  await sharp(buffer).resize(192, 192).png().toFile(path.join(iconsDir, "icon-192.png"));
  await sharp(buffer).resize(512, 512).png().toFile(path.join(iconsDir, "icon-512.png"));
  console.log("Icons generated");
}

gen().catch(console.error);
