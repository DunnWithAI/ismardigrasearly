// ABOUTME: Tests for Mardi Gras dates, the five buckets, and the copy built from them.
// ABOUTME: Run with `node --test`.
const test = require("node:test");
const assert = require("node:assert/strict");
const { existsSync, readFileSync } = require("node:fs");
const { resolve } = require("node:path");
const calc = require("../calculator.js");
const views = require("../views.js");

test("known Mardi Gras dates", () => {
  const known = { 2018: "Feb 13", 2024: "Feb 13", 2025: "Mar 4", 2026: "Feb 17", 2027: "Feb 9", 2028: "Feb 29", 2038: "Mar 9" };
  for (const [year, label] of Object.entries(known)) {
    assert.equal(calc.formatDate(calc.mardiGrasDate(Number(year))), label);
  }
});

test("every year from 1583 to 9999 is a Tuesday on one of the 36 dates", () => {
  assert.equal(calc.possibleDates.length, 36);
  for (let year = 1583; year <= 9999; year++) {
    const date = calc.mardiGrasDate(year);
    assert.equal(date.getUTCDay(), 2, String(year));
    assert.notEqual(calc.findDateIndex(date), -1, String(year));
  }
});

test("the five buckets cover all 36 dates once, in order", () => {
  assert.deepEqual(calc.BUCKETS.map((b) => b.name), ["Very Early", "Early", "Right on Time", "Late", "Very Late"]);
  let next = 0;
  for (const bucket of calc.BUCKETS) {
    assert.equal(bucket.first, next);
    next = bucket.last + 1;
  }
  assert.equal(next, 36);
});

test("bucket edges fall on the published dates", () => {
  assert.deepEqual(calc.BUCKETS.map(calc.bucketRange), [
    "Feb 3–9", "Feb 10–16", "Feb 17–24", "Feb 25–Mar 2", "Mar 3–9",
  ]);
});

test("years land in the right bucket", () => {
  const expected = { 2025: "Very Late", 2026: "Right on Time", 2027: "Very Early", 2028: "Late", 2029: "Early", 2030: "Very Late" };
  for (const [year, name] of Object.entries(expected)) {
    assert.equal(calc.bucketForYear(Number(year)).name, name);
  }
});

test("the answer says yes or no, and uses past tense for finished seasons", () => {
  assert.equal(calc.yearAnswer(2027, 2027), "Yes. Mardi Gras 2027 is very early.");
  assert.equal(calc.yearAnswer(2028, 2027), "No. Mardi Gras 2028 is late.");
  assert.equal(calc.yearAnswer(2026, 2027), "No. Mardi Gras 2026 was right on time.");
});

test("titles carry the year, verdict and date", () => {
  assert.equal(calc.yearTitle(2028), "Mardi Gras 2028: Late, Fat Tuesday Feb 29");
  assert.equal(calc.yearTitle(2026), "Mardi Gras 2026: Right on Time, Fat Tuesday Feb 17");
});

test("year titles, descriptions and cards never go stale", () => {
  for (const year of calc.STATIC_YEARS) {
    for (const copy of [calc.yearTitle(year), calc.yearDescription(year), views.cardHeadline(year)]) {
      assert.doesNotMatch(copy, /\b(is|was|it's|that's)\b/i, copy);
    }
    assert.ok(calc.yearTitle(year).length <= 60, calc.yearTitle(year));
    assert.ok(calc.yearDescription(year).length <= 160, calc.yearDescription(year));
  }
});

test("home title stays different from the year page title", () => {
  assert.notEqual(calc.homeTitle(2027), calc.yearTitle(2027));
});

test("ordinals read correctly", () => {
  assert.deepEqual([1, 2, 3, 4, 11, 12, 13, 21, 22, 33].map(calc.ordinal), ["1st", "2nd", "3rd", "4th", "11th", "12th", "13th", "21st", "22nd", "33rd"]);
});

test("king cake days count both ends", () => {
  assert.equal(calc.kingCakeDays(calc.mardiGrasDate(2027)), 35);
  assert.equal(calc.kingCakeDays(calc.mardiGrasDate(2025)), 58);
  assert.equal(calc.kingCakeComparison(2027), "8 fewer than 2026");
  assert.equal(calc.kingCakeComparison(2028), "20 more than 2027");
  assert.equal(calc.kingCakeComparison(1583), "");
});

test("table day counts agree with real years, including leap years", () => {
  const label = (month, day) => calc.kingCakeDaysLabel({ month, day });
  assert.equal(label(1, 9), "35");
  assert.equal(label(1, 29), "55");
  assert.equal(label(2, 4), "58 or 59");
  for (let year = 1900; year <= 2100; year++) {
    const date = calc.mardiGrasDate(year);
    const options = label(date.getUTCMonth(), date.getUTCDate()).split(" or ");
    assert.ok(options.includes(String(calc.kingCakeDays(date))), String(year));
  }
});

test("the season rolls over at midnight in New Orleans, not UTC", () => {
  assert.equal(calc.currentSeason(new Date("2027-02-10T03:00:00Z")), 2027); // 9pm on Fat Tuesday
  assert.equal(calc.currentSeason(new Date("2027-02-10T06:30:00Z")), 2028); // Ash Wednesday
  assert.equal(calc.currentSeason(new Date("2026-12-02T18:00:00Z")), 2027);
});

test("year validation", () => {
  for (const year of ["1583", "2027", 9999]) assert.equal(calc.validYear(year), true);
  for (const year of ["1582", "10000", "", null, "20x7"]) assert.equal(calc.validYear(year), false);
});

test("years from 1900 to 3000 have pages, and 2000 to 2050 are featured", () => {
  const edges = (years) => [years[0], years.at(-1), years.length];
  assert.deepEqual(edges(calc.STATIC_YEARS), [1900, 3000, 1101]);
  assert.deepEqual(edges(calc.FEATURED_YEARS), [2000, 2050, 51]);
});

test("the chart shows 23 years that include the chosen one", () => {
  for (const year of [1583, 1899, 1900, 2010, 2027, 2100, 3000, 3001, 9999]) {
    const years = calc.chartYears(year);
    assert.equal(years.length, 23, String(year));
    assert.ok(years.includes(year), String(year));
    years.forEach((value, i) => assert.equal(value, years[0] + i));
  }
  assert.equal(calc.chartYears(2027)[0], 2018);
  assert.equal(calc.chartYears(2018)[0], 2018);
  assert.equal(calc.chartYears(2040)[0], 2018);
  assert.equal(calc.chartYears(1583)[0], 1583);
  assert.equal(calc.chartYears(9999).at(-1), 9999);
});

test("charts on published pages only link to published pages", () => {
  for (const year of calc.STATIC_YEARS) {
    assert.ok(calc.chartYears(year).every((value) => calc.STATIC_YEARS.includes(value)), String(year));
  }
});

test("only years without a page are marked nofollow", () => {
  assert.equal(views.linkAttributes(2027), 'href="/2027"');
  assert.equal(views.linkAttributes(1876), 'href="/?year=1876" rel="nofollow"');
});

test("every featured year has a share card", () => {
  for (const year of calc.FEATURED_YEARS) {
    assert.ok(existsSync(resolve(__dirname, `../cards/${year}.png`)), String(year));
  }
});

test("year links use real pages when they exist", () => {
  assert.equal(calc.yearPath(2027), "/2027");
  assert.equal(calc.yearPath(1900), "/1900");
  assert.equal(calc.yearPath(3000), "/3000");
  assert.equal(calc.yearPath(1899), "/?year=1899");
  assert.equal(calc.yearPath(3001), "/?year=3001");
});

test("finds the years a date happened before and after", () => {
  assert.deepEqual(calc.neighborYears(calc.findDateIndex(calc.mardiGrasDate(2038)), 2038), { before: 1943, after: 2190 });
  assert.deepEqual(calc.neighborYears(0, 2027), { before: 1818, after: 2285 });
  assert.equal(calc.neighborYears(0, 1590).before, null);
});

test("neighbor years land on the same date, with none in between", () => {
  for (const year of calc.STATIC_YEARS) {
    const index = calc.findDateIndex(calc.mardiGrasDate(year));
    const { before, after } = calc.neighborYears(index, year);
    for (let other = before; other <= after; other++) {
      const matches = calc.findDateIndex(calc.mardiGrasDate(other)) === index;
      assert.equal(matches, [before, year, after].includes(other), `${year}: ${other}`);
    }
  }
});

test("rarity matches how often each date comes up", () => {
  const rarity = (month, day) => calc.rarityForIndex(calc.findDateIndex(new Date(Date.UTC(2020, month, day))));
  assert.equal(rarity(1, 3).name, "Very rare");
  assert.equal(rarity(1, 29).name, "Very rare");
  assert.equal(rarity(2, 9).name, "Very rare");
  assert.equal(rarity(1, 6).name, "Rare");
  assert.equal(rarity(2, 8).name, "Rare");
  assert.equal(rarity(1, 7).name, "Uncommon");
  assert.equal(rarity(1, 9).name, "Common");
  assert.equal(rarity(1, 9).everyYears, 30);
});

test("shares of all dates add up to one", () => {
  const total = calc.possibleDates.reduce((sum, _, index) => sum + calc.rarityForIndex(index).share, 0);
  assert.ok(Math.abs(total - 1) < 1e-9);
});

test("rare dates mention their last time in the description", () => {
  assert.match(calc.yearDescription(2028), /First on Feb 29 since 1876/);
  assert.doesNotMatch(calc.yearDescription(2027), /since/);
});

const featuredPages = ["index", ...calc.FEATURED_YEARS].map((name) => readFileSync(resolve(__dirname, `../${name}.html`), "utf8"));

test("the parade answer links to the season's schedule and Carnival Score", () => {
  for (const html of featuredPages) {
    const season = html.match(/data-season="(\d+)"/)[1];
    const answer = html.match(/<summary>When do the parades roll\?<\/summary>\s*<p>(.*)<\/p>/)[1];
    assert.equal(answer, `New Orleans parades fill the weeks before Mardi Gras Day, with the big float parades on the final two weekends. Check every parade's date, start time, and route on the <a href="https://mardigras.fyi/parades/${season}">${season} New Orleans parade schedule</a>, or check how many parades you can walk to from any address with <a href="https://mardigras.fyi/score">Carnival Score</a>.`);
  }
});

test("the dates table is followed by a link to exact Carnival dates", () => {
  for (const html of featuredPages) {
    const next = html.match(/id="datesTable">[^]*?<\/table><\/div>\s*<p>(.*)<\/p>/)[1];
    assert.equal(next, 'For exact Carnival start dates, parade weekends, and Ash Wednesday from 2026 through 2036, see the <a href="https://mardigras.fyi/dates">Mardi Gras dates table on Mardi Gras FYI</a>.');
  }
});
