# Dhatu — Metal Weight & Alloy References

Dhatu is a locally generated static website for metal weight estimates and alloy references. Python and Jinja2 are used only for the build; calculators run in the visitor's browser and send no data to a server. The build creates eight shape calculators for 160 alloy/material choices and an alloy equivalency and properties reference catalog.

## Build and preview

From the project directory, create an environment, install the dependency, and build the site:

```bash
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python build.py
```

Preview the generated files with Python's static file server:

```bash
.venv/bin/python -m http.server 8000 --directory dist
```

Open `http://localhost:8000` in a browser. `dist/` is generated output; edit the templates, static assets, or CSV source data instead of changing files there.

## Landing page design

The main site at `/` is one scrollable page with anchored sections for the landing intro, calculator chooser, alloy library, reference-page links, alloy designation sources, job sheet, and embed builder. Its sticky header highlights the section in view; alloy source lists remain collapsed until opened, while sourced material, density, and formula details remain on their separate `/materials/`, `/density/`, and `/reference/formulas/` pages alongside the existing calculator and reference-detail routes. The hero uses a restrained looping diagram of the eight calculator geometries, with a still image substituted when reduced motion is preferred.

The light-grey, edge-connected hexagon pattern lives in `static/hexagon-grid.svg`; its repeating tile aligns shared edges seamlessly. `static/scroll_page.js` translates, scales, and strains it gently with page scroll, while respecting reduced-motion preferences. Regenerate the hero GIF and reduced-motion still image with `.venv/bin/python tools/generate_geometry_hero.py` after editing that script. Contact: `corrections@dhatu.org.in`.

## Languages

Use the language selector at the upper-right of the site to switch the interface between English, Hindi, Kannada, Tamil, Bengali, Marathi, Gujarati, Telugu, Urdu, and Punjabi. The choice is remembered in the visitor's browser and applied to generated pages and embedded calculators without sending it to a server. Common navigation, calculator controls, messages, and workbook-preview labels are translated; alloy/grade designations, source titles, cited technical data, and some longer source-authored descriptions remain in their original form to preserve traceability. Add or revise interface translations in `static/i18n.js`; have fluent speakers review translations before publication.

## Sample workbook

Open `/workbook-preview/` or use the sample link on the home page to see the format and download `downloads/dhatu-sample-alloy-workbook.xlsx`. The workbook has six sheets: `Read Me`, `Quote Summary`, `Alloy Index`, `Alloy Properties`, `Shape Types`, and `Pricing`. The quote summary is a filterable, pivot-ready flat table—not a prebuilt Excel PivotTable—so a user can create a PivotTable from it in spreadsheet software. Price and currency fields are blank; there are no live prices, checkout, or payment processing. The material references are owner-verified; they remain reference data rather than certificates or design allowables.

## Check the mobile layout

Build the latest static output and preview it on your computer:

```bash
.venv/bin/python build.py
.venv/bin/python -m http.server 8000 --directory dist
```

Open `http://localhost:8000` in Chrome DevTools and turn on the device toolbar, or use Safari's Responsive Design Mode. Try narrow widths around 320–390 px and tablet width; check the header/language selector, calculator inputs, horizontally scrollable alloy/workbook tables, job sheet, and embed preview.

For a real phone on the same trusted Wi-Fi, stop the first server and start it bound to the local network:

```bash
.venv/bin/python -m http.server 8000 --bind 0.0.0.0 --directory dist
```

Find the computer's private Wi-Fi IP address in its network settings, then open `http://<computer-private-IP>:8000` on the phone. Keep both devices on the same private network, allow the local firewall prompt if needed, and stop the server with `Ctrl+C` when done. Do not expose this temporary, unencrypted preview server to the public internet or forward the port from your router.

## Publication and security notes

Dhatu is a static site: it has no application server, database, accounts, or payment endpoint, which removes many common server-side attack surfaces. That does **not** make it impossible to hack. A public GitHub repository exposes its committed source and data; every deployed page, JavaScript file, and workbook is also public and can be inspected or copied. A compromised GitHub account/repository, build dependency, Cloudflare account, DNS configuration, or deployment pipeline could still change what visitors receive. Never commit passwords, API keys, private verification workbooks, or customer data.

The Cloudflare Pages `_headers` file adds a same-origin Content Security Policy and basic browser security headers; it intentionally allows the generated `/embed/` calculators to be framed by other sites. Inline styles are allowed for the scroll-responsive hexagon effect, while executable scripts remain same-origin only. Cloudflare response headers reduce some browser-side risks but cannot prevent account takeover, malicious commits, software supply-chain issues, data copying, or every browser vulnerability. GitHub Pages does not process Cloudflare's `_headers` file; if deploying through Cloudflare Pages connected to GitHub, review the deployed response headers and keep the embed behavior working.

The source catalog has been owner-verified and no longer carries pending-review labels. Values are still general references, not mill certificates, guaranteed substitutions, or engineering design allowables; use the specified product standard and qualified engineering judgement for design decisions. The site contact is `corrections@dhatu.org.in`. Enable multi-factor authentication on GitHub and Cloudflare, protect the production branch, limit deployment permissions, keep build dependencies current, and check that no secrets are present in repository history. Fluent speakers should review translations before publication.

## GitHub and Cloudflare Pages

The repository is ready to build as a static Cloudflare Pages site. `.gitignore` excludes the local `.venv/`, Python caches, and generated `dist/`; Cloudflare generates `dist/` during deployment from the tracked source files. `.python-version` pins Python 3.12, which Cloudflare Pages supports for its build image ([version guidance](https://developers.cloudflare.com/pages/configuration/build-image/)). `.github/workflows/validate.yml` runs data validation, tests, and a production-URL build for pushes and pull requests.

To upload the project, create an empty GitHub repository, then from this project directory initialize Git if needed, add the repository as `origin`, and push the `main` branch. Do not add credentials, private data, or `.venv/`. GitHub Actions will run the checked-in validation workflow; no deployment secret is required for that workflow.

In Cloudflare, create a Pages project connected to that GitHub repository and set the production branch to `main`. Use build command `python3 -m pip install -r requirements.txt && python3 build.py`, build output directory `dist`, and Python version `3.12` (also recorded in `.python-version`). For the custom domain, add `dhatu.org.in` in the Pages project’s custom-domain settings and follow the DNS instructions Cloudflare presents. This repository does not change DNS, create a Pages project, or deploy the site; confirm the first deployment, HTTPS, canonical URLs, sitemap, and response headers in Cloudflare before announcing the site.

## Source data

`data/materials.csv` and `data/alloys.csv` contain the original catalog data. `data/alloy_additions.csv` adds 110 useful grade choices, their densities, Indian/international designation notes, composition summaries, and two source IDs each; its property profiles summarize typical behavior where values vary by condition. The additions include aerospace superalloys, automotive steels and aluminium grades, and nuclear zirconium alloys. `data/sources.csv` contains the corresponding references. The owner has confirmed all 160 catalog records and their cited sources; their verification dates are recorded in the CSV files. The references are not mill certificates, guaranteed equivalencies, or engineering design values. The seven original generic material categories remain available and are explicitly not grade-specific. `data/shapes.csv` contains each shape's formula identifier, input definitions as JSON, formula explanation, formula sources, and geometry caveats. Shape dimensions are entered in mm and length in m, with kg or lb output.

Open `/alloys/` in the generated site to search and compare the 160 entries, then select an alloy for its detail page. Each detail page links to all eight matching shape calculators. The calculated weights use the alloy density recorded in the source data; reference data should not be treated as certified material information or engineering design values. The suggested catalog title is **Alloy Compass: Indian & International Equivalents**.

`data/grades.csv` has the expected schema but no rows because the guide's owner verification workbook was not supplied. Only rows with `verification_status=verified` are published. `data/changelog.csv` is reserved for sourced update history.

Run `.venv/bin/python validate.py` to check the CSV files without building the site. Invalid or missing values stop the build with a row-specific message. Run `.venv/bin/python -m unittest discover -s tests -v` for validation and formula regression tests; the JavaScript formula tests use macOS `osascript` and are skipped where that runtime is unavailable.

The build defaults canonical URLs, sitemap entries, and `robots.txt` to `https://dhatu.org.in`. Override `SITE_URL` only when intentionally building for a different hostname, such as a local-only test build. The domain and hosting still need to be attached to a Cloudflare Pages project by the owner.

## Calculator embeds

The build creates a noindex embed page for each calculator and the `/embed-builder/` page generates an iframe snippet with a live preview and a link back to the full calculator. Open `/static/embed-test.html` in the local preview to inspect the iframe fixture. `static/_headers` supplies the Netlify-style framing and noindex headers; adapt those headers if you choose a different host.

## Browser-local sharing and job sheets

Calculator inputs are saved on-device only when the visitor checks the remember option. A share link contains the selected dimensions, quantity, output unit, and optional price; treat it as containing that price. WhatsApp sharing opens only after the visitor clicks its button. The Dhatu-branded job sheet presents selected items as a horizontally scrollable quotation table, prints only its selected items and totals, and supports user-initiated CSV and single-PDF downloads. The PDF includes the quotation table, numbered references for selected materials on separate source pages, and the liability/engineering disclaimer; PDF generation runs locally in the browser. The sheet remains usable if browser storage is unavailable.
