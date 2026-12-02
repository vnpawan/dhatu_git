"""Load and validate the CSV data used by the static-site build."""

import csv
from datetime import date
import json
import math
import re
import sys
from pathlib import Path
from urllib.parse import urlparse


DATA_FILES = {
    "materials": "materials.csv",
    "shapes": "shapes.csv",
    "sources": "sources.csv",
    "grades": "grades.csv",
    "alloys": "alloys.csv",
    "alloy_additions": "alloy_additions.csv",
}

REQUIRED_COLUMNS = {
    "materials": {
        "id", "name", "slug", "density_kg_m3", "source_ids", "verification_status", "review_date", "notes"
    },
    "shapes": {
        "id", "name", "slug", "formula_id", "dimensions_json", "formula_text", "formula_source_ids", "review_date", "notes"
    },
    "sources": {"id", "title", "url"},
    "grades": {
        "id", "name", "slug", "material_id", "composition_json", "mechanical_properties_json",
        "typical_uses", "equivalents", "source_ids", "verification_status", "review_date"
    },
    "alloys": {
        "id", "name", "slug", "family", "indian_designation", "international_designations",
        "composition_json", "physical_properties_json", "mechanical_properties_json", "magnetic_properties",
        "electrical_properties", "applications", "material_id", "source_ids", "verification_status",
        "review_date", "notes"
    },
}

REQUIRED_ALLOY_COUNT = 160
ALLOY_ADDITION_COLUMNS = {
    "id", "name", "slug", "family", "indian_designation", "international_designations",
    "composition_json", "density_kg_m3", "property_profile", "source_ids", "verification_status", "review_date",
}

ALLOY_PROPERTY_PROFILES = {
    "steel_structural": ("about 200 GPa", "about 1370–1510 °C", "250–600 MPa depending on grade and thickness", "410–750 MPa depending on grade and thickness", "Grade and product dependent", "Usually ferromagnetic", "Electrical properties depend on grade and temperature", "Structural sections plates and welded fabrication"),
    "steel_carbon": ("about 205 GPa", "about 1370–1510 °C", "Condition dependent; commonly about 250–700 MPa", "Condition dependent; commonly about 400–900 MPa", "Condition dependent; commonly about 120–300 HB", "Ferromagnetic", "Electrical resistivity depends on grade and heat treatment", "Shafts axles fasteners and general engineering parts"),
    "steel_alloy": ("about 205 GPa", "about 1370–1510 °C", "About 500–1200 MPa depending on heat treatment and section", "About 700–1400 MPa depending on heat treatment and section", "About 200–450 HB depending on condition", "Ferromagnetic", "Electrical resistivity depends on composition and heat treatment", "Gears shafts bearings springs and high-strength machine parts"),
    "tool_steel": ("about 210 GPa", "about 1370–1500 °C", "Condition and tool grade dependent; see product specification", "Not a single grade-wide design value", "Hardening condition dependent; commonly specified by HRC", "Ferromagnetic", "Electrical resistivity depends on grade and heat treatment", "Dies cutting tools punches and wear-resistant tooling"),
    "stainless_austenitic": ("about 193 GPa", "about 1370–1450 °C", "About 170–310 MPa depending on grade and product form", "About 450–750 MPa depending on grade and product form", "About 150–220 HB depending on grade and condition", "Usually non-magnetic when annealed; cold work may induce magnetism", "Electrical resistivity depends on grade and temperature", "Food chemical marine and elevated-temperature equipment"),
    "stainless_ferritic": ("about 200 GPa", "about 1400–1530 °C", "About 200–350 MPa depending on grade and product form", "About 400–600 MPa depending on grade and condition", "About 140–220 HB depending on grade and condition", "Magnetic", "Electrical resistivity depends on grade and temperature", "Appliance exhaust automotive and indoor corrosion-resistant parts"),
    "stainless_martensitic": ("about 200 GPa", "about 1400–1530 °C", "Heat-treatment dependent; no single grade-wide value", "About 500–900 MPa depending on heat treatment", "Hardening condition dependent; may exceed 50 HRC", "Magnetic", "Electrical resistivity depends on grade and heat treatment", "Cutlery valves shafts bearings and wear-resistant parts"),
    "aluminium_pure": ("about 69 GPa", "about 643–657 °C", "About 20–150 MPa depending on purity and temper", "About 60–180 MPa depending on purity and temper", "About 20–50 HB depending on temper", "Non-ferromagnetic", "High conductivity; purity and temper dependent", "Electrical conductors formed sheet and general fabrication"),
    "aluminium_2000": ("about 73 GPa", "about 500–650 °C", "Temper and product form dependent; broad range about 150–500 MPa", "Temper and product form dependent; broad range about 300–600 MPa", "Temper dependent; roughly 80–160 HB", "Non-ferromagnetic", "Conductivity varies by alloy and temper", "Aerospace structures and high-strength machined parts"),
    "aluminium_3000": ("about 69 GPa", "about 630–660 °C", "Temper dependent; broadly about 40–220 MPa", "Temper dependent; broadly about 100–300 MPa", "Temper dependent; broadly about 35–80 HB", "Non-ferromagnetic", "Conductivity varies by alloy and temper", "Sheet work roofing tanks and heat-transfer equipment"),
    "aluminium_5000": ("about 70 GPa", "about 570–650 °C", "Temper and product form dependent; broadly about 80–300 MPa", "Temper and product form dependent; broadly about 180–400 MPa", "Temper dependent; broadly about 50–100 HB", "Non-ferromagnetic", "Conductivity varies by alloy and temper", "Marine plate tanks transport and welded structures"),
    "aluminium_6000": ("about 69 GPa", "about 580–655 °C", "Temper and section dependent; broadly about 90–320 MPa", "Temper and section dependent; broadly about 180–350 MPa", "Temper dependent; broadly about 50–110 HB", "Non-ferromagnetic", "Conductivity varies by alloy and temper", "Extrusions frames machined parts and structural components"),
    "aluminium_7000": ("about 72 GPa", "about 475–640 °C", "Temper and product form dependent; broadly about 400–550 MPa", "Temper and product form dependent; broadly about 480–620 MPa", "Temper dependent; broadly about 130–180 HB", "Non-ferromagnetic", "Conductivity varies by alloy and temper", "Aerospace and high-strength sporting components"),
    "aluminium_cast": ("about 71 GPa", "about 555–615 °C", "Casting quality and heat treatment dependent", "Casting quality and heat treatment dependent", "Casting condition dependent", "Non-ferromagnetic", "Conductivity varies by alloy and casting condition", "Automotive housings wheels and general cast components"),
    "copper_pure": ("about 117 GPa", "about 1060–1085 °C", "Temper dependent; roughly 50–300 MPa", "Temper dependent; roughly 200–350 MPa", "Temper dependent; roughly 40–100 HRF", "Non-ferromagnetic", "Very high electrical conductivity; purity and temper dependent", "Wiring busbars tubes and heat exchangers"),
    "copper_high": ("about 120–135 GPa", "Composition dependent; commonly about 850–1085 °C", "Temper and aging dependent; broad range about 150–1000 MPa", "Temper and aging dependent; broad range about 300–1200 MPa", "Temper dependent; verify source product data", "Non-ferromagnetic", "Conductivity varies widely with alloying and temper", "Electrical contacts springs and conductive components"),
    "brass": ("about 100–115 GPa", "Composition dependent; commonly about 880–950 °C", "Temper dependent; roughly 100–500 MPa", "Temper dependent; roughly 300–650 MPa", "Temper dependent; roughly 50–100 HRB", "Non-ferromagnetic", "Conductivity lower than copper; grade dependent", "Fittings valves formed parts and machined hardware"),
    "bronze": ("about 110–130 GPa", "Composition dependent; commonly about 900–1050 °C", "Condition dependent; roughly 150–600 MPa", "Condition dependent; roughly 300–800 MPa", "Condition dependent; alloy and product form dependent", "Generally non-ferromagnetic", "Conductivity varies substantially by alloy", "Bearings marine components gears and wear parts"),
    "nickel_base": ("about 195–215 GPa", "About 1200–1450 °C", "About 200–1100 MPa depending on alloy and condition", "About 500–1500 MPa depending on alloy and condition", "Condition dependent; verify product-specific values", "Non-magnetic to weakly magnetic depending on grade and processing", "Electrical resistivity varies by alloy and temperature", "Chemical processing furnace aerospace and high-temperature service"),
    "titanium_cp": ("about 103 GPa", "about 1660–1670 °C", "About 170–550 MPa by grade and product form", "About 240–700 MPa by grade and product form", "About 120–250 HB for common commercially pure grades; grade and condition dependent", "Non-ferromagnetic", "Electrical resistivity about 0.5–0.6 µΩ·m for common CP grades", "Chemical equipment heat exchangers and corrosion-resistant structures"),
    "titanium_alpha_beta": ("about 105–115 GPa", "about 1600–1670 °C", "About 480–1100 MPa depending on grade and condition", "About 620–1200 MPa depending on grade and condition", "Condition dependent; verify product form", "Non-ferromagnetic", "Electrical resistivity varies by grade", "Aerospace biomedical and high-strength corrosion-resistant parts"),
    "cobalt_base": ("about 210–235 GPa", "about 1200–1450 °C", "Grade and processing dependent; see product datasheet", "Grade and processing dependent; see product datasheet", "Product form dependent; hardfacing grades often specified by HRC", "Non-magnetic to weakly magnetic depending on grade", "Electrical resistivity varies by alloy and condition", "Hot-section components wear surfaces and medical components"),
    "magnesium_wrought": ("about 45 GPa", "about 560–650 °C", "Temper and product form dependent; broadly about 100–300 MPa", "Temper and product form dependent; broadly about 200–400 MPa", "Product and temper dependent", "Non-ferromagnetic", "Electrical conductivity varies by alloy", "Lightweight sheet extrusions and transport components"),
    "magnesium_cast": ("about 45 GPa", "about 540–650 °C", "Casting and temper dependent; broadly about 100–200 MPa", "Casting and temper dependent; broadly about 180–300 MPa", "Casting condition dependent", "Non-ferromagnetic", "Electrical conductivity varies by alloy", "Automotive housings and lightweight die castings"),
    "zinc_cast": ("about 85–100 GPa", "about 380–420 °C", "Casting and alloy dependent; broadly about 200–350 MPa", "Casting and alloy dependent; broadly about 250–450 MPa", "Casting and test method dependent", "Non-ferromagnetic", "Electrical conductivity varies by alloy", "Precision die castings hardware and consumer components"),
    "aluminium_additive": ("about 70 GPa", "about 570–590 °C", "Build process orientation and heat-treatment dependent; see qualified data", "Build process orientation and heat-treatment dependent; see qualified data", "Build process and heat-treatment dependent", "Non-ferromagnetic", "Electrical properties depend on build process and heat treatment", "Lightweight automotive and aerospace parts made by qualified metal additive processes"),
    "zirconium_nuclear": ("about 99 GPa", "about 1850–1860 °C", "Grade product form irradiation and temperature dependent", "Grade product form irradiation and temperature dependent", "Condition and product-form dependent", "Non-ferromagnetic", "Electrical properties depend on grade and temperature", "Nuclear fuel cladding and reactor pressure-tube applications; verify the specified grade and service conditions"),
}

SUPPORTED_FORMULAS = {
    "round_bar",
    "square_bar",
    "flat_bar",
    "plate",
    "hex_bar",
    "round_pipe",
    "hollow_section",
    "angle",
}

FORMULA_DIMENSIONS = {
    "round_bar": {"diameter", "length"},
    "square_bar": {"side", "length"},
    "flat_bar": {"width", "thickness", "length"},
    "plate": {"length", "width", "thickness"},
    "hex_bar": {"across_flats", "length"},
    "round_pipe": {"outer_diameter", "wall_thickness", "length"},
    "hollow_section": {"width", "height", "wall_thickness", "length"},
    "angle": {"leg_a", "leg_b", "thickness", "length"},
}

REQUIRED_MATERIAL_IDS = {
    "carbon_steel",
    "stainless_304",
    "stainless_316",
    "aluminium",
    "copper",
    "brass",
    "cast_iron",
}

def load_data(data_directory: Path) -> tuple[dict[str, list[dict[str, str]]], list[str], dict[str, set[str]]]:
    """Read the source CSVs and report file or parsing errors."""
    data: dict[str, list[dict[str, str]]] = {}
    headers: dict[str, set[str]] = {}
    errors: list[str] = []

    for data_name, filename in DATA_FILES.items():
        path = data_directory / filename
        try:
            with path.open("r", encoding="utf-8-sig", newline="") as csv_file:
                reader = csv.DictReader(csv_file)
                headers[data_name] = set(reader.fieldnames or [])
                rows = []
                for row_number, row in enumerate(reader, start=2):
                    if None in row:
                        errors.append(
                            f"{filename} row {row_number}: unexpected extra value(s); check CSV quoting."
                        )
                    rows.append(
                        {key: (value or "").strip() for key, value in row.items() if key is not None}
                    )
                data[data_name] = rows
        except OSError as error:
            errors.append(f"{filename}: cannot read file ({error}).")
            headers[data_name] = set()
            data[data_name] = []
        except csv.Error as error:
            errors.append(f"{filename}: invalid CSV ({error}).")
            headers[data_name] = set()
            data[data_name] = []

    addition_columns = ALLOY_ADDITION_COLUMNS - headers.get("alloy_additions", set())
    if addition_columns:
        errors.append(
            f"alloy_additions.csv: missing required column(s): {', '.join(sorted(addition_columns))}."
        )

    for row_number, addition in enumerate(data.get("alloy_additions", []), start=2):
        profile = ALLOY_PROPERTY_PROFILES.get(addition.get("property_profile", ""))
        if profile is None:
            errors.append(
                f"alloy_additions.csv row {row_number}: unknown property_profile "
                f"'{addition.get('property_profile', '')}'."
            )
            continue
        (
            youngs_modulus,
            melting_range,
            yield_strength,
            ultimate_tensile_strength,
            hardness,
            magnetic_properties,
            electrical_properties,
            applications,
        ) = profile
        notes = (
            "Owner-verified reference profile; values depend on exact grade, product form, "
            "temper or heat treatment, and test method. These are not design allowables."
        )
        data["alloys"].append(
            {
                "id": addition["id"],
                "name": addition["name"],
                "slug": addition["slug"],
                "family": addition["family"],
                "indian_designation": addition["indian_designation"],
                "international_designations": addition["international_designations"],
                "composition_json": addition["composition_json"],
                "physical_properties_json": json.dumps(
                    {"Young's modulus": youngs_modulus, "Melting range": melting_range}
                ),
                "mechanical_properties_json": json.dumps(
                    {
                        "Yield strength": yield_strength,
                        "Ultimate tensile strength": ultimate_tensile_strength,
                        "Hardness": hardness,
                    }
                ),
                "magnetic_properties": magnetic_properties,
                "electrical_properties": electrical_properties,
                "applications": applications,
                "material_id": addition["id"],
                "source_ids": addition["source_ids"],
                "verification_status": addition["verification_status"],
                "review_date": addition["review_date"],
                "notes": notes,
            }
        )
        data["materials"].append(
            {
                "id": addition["id"],
                "name": addition["name"],
                "slug": addition["slug"],
                "density_kg_m3": addition["density_kg_m3"],
                "source_ids": addition["source_ids"],
                "verification_status": addition["verification_status"],
                "review_date": addition["review_date"],
                "notes": notes,
            }
        )

    return data, errors, headers


def validate_data(data: dict[str, list[dict[str, str]]], headers: dict[str, set[str]]) -> list[str]:
    """Check required columns, identifiers, numeric values, and source links."""
    errors: list[str] = []

    for data_name, required_columns in REQUIRED_COLUMNS.items():
        missing_columns = sorted(required_columns - headers.get(data_name, set()))
        if missing_columns:
            errors.append(f"{DATA_FILES[data_name]}: missing required column(s): {', '.join(missing_columns)}.")
            continue

        rows = data.get(data_name, [])
        if not rows:
            if data_name != "grades":
                errors.append(f"{DATA_FILES[data_name]}: expected at least one data row.")
            continue

        seen_ids: set[str] = set()
        seen_slugs: set[str] = set()
        for row_number, row in enumerate(rows, start=2):
            row_label = f"{DATA_FILES[data_name]} row {row_number}"
            identifier = row.get("id", "")
            if not identifier:
                errors.append(f"{row_label}: id is required.")
            elif identifier in seen_ids:
                errors.append(f"{row_label}: duplicate id '{identifier}'.")
            seen_ids.add(identifier)

            if "slug" in row:
                slug = row.get("slug", "")
                if not slug:
                    errors.append(f"{row_label}: slug is required.")
                elif slug in seen_slugs:
                    errors.append(f"{row_label}: duplicate slug '{slug}'.")
                elif not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", slug):
                    errors.append(f"{row_label}: slug must contain lowercase letters, numbers, and hyphens only.")
                seen_slugs.add(slug)

            for column in required_columns - {"id", "slug", "density_kg_m3"}:
                if not row.get(column, ""):
                    errors.append(f"{row_label}: {column} is required.")

            if "density_kg_m3" in required_columns:
                try:
                    density = float(row.get("density_kg_m3", ""))
                    if not math.isfinite(density) or not 100 <= density <= 25000:
                        raise ValueError
                except ValueError:
                    errors.append(f"{row_label}: density_kg_m3 must be a number between 100 and 25,000.")

            if data_name in {"materials", "shapes", "grades", "alloys"}:
                source_column = "formula_source_ids" if data_name == "shapes" else "source_ids"
                source_ids = [
                    source_id.strip()
                    for source_id in row.get(source_column, "").split(";")
                    if source_id.strip()
                ]
                if len(source_ids) < 2:
                    errors.append(f"{row_label}: source_ids must contain at least two source IDs separated by semicolons.")
                elif len(set(source_ids)) != len(source_ids):
                    errors.append(f"{row_label}: source_ids must not contain duplicates.")
                allowed_statuses = {"needs_owner_review", "verified"}
                if data_name in {"materials", "alloys"}:
                    allowed_statuses = {"verified"}
                if data_name != "shapes" and row.get("verification_status") not in allowed_statuses:
                    expected_statuses = "verified" if data_name in {"materials", "alloys"} else "needs_owner_review or verified"
                    errors.append(f"{row_label}: verification_status must be {expected_statuses}.")
                review_date = row.get("review_date", "")
                try:
                    if not re.fullmatch(r"\d{4}-\d{2}-\d{2}", review_date):
                        raise ValueError
                    date.fromisoformat(review_date)
                except ValueError:
                    errors.append(f"{row_label}: review_date must be a valid YYYY-MM-DD date.")

            if data_name == "shapes":
                formula_id = row.get("formula_id", "")
                if formula_id and formula_id not in SUPPORTED_FORMULAS:
                    errors.append(f"{row_label}: unsupported formula_id '{formula_id}'.")
                try:
                    dimensions = json.loads(row.get("dimensions_json", ""))
                except json.JSONDecodeError:
                    errors.append(f"{row_label}: dimensions_json must be a valid JSON array.")
                    continue
                if not isinstance(dimensions, list) or not dimensions:
                    errors.append(f"{row_label}: dimensions_json must be a non-empty JSON array.")
                    continue

                dimension_ids: set[str] = set()
                for dimension_number, dimension in enumerate(dimensions, start=1):
                    dimension_label = f"{row_label} dimension {dimension_number}"
                    if not isinstance(dimension, dict):
                        errors.append(f"{dimension_label}: expected an object.")
                        continue
                    for column in ("id", "label", "help", "default"):
                        if column not in dimension:
                            errors.append(f"{dimension_label}: {column} is required.")
                    dimension_id = dimension.get("id", "")
                    if not isinstance(dimension_id, str) or not re.fullmatch(r"[a-z][a-z0-9_]*", dimension_id):
                        errors.append(f"{dimension_label}: id must be a lowercase identifier.")
                    else:
                        if dimension_id in dimension_ids:
                            errors.append(f"{dimension_label}: duplicate id '{dimension_id}'.")
                        dimension_ids.add(dimension_id)
                    if not isinstance(dimension.get("label"), str) or not dimension.get("label", "").strip():
                        errors.append(f"{dimension_label}: label is required.")
                    if not isinstance(dimension.get("help"), str) or not dimension.get("help", "").strip():
                        errors.append(f"{dimension_label}: help is required.")
                    try:
                        default = float(dimension.get("default", ""))
                        if not math.isfinite(default) or default <= 0:
                            raise ValueError
                    except (TypeError, ValueError):
                        errors.append(f"{dimension_label}: default must be a positive number.")
                expected_dimensions = FORMULA_DIMENSIONS.get(formula_id)
                if expected_dimensions and dimension_ids != expected_dimensions:
                    errors.append(
                        f"{row_label}: dimensions must be {', '.join(sorted(expected_dimensions))} "
                        f"for formula_id '{formula_id}'."
                    )

            if data_name in {"grades", "alloys"}:
                json_columns = ["composition_json", "mechanical_properties_json"]
                if data_name == "alloys":
                    json_columns.append("physical_properties_json")
                for column in json_columns:
                    try:
                        value = json.loads(row.get(column, ""))
                    except json.JSONDecodeError:
                        errors.append(f"{row_label}: {column} must be a valid JSON object.")
                        continue
                    if not isinstance(value, dict):
                        errors.append(f"{row_label}: {column} must be a JSON object.")

    for row_number, addition in enumerate(data.get("alloy_additions", []), start=2):
        row_label = f"{DATA_FILES['alloy_additions']} row {row_number}"
        if addition.get("verification_status") != "verified":
            errors.append(f"{row_label}: verification_status must be verified.")
        try:
            review_date = addition.get("review_date", "")
            if not re.fullmatch(r"\d{4}-\d{2}-\d{2}", review_date):
                raise ValueError
            date.fromisoformat(review_date)
        except ValueError:
            errors.append(f"{row_label}: review_date must be a valid YYYY-MM-DD date.")

    known_source_ids = {row.get("id", "") for row in data.get("sources", [])}
    for data_name, source_column in (
        ("materials", "source_ids"),
        ("shapes", "formula_source_ids"),
        ("grades", "source_ids"),
        ("alloys", "source_ids"),
        ("alloy_additions", "source_ids"),
    ):
        for row_number, row in enumerate(data.get(data_name, []), start=2):
            for source_id in (value.strip() for value in row.get(source_column, "").split(";")):
                if source_id and source_id not in known_source_ids:
                    errors.append(
                        f"{DATA_FILES[data_name]} row {row_number}: source_id '{source_id}' does not exist in sources.csv."
                    )

    for row_number, source in enumerate(data.get("sources", []), start=2):
        url = source.get("url", "")
        parsed_url = urlparse(url)
        if url and (parsed_url.scheme not in {"https", "http"} or not parsed_url.netloc):
            errors.append(f"sources.csv row {row_number}: url must be a valid http:// or https:// URL.")

    material_ids = {row.get("id", "") for row in data.get("materials", [])}
    missing_materials = sorted(REQUIRED_MATERIAL_IDS - material_ids)
    if missing_materials:
        errors.append(f"materials.csv: missing required material id(s): {', '.join(missing_materials)}.")

    shape_ids = {row.get("formula_id", "") for row in data.get("shapes", [])}
    missing_shapes = sorted(SUPPORTED_FORMULAS - shape_ids)
    if missing_shapes:
        errors.append(f"shapes.csv: missing required formula id(s): {', '.join(missing_shapes)}.")

    material_ids = {row.get("id", "") for row in data.get("materials", [])}
    for row_number, grade in enumerate(data.get("grades", []), start=2):
        if grade.get("material_id") not in material_ids:
            errors.append(
                f"grades.csv row {row_number}: material_id '{grade.get('material_id', '')}' does not exist in materials.csv."
            )

    alloys = data.get("alloys", [])
    materials_by_id = {row.get("id", ""): row for row in data.get("materials", [])}
    if len(alloys) != REQUIRED_ALLOY_COUNT:
        errors.append(
            f"alloy catalog data: expected exactly {REQUIRED_ALLOY_COUNT} rows across alloys.csv "
            f"and alloy_additions.csv; found {len(alloys)}."
        )
    if len(data.get("materials", [])) != REQUIRED_ALLOY_COUNT:
        errors.append(
            f"calculator material data: expected exactly {REQUIRED_ALLOY_COUNT} choices across "
            f"materials.csv and alloy_additions.csv; "
            f"found {len(data.get('materials', []))}."
        )
    alloy_material_ids = set()
    for row_number, alloy in enumerate(alloys, start=2):
        material_id = alloy.get("material_id", "")
        if material_id not in materials_by_id:
            errors.append(
                f"alloys.csv row {row_number}: material_id '{material_id}' does not exist in materials.csv."
            )
        if material_id in alloy_material_ids:
            errors.append(f"alloys.csv row {row_number}: duplicate material_id '{material_id}'.")
        alloy_material_ids.add(material_id)
    if alloys and alloy_material_ids != set(materials_by_id):
        errors.append("alloys.csv: every calculator material must have exactly one matching alloy reference row.")

    return errors


def main() -> int:
    project_root = Path(__file__).resolve().parent
    data_directory = project_root / "data"
    data, load_errors, headers = load_data(data_directory)
    errors = load_errors + validate_data(data, headers)
    if errors:
        print("Data validation failed:", file=sys.stderr)
        for error in errors:
            print(f"- {error}", file=sys.stderr)
        return 1

    print("CSV data is valid.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())