import contextlib
import io
import json
import re
import shutil
import subprocess
import unittest
import xml.etree.ElementTree as ET
from zipfile import ZipFile
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit

import build
from PIL import Image


PROJECT_ROOT = Path(__file__).resolve().parents[1]
DIST_DIR = PROJECT_ROOT / "dist"
SITEMAP_NAMESPACE = {"s": "http://www.sitemaps.org/schemas/sitemap/0.9"}
JAVASCRIPT_RUNNER = shutil.which("osascript")


class InternalReferenceCollector(HTMLParser):
    def __init__(self):
        super().__init__()
        self.references = []

    def handle_starttag(self, tag, attributes):
        attribute_map = dict(attributes)
        for attribute in ("href", "src"):
            value = attribute_map.get(attribute)
            if value:
                self.references.append(value)


class StaticBuildOutputTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        with contextlib.redirect_stdout(io.StringIO()):
            if build.main() != 0:
                raise RuntimeError("Static-site build failed during output tests.")

    def test_sitemap_includes_pages_but_excludes_noindex_embeds(self):
        sitemap = ET.parse(DIST_DIR / "sitemap.xml").getroot()
        urls = [
            item.find("s:loc", SITEMAP_NAMESPACE).text
            for item in sitemap.findall("s:url", SITEMAP_NAMESPACE)
        ]
        embed_pages = list((DIST_DIR / "embed").rglob("index.html"))

        self.assertEqual(len(urls), 1779)
        self.assertEqual(len(embed_pages), 1280)
        self.assertFalse(any("/embed/" in url for url in urls))
        self.assertFalse((DIST_DIR / "grades").exists())
        self.assertTrue(all(url.startswith("https://dhatu.org.in/") for url in urls))
        self.assertIn("https://dhatu.org.in/", urls)
        self.assertIn("https://dhatu.org.in/terms/", urls)
        self.assertIn("https://dhatu.org.in/privacy/", urls)
        self.assertIn("Sitemap: https://dhatu.org.in/sitemap.xml", (DIST_DIR / "robots.txt").read_text())
        self.assertIn('rel="canonical" href="https://dhatu.org.in/"', (DIST_DIR / "index.html").read_text())

    def test_terms_and_privacy_pages_are_generated_and_linked_in_the_footer(self):
        terms = DIST_DIR / "terms" / "index.html"
        privacy = DIST_DIR / "privacy" / "index.html"
        home_page = (DIST_DIR / "index.html").read_text(encoding="utf-8")
        calculator_page = (
            DIST_DIR / "calculators" / "round-bar" / "carbon-steel" / "index.html"
        ).read_text(encoding="utf-8")

        self.assertTrue(terms.is_file())
        self.assertTrue(privacy.is_file())
        for page in (home_page, calculator_page):
            self.assertIn('href="/terms/"', page)
            self.assertIn('href="/privacy/"', page)

        terms_content = terms.read_text(encoding="utf-8")
        self.assertIn("Terms of Use", terms_content)
        self.assertIn("theoretical estimates", terms_content)
        self.assertIn("corrections@dhatu.org.in", terms_content)

        privacy_content = privacy.read_text(encoding="utf-8")
        self.assertIn("Privacy Policy", privacy_content)
        self.assertIn("browser storage", privacy_content)
        self.assertIn("Cloudflare", privacy_content)
        self.assertIn("WhatsApp", privacy_content)

    def test_language_selector_and_translations_are_generated_site_wide(self):
        pages = (
            DIST_DIR / "index.html",
            DIST_DIR / "calculators" / "round-bar" / "carbon-steel" / "index.html",
            DIST_DIR / "alloys" / "index.html",
            DIST_DIR / "materials" / "carbon-steel" / "index.html",
            DIST_DIR / "job-sheet" / "index.html",
            DIST_DIR / "embed-builder" / "index.html",
            DIST_DIR / "embed" / "round-bar" / "carbon-steel" / "index.html",
        )

        for page in pages:
            with self.subTest(page=page):
                content = page.read_text(encoding="utf-8")
                self.assertIn('id="site-language"', content)
                self.assertIn('value="en"', content)
                self.assertIn('value="hi"', content)
                self.assertIn('value="kn"', content)
                self.assertIn('value="ta"', content)
                for language_code in ("bn", "mr", "gu", "te", "ur", "pa"):
                    self.assertIn(f'value="{language_code}"', content)
                self.assertIn('/static/i18n.js', content)

        translations = (DIST_DIR / "static" / "i18n.js").read_text(encoding="utf-8")
        self.assertIn("hi: 1", translations)
        self.assertIn("kn: 2", translations)
        self.assertIn("ta: 3", translations)
        self.assertIn("मुखपृष्ठ", translations)
        self.assertIn("ಮುಖಪುಟ", translations)
        self.assertIn("முகப்பு", translations)
        for translation in ("বাংলা", "मराठी", "ગુજરાતી", "తెలుగు", "اردو", "ਪੰਜਾਬੀ"):
            self.assertIn(translation, (DIST_DIR / "index.html").read_text(encoding="utf-8"))
        for language_code in ("bn", "mr", "gu", "te", "ur", "pa"):
            self.assertIn(f"{language_code}: {{", translations)
        self.assertIn('window.dhatuTranslate', translations)
        self.assertIn("dhatu-language", translations)

    @unittest.skipUnless(JAVASCRIPT_RUNNER, "JavaScriptCore command line is unavailable")
    def test_additional_languages_translate_core_and_workbook_labels(self):
        source = (PROJECT_ROOT / "static" / "i18n.js").read_text(encoding="utf-8")
        script = (
            "const language = {value: 'en', addEventListener: function (name, handler) { this.change = handler; }};"
            "const document = {body: {querySelectorAll: function () { return []; }}, documentElement: {lang: 'en'}, "
            "querySelectorAll: function () { return [language]; }, createTreeWalker: function () { return {nextNode: function () { return null; }}; }, dispatchEvent: function () {}};"
            "const window = {localStorage: {getItem: function () { return 'en'; }, setItem: function () {}}};"
            "const NodeFilter = {SHOW_TEXT: 4}; function CustomEvent() {}"
            f"Function('document', 'window', 'NodeFilter', 'CustomEvent', {json.dumps(source)})(document, window, NodeFilter, CustomEvent);"
            "JSON.stringify(['bn','mr','gu','te','ur','pa'].map(function (code) { language.value = code; language.change(); "
            "return [document.documentElement.lang, window.dhatuTranslate('Home'), window.dhatuTranslate('Sample workbook preview'), "
            "window.dhatuTranslate('Download quotation PDF'), window.dhatuTranslate('Amount')]; }));"
        )
        process = subprocess.run(
            [JAVASCRIPT_RUNNER, "-l", "JavaScript", "-e", script],
            check=True,
            capture_output=True,
            text=True,
        )

        translations = json.loads(process.stdout)
        self.assertEqual([item[0] for item in translations], ["bn", "mr", "gu", "te", "ur", "pa"])
        self.assertTrue(
            all(
                item[1] != "Home"
                and item[2] != "Sample workbook preview"
                and item[3] != "Download quotation PDF"
                and item[4] != "Amount"
                for item in translations
            )
        )

    @unittest.skipUnless(JAVASCRIPT_RUNNER, "JavaScriptCore command line is unavailable")
    def test_download_status_messages_translate_in_all_languages(self):
        source = (PROJECT_ROOT / "static" / "i18n.js").read_text(encoding="utf-8")
        script = (
            "const language = {value: 'en', addEventListener: function (name, handler) { this.change = handler; }};"
            "const document = {body: {querySelectorAll: function () { return []; }}, documentElement: {lang: 'en'}, "
            "querySelectorAll: function () { return [language]; }, createTreeWalker: function () { return {nextNode: function () { return null; }}; }, dispatchEvent: function () {}};"
            "const window = {localStorage: {getItem: function () { return 'en'; }, setItem: function () {}}};"
            "const NodeFilter = {SHOW_TEXT: 4}; function CustomEvent() {}"
            f"Function('document', 'window', 'NodeFilter', 'CustomEvent', {json.dumps(source)})(document, window, NodeFilter, CustomEvent);"
            "JSON.stringify(['en','hi','kn','ta','bn','mr','gu','te','ur','pa'].map(function (code) { language.value = code; language.change(); "
            "return [code, window.dhatuTranslate('CSV download started.'), window.dhatuTranslate('Choose Save to Files from the share menu to save the PDF.')]; }));"
        )
        process = subprocess.run(
            [JAVASCRIPT_RUNNER, "-l", "JavaScript", "-e", script],
            check=True,
            capture_output=True,
            text=True,
        )

        translations = json.loads(process.stdout)
        self.assertEqual([item[0] for item in translations], ["en", "hi", "kn", "ta", "bn", "mr", "gu", "te", "ur", "pa"])
        self.assertTrue(all(item[1] != "CSV download started." for item in translations[1:]))
        self.assertTrue(
            all(item[2] != "Choose Save to Files from the share menu to save the PDF." for item in translations[1:])
        )

    def test_sample_workbook_preview_and_download_have_expected_sheets(self):
        preview = (DIST_DIR / "workbook-preview" / "index.html").read_text(encoding="utf-8")
        self.assertIn("This is a dummy format preview, not a paid download", preview)
        self.assertIn('href="/downloads/dhatu-sample-alloy-workbook.xlsx" download', preview)
        self.assertIn("Quote Summary", preview)
        self.assertIn("Alloy Properties", preview)
        self.assertIn("Shape Types", preview)
        self.assertIn("Pricing", preview)

        workbook_path = DIST_DIR / "downloads" / "dhatu-sample-alloy-workbook.xlsx"
        self.assertTrue(workbook_path.is_file())
        with ZipFile(workbook_path) as workbook:
            self.assertIsNone(workbook.testzip())
            workbook_xml = ET.fromstring(workbook.read("xl/workbook.xml"))
            namespaces = {"x": "http://schemas.openxmlformats.org/spreadsheetml/2006/main"}
            names = [sheet.attrib["name"] for sheet in workbook_xml.findall("x:sheets/x:sheet", namespaces)]
            self.assertEqual(
                names,
                ["Read Me", "Quote Summary", "Alloy Index", "Alloy Properties", "Shape Types", "Pricing"],
            )
            for xml_path in (name for name in workbook.namelist() if name.endswith(".xml")):
                ET.fromstring(workbook.read(xml_path))
            quote_sheet = ET.fromstring(workbook.read("xl/worksheets/sheet2.xml"))
            self.assertEqual(len(quote_sheet.findall("x:sheetData/x:row", namespaces)), 1281)
            self.assertIsNotNone(quote_sheet.find("x:autoFilter", namespaces))
            pricing_xml = workbook.read("xl/worksheets/sheet6.xml").decode("utf-8")
            self.assertIn("Unit price per kg (enter)", pricing_xml)
            self.assertNotIn("<f>", pricing_xml)

    def test_cloudflare_headers_add_safe_defaults_without_disabling_embeds(self):
        headers = (DIST_DIR / "_headers").read_text(encoding="utf-8")
        self.assertIn("X-Content-Type-Options: nosniff", headers)
        self.assertIn("Referrer-Policy: strict-origin-when-cross-origin", headers)
        self.assertIn("object-src 'none'", headers)
        self.assertIn("script-src 'self'", headers)
        self.assertIn("/embed/*", headers)
        self.assertIn("frame-ancestors *", headers)

    def test_static_hosting_build_configuration_is_ready_for_github_and_cloudflare(self):
        version_file = (PROJECT_ROOT / ".python-version").read_text(encoding="utf-8").strip()
        workflow = (PROJECT_ROOT / ".github" / "workflows" / "validate.yml").read_text(encoding="utf-8")
        gitignore = (PROJECT_ROOT / ".gitignore").read_text(encoding="utf-8")
        readme = (PROJECT_ROOT / "README.md").read_text(encoding="utf-8")

        self.assertEqual(version_file, "3.12")
        self.assertIn("actions/checkout", workflow)
        self.assertIn("actions/setup-python", workflow)
        self.assertIn("python -m unittest discover -s tests -v", workflow)
        self.assertIn(".venv/", gitignore)
        self.assertIn("dist/", gitignore)
        self.assertIn("python3 -m pip install -r requirements.txt && python3 build.py", readme)
        self.assertIn("output directory `dist`", readme)
        self.assertIn("dhatu.org.in", readme)

    @unittest.skipUnless(JAVASCRIPT_RUNNER, "JavaScriptCore command line is unavailable")
    def test_language_runtime_localizes_text_and_persists_the_selection(self):
        source = (PROJECT_ROOT / "static" / "i18n.js").read_text(encoding="utf-8")
        script = (
            "const handlers = {};"
            "const language = {value: 'en', dataset: {}, addEventListener: function (name, handler) { handlers[name] = handler; }, "
            "hasAttribute: function () { return false; }, getAttribute: function () { return ''; }, setAttribute: function () {}};"
            "const summary = {dataset: {i18nKey: 'Sources ({count})', i18nCount: '62'}, textContent: 'Sources (62)', "
            "hasAttribute: function (name) { return name === 'data-i18n-key'; }, getAttribute: function () { return ''; }, setAttribute: function () {}};"
            "const body = {querySelectorAll: function () { return [language, summary]; }};"
            "const node = {nodeValue: 'Home', parentElement: {closest: function () { return null; }}};"
            "const document = {body: body, documentElement: {lang: 'en'}, "
            "querySelectorAll: function (selector) { return selector === '[data-language-select]' ? [language] : []; }, "
            "createTreeWalker: function () { let visited = false; return {nextNode: function () { if (visited) return null; visited = true; return node; }}; }, "
            "dispatchEvent: function () {}};"
            "const storage = {value: 'kn'}; const window = {localStorage: {getItem: function () { return storage.value; }, "
            "setItem: function (key, value) { storage.value = value; }}};"
            "const NodeFilter = {SHOW_TEXT: 4}; function CustomEvent() {}"
            f"Function('document', 'window', 'NodeFilter', 'CustomEvent', {json.dumps(source)})(document, window, NodeFilter, CustomEvent);"
            "const initial = [document.documentElement.lang, language.value, node.nodeValue, summary.textContent];"
            "language.value = 'ta'; handlers.change();"
            "JSON.stringify([initial, document.documentElement.lang, language.value, node.nodeValue, summary.textContent, storage.value]);"
        )
        process = subprocess.run(
            [JAVASCRIPT_RUNNER, "-l", "JavaScript", "-e", script],
            check=True,
            capture_output=True,
            text=True,
        )

        self.assertEqual(
            json.loads(process.stdout),
            [["kn", "kn", "ಮುಖಪುಟ", "ಮೂಲಗಳು (62)"], "ta", "ta", "முகப்பு", "ஆதாரங்கள் (62)", "ta"],
        )

    def test_alloy_catalog_and_detail_pages_are_generated(self):
        overview = (DIST_DIR / "alloys" / "index.html").read_text(encoding="utf-8")
        detail_pages = list((DIST_DIR / "alloys").glob("*/index.html"))

        self.assertEqual(len(detail_pages), 160)
        self.assertIn('id="alloy-select"', overview)
        self.assertIn("160 useful alloy and material references", overview)
        self.assertIn("Alloy Compass: Indian &amp; International Equivalents", overview)
        self.assertIn('id="alloy-search"', overview)
        self.assertIn("Indian designation", overview)
        self.assertIn("International equivalents / synonyms", overview)
        self.assertEqual(len(re.findall(r"data-alloy-row", overview)), 160)
        self.assertIn('class="alloy-table-scroll"', overview)
        self.assertIn('href="/alloys/is-2062-e250/"', overview)
        self.assertIn('href="#alloy-source-references"', overview)

        detail = (DIST_DIR / "alloys" / "is-2062-e250" / "index.html").read_text(encoding="utf-8")
        self.assertNotIn("needs owner review", detail.lower())
        self.assertNotIn("unverified", detail.lower())
        self.assertIn("not design allowables", detail.lower())
        self.assertIn("General composition", detail)
        self.assertIn("Mechanical properties", detail)
        self.assertIn("Sources", detail)
        self.assertEqual(detail.count("<option value=\"/alloys/"), 160)

    def test_alloy_picker_requires_family_before_showing_matching_alloys(self):
        pages = (
            DIST_DIR / "index.html",
            DIST_DIR / "alloys" / "index.html",
        )
        expected_families = (
            "Iron alloys",
            "Copper alloys",
            "Nickel alloys",
            "Titanium alloys",
            "Zirconium alloys",
            "Cobalt alloys",
            "Aluminium alloys",
            "Magnesium alloys",
            "Zinc alloys",
        )

        for page in pages:
            with self.subTest(page=page):
                content = page.read_text(encoding="utf-8")
                self.assertIn('id="alloy-family-select"', content)
                self.assertRegex(content, r'<div id="alloy-select-stage"[^>]*\shidden(?:\s|>)')
                self.assertLess(content.index('id="alloy-family-select"'), content.index('id="alloy-select"'))
                self.assertEqual(content.count('data-family="'), 160)
                for family in expected_families:
                    self.assertIn(f'value="{family}"', content)

    @unittest.skipUnless(JAVASCRIPT_RUNNER, "JavaScriptCore command line is unavailable")
    def test_alloy_picker_reveals_family_options_and_navigates_to_selected_alloy(self):
        source = (PROJECT_ROOT / "static" / "alloy_catalog.js").read_text(encoding="utf-8")
        script = (
            "const handlers = {};"
            "const family = {value: '', addEventListener: function (name, handler) { handlers.family = handler; }};"
            "function makeOption(value, family) { return {value: value, dataset: {family: family}, "
            "cloneNode: function () { return makeOption(value, family); }}; }"
            "const options = [makeOption('', ''), makeOption('/alloys/steel/', 'Iron alloys'), "
            "makeOption('/alloys/inconel/', 'Nickel alloys')];"
            "const alloy = {value: '', options: options, disabled: true, "
            "replaceChildren: function () { this.options = Array.from(arguments); this.value = ''; }, "
            "addEventListener: function (name, handler) { handlers.alloy = handler; }};"
            "const stage = {hidden: true}; const destination = {href: ''};"
            "const elements = {'alloy-family-select': family, 'alloy-select': alloy, "
            "'alloy-select-stage': stage, 'alloy-search': null};"
            "const document = {addEventListener: function (name, handler) { handler(); }, "
            "getElementById: function (id) { return elements[id] || null; }, querySelectorAll: function () { return []; }};"
            f"Function('document', 'window', {json.dumps(source)})(document, {{location: {{assign: function (url) {{ destination.href = url; }}}}}});"
            "const initialHidden = stage.hidden; family.value = 'Iron alloys'; handlers.family();"
            "const ironState = [stage.hidden, alloy.disabled, alloy.options.map(function (option) { return option.value; })];"
            "family.value = 'Nickel alloys'; handlers.family(); alloy.value = '/alloys/inconel/'; handlers.alloy();"
            "JSON.stringify([initialHidden, ironState, stage.hidden, alloy.options.map(function (option) { return option.value; }), destination.href]);"
        )
        process = subprocess.run(
            [JAVASCRIPT_RUNNER, "-l", "JavaScript", "-e", script],
            check=True,
            capture_output=True,
            text=True,
        )

        self.assertEqual(
            json.loads(process.stdout),
            [True, [False, False, ["", "/alloys/steel/"]], False, ["", "/alloys/inconel/"], "/alloys/inconel/"],
        )

    def test_industry_specific_alloys_generate_verified_catalog_and_calculator_pages(self):
        alloy_slugs = (
            "cm-247-lc",
            "mar-m-247",
            "rene-80",
            "22mnb5",
            "dp600",
            "adc12",
            "alsi10mg",
            "zircaloy-2",
            "zircaloy-4",
            "zr-2-5-nb",
        )

        for slug in alloy_slugs:
            with self.subTest(alloy=slug):
                detail_path = DIST_DIR / "alloys" / slug / "index.html"
                calculator_pages = list(DIST_DIR.glob(f"calculators/*/{slug}/index.html"))

                self.assertTrue(detail_path.is_file())
                self.assertNotIn("needs owner review", detail_path.read_text(encoding="utf-8").lower())
                self.assertEqual(len(calculator_pages), 8)

    def test_published_reference_pages_do_not_show_pending_review_notices(self):
        pages = list(DIST_DIR.rglob("*.html"))
        stale_status_text = (
            "needs owner review",
            "human review required",
            "unverified",
            "provisional reference data",
            "owner validation required",
            "owner must verify",
            "review status",
        )

        self.assertGreater(len(pages), 0)
        for page in pages:
            content = page.read_text(encoding="utf-8").lower()
            with self.subTest(page=page):
                for phrase in stale_status_text:
                    self.assertNotIn(phrase, content)

        translations = (DIST_DIR / "static" / "i18n.js").read_text(encoding="utf-8").lower()
        for phrase in stale_status_text:
            self.assertNotIn(phrase, translations)

    @unittest.skipUnless(JAVASCRIPT_RUNNER, "JavaScriptCore command line is unavailable")
    def test_alloy_catalog_search_filters_rows_and_updates_result_count(self):
        source = (PROJECT_ROOT / "static" / "alloy_catalog.js").read_text(encoding="utf-8")
        script = (
            "const handlers = {};"
            "const search = {value: '', addEventListener: function (name, handler) { handlers.input = handler; }};"
            "const rows = [{dataset: {searchText: 'AISI 4140 Iron alloys'}, hidden: false}, "
            "{dataset: {searchText: 'AZ31B Magnesium alloys'}, hidden: false}];"
            "const count = {textContent: ''}; const noResults = {hidden: true};"
            "const elements = {'alloy-select': null, 'alloy-search': search, "
            "'alloy-results-count': count, 'alloy-no-results': noResults};"
            "const document = {addEventListener: function (name, handler) { handler(); }, "
            "getElementById: function (id) { return elements[id] || null; }, "
            "querySelectorAll: function () { return rows; }};"
            f"Function('document', 'window', {json.dumps(source)})(document, {{}});"
            "search.value = 'magnesium'; handlers.input();"
            "const matchingRows = rows.map(function (row) { return row.hidden; });"
            "const noResultsHiddenForMatch = noResults.hidden;"
            "search.value = 'unlisted'; handlers.input();"
            "JSON.stringify([matchingRows, noResultsHiddenForMatch, count.textContent, noResults.hidden]);"
        )
        process = subprocess.run(
            [JAVASCRIPT_RUNNER, "-l", "JavaScript", "-e", script],
            check=True,
            capture_output=True,
            text=True,
        )

        self.assertEqual(
            json.loads(process.stdout),
            [[True, False], True, "Showing 0 of 2 entries.", False],
        )

    def test_alloy_page_navigation_is_available(self):
        home = (DIST_DIR / "index.html").read_text(encoding="utf-8")

        self.assertIn('href="/alloys/"', home)

    def test_homepage_brands_dhatu_and_links_to_distinct_function_pages(self):
        home = (DIST_DIR / "index.html").read_text(encoding="utf-8")
        tool_routes = (
            "/alloys/",
            "/materials/",
            "/density/",
            "/reference/formulas/",
            "/job-sheet/",
            "/embed-builder/",
        )

        self.assertIn("<strong>Dhatu</strong>", home)
        self.assertIn("From raw metal to tested part.", home)
        self.assertIn('href="/calculator/"', home)
        self.assertEqual(home.count('class="tool-card"'), 0)
        for route in tool_routes:
            self.assertIn(f'href="{route}"', home)
        self.assertLess(home.index('<nav aria-label="Main navigation" data-section-navigation>'), home.index('class="home-hero"'))
        self.assertLess(home.index('id="embed-tools"'), home.index('class="home-contact"'))
        self.assertIn('href="mailto:corrections@dhatu.org.in"', home)
        self.assertNotIn("Contact details will be added before launch.", home)
        self.assertNotIn("hero-gallery", home)
        self.assertNotIn("photo-credits", home)
        self.assertIn('class="hero-geometry-animation"', home)
        self.assertIn('src="/static/geometry-forms.gif"', home)
        self.assertIn('media="(prefers-reduced-motion: reduce)"', home)
        self.assertIn('srcset="/static/geometry-forms-still.png"', home)
        self.assertTrue((DIST_DIR / "static" / "geometry-forms.gif").is_file())
        self.assertTrue((DIST_DIR / "static" / "geometry-forms-still.png").is_file())
        with Image.open(DIST_DIR / "static" / "geometry-forms.gif") as geometry_gif:
            self.assertEqual(geometry_gif.n_frames, 8)
        self.assertIn('class="reference-shortcuts"', home)
        self.assertEqual(home.count('class="reference-shortcut"'), 3)
        self.assertNotIn("home-reference-list", home)

        stylesheet = (DIST_DIR / "static" / "style.css").read_text(encoding="utf-8")
        self.assertIn(".home-hero", stylesheet)
        self.assertIn(".hero-geometry-animation", stylesheet)
        self.assertNotIn(".hero-gallery", stylesheet)
        self.assertNotIn(".photo-credits", stylesheet)
        self.assertIn("@media (max-width: 600px)", stylesheet)
        self.assertRegex(
            stylesheet,
            r"@media \(max-width: 820px\)\s*\{\s*\.home-page \.home-hero \{\s*grid-template-columns: minmax\(0, 1fr\);",
        )

        hexagon_asset = (DIST_DIR / "static" / "hexagon-grid.svg").read_text(encoding="utf-8")
        self.assertIn('stroke="#c6cbcf"', hexagon_asset)
        hexagon_svg = ET.fromstring(hexagon_asset)
        svg_namespace = "{http://www.w3.org/2000/svg}"
        pattern = hexagon_svg.find(f"{svg_namespace}defs/{svg_namespace}pattern")
        self.assertIsNotNone(pattern)
        self.assertEqual(pattern.attrib["patternUnits"], "userSpaceOnUse")
        self.assertEqual(len(pattern.findall(f"{svg_namespace}g/{svg_namespace}path")), 4)
        stylesheet = (DIST_DIR / "static" / "style.css").read_text(encoding="utf-8")
        self.assertIn("background-size: 104px 90px", stylesheet)

    def test_homepage_has_anchored_tool_sections_and_a_scroll_highlight_header(self):
        home = (DIST_DIR / "index.html").read_text(encoding="utf-8")
        section_ids = ("home", "calculator", "alloys", "materials", "sources", "job-sheet", "embed-tools")
        positions = [home.index(f'id="{section_id}"') for section_id in section_ids]

        self.assertEqual(positions, sorted(positions))
        self.assertIn('data-section-navigation', home)
        self.assertIn('href="#calculator" data-nav-section="calculator"', home)
        self.assertIn('href="#alloys" data-nav-section="alloys"', home)
        self.assertIn('href="#materials" data-nav-section="materials"', home)
        self.assertIn('href="#sources" data-nav-section="sources"', home)
        self.assertIn('href="#job-sheet" data-nav-section="job-sheet"', home)
        self.assertIn('href="#embed-tools" data-nav-section="embed-tools"', home)
        source_data, load_errors, _ = build.load_data(build.DATA_DIR)
        self.assertFalse(load_errors)
        alloy_source_ids = list(dict.fromkeys(
            source_id
            for alloy in source_data["alloys"]
            for source_id in alloy["source_ids"].split(";")
        ))
        self.assertEqual(home.count('class="source-directory-item"'), len(alloy_source_ids))
        self.assertIn('class="source-directory-link" href="https://emirerristeel.com/wp-content/uploads/2024/08/Stainless-Steel-Equivalent-Grade-Chart-PDF.pdf"', home)
        self.assertNotIn('id="source-ark-metal-weight-formulas"', home)
        self.assertIn(f"Browse all {len(alloy_source_ids)} alloy references", home)
        stylesheet = (DIST_DIR / "static" / "style.css").read_text(encoding="utf-8")
        self.assertRegex(
            stylesheet,
            r"\.source-directory-disclosure:not\(\[open\]\)\s+\.source-directory-list\s*\{[^}]*display:\s*none",
        )
        self.assertIn('class="hexagon-backdrop"', home)
        self.assertIn('data-hexagon-layer', home)

        stylesheet = (DIST_DIR / "static" / "style.css").read_text(encoding="utf-8")
        self.assertRegex(stylesheet, r"\.site-header\s*\{[^}]*position:\s*sticky")
        self.assertIn(".site-header nav a[aria-current=\"location\"]", stylesheet)
        self.assertIn("prefers-reduced-motion: reduce", stylesheet)

    def test_alloy_catalog_sources_are_collapsed_on_home_and_standalone_pages(self):
        pages = (
            DIST_DIR / "index.html",
            DIST_DIR / "alloys" / "index.html",
        )
        stylesheet = (DIST_DIR / "static" / "style.css").read_text(encoding="utf-8")
        self.assertRegex(
            stylesheet,
            r"\.alloy-sources:not\(\[open\]\)\s*>\s*ol\s*\{[^}]*display:\s*none",
        )
        for page in pages:
            with self.subTest(page=page):
                content = page.read_text(encoding="utf-8")
                self.assertRegex(
                    content,
                    r'(?s)<details id="alloy-source-references" class="alloy-sources">\s*'
                    r'<summary(?:\s+[^>]*)?>Sources \(\d+\)</summary>\s*<ol>.*?</ol>\s*</details>',
                )
                self.assertNotRegex(content, r'<details id="alloy-source-references"[^>]*\bopen\b')

    def test_density_and_material_sources_are_collapsed_until_opened(self):
        for page in (
            DIST_DIR / "density" / "carbon-steel" / "index.html",
            DIST_DIR / "materials" / "carbon-steel" / "index.html",
        ):
            with self.subTest(page=page):
                content = page.read_text(encoding="utf-8")
                self.assertRegex(
                    content,
                    r'(?s)<details class="reference-sources-disclosure">\s*'
                    r'<summary(?:\s+[^>]*)?>Sources \(\d+\)</summary>\s*<ul>.*?</ul>\s*</details>',
                )
                self.assertNotRegex(content, r'<details class="reference-sources-disclosure"[^>]*\bopen\b')

    @unittest.skipUnless(JAVASCRIPT_RUNNER, "JavaScriptCore command line is unavailable")
    def test_scroll_navigation_tracks_sections_and_deforms_hexagons(self):
        source = (PROJECT_ROOT / "static" / "scroll_page.js").read_text(encoding="utf-8")
        script = (
            "const sectionIds = ['home', 'calculator', 'alloys', 'materials', 'sources', 'job-sheet', 'embed-tools'];"
            "const tops = {home: 0, calculator: 1200, alloys: 2200, materials: 3200, sources: 4200, 'job-sheet': 5200, 'embed-tools': 6200};"
            "const listeners = {}; const links = sectionIds.map(function (id) { return {dataset: {navSection: id}, "
            "attributes: {}, setAttribute: function (name, value) { this.attributes[name] = value; }, "
            "removeAttribute: function (name) { delete this.attributes[name]; }, addEventListener: function () {}}; });"
            "const sections = sectionIds.map(function (id) { return {id: id, getBoundingClientRect: function () { return {top: tops[id]}; }}; });"
            "const background = {style: {transform: ''}};"
            "const header = {getBoundingClientRect: function () { return {height: 80}; }};"
            "const document = {body: {classList: {contains: function (name) { return name === 'home-page'; }}}, "
            "documentElement: {scrollHeight: 7000}, querySelectorAll: function (selector) { return selector === '[data-page-section]' ? sections : links; }, "
            "querySelector: function (selector) { return selector === '.site-header' ? header : background; }};"
            "const window = {innerHeight: 800, scrollY: 0, matchMedia: function () { return {matches: false}; }, "
            "addEventListener: function (name, handler) { listeners[name] = handler; }, requestAnimationFrame: function (callback) { callback(); }};"
            f"Function('document', 'window', {json.dumps(source)})(document, window);"
            "const initialActive = links.find(function (link) { return link.attributes['aria-current'] === 'location'; }).dataset.navSection;"
            "const initialTransform = background.style.transform;"
            "tops.home = -600; tops.calculator = -100; window.scrollY = 500; listeners.scroll();"
            "const scrolledActive = links.find(function (link) { return link.attributes['aria-current'] === 'location'; }).dataset.navSection;"
            "tops.materials = -200; tops.sources = 100; window.scrollY = 3900; listeners.scroll();"
            "const sourceActive = links.find(function (link) { return link.attributes['aria-current'] === 'location'; }).dataset.navSection;"
            "JSON.stringify([initialActive, scrolledActive, sourceActive, background.style.transform, initialTransform]);"
        )
        process = subprocess.run(
            [JAVASCRIPT_RUNNER, "-l", "JavaScript", "-e", script],
            check=True,
            capture_output=True,
            text=True,
        )

        initial_active, scrolled_active, source_active, transform, initial_transform = json.loads(process.stdout)
        self.assertEqual(initial_active, "home")
        self.assertEqual(scrolled_active, "calculator")
        self.assertEqual(source_active, "sources")
        self.assertIn("translate3d", transform)
        self.assertIn("scale(", transform)
        self.assertNotEqual(transform, initial_transform)

    def test_main_navigation_marks_the_current_function(self):
        pages = (
            (DIST_DIR / "index.html", 'href="#home" data-nav-section="home" aria-current="location"'),
            (DIST_DIR / "calculator" / "index.html", 'href="/#calculator" data-nav-section="calculator" aria-current="page"'),
            (DIST_DIR / "alloys" / "index.html", 'href="/#alloys" data-nav-section="alloys" aria-current="page"'),
            (DIST_DIR / "materials" / "index.html", 'href="/#materials" data-nav-section="materials" aria-current="page"'),
            (DIST_DIR / "job-sheet" / "index.html", 'href="/#job-sheet" data-nav-section="job-sheet" aria-current="page"'),
            (DIST_DIR / "embed-builder" / "index.html", 'href="/#embed-tools" data-nav-section="embed-tools" aria-current="page"'),
        )

        for page_path, expected_navigation in pages:
            with self.subTest(page=page_path):
                page = page_path.read_text(encoding="utf-8")
                self.assertIn(expected_navigation, page)

        formula_page = (
            DIST_DIR / "reference" / "formulas" / "round-bar" / "index.html"
        ).read_text(encoding="utf-8")
        self.assertIn('href="/#materials" data-nav-section="materials" aria-current="page"', formula_page)

    def test_home_page_opens_a_calculator_from_family_and_shape_choices(self):
        home = (DIST_DIR / "calculator" / "index.html").read_text(encoding="utf-8")
        landing = (DIST_DIR / "index.html").read_text(encoding="utf-8")

        self.assertIn('id="alloy-family"', home)
        self.assertIn('id="object-shape"', home)
        self.assertIn('data-material-slug="carbon-steel"', home)
        self.assertIn('/static/calculator_picker.js', home)
        self.assertNotIn('class="calculator-directory"', home)
        self.assertIn('id="alloy-family"', landing)

    def test_alloy_families_include_zirconium_for_nuclear_alloys(self):
        home = (DIST_DIR / "calculator" / "index.html").read_text(encoding="utf-8")
        family_options = re.findall(r'<option value="([^"]+)" data-material-slug=', home)

        self.assertEqual(
            family_options,
            [
                "Iron alloys",
                "Copper alloys",
                "Nickel alloys",
                "Titanium alloys",
                "Zirconium alloys",
                "Cobalt alloys",
                "Aluminium alloys",
                "Magnesium alloys",
                "Zinc alloys",
            ],
        )

        iron_calculator = (
            DIST_DIR / "calculators" / "round-bar" / "is-2062-e250" / "index.html"
        ).read_text(encoding="utf-8")
        self.assertIn('value="stainless-steel-304"', iron_calculator)
        self.assertIn('value="cast-iron"', iron_calculator)
        self.assertNotIn('value="copper"', iron_calculator)

        iron_detail = (DIST_DIR / "alloys" / "is-2062-e250" / "index.html").read_text(
            encoding="utf-8"
        )
        nickel_detail = (DIST_DIR / "alloys" / "inconel-600" / "index.html").read_text(
            encoding="utf-8"
        )
        self.assertIn('data-i18n-ignore>Iron alloys</span>', iron_detail)
        self.assertIn('data-i18n-ignore>Nickel alloys</span>', nickel_detail)
        self.assertNotIn("needs owner review", iron_detail.lower())
        self.assertNotIn("needs owner review", nickel_detail.lower())

    def test_calculator_material_choices_are_limited_to_the_selected_family(self):
        calculator = (
            DIST_DIR / "calculators" / "round-bar" / "is-2062-e250" / "index.html"
        ).read_text(encoding="utf-8")

        self.assertIn('id="calculator-material"', calculator)
        self.assertIn('value="is-2062-e250" selected', calculator)
        self.assertIn('value="is-2062-e350"', calculator)
        self.assertNotIn('value="inconel-600"', calculator)

    @unittest.skipUnless(JAVASCRIPT_RUNNER, "JavaScriptCore command line is unavailable")
    def test_calculator_picker_waits_for_both_home_choices_then_navigates(self):
        source = (PROJECT_ROOT / "static" / "calculator_picker.js").read_text(encoding="utf-8")
        script = (
            "const handlers = {};"
            "const family = {options: [{value: 'Nickel-based alloys', dataset: {materialSlug: 'inconel-600'}}], "
            "selectedIndex: 0, addEventListener: function (name, handler) { handlers.family = handler; }};"
            "const shape = {options: [{value: ''}], selectedIndex: 0, "
            "addEventListener: function (name, handler) { handlers.shape = handler; }};"
            "const status = {textContent: ''};"
            "const elements = {'alloy-family': family, 'object-shape': shape, 'chooser-status': status};"
            "const document = {getElementById: function (id) { return elements[id] || null; }};"
            "const window = {location: {href: ''}};"
            f"Function('document', 'window', {json.dumps(source)})(document, window);"
            "handlers.family(); const beforeShape = window.location.href;"
            "shape.options[0].value = 'plate-sheet'; handlers.shape();"
            "JSON.stringify([beforeShape, window.location.href]);"
        )
        process = subprocess.run(
            [JAVASCRIPT_RUNNER, "-l", "JavaScript", "-e", script],
            check=True,
            capture_output=True,
            text=True,
        )

        self.assertEqual(
            json.loads(process.stdout),
            ["", "/calculators/plate-sheet/inconel-600/"],
        )

    def test_embeds_are_noindex_and_framing_is_allowed(self):
        embed_page = (DIST_DIR / "embed" / "round-bar" / "carbon-steel" / "index.html").read_text(
            encoding="utf-8"
        )
        headers = (DIST_DIR / "_headers").read_text(encoding="utf-8")
        self.assertIn('content="noindex, nofollow"', embed_page)
        self.assertIn('href="/calculators/round-bar/carbon-steel/"', embed_page)
        self.assertNotIn('rel="canonical"', embed_page)
        self.assertIn("Content-Security-Policy: frame-ancestors *", headers)
        self.assertIn("X-Robots-Tag: noindex, nofollow", headers)

    def test_job_sheet_totals_appear_before_items(self):
        job_sheet = (DIST_DIR / "job-sheet" / "index.html").read_text(encoding="utf-8")

        self.assertLess(job_sheet.index('class="job-totals"'), job_sheet.index('id="job-rows"'))

    def test_job_sheet_shows_only_quotation_pdf_export(self):
        pages = (
            DIST_DIR / "job-sheet" / "index.html",
            DIST_DIR / "index.html",
        )

        for page in pages:
            with self.subTest(page=page):
                content = page.read_text(encoding="utf-8")
                self.assertNotIn('id="job-print"', content)
                self.assertNotIn('id="job-download-csv"', content)
                self.assertIn('id="job-download-pdf"', content)
                self.assertNotIn("Printing and CSV download happen only", content)
                self.assertNotIn("printable or downloadable estimate", content)

    def test_job_sheet_is_branded_quotation_with_pdf_sources_and_disclaimer(self):
        job_sheet = (DIST_DIR / "job-sheet" / "index.html").read_text(encoding="utf-8")

        self.assertIn('class="quotation-masthead"', job_sheet)
        self.assertIn('class="job-quotation-table"', job_sheet)
        self.assertIn('id="job-download-pdf"', job_sheet)
        self.assertIn("Download quotation PDF", job_sheet)
        self.assertIn("Dhatu and its owner disclaim liability", job_sheet)
        self.assertGreater(job_sheet.index('class="quotation-disclaimer"'), job_sheet.index('class="job-quotation-table"'))
        self.assertIn("AmesWeb", job_sheet)
        self.assertIn("amesweb.info/Materials/Density_of_Steel.aspx", job_sheet)
        self.assertIn('src="/static/quotation_pdf.js"', job_sheet)

    def test_quotation_pdf_button_uses_aligned_styles_and_loaded_handler(self):
        job_sheet = (DIST_DIR / "job-sheet" / "index.html").read_text(encoding="utf-8")
        calculator_script = (DIST_DIR / "static" / "calc.js").read_text(encoding="utf-8")

        self.assertIn('class="secondary-button" id="job-download-pdf"', job_sheet)
        self.assertTrue((DIST_DIR / "static" / "quotation_pdf.js").is_file())
        self.assertIn('pdfButton.addEventListener("click"', calculator_script)
        self.assertIn('window.DhatuQuotationPdf.downloadPdf(quotation, "dhatu-quotation.pdf")', calculator_script)
        self.assertIn('setTranslatedText(status, "Could not download quotation PDF.', calculator_script)

    def test_removed_job_sheet_export_actions_have_no_event_handlers(self):
        calculator_script = (DIST_DIR / "static" / "calc.js").read_text(encoding="utf-8")

        self.assertNotIn('document.getElementById("job-print")', calculator_script)
        self.assertNotIn('document.getElementById("job-download-csv")', calculator_script)
        self.assertNotIn('printButton.addEventListener("click"', calculator_script)
        self.assertNotIn('downloadButton.addEventListener("click"', calculator_script)
        self.assertIn('pdfButton.addEventListener("click"', calculator_script)

    @unittest.skipUnless(JAVASCRIPT_RUNNER, "JavaScriptCore command line is unavailable")
    def test_quotation_pdf_contains_table_sources_and_disclaimer(self):
        source = (PROJECT_ROOT / "static" / "quotation_pdf.js").read_text(encoding="utf-8")
        script = (
            "const window = {};"
            f"Function('window', {json.dumps(source)})(window);"
            "const pdf = window.DhatuQuotationPdf.createPdf({"
            "rows: [{shapeName: 'Round bar', materialName: 'TEST MATERIAL', dimensionSummary: 'd 10 mm', "
            "quantity: 2, pieceWeight: '1.000 kg', totalWeight: '2.000 kg', pricePerKg: '3.00', totalCost: '6.00', sourceNumbers: [1]}], "
            "totalWeight: '2.000 kg', totalCost: '6.00', sources: [{number: 1, title: 'Source A', url: 'https://example.test/source'}], "
            "disclaimer: 'Dhatu and its owner disclaim liability.'});"
            "JSON.stringify([pdf.slice(0, 8), pdf.includes('TEST MATERIAL'), pdf.includes('Source A'), "
            "pdf.includes('example.test/source'), pdf.includes('Dhatu and its owner disclaim liability.'), "
            "pdf.includes('/Count 2'), pdf.includes('xref')]);"
        )
        process = subprocess.run(
            [JAVASCRIPT_RUNNER, "-l", "JavaScript", "-e", script],
            check=True,
            capture_output=True,
            text=True,
        )

        self.assertEqual(json.loads(process.stdout), ["%PDF-1.4", True, True, True, True, True, True])

    @unittest.skipUnless(JAVASCRIPT_RUNNER, "JavaScriptCore command line is unavailable")
    def test_quotation_pdf_download_helper_triggers_browser_download(self):
        source = (PROJECT_ROOT / "static" / "quotation_pdf.js").read_text(encoding="utf-8")
        script = (
            "const blobs = []; let clicked = false; let removed = false; let revoked = false;"
            "function Blob(parts, options) { this.parts = parts; this.type = options.type; blobs.push(this); }"
            "const link = {style: {}, click: function () { clicked = true; }, remove: function () { removed = true; }};"
            "const document = {body: {append: function () {}}, createElement: function () { return link; }};"
            "const window = {URL: {createObjectURL: function () { return 'blob:quotation'; }, revokeObjectURL: function () { revoked = true; }}, setTimeout: function (callback) { callback(); }};"
            f"Function('window', 'document', 'Blob', {json.dumps(source)})(window, document, Blob);"
            "window.DhatuQuotationPdf.downloadPdf({rows: [], sources: [], totalWeight: '0 kg', disclaimer: 'Verify before use.'}, 'dhatu-quotation.pdf');"
            "JSON.stringify([blobs[0].type, String.fromCharCode.apply(null, Array.from(blobs[0].parts[0]).slice(0, 8)), link.download, link.href, clicked, removed, revoked]);"
        )
        process = subprocess.run(
            [JAVASCRIPT_RUNNER, "-l", "JavaScript", "-e", script],
            check=True,
            capture_output=True,
            text=True,
        )

        self.assertEqual(
            json.loads(process.stdout),
            ["application/pdf", "%PDF-1.4", "dhatu-quotation.pdf", "blob:quotation", True, True, True],
        )

    @unittest.skipUnless(JAVASCRIPT_RUNNER, "JavaScriptCore command line is unavailable")
    def test_quotation_pdf_uses_native_file_sharing_when_available(self):
        source = (PROJECT_ROOT / "static" / "quotation_pdf.js").read_text(encoding="utf-8")
        script = (
            "let sharedFile = null; let objectUrlCreated = false;"
            "function Blob(parts, options) { this.parts = parts; this.type = options.type; }"
            "function File(parts, name, options) { this.parts = parts; this.name = name; this.type = options.type; }"
            "const navigator = {userAgent: 'iPhone', canShare: function (data) { return data.files[0].type === 'application/pdf'; }, "
            "share: function (data) { sharedFile = data.files[0]; return Promise.resolve(); }};"
            "const window = {File: File, navigator: navigator, URL: {createObjectURL: function () { objectUrlCreated = true; return 'blob:quotation'; }}, "
            "setTimeout: function () {}};"
            "const document = {body: {append: function () {}}, createElement: function () { return {style: {}, click: function () {}, remove: function () {}}; }};"
            f"Function('window', 'document', 'Blob', {json.dumps(source)})(window, document, Blob);"
            "const result = window.DhatuQuotationPdf.downloadPdf({rows: [], sources: [], totalWeight: '0 kg', disclaimer: 'Verify before use.'}, 'dhatu-quotation.pdf');"
            "JSON.stringify([sharedFile && sharedFile.name, sharedFile && sharedFile.type, objectUrlCreated, typeof result.then]);"
        )
        process = subprocess.run(
            [JAVASCRIPT_RUNNER, "-l", "JavaScript", "-e", script],
            check=True,
            capture_output=True,
            text=True,
        )

        self.assertEqual(json.loads(process.stdout), ["dhatu-quotation.pdf", "application/pdf", False, "function"])

    @unittest.skipUnless(JAVASCRIPT_RUNNER, "JavaScriptCore command line is unavailable")
    def test_quotation_pdf_opens_in_ios_preview_when_file_sharing_is_unavailable(self):
        source = (PROJECT_ROOT / "static" / "quotation_pdf.js").read_text(encoding="utf-8")
        script = (
            "let openedUrl = null; let clicked = false;"
            "function Blob(parts, options) { this.parts = parts; this.type = options.type; }"
            "const window = {navigator: {userAgent: 'iPhone'}, URL: {createObjectURL: function () { return 'blob:quotation'; }, revokeObjectURL: function () {}}, "
            "open: function (url, target) { openedUrl = [url, target]; return {}; }, setTimeout: function () {}};"
            "const document = {body: {append: function () {}}, createElement: function () { return {style: {}, click: function () { clicked = true; }, remove: function () {}}; }};"
            f"Function('window', 'document', 'Blob', {json.dumps(source)})(window, document, Blob);"
            "const result = window.DhatuQuotationPdf.downloadPdf({rows: [], sources: [], totalWeight: '0 kg', disclaimer: 'Verify before use.'}, 'dhatu-quotation.pdf');"
            "JSON.stringify([result, openedUrl, clicked]);"
        )
        process = subprocess.run(
            [JAVASCRIPT_RUNNER, "-l", "JavaScript", "-e", script],
            check=True,
            capture_output=True,
            text=True,
        )

        self.assertEqual(json.loads(process.stdout), ["opened", ["blob:quotation", "_blank"], False])

    def test_job_sheet_print_action_is_no_longer_wired(self):
        calculator_script = (DIST_DIR / "static" / "calc.js").read_text(encoding="utf-8")

        self.assertNotIn('document.getElementById("job-print")', calculator_script)
        self.assertNotIn('window.print()', calculator_script)
        self.assertNotIn('window.addEventListener("afterprint"', calculator_script)

    def test_internal_html_links_resolve_to_generated_files(self):
        pages = list(DIST_DIR.rglob("*.html"))
        for page in pages:
            collector = InternalReferenceCollector()
            collector.feed(page.read_text(encoding="utf-8"))
            for reference in collector.references:
                if not reference.startswith("/"):
                    continue
                route = urlsplit(reference).path
                target = DIST_DIR / route.lstrip("/")
                if route.endswith("/"):
                    target = target / "index.html"
                with self.subTest(page=page.relative_to(DIST_DIR), reference=reference):
                    self.assertTrue(target.is_file(), f"Missing target for {reference}")

    @unittest.skipUnless(JAVASCRIPT_RUNNER, "JavaScriptCore command line is unavailable")
    def test_embed_builder_script_parses(self):
        source = (PROJECT_ROOT / "static" / "embed_builder.js").read_text(encoding="utf-8")
        script = (
            f"Function('document', {json.dumps(source)})"
            "({getElementById: function () { return null; }}); JSON.stringify(true);"
        )
        process = subprocess.run(
            [JAVASCRIPT_RUNNER, "-l", "JavaScript", "-e", script],
            check=True,
            capture_output=True,
            text=True,
        )
        self.assertTrue(json.loads(process.stdout))


if __name__ == "__main__":
    unittest.main()