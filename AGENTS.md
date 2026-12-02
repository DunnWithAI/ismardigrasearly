# Repository Guidelines

## Project Structure & Module Organization
- `src/template.html` is the single page layout and metadata.
- `styles.css` holds all styling.
- `calculator.js` contains date logic, buckets and copy; `views.js` renders year-specific HTML; `script.js` handles the DOM and URLs.
- `index.html`, `YYYY.html` and `sitemap.xml` are generated; edit the shared source instead.
- `og-image.png`, `cards/*.png`, `favicon.ico` and `apple-touch-icon.png` are generated from the same code and `favicon.svg`.
- `years/` holds the generated pages outside 2000–2050. Git ignores it; the workflow builds and publishes it.
- `_config.yml` keeps docs and tooling off the public site.
- `is-mardi-gras-early.prd` captures the original product notes.

## Build, Test, and Development Commands
- Preview with `node scripts/serve.cjs` at `http://127.0.0.1:8000/` (supports clean year URLs).
- Test with `node --test`.
- After changing the layout, shared code, or year list, run `node scripts/generate-pages.cjs`.
- Verify generated files with `node scripts/generate-pages.cjs --check`.
- After changing buckets, colors, the font or `favicon.svg`, run `node scripts/generate-images.cjs`.

## Coding Style & Naming Conventions
- Indentation: 2 spaces in HTML/CSS/JS.
- JavaScript uses double quotes and semicolons.
- Prefer clear, descriptive names for DOM hooks (e.g., `mardiDate`, `breakdownTable`).
- File names are lowercase with hyphens when multi-word (e.g., `og-image.png`).

## Testing Guidelines
- `tests/` covers dates, buckets and copy with Node's built-in test runner.
- Manual verification: open `/`, change the year, and confirm the answer, color, beads and chart update without console errors. Check phone width.

## Commit & Pull Request Guidelines
- Commits use short, imperative, sentence-style messages (examples: "Initial site build", "Tighten links, add CNAME, ignore DS_Store").
- Keep commits focused on a single change area.
- PRs should include a concise description of the change and, for visual updates, before/after screenshots.

## Configuration & Content Notes
- SEO and social metadata live in `src/template.html`.
- Fraunces Bold is self-hosted for headings; body text uses the system font.
