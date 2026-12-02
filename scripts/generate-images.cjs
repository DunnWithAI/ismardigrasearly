// ABOUTME: Renders the share cards and PNG/ICO icons with headless Chrome and ImageMagick.
// ABOUTME: Run after changing the buckets, colors, font, year list or favicon.svg.
const { execFileSync } = require("node:child_process");
const { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } = require("node:fs");
const { tmpdir } = require("node:os");
const { resolve, join } = require("node:path");
const calc = require("../calculator.js");
const views = require("../views.js");
const season = require("./build-season.cjs");

const root = resolve(__dirname, "..");
const chrome = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const work = mkdtempSync(join(tmpdir(), "mardi-gras-images-"));
const styles = readFileSync(resolve(root, "styles.css"), "utf8").replace("/fonts/", `file://${root}/fonts/`);
const icon = readFileSync(resolve(root, "favicon.svg"), "utf8");

const cardStyles = `
  body { display: flex; flex-direction: column; width: 1200px; height: 630px; overflow: hidden; }
  .top { flex: 1; display: flex; flex-direction: column; justify-content: center; padding: 0 72px; background: var(--bucket); color: var(--on-bucket); }
  .top h1 { margin: 0; max-width: none; font-size: 112px; }
  .top p { max-width: none; margin-top: 30px; font-size: 44px; font-weight: 600; line-height: 1.2; }
  .bottom { height: 190px; background: #fff; padding: 24px 72px 0; }
  .strand { height: 80px; }
  .strand .current { width: 58px; border-width: 6px; box-shadow: 0 0 0 6px #fff; }
  .bottom p { max-width: none; margin-top: 8px; font-size: 30px; font-weight: 600; }
`;

function screenshot(html, width, height) {
  const source = join(work, "source.html");
  const shot = join(work, "shot.png");
  writeFileSync(source, `<!doctype html><meta charset="utf-8">${html}`);
  // Headless Chrome reserves part of the window height, so ask for extra and crop.
  execFileSync(chrome, [
    "--headless=new", "--hide-scrollbars", "--force-device-scale-factor=1", "--allow-file-access-from-files",
    "--default-background-color=00000000", "--virtual-time-budget=2000",
    `--window-size=${Math.max(width, 600)},${height + 200}`, `--screenshot=${shot}`, `file://${source}`,
  ], { stdio: "ignore" });
  return [shot, "-crop", `${width}x${height}+0+0`, "+repage", "-strip", "-define", "png:exclude-chunks=date,time"];
}

function card(file, { bucket, headline, detail, strand, note }) {
  const html = `<style>${styles}${cardStyles}</style><body data-bucket="${bucket}">
    <div class="top"><h1>${headline}</h1><p>${detail}</p></div>
    <div class="bottom"><div class="strand">${strand}</div><p>${note}</p></div></body>`;
  const shot = screenshot(html, 1200, 630);
  execFileSync("magick", [...shot, "-background", "white", "-alpha", "remove", "-alpha", "off", "+dither", "-colors", "128", `PNG8:${resolve(root, file)}`]);
}

// iOS rounds its own corners, so the touch icon fills the whole square.
function squareIcon(size, file, svg) {
  const html = `<style>body { margin: 0; } svg { display: block; width: ${size}px; height: ${size}px; }</style>${svg}`;
  execFileSync("magick", [...screenshot(html, size, size), file]);
}

try {
  mkdirSync(resolve(root, "cards"), { recursive: true });
  card("og-image.png", {
    bucket: "very-late",
    headline: "Is Mardi&nbsp;Gras early this&nbsp;year?",
    detail: "New Orleans’ most important question.",
    strand: views.strandHtml(null),
    note: "Very early, early, right on time, late or very late.",
  });
  for (const year of calc.STATIC_YEARS) {
    card(`cards/${year}.png`, {
      bucket: calc.bucketForYear(year).id,
      headline: views.headline(year, season),
      detail: calc.formatLongDate(calc.mardiGrasDate(year)),
      strand: views.strandHtml(year),
      note: views.strandSummary(year),
    });
  }

  squareIcon(180, resolve(root, "apple-touch-icon.png"), icon.replace('rx="14"', 'rx="0"'));
  const sizes = [16, 32, 48].map((size) => {
    const file = join(work, `icon-${size}.png`);
    squareIcon(size, file, icon);
    return file;
  });
  execFileSync("magick", [...sizes, resolve(root, "favicon.ico")]);
  console.log(`Rendered ${calc.STATIC_YEARS.length + 1} share cards, favicon.ico and apple-touch-icon.png.`);
} finally {
  rmSync(work, { recursive: true, force: true });
}
