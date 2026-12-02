// ABOUTME: Keeps the page in sync with the chosen year and the URL.
// ABOUTME: The page already holds its answer in HTML; this only redraws it when the year changes.
const year = {
  input: document.getElementById("yearInput"),
  previous: document.getElementById("previousYear"),
  next: document.getElementById("nextYear"),
};
const season = MardiGras.currentSeason();
let shownYear = Number(document.body.dataset.year);

function yearFromUrl() {
  const path = window.location.pathname.match(/^\/(\d{4})(?:\.html)?$/)?.[1];
  const query = new URLSearchParams(window.location.search).get("year");
  // A year path wins even if a conflicting query is appended.
  if (MardiGras.validYear(path)) return Number(path);
  if (MardiGras.validYear(query)) return Number(query);
  return null;
}

function setStep(link, target) {
  const inRange = MardiGras.validYear(target);
  link.toggleAttribute("inert", !inRange);
  link.href = MardiGras.yearPath(inRange ? target : shownYear);
  link.setAttribute("aria-label", String(target));
}

function showYear(value) {
  shownYear = value;
  const isHome = yearFromUrl() === null;
  const hasPage = MardiGras.STATIC_YEARS.includes(value);

  document.title = isHome ? MardiGras.homeTitle(season) : MardiGras.yearTitle(value);
  document.querySelector('meta[name="description"]').content =
    isHome ? MardiGras.homeDescription(season) : MardiGras.yearDescription(value);
  document.querySelector('link[rel="canonical"]').href =
    `https://ismardigrasearly.com${!isHome && hasPage ? `/${value}` : "/"}`;

  document.body.dataset.bucket = MardiGras.bucketForYear(value).id;
  document.getElementById("answer").textContent = Views.headline(value, season);
  document.getElementById("facts").innerHTML = Views.factsHtml(value);
  document.getElementById("strandSummary").textContent = Views.strandSummary(value);
  document.getElementById("strand").innerHTML = Views.strandHtml(value);
  document.getElementById("rarity").innerHTML = Views.rarityHtml(value);
  document.getElementById("chart").innerHTML = Views.chartHtml(value);
  document.getElementById("datesTable").innerHTML = Views.datesTableHtml(value, season);
  document.querySelector('meta[name="theme-color"]').content =
    getComputedStyle(document.body).getPropertyValue("--bucket").trim();

  year.input.value = String(value);
  setStep(year.previous, value - 1);
  setStep(year.next, value + 1);
}

function goToYear(value) {
  if (!MardiGras.validYear(value)) {
    year.input.value = String(shownYear);
    return;
  }
  if (Number(value) === shownYear) return;
  window.history.pushState({}, "", MardiGras.yearPath(Number(value)));
  showYear(Number(value));
}

function stepTo(event, change) {
  if (event.metaKey || event.ctrlKey || event.shiftKey) return;
  event.preventDefault();
  goToYear(shownYear + change);
}

year.previous.addEventListener("click", (event) => stepTo(event, -1));
year.next.addEventListener("click", (event) => stepTo(event, 1));
year.input.addEventListener("change", () => goToYear(year.input.value));
document.getElementById("yearPicker").addEventListener("submit", (event) => {
  event.preventDefault();
  goToYear(year.input.value);
});
window.addEventListener("popstate", () => showYear(yearFromUrl() ?? season));

const requestedYear = yearFromUrl() ?? season;
const hasCleanUrl = window.location.pathname === "/" && yearFromUrl() !== null
  && MardiGras.STATIC_YEARS.includes(requestedYear);
if (hasCleanUrl) {
  window.history.replaceState({}, "", `/${requestedYear}${window.location.hash}`);
}
// Redraw if the page was built for another year, another season or another URL.
if (hasCleanUrl || requestedYear !== shownYear || season !== Number(document.body.dataset.season)) {
  showYear(requestedYear);
}
