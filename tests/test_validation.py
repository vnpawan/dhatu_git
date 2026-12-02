import json
import unittest
from pathlib import Path

from build import verified_grade_rows
from validate import load_data, validate_data


class ValidateDataTests(unittest.TestCase):
    def setUp(self):
        source_id = "steel-density"
        self.data = {
            "materials": [
                {
                    "id": material_id,
                    "name": material_id.replace("_", " ").title(),
                    "slug": material_id.replace("_", "-"),
                    "density_kg_m3": "7850",
                    "source_ids": f"{source_id};general-density",
                    "verification_status": "verified",
                    "review_date": "2026-11-28",
                    "notes": "Nominal density.",
                }
                for material_id in (
                    "carbon_steel",
                    "stainless_304",
                    "stainless_316",
                    "aluminium",
                    "copper",
                    "brass",
                    "cast_iron",
                )
            ],
            "shapes": [],
            "sources": [
                {"id": "steel-density", "title": "Steel density reference", "url": "https://example.com/steel"},
                {"id": "general-density", "title": "General density reference", "url": "https://example.com/metals"},
            ],
            "alloys": [],
        }
        for index in range(153):
            material_id = f"test_alloy_{index}"
            self.data["materials"].append(
                {
                    "id": material_id,
                    "name": f"Test alloy {index}",
                    "slug": f"test-alloy-{index}",
                    "density_kg_m3": "7850",
                    "source_ids": f"{source_id};general-density",
                    "verification_status": "verified",
                    "review_date": "2026-11-28",
                    "notes": "Test material.",
                }
            )
            self.data["alloys"].append(
                {
                    "id": material_id,
                    "name": f"Test alloy {index}",
                    "slug": f"test-alloy-{index}",
                    "family": "Test family",
                    "indian_designation": "Test designation",
                    "international_designations": "Test equivalent",
                    "composition_json": '{"Iron": "balance"}',
                    "physical_properties_json": '{"Young\'s modulus": "200 GPa"}',
                    "mechanical_properties_json": '{"Tensile strength": "test value"}',
                    "magnetic_properties": "Test magnetic property.",
                    "electrical_properties": "Test electrical property.",
                    "applications": "Test application.",
                    "material_id": material_id,
                    "source_ids": f"{source_id};general-density",
                    "verification_status": "verified",
                    "review_date": "2026-11-28",
                    "notes": "Test alloy.",
                }
            )
        for material in self.data["materials"][:7]:
            self.data["alloys"].append(
                {
                    "id": material["id"],
                    "name": material["name"],
                    "slug": material["slug"],
                    "family": "Test family",
                    "indian_designation": "Test designation",
                    "international_designations": "Test equivalent",
                    "composition_json": '{"Iron": "balance"}',
                    "physical_properties_json": '{"Young\'s modulus": "200 GPa"}',
                    "mechanical_properties_json": '{"Tensile strength": "test value"}',
                    "magnetic_properties": "Test magnetic property.",
                    "electrical_properties": "Test electrical property.",
                    "applications": "Test application.",
                    "material_id": material["id"],
                    "source_ids": f"{source_id};general-density",
                    "verification_status": "verified",
                    "review_date": "2026-11-28",
                    "notes": "Test alloy.",
                }
            )

        dimension_ids = {
            "round_bar": ("diameter", "length"),
            "square_bar": ("side", "length"),
            "flat_bar": ("width", "thickness", "length"),
            "plate": ("length", "width", "thickness"),
            "hex_bar": ("across_flats", "length"),
            "round_pipe": ("outer_diameter", "wall_thickness", "length"),
            "hollow_section": ("width", "height", "wall_thickness", "length"),
            "angle": ("leg_a", "leg_b", "thickness", "length"),
        }
        for formula_id in (
            "round_bar",
            "square_bar",
            "flat_bar",
            "plate",
            "hex_bar",
            "round_pipe",
            "hollow_section",
            "angle",
        ):
            self.data["shapes"].append(
                {
                    "id": formula_id,
                    "name": formula_id.replace("_", " ").title(),
                    "slug": formula_id.replace("_", "-"),
                    "formula_id": formula_id,
                    "dimensions_json": json.dumps([
                        {"id": dimension_id, "label": dimension_id, "help": "Test dimension", "default": 1}
                        for dimension_id in dimension_ids[formula_id]
                    ]),
                    "formula_text": "Weight = volume × density.",
                    "formula_source_ids": f"{source_id};general-density",
                    "review_date": "2026-11-28",
                    "notes": "Test section.",
                }
            )
        self.headers = {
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

    def test_accepts_lightweight_alloy_density_and_rejects_implausible_values(self):
        self.data["materials"][0]["density_kg_m3"] = "1770"
        self.assertNotIn(
            "density_kg_m3 must be a number",
            " ".join(validate_data(self.data, self.headers)),
        )

        self.data["materials"][0]["density_kg_m3"] = "99"
        self.assertIn(
            "density_kg_m3 must be a number between 100 and 25,000",
            " ".join(validate_data(self.data, self.headers)),
        )

    def test_valid_data_passes(self):
        self.assertEqual(validate_data(self.data, self.headers), [])

    def test_material_and_alloy_rows_must_be_verified_before_publication(self):
        self.data["materials"][0]["verification_status"] = "needs_owner_review"
        self.data["alloys"][0]["verification_status"] = "needs_owner_review"

        errors = validate_data(self.data, self.headers)

        self.assertEqual(
            sum("verification_status must be verified" in error for error in errors),
            2,
        )

    def test_project_csv_data_passes(self):
        project_root = Path(__file__).resolve().parents[1]
        data, load_errors, headers = load_data(project_root / "data")

        self.assertEqual(load_errors, [])
        self.assertEqual(validate_data(data, headers), [])

    def test_duplicate_slug_invalid_density_and_unknown_source_are_reported(self):
        self.data["materials"].append(
            {
                "id": "other_steel",
                "name": "Other steel",
                "slug": "carbon-steel",
                "density_kg_m3": "nan",
                "source_ids": "steel-density;missing-source",
                "verification_status": "needs_owner_review",
                "review_date": "2026-11-28",
                "notes": "Test row.",
            }
        )

        errors = validate_data(self.data, self.headers)

        self.assertTrue(any("duplicate slug 'carbon-steel'" in error for error in errors))
        self.assertTrue(any("density_kg_m3 must be a number between 100 and 25,000" in error for error in errors))
        self.assertTrue(any("source_id 'missing-source' does not exist" in error for error in errors))

    def test_missing_columns_are_reported(self):
        self.headers["materials"].remove("source_ids")

        errors = validate_data(self.data, self.headers)

        self.assertTrue(any("materials.csv: missing required column(s): source_ids" in error for error in errors))

    def test_material_rows_require_two_distinct_citations(self):
        self.data["materials"][0]["source_ids"] = "steel-density;steel-density"

        errors = validate_data(self.data, self.headers)

        self.assertTrue(any("source_ids must not contain duplicates" in error for error in errors))

    def test_unverified_grade_row_requires_existing_sources_and_metadata(self):
        self.data["grades"] = [
            {
                "id": "en8",
                "name": "EN8",
                "slug": "en8",
                "material_id": "carbon_steel",
                "composition_json": "{}",
                "mechanical_properties_json": "{}",
                "typical_uses": "",
                "equivalents": "",
                "source_ids": "steel-density;general-density",
                "verification_status": "needs_owner_review",
                "review_date": "2026-11-28",
            }
        ]

        errors = validate_data(self.data, self.headers)

        self.assertTrue(any("typical_uses is required" in error for error in errors))

    def test_only_verified_grade_rows_are_selected_for_publication(self):
        grades = [
            {"id": "en8", "verification_status": "needs_owner_review"},
            {"id": "verified-example", "verification_status": "verified"},
        ]

        self.assertEqual(verified_grade_rows(grades), [grades[1]])


if __name__ == "__main__":
    unittest.main()