// ABOUTME: HTML for the parts of the page that change by year: the facts, bead strand, and yearly chart.
// ABOUTME: Shared by the browser and the page generator so both render the same markup.
const calc = typeof require === "function" ? require("./calculator.js") : MardiGras;

// Horizontal center of a date, as a percentage of the 36-date scale.
function datePosition(index) {
  return Number((((index + 0.5) / calc.possibleDates.length) * 100).toFixed(2));
}

// Keeps "Mardi Gras" from splitting across lines.
function headline(year, season) {
  return calc.yearAnswer(year, season).replace("Mardi Gras", "Mardi\u00a0Gras");
}

// Keeps the question on one line and the verdict on the next.
function cardHeadline(year) {
  const { name } = calc.bucketForYear(year);
  return `Mardi\u00a0Gras\u00a0${year}? ${name[0]}${name.slice(1).toLowerCase()}.`;
}

// Years without their own page open the calculator, which crawlers can't read, so they skip it.
function linkAttributes(year) {
  return `href="${calc.yearPath(year)}"${calc.STATIC_YEARS.includes(year) ? "" : ' rel="nofollow"'}`;
}

function factsHtml(year) {
  const date = calc.mardiGrasDate(year);
  const comparison = calc.kingCakeComparison(year);
  return `<p class="date">${calc.formatLongDate(date)}</p>
        <p>${calc.bucketForYear(year).tagline}</p>
        <p>${calc.kingCakeDays(date)} days of king cake${comparison ? `, ${comparison}` : ""}.</p>`;
}

function bucketKeyHtml() {
  return calc.BUCKETS.map((bucket) => {
    const days = bucket.last - bucket.first + 1;
    return `<li style="--days: ${days}" data-bucket="${bucket.id}"><strong>${bucket.name}</strong> <span>${calc.bucketRange(bucket)}</span></li>`;
  }).join("\n          ");
}

// Pass null for a strand with no year picked out.
function strandHtml(year) {
  const selected = year === null ? -1 : calc.findDateIndex(calc.mardiGrasDate(year));
  return calc.possibleDates.map((_, index) => {
    const current = index === selected ? ' class="current"' : "";
    // Bead area follows how often the date comes up, so width uses the square root.
    const size = Math.round(Math.sqrt(calc.rarityForIndex(index).relative) * 100);
    return `<i data-bucket="${calc.bucketForIndex(index).id}" style="--size: ${size}"${current}></i>`;
  }).join("");
}

function strandSummary(year) {
  const index = calc.findDateIndex(calc.mardiGrasDate(year));
  return `${calc.formatDate(calc.mardiGrasDate(year))} is the ${calc.ordinal(index + 1)} of 36 possible dates.`;
}

function yearLink(year) {
  return `<a ${linkAttributes(year)}>${year}</a>`;
}

function rarityHtml(year) {
  const index = calc.findDateIndex(calc.mardiGrasDate(year));
  const { name, everyYears } = calc.rarityForIndex(index);
  const { before, after } = calc.neighborYears(index, year);
  const facts = [
    ["How rare?", `${name}, about once every ${everyYears} years`],
    [`Last before ${year}`, before ? yearLink(before) : `Before ${calc.FIRST_YEAR}`],
    [`Next after ${year}`, after ? yearLink(after) : `After ${calc.LAST_YEAR}`],
  ];
  return facts.map(([term, value]) => `<div><dt>${term}</dt><dd>${value}</dd></div>`).join("\n          ");
}

function chartHtml(year) {
  const years = calc.chartYears(year);
  const points = years.map((item, row) => {
    const index = calc.findDateIndex(calc.mardiGrasDate(item));
    return `${datePosition(index)},${row + 0.5}`;
  }).join(" ");
  const rows = years.map((item) => {
    const date = calc.mardiGrasDate(item);
    const bucket = calc.bucketForYear(item);
    const current = item === year ? ' aria-current="true"' : "";
    return `<li><a ${linkAttributes(item)} data-bucket="${bucket.id}"${current}><span class="chart-year">${item}</span> <span class="chart-plot"><i style="left: ${datePosition(calc.findDateIndex(date))}%"></i></span> <span class="chart-date">${calc.formatDate(date)}</span> <span class="chart-bucket">${bucket.name}</span></a></li>`;
  }).join("\n            ");
  const bands = calc.BUCKETS.map((bucket) => `<span>${bucket.name}</span>`).join("");
  return `<div class="chart-bands" aria-hidden="true">${bands}</div>
          <div class="chart-body"><svg class="chart-string" viewBox="0 0 100 ${years.length}" preserveAspectRatio="none" aria-hidden="true"><polyline points="${points}" /></svg>
          <ol class="chart-rows">
            ${rows}
          </ol></div>`;
}

function datesTableHtml(year, season) {
  const selected = calc.findDateIndex(calc.mardiGrasDate(year));
  return calc.possibleDates.map((date, index) => {
    const bucket = calc.bucketForIndex(index);
    const last = calc.neighborYears(index, season).before;
    const next = calc.neighborYears(index, season - 1).after; // includes the coming season
    const current = index === selected ? ' aria-current="true"' : "";
    return `<tr data-bucket="${bucket.id}"${current}><td>${calc.formatMonthDay(date)}</td><td><i></i>${bucket.name}</td><td>${calc.kingCakeDaysLabel(date)}</td><td>${calc.rarityForIndex(index).everyYears} yrs</td><td>${last}</td><td>${next}</td></tr>`;
  }).join("\n              ");
}

const Views = {
  headline, cardHeadline, linkAttributes, factsHtml, bucketKeyHtml, strandHtml, strandSummary, rarityHtml, chartHtml, datesTableHtml,
};

if (typeof module !== "undefined" && module.exports) {
  module.exports = Views;
}
