# Is Mardi Gras Early?

A tiny static site that answers the age-old New Orleans question: is Mardi Gras early this year?

Yes, of course this was totally vibe coded.

## How it decides

Mardi Gras can land on 36 dates, February 3 to March 9. They split into five even groups:

| Bucket | Dates | Early? |
|---|---|---|
| Very Early | Feb 3–9 | Yes |
| Early | Feb 10–16 | Yes |
| Right on Time | Feb 17–24 | No |
| Late | Feb 25–Mar 2 | No |
| Very Late | Mar 3–9 | No |

Bead size and the "how rare" line come from counting every year from 1583 to 9999.

Edit `BUCKETS` in `calculator.js` to change names, edges or taglines. Colors are in `styles.css`.

## What's inside

- `src/template.html`: the one page layout
- `calculator.js`: date math, buckets and copy
- `views.js`: the parts of the page that change by year
- `script.js`: year picker and URL handling
- `index.html`, `YYYY.html`, `sitemap.xml`: generated, do not edit
- `og-image.png`, `cards/`, `favicon.ico`, `apple-touch-icon.png`: generated images
- `fonts/`: a small Fraunces Bold file (SIL Open Font License)

Plain HTML, CSS and JS. No dependencies. The workflow publishes only the files the site needs. (`_config.yml` hides the rest if Pages is set to publish straight from a branch.)

## Work on it

```sh
node scripts/serve.cjs                  # http://127.0.0.1:8000
node --test                             # date, bucket and copy tests
node scripts/generate-pages.cjs         # rebuild pages and sitemap
node scripts/generate-pages.cjs --check # fail if pages are out of date
node scripts/generate-images.cjs        # rebuild cards and icons (needs Chrome and ImageMagick)
```

## When the season changes

The HTML says which season is next, and whether a year "is" or "was" early.
`.github/workflows/site.yml` checks once a day. The night after Mardi Gras it rebuilds
the pages and share cards and publishes them. It publishes from `main` but never pushes to it.
GitHub Pages must be set to publish from **GitHub Actions** (Settings, Pages, Source).

The files saved in the repo stay on the old season until someone runs the generators again.
That is fine: every publish checks them first and rebuilds them if needed.
To preview another date, set `SITE_DATE`, like `SITE_DATE=2027-02-10T12:00:00Z node scripts/generate-pages.cjs`.

## URLs

Published years (2018–2040) live at `/YYYY`. Other years (1583–9999) work at `/?year=YYYY`
and point search engines to the home page. A year in the path beats a year in the query.
