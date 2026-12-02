// ABOUTME: Builds index.html, the year pages and sitemap.xml from src/template.html.
// ABOUTME: Pass --check to fail if any generated file is out of date.
const { readFileSync, writeFileSync } = require("node:fs");
const { resolve } = require("node:path");
const calc = require("../calculator.js");
const views = require("../views.js");

const root = resolve(__dirname, "..");
const check = process.argv.includes("--check");
const origin = "https://ismardigrasearly.com";
const season = require("./build-season.cjs");
const template = readFileSync(resolve(root, "src/template.html"), "utf8");
const styles = readFileSync(resolve(root, "styles.css"), "utf8");
const escape = (value) => String(value).replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");

function fill(source, values) {
  return source.replace(/{{(\w+)}}/g, (_, key) => {
    if (!(key in values)) throw new Error(`Template value missing: ${key}`);
    return values[key];
  });
}

function output(file, content) {
  if (!check) return writeFileSync(resolve(root, file), content);
  let current = null;
  try {
    current = readFileSync(resolve(root, file), "utf8");
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
  if (current !== content) {
    throw new Error(`${file} is stale; run node scripts/generate-pages.cjs`);
  }
}

function bucketColor(id) {
  return styles.match(new RegExp(`\\[data-bucket="${id}"\\] { --bucket: (#\\w+)`))[1];
}

function page(year, { isHome }) {
  const title = isHome ? calc.homeTitle(season) : calc.yearTitle(year, season);
  const description = isHome ? calc.homeDescription(season) : calc.yearDescription(year, season);
  const url = isHome ? `${origin}/` : `${origin}/${year}`;
  const website = { "@type": "WebSite", name: "Is Mardi Gras Early?", url: `${origin}/` };
  const structuredData = isHome
    ? { "@context": "https://schema.org", ...website, description }
    : { "@context": "https://schema.org", "@type": "WebPage", name: title, url, description, isPartOf: website };
  return fill(template, {
    title: escape(title),
    description: escape(description),
    url,
    image: `${origin}/${isHome ? "og-image" : `cards/${year}`}.png`,
    imageAlt: escape(isHome ? "Is Mardi Gras Early?" : calc.yearAnswer(year, season)),
    themeColor: bucketColor(calc.bucketForYear(year).id),
    structuredData: JSON.stringify(structuredData),
    year,
    season,
    bucket: calc.bucketForYear(year).id,
    answer: escape(views.headline(year, season)),
    previousYear: year - 1,
    previousPath: calc.yearPath(year - 1),
    nextYear: year + 1,
    nextPath: calc.yearPath(year + 1),
    facts: views.factsHtml(year),
    strandSummary: views.strandSummary(year),
    strand: views.strandHtml(year),
    rarity: views.rarityHtml(year),
    bucketKey: views.bucketKeyHtml(),
    chart: views.chartHtml(year),
    datesTable: views.datesTableHtml(year, season),
  });
}

output("index.html", page(season, { isHome: true }));
for (const year of calc.STATIC_YEARS) {
  output(`${year}.html`, page(year, { isHome: false }));
}

const paths = ["/", ...calc.STATIC_YEARS.map((year) => `/${year}`)];
output("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths.map((path) => `  <url><loc>${origin}${path}</loc></url>`).join("\n")}\n</urlset>\n`);
console.log(`${check ? "Checked" : "Generated"} the home page, ${calc.STATIC_YEARS.length} year pages and sitemap.xml.`);
