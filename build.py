"""Build the locally previewable static steel calculator site."""

import json
import os
import shutil
import sys
import xml.etree.ElementTree as ET
from pathlib import Path
from urllib.parse import urlparse

from validate import load_data, validate_data
from tools.sample_workbook import build_sample_workbook_sheets, write_sample_workbook


ROOT = Path(__file__).resolve().parent
DATA_DIR = ROOT / "data"
TEMPLATE_DIR = ROOT / "templates"
STATIC_DIR = ROOT / "static"
DIST_DIR = ROOT / "dist"
SITEMAP_NAMESPACE = "http://www.sitemaps.org/schemas/sitemap/0.9"


def route_for(relative_path: Path) -> str:
    parent = relative_path.parent.as_posix()
    return "/" if parent == "." else f"/{parent}/"


def navigation_section_for(route: str) -> str:
    if route == "/":
        return "home"
    if route == "/calculator/" or route.startswith("/calculators/"):
        return "calculate"
    if route.startswith("/alloys/"):
        return "alloys"
    if route.startswith(("/materials/", "/density/", "/reference/")):
        return "materials"
    if route.startswith("/job-sheet/"):
        return "job-sheet"
    if route.startswith("/embed-builder/"):
        return "embed"
    return ""


def write_page(template_environment, template_name, relative_path, site_url, **context) -> str:
    template = template_environment.get_template(template_name)
    route = route_for(relative_path)
    context.setdefault("is_embed", False)
    context.setdefault("noindex", False)
    context.setdefault("full_calculator_url", "/")
    context.setdefault("nav_section", navigation_section_for(route))
    page = template.render(
        **context,
        canonical_url=f"{site_url}{route}",
    )
    destination = DIST_DIR / relative_path
    destination.parent.mkdir(parents=True, exist_ok=True)
    destination.write_text(page, encoding="utf-8")
    return route


def write_sitemap(routes: list[str], site_url: str) -> None:
    ET.register_namespace("", SITEMAP_NAMESPACE)
    urlset = ET.Element(f"{{{SITEMAP_NAMESPACE}}}urlset")
    for route in routes:
        url = ET.SubElement(urlset, f"{{{SITEMAP_NAMESPACE}}}url")
        ET.SubElement(url, f"{{{SITEMAP_NAMESPACE}}}loc").text = f"{site_url}{route}"
    sitemap = ET.ElementTree(urlset)
    sitemap.write(DIST_DIR / "sitemap.xml", encoding="utf-8", xml_declaration=True)


def verified_grade_rows(grades: list[dict[str, str]]) -> list[dict[str, str]]:
    return [grade for grade in grades if grade["verification_status"] == "verified"]


def main() -> int:
    data, load_errors, headers = load_data(DATA_DIR)
    errors = load_errors + validate_data(data, headers)
    if errors:
        print("Build stopped because the source data is invalid:", file=sys.stderr)
        for error in errors:
            print(f"- {error}", file=sys.stderr)
        print("Fix the CSV data and run the build again.", file=sys.stderr)
        return 1

    try:
        from jinja2 import Environment, FileSystemLoader, select_autoescape
    except ModuleNotFoundError:
        print(
            "Build requires Jinja2. Install project dependencies with: python3 -m pip install -r requirements.txt",
            file=sys.stderr,
        )
        return 1

    site_url = os.environ.get("SITE_URL", "https://dhatu.org.in").rstrip("/")
    parsed_site_url = urlparse(site_url)
    if parsed_site_url.scheme not in {"http", "https"} or not parsed_site_url.netloc:
        print("SITE_URL must be an absolute http:// or https:// URL.", file=sys.stderr)
        return 1

    sources_by_id = {source["id"]: source for source in data["sources"]}
    materials_by_id = {material["id"]: material for material in data["materials"]}
    alloys_by_material_id = {alloy["material_id"]: alloy for alloy in data["alloys"]}
    materials_by_family = {}
    for alloy in data["alloys"]:
        materials_by_family.setdefault(alloy["family"], []).append(
            materials_by_id[alloy["material_id"]]
        )
    family_order = (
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
    ordered_family_names = [name for name in family_order if name in materials_by_family]
    ordered_family_names.extend(
        name for name in materials_by_family if name not in family_order
    )
    alloy_families = []
    for family_name in ordered_family_names:
        family_materials = materials_by_family[family_name]
        alloy_families.append(
            {
                "name": family_name,
                "default_material_slug": family_materials[0]["slug"],
                "material_count": len(family_materials),
            }
        )
    template_environment = Environment(
        loader=FileSystemLoader(TEMPLATE_DIR),
        autoescape=select_autoescape(("html", "xml")),
    )
    if DIST_DIR.exists():
        shutil.rmtree(DIST_DIR)
    DIST_DIR.mkdir(parents=True, exist_ok=True)
    routes = []
    calculator_links = []
    embed_page_count = 0
    for shape in data["shapes"]:
        shape_dimensions = json.loads(shape["dimensions_json"])
        for material in data["materials"]:
            alloy = alloys_by_material_id[material["id"]]
            material_sources = [
                sources_by_id[source_id.strip()]
                for source_id in material["source_ids"].split(";")
            ]
            relative_path = Path("calculators") / shape["slug"] / material["slug"] / "index.html"
            route = write_page(
                template_environment,
                "calculator.html",
                relative_path,
                site_url,
                title=f"{shape['name']} Weight Calculator | {material['name']}",
                description=f"Estimate the theoretical weight of {material['name'].lower()} {shape['name'].lower()} from its dimensions.",
                material=material,
                sources=material_sources,
                shape=shape,
                dimensions=shape_dimensions,
                alloy_family={"name": alloy["family"]},
                family_materials=materials_by_family[alloy["family"]],
            )
            routes.append(route)
            full_calculator_url = "/" + relative_path.parent.as_posix() + "/"
            calculator_links.append(
                {
                    "shape": shape,
                    "material": material,
                    "url": full_calculator_url,
                }
            )
            embed_path = Path("embed") / shape["slug"] / material["slug"] / "index.html"
            write_page(
                template_environment,
                "calculator.html",
                embed_path,
                site_url,
                title=f"Embedded {shape['name']} Weight Calculator | {material['name']}",
                description=f"Embedded theoretical {material['name'].lower()} {shape['name'].lower()} weight calculator.",
                material=material,
                sources=material_sources,
                shape=shape,
                dimensions=shape_dimensions,
                is_embed=True,
                noindex=True,
                full_calculator_url=full_calculator_url,
            )
            embed_page_count += 1

    materials_directory = [
        {"name": material["name"], "url": f"/materials/{material['slug']}/", "description": material["notes"]}
        for material in data["materials"]
    ]
    density_directory = [
        {
            "name": f"{material['name']} density",
            "url": f"/density/{material['slug']}/",
            "description": f"Reference density: {float(material['density_kg_m3']):,.0f} kg/m³.",
        }
        for material in data["materials"]
    ]
    formula_directory = [
        {"name": f"{shape['name']} formula", "url": f"/reference/formulas/{shape['slug']}/", "description": shape["notes"]}
        for shape in data["shapes"]
    ]
    reference_links = [
        {
            "name": "Alloy equivalencies",
            "url": "/alloys/",
            "category": "REFERENCE LIBRARY",
            "description": f"Search Indian and international designations across {len(data['alloys'])} alloy entries.",
        },
        {
            "name": "Material data",
            "url": "/materials/",
            "category": "MATERIALS",
            "description": "Review starting densities, source notes, and related calculators.",
        },
        {
            "name": "Density references",
            "url": "/density/",
            "category": "REFERENCE DATA",
            "description": "Browse the density values used in theoretical weight estimates.",
        },
        {
            "name": "Formula references",
            "url": "/reference/formulas/",
            "category": "CALCULATION NOTES",
            "description": "See the geometry formulas and assumptions behind each shape calculator.",
        },
        {
            "name": "Job sheet",
            "url": "/job-sheet/",
            "category": "WORKSPACE",
            "description": "Combine multiple items into a private, printable weight estimate.",
        },
        {
            "name": "Embed tools",
            "url": "/embed-builder/",
            "category": "FOR YOUR SITE",
            "description": "Build an iframe snippet for a calculator and preview it before copying.",
        },
    ]

    routes.append(
        write_page(
            template_environment,
            "calculator_home.html",
            Path("calculator") / "index.html",
            site_url,
            title="Metal Weight Calculator",
            description="Choose a metal family and shape to estimate theoretical component weight in your browser.",
            page_class="calculator-home-page",
            shapes=data["shapes"],
            alloy_families=alloy_families,
            alloy_count=len(data["alloys"]),
        )
    )

    first_shape = data["shapes"][0]
    first_material = data["materials"][0]
    embed_config = {
        "shapes": [{"id": shape["id"], "name": shape["name"], "slug": shape["slug"]} for shape in data["shapes"]],
        "materials": [
            {"id": material["id"], "name": material["name"], "slug": material["slug"]}
            for material in data["materials"]
        ],
    }
    routes.append(
        write_page(
            template_environment,
            "embed_builder.html",
            Path("embed-builder") / "index.html",
            site_url,
            title="Embed a Steel Weight Calculator",
            description="Choose a calculator and copy an iframe embed code snippet.",
            shapes=data["shapes"],
            materials=data["materials"],
            embed_config=embed_config,
            first_calculator_url=f"/calculators/{first_shape['slug']}/{first_material['slug']}/",
            first_embed_url=f"/embed/{first_shape['slug']}/{first_material['slug']}/",
        )
    )

    directories = (
        ("materials", "Materials", "Sourced material data, densities, and related calculators.", materials_directory),
        ("density", "Density References", "Starting density values and source citations.", density_directory),
        ("reference/formulas", "Formula References", "Theoretical cross-section formulas and source references.", formula_directory),
    )
    for path, heading, intro, items in directories:
        routes.append(
            write_page(
                template_environment,
                "directory.html",
                Path(path) / "index.html",
                site_url,
                title=heading,
                description=intro,
                heading=heading,
                intro=intro,
                items=items,
            )
        )

    legal_documents = (
        {
            "path": Path("terms") / "index.html",
            "title": "Terms of Use",
            "description": "Terms for using Dhatu's metal weight calculators and reference information.",
            "intro": "By using Dhatu, you agree to these terms. If you do not agree, do not use the site.",
            "sections": [
                {
                    "heading": "Informational and theoretical estimates",
                    "paragraphs": [
                        "Dhatu provides theoretical metal-weight calculations and general alloy and material references for information only. Results depend on the dimensions and density values entered or selected and on the formulas and assumptions shown on the site.",
                        "Actual weight and material properties can differ because of tolerances, product form, grade, condition, manufacturing, and applicable standards. Verify all inputs and results against authoritative specifications and qualified engineering judgement before purchasing, manufacturing, designing, or making safety-critical decisions. Dhatu is not a substitute for professional engineering advice, certified material records, or mill certificates.",
                    ],
                },
                {
                    "heading": "No warranty; limitation of liability",
                    "paragraphs": [
                        "The site and its content are provided on an “as is” and “as available” basis, without warranties to the fullest extent permitted by applicable law. Dhatu and its owner do not warrant that calculations, reference data, external links, or site availability will be accurate, complete, uninterrupted, or suitable for a particular purpose.",
                        "To the fullest extent permitted by applicable law, Dhatu and its owner disclaim liability for loss or damage arising from use of, reliance on, or inability to use the site or its information. Nothing in these terms excludes liability or rights that applicable law does not allow to be excluded.",
                    ],
                },
                {
                    "heading": "Your use of the site",
                    "paragraphs": [
                        "You are responsible for checking data and calculations before relying on them. Do not misuse the site, interfere with its operation, or use it in a way that violates applicable law. Source links lead to third-party material; those providers control their own content and services.",
                    ],
                },
                {
                    "heading": "Changes and contact",
                    "paragraphs": [
                        "Dhatu may update these terms or site content as the project changes. The version displayed here applies from its stated update date. Contact us with questions or correction requests.",
                    ],
                },
            ],
        },
        {
            "path": Path("privacy") / "index.html",
            "title": "Privacy Policy",
            "description": "How Dhatu handles browser-stored calculator choices, share links, email, and site delivery data.",
            "intro": "This policy describes information handled when you browse Dhatu and use its calculators and related tools.",
            "sections": [
                {
                    "heading": "Calculations and browser storage",
                    "paragraphs": [
                        "Calculations, CSV exports, and quotation PDFs are generated in your browser; Dhatu does not submit calculator forms to an application server. If you choose to remember calculator inputs, dimensions, quantity, optional price per kilogram, and the selected output unit are saved in your browser's local storage. The job sheet is also saved there automatically and can include shapes, materials, dimensions, quantities, and optional prices. Your selected interface language is stored in the browser as well.",
                        "This browser data stays in that browser profile until you remove it. Use the calculator's remember-inputs control, the job sheet's clear action, or your browser's site-data settings to remove saved values. Anyone with access to your device or browser profile may be able to see locally saved information.",
                    ],
                },
                {
                    "heading": "Share links and external services",
                    "paragraphs": [
                        "A calculator share link can contain the selected dimensions, quantity, output unit, and optional price per kilogram. Creating or copying the link is user initiated. If you open or share that link, its values may be visible to the recipient and may appear in browser history or be processed as part of the page request by the hosting provider. Do not include sensitive information in a share link.",
                        "If you choose WhatsApp sharing, your browser opens WhatsApp with the estimate and share link. WhatsApp and other external services are governed by their own privacy terms. Dhatu does not receive a copy of messages you send through them.",
                    ],
                },
                {
                    "heading": "Hosting and technical information",
                    "paragraphs": [
                        "Dhatu is delivered as a static site through Cloudflare. Cloudflare may process technical information such as IP address, requested URLs, browser or device details, and diagnostic/security data to deliver and protect the service, according to its own terms, privacy policy, and configuration. Dhatu does not currently add an analytics or advertising tracking service. This does not mean that the hosting provider processes no request data.",
                    ],
                },
                {
                    "heading": "Email, links, and policy updates",
                    "paragraphs": [
                        "If you email corrections@dhatu.org.in, the information in your message and the contact details you provide will be handled to review and respond to your request. Do not send sensitive personal, customer, or confidential business information. Links to source references and other third-party sites are subject to those sites' own privacy practices.",
                        "We may update this policy when the site or its services change. The latest version and update date will be posted here. Contact us with privacy questions or requests.",
                    ],
                },
            ],
        },
    )
    for document in legal_documents:
        routes.append(
            write_page(
                template_environment,
                "legal.html",
                document["path"],
                site_url,
                title=document["title"],
                description=document["description"],
                page_class="legal-document-page",
                intro=document["intro"],
                sections=document["sections"],
                last_updated="3 December 2026",
            )
        )

    job_config = {
        "shapes": [
            {
                "id": shape["id"],
                "name": shape["name"],
                "slug": shape["slug"],
                "formula_id": shape["formula_id"],
                "dimensions": json.loads(shape["dimensions_json"]),
            }
            for shape in data["shapes"]
        ],
        "materials": [
            {
                "id": material["id"],
                "name": material["name"],
                "slug": material["slug"],
                "density_kg_m3": float(material["density_kg_m3"]),
                "sources": [
                    {
                        "id": source_id.strip(),
                        "title": sources_by_id[source_id.strip()]["title"],
                        "url": sources_by_id[source_id.strip()]["url"],
                        "notes": sources_by_id[source_id.strip()]["notes"],
                    }
                    for source_id in material["source_ids"].split(";")
                ],
            }
            for material in data["materials"]
        ],
    }
    routes.append(
        write_page(
            template_environment,
            "job_sheet.html",
            Path("job-sheet") / "index.html",
            site_url,
            title="Multi-item Steel and Metal Job Sheet",
            description="Prepare a multi-item steel and metal weight estimate privately in your browser.",
            job_config=job_config,
        )
    )

    for material in data["materials"]:
        material_sources = [
            sources_by_id[source_id.strip()]
            for source_id in material["source_ids"].split(";")
        ]
        related_calculators = [link for link in calculator_links if link["material"]["id"] == material["id"]]
        density_g_cm3 = f"{float(material['density_kg_m3']) / 1000:.3f}"
        for page_kind, directory, title_suffix, description in (
            ("material", "materials", "Material Data", f"Sourced data and calculators for {material['name']}"),
            ("density", "density", "Density", f"Sourced density reference for {material['name']}"),
        ):
            routes.append(
                write_page(
                    template_environment,
                    f"{page_kind}.html",
                    Path(directory) / material["slug"] / "index.html",
                    site_url,
                    title=f"{material['name']} {title_suffix}",
                    description=description,
                    material=material,
                    sources=material_sources,
                    calculator_links=related_calculators,
                    density_g_cm3=density_g_cm3,
                )
            )

    for shape in data["shapes"]:
        formula_sources = [
            sources_by_id[source_id.strip()]
            for source_id in shape["formula_source_ids"].split(";")
        ]
        related_calculators = [link for link in calculator_links if link["shape"]["id"] == shape["id"]]
        routes.append(
            write_page(
                template_environment,
                "reference.html",
                Path("reference") / "formulas" / shape["slug"] / "index.html",
                site_url,
                title=f"{shape['name']} Weight Formula",
                description=f"Formula, dimensions, and sources for theoretical {shape['name'].lower()} weights.",
                shape=shape,
                sources=formula_sources,
                calculator_links=related_calculators,
            )
        )

    verified_grades = verified_grade_rows(data["grades"])
    for grade in verified_grades:
        grade["composition"] = json.loads(grade["composition_json"])
        grade["mechanical_properties"] = json.loads(grade["mechanical_properties_json"])
        grade_sources = [sources_by_id[source_id.strip()] for source_id in grade["source_ids"].split(";")]
        route = write_page(
            template_environment,
            "grade.html",
            Path("grades") / grade["slug"] / "index.html",
            site_url,
            title=f"{grade['name']} Material Properties",
            description=f"Verified composition and mechanical properties for {grade['name']}.",
            grade=grade,
            sources=grade_sources,
        )
        routes.append(route)

    materials_by_id = {material["id"]: material for material in data["materials"]}
    alloy_records = []
    for alloy in data["alloys"]:
        record = dict(alloy)
        record["composition"] = json.loads(alloy["composition_json"])
        record["physical_properties"] = json.loads(alloy["physical_properties_json"])
        record["mechanical_properties"] = json.loads(alloy["mechanical_properties_json"])
        record["density_kg_m3"] = float(materials_by_id[alloy["material_id"]]["density_kg_m3"])
        record["source_ids_list"] = [source_id.strip() for source_id in alloy["source_ids"].split(";")]
        record["calculator_links"] = [
            link for link in calculator_links if link["material"]["id"] == alloy["material_id"]
        ]
        record["sources"] = [
            {**sources_by_id[source_id], "number": number}
            for number, source_id in enumerate(record["source_ids_list"], start=1)
        ]
        alloy_records.append(record)

    alloy_source_ids = list(dict.fromkeys(
        source_id
        for alloy in alloy_records
        for source_id in alloy["source_ids_list"]
    ))
    alloy_source_numbers = {source_id: number for number, source_id in enumerate(alloy_source_ids, start=1)}
    alloy_catalog_sources = [
        {**sources_by_id[source_id], "number": alloy_source_numbers[source_id]}
        for source_id in alloy_source_ids
    ]
    workbook_sheets = build_sample_workbook_sheets(alloy_records, data["shapes"])
    write_sample_workbook(
        DIST_DIR / "downloads" / "dhatu-sample-alloy-workbook.xlsx",
        workbook_sheets,
    )
    routes.append(
        write_page(
            template_environment,
            "home.html",
            Path("index.html"),
            site_url,
            title="Metal Weight Calculator",
            description="Estimate metal component weights, compare alloy references, and prepare job sheets with Dhatu.",
            page_class="home-page",
            shapes=data["shapes"],
            materials=data["materials"],
            alloy_families=alloy_families,
            alloy_family_names=ordered_family_names,
            alloy_count=len(data["alloys"]),
            alloys=alloy_records,
            family_count=len({alloy["family"] for alloy in alloy_records}),
            source_directory=alloy_catalog_sources,
            sources=alloy_catalog_sources,
            source_numbers=alloy_source_numbers,
            density_directory=density_directory,
            formula_directory=formula_directory,
            job_config=job_config,
            embed_config=embed_config,
            first_calculator_url=f"/calculators/{first_shape['slug']}/{first_material['slug']}/",
            first_embed_url=f"/embed/{first_shape['slug']}/{first_material['slug']}/",
        )
    )
    routes.append(
        write_page(
            template_environment,
            "alloy_catalog.html",
            Path("alloys") / "index.html",
            site_url,
            title="Alloy Compass | Indian & International Alloy Equivalents",
            description=f"Browse {len(alloy_records)} alloy and material designations, international equivalents, typical properties, and review sources.",
            page_class="alloy-catalog-page",
            alloys=alloy_records,
            alloy_family_names=ordered_family_names,
            family_count=len({alloy["family"] for alloy in alloy_records}),
            sources=alloy_catalog_sources,
            source_numbers=alloy_source_numbers,
        )
    )
    workbook_preview_sheets = [
        {**sheet, "rows": sheet["rows"][:4]}
        for sheet in workbook_sheets
    ]
    routes.append(
        write_page(
            template_environment,
            "workbook_preview.html",
            Path("workbook-preview") / "index.html",
            site_url,
            title="Sample Alloy Workbook Preview",
            description="Preview the sample multi-sheet alloy, shape, and blank pricing workbook format.",
            page_class="workbook-preview-page",
            workbook_sheets=workbook_preview_sheets,
        )
    )
    for alloy in alloy_records:
        routes.append(
            write_page(
                template_environment,
                "alloy_detail.html",
                Path("alloys") / alloy["slug"] / "index.html",
                site_url,
                title=f"{alloy['name']} Alloy Properties and Equivalents",
                description=f"Review designation equivalents, composition, physical, mechanical, magnetic, and electrical properties for {alloy['name']}; verify cited values before use.",
                page_class="alloy-detail-page",
                alloy=alloy,
                alloys=alloy_records,
                sources=alloy["sources"],
            )
        )

    shutil.copytree(
        STATIC_DIR,
        DIST_DIR / "static",
        dirs_exist_ok=True,
    )
    shutil.copy2(STATIC_DIR / "_headers", DIST_DIR / "_headers")
    (DIST_DIR / "robots.txt").write_text(
        f"User-agent: *\nAllow: /\nSitemap: {site_url}/sitemap.xml\n",
        encoding="utf-8",
    )
    write_sitemap(routes, site_url)
    print(
        f"Built {len(calculator_links)} calculator pages, {len(routes) - len(calculator_links)} reference pages, "
        f"{embed_page_count} noindex embed pages, and {len(verified_grades)} verified grade pages at {DIST_DIR}"
    )
    if not verified_grades:
        print("No verified grade rows supplied; no grade pages were published.")
    print("Preview it with: python3 -m http.server 8000 --directory dist")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())