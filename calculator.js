// ABOUTME: Mardi Gras date math, the five early-to-late buckets, and the copy built from them.
// ABOUTME: Shared by the browser and the page generator.
const MS_DAY = 24 * 60 * 60 * 1000;
const FIRST_YEAR = 1583;
const LAST_YEAR = 9999;
const FIRST_STATIC_YEAR = 1900;
const LAST_STATIC_YEAR = 3000;
const CHART_LENGTH = 23;
const MAIN_CHART_START = 2018;
const STATIC_YEARS = yearsFrom(FIRST_STATIC_YEAR, LAST_STATIC_YEAR - FIRST_STATIC_YEAR + 1);
// The years people look up: these get their own share card and a place in the sitemap.
const FEATURED_YEARS = yearsFrom(2000, 51);
const MONTHS = ["Jan", "Feb", "Mar"];
const possibleDates = buildPossibleDates();

// first and last are positions in possibleDates: seven dates each, eight in the middle.
const BUCKETS = [
  { id: "very-early", name: "Very Early", answer: "Yes", first: 0, last: 6, tagline: "Blink and you'll miss it." },
  { id: "early", name: "Early", answer: "Yes", first: 7, last: 13, tagline: "Take that tree down fast." },
  { id: "right-on-time", name: "Right on Time", answer: "No", first: 14, last: 21, tagline: "Nobody gets to complain." },
  { id: "late", name: "Late", answer: "No", first: 22, last: 28, tagline: "Pace yourself on the king cake." },
  { id: "very-late", name: "Very Late", answer: "No", first: 29, last: 35, tagline: "Are we still doing this?" },
];

// How often a date comes up, as a share of all years. Checked from rarest to most common.
const RARITIES = [
  { name: "Very rare", below: 0.01 },
  { name: "Rare", below: 0.02 },
  { name: "Uncommon", below: 0.028 },
  { name: "Common", below: 1 },
];
let dateShares = null;

function yearsFrom(start, count) {
  return Array.from({ length: count }, (_, i) => start + i);
}

function buildPossibleDates() {
  const dates = [];
  const baseYear = 2020; // leap year to include Feb 29
  const start = Date.UTC(baseYear, 1, 3);
  const end = Date.UTC(baseYear, 2, 9);

  for (let time = start; time <= end; time += MS_DAY) {
    const date = new Date(time);
    dates.push({ month: date.getUTCMonth(), day: date.getUTCDate() });
  }

  return dates;
}

function easterDate(year) {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;

  return new Date(Date.UTC(year, month - 1, day));
}

function mardiGrasDate(year) {
  return new Date(easterDate(year).getTime() - 47 * MS_DAY);
}

function currentSeason(now = new Date()) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", {
      timeZone: "America/Chicago", year: "numeric", month: "numeric", day: "numeric",
    }).formatToParts(now).map(({ type, value }) => [type, Number(value)])
  );
  const today = Date.UTC(parts.year, parts.month - 1, parts.day);
  return today > mardiGrasDate(parts.year).getTime() ? parts.year + 1 : parts.year;
}

function kingCakeDays(mardiDate) {
  const jan6 = Date.UTC(mardiDate.getUTCFullYear(), 0, 6);
  return Math.round((mardiDate.getTime() - jan6) / MS_DAY) + 1;
}

// March dates come one day later in leap years, so they have two possible counts.
function kingCakeDaysLabel({ month, day }) {
  const leapYearDays = kingCakeDays(new Date(Date.UTC(2020, month, day)));
  return month === 2 ? `${leapYearDays - 1} or ${leapYearDays}` : String(leapYearDays);
}

function kingCakeComparison(year) {
  if (year <= FIRST_YEAR) return "";
  const change = kingCakeDays(mardiGrasDate(year)) - kingCakeDays(mardiGrasDate(year - 1));
  return `${Math.abs(change)} ${change < 0 ? "fewer" : "more"} than ${year - 1}`;
}

function formatMonthDay({ month, day }) {
  return `${MONTHS[month]} ${day}`;
}

function formatDate(date) {
  return formatMonthDay({ month: date.getUTCMonth(), day: date.getUTCDate() });
}

function formatLongDate(date, withYear = true) {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long", month: "long", day: "numeric", year: withYear ? "numeric" : undefined, timeZone: "UTC",
  }).format(date);
}

function ordinal(number) {
  const teen = number % 100 >= 11 && number % 100 <= 13;
  const suffix = teen ? "th" : { 1: "st", 2: "nd", 3: "rd" }[number % 10] || "th";
  return `${number}${suffix}`;
}

function findDateIndex(date) {
  return possibleDates.findIndex(
    (item) => item.month === date.getUTCMonth() && item.day === date.getUTCDate()
  );
}

function sharesByDate() {
  if (!dateShares) {
    const counts = possibleDates.map(() => 0);
    for (let year = FIRST_YEAR; year <= LAST_YEAR; year++) {
      counts[findDateIndex(mardiGrasDate(year))]++;
    }
    dateShares = counts.map((count) => count / (LAST_YEAR - FIRST_YEAR + 1));
  }
  return dateShares;
}

function rarityForIndex(index) {
  const shares = sharesByDate();
  const share = shares[index];
  return {
    name: RARITIES.find(({ below }) => share < below).name,
    share,
    relative: share / Math.max(...shares),
    everyYears: Math.round(1 / share / 5) * 5, // an estimate, so round to the nearest 5
  };
}

// The closest years before and after the given one when Mardi Gras lands on this date.
function neighborYears(index, year) {
  const search = (step) => {
    for (let other = year + step; other >= FIRST_YEAR && other <= LAST_YEAR; other += step) {
      if (findDateIndex(mardiGrasDate(other)) === index) return other;
    }
    return null;
  };
  return { before: search(-1), after: search(1) };
}

function bucketForIndex(index) {
  return BUCKETS.find((bucket) => index >= bucket.first && index <= bucket.last);
}

function bucketForYear(year) {
  return bucketForIndex(findDateIndex(mardiGrasDate(year)));
}

function bucketRange(bucket) {
  const first = possibleDates[bucket.first];
  const last = possibleDates[bucket.last];
  return `${formatMonthDay(first)}–${first.month === last.month ? last.day : formatMonthDay(last)}`;
}

function yearAnswer(year, season) {
  const { answer, name } = bucketForYear(year);
  return `${answer}. Mardi Gras ${year} ${year < season ? "was" : "is"} ${name.toLowerCase()}.`;
}

// Titles and descriptions avoid "is" and "was" so saved pages stay true after the season ends.
function yearTitle(year) {
  return `Mardi Gras ${year}: ${bucketForYear(year).name}, Fat Tuesday ${formatDate(mardiGrasDate(year))}`;
}

function yearDescription(year) {
  const date = mardiGrasDate(year);
  const index = findDateIndex(date);
  const { before } = neighborYears(index, year);
  const rare = rarityForIndex(index).name.toLowerCase().includes("rare");
  const ending = rare && before ? `First on ${formatDate(date)} since ${before}.` : "See how it compares.";
  return `Mardi Gras ${year}: ${formatLongDate(date, false)}. ${bucketForYear(year).name}, with ${kingCakeDays(date)} days of king cake. ${ending}`;
}

function homeTitle(season) {
  const { answer, name } = bucketForYear(season);
  return `Is Mardi Gras Early This Year? ${answer}, ${season} Is ${name}`;
}

function homeDescription(season) {
  const date = mardiGrasDate(season);
  return `Mardi Gras ${season} is ${formatLongDate(date, false)}: ${bucketForYear(season).name.toLowerCase()}. Check any year, see how the date moves, and settle the debate.`;
}

function validYear(value) {
  return /^\d{4}$/.test(String(value)) && Number(value) >= FIRST_YEAR && Number(value) <= LAST_YEAR;
}

function yearPath(year) {
  return STATIC_YEARS.includes(year) ? `/${year}` : `/?year=${year}`;
}

// Most years share one chart. The rest get a chart centered on them, kept to years that have pages
// when the chosen year has one.
function chartYears(year) {
  const main = yearsFrom(MAIN_CHART_START, CHART_LENGTH);
  if (main.includes(year)) return main;
  const [first, last] = STATIC_YEARS.includes(year)
    ? [FIRST_STATIC_YEAR, LAST_STATIC_YEAR]
    : [FIRST_YEAR, LAST_YEAR];
  const centered = year - Math.floor(CHART_LENGTH / 2);
  return yearsFrom(Math.min(Math.max(centered, first), last - CHART_LENGTH + 1), CHART_LENGTH);
}

const MardiGras = {
  STATIC_YEARS, FEATURED_YEARS, FIRST_YEAR, LAST_YEAR, BUCKETS, possibleDates, mardiGrasDate, currentSeason,
  kingCakeDays, kingCakeDaysLabel, kingCakeComparison, formatMonthDay, formatDate,
  formatLongDate, ordinal, findDateIndex, bucketForIndex, bucketForYear, bucketRange,
  rarityForIndex, neighborYears,
  yearAnswer, yearTitle, yearDescription, homeTitle, homeDescription, validYear,
  yearPath, chartYears,
};

if (typeof module !== "undefined" && module.exports) {
  module.exports = MardiGras;
}
