// ABOUTME: The season the generators build for: the coming one, unless SITE_DATE says otherwise.
// ABOUTME: SITE_DATE (like 2027-02-10T12:00:00Z) lets us rehearse the day after Mardi Gras.
const { currentSeason } = require("../calculator.js");

const now = process.env.SITE_DATE ? new Date(process.env.SITE_DATE) : new Date();
if (Number.isNaN(now.getTime())) throw new Error(`SITE_DATE is not a date: ${process.env.SITE_DATE}`);

module.exports = currentSeason(now);
