import unittest
from pathlib import Path

from validate import load_data, validate_data


PROJECT_ROOT = Path(__file__).resolve().parents[1]


class AlloyCatalogDataTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.data, cls.load_errors, cls.headers = load_data(PROJECT_ROOT / "data")
        cls.errors = validate_data(cls.data, cls.headers)

    def test_catalog_has_160_alloys_and_matching_calculator_materials(self):
        self.assertEqual(self.load_errors, [])
        self.assertEqual(self.errors, [])
        self.assertEqual(len(self.data["alloys"]), 160)
        self.assertEqual(len(self.data["materials"]), 160)
        self.assertEqual(
            {alloy["material_id"] for alloy in self.data["alloys"]},
            {material["id"] for material in self.data["materials"]},
        )

    def test_catalog_includes_additional_useful_alloy_families(self):
        families = {alloy["family"] for alloy in self.data["alloys"]}

        self.assertTrue({"Magnesium alloys", "Zinc alloys", "Zirconium alloys"}.issubset(families))

    def test_industry_specific_alloys_are_available_as_verified_choices(self):
        expected_ids = {
            "cm_247_lc",
            "mar_m_247",
            "rene_80",
            "steel_22mnb5",
            "steel_dp600",
            "aluminium_adc12",
            "aluminium_alsi10mg",
            "zircaloy_2",
            "zircaloy_4",
            "zirconium_2_5_nb",
        }
        alloys_by_id = {alloy["id"]: alloy for alloy in self.data["alloys"]}
        materials_by_id = {material["id"]: material for material in self.data["materials"]}

        self.assertTrue(expected_ids.issubset(alloys_by_id))
        for alloy_id in expected_ids:
            with self.subTest(alloy=alloy_id):
                self.assertEqual(alloys_by_id[alloy_id]["verification_status"], "verified")
                self.assertIn(alloy_id, materials_by_id)
                self.assertGreater(float(materials_by_id[alloy_id]["density_kg_m3"]), 0)

    def test_every_alloy_has_two_sources_and_is_verified(self):
        source_ids = {source["id"] for source in self.data["sources"]}

        for alloy in self.data["alloys"]:
            citations = alloy["source_ids"].split(";")
            with self.subTest(alloy=alloy["id"]):
                self.assertGreaterEqual(len(set(citations)), 2)
                self.assertTrue(set(citations).issubset(source_ids))
                self.assertEqual(alloy["verification_status"], "verified")

        self.assertTrue(all(material["verification_status"] == "verified" for material in self.data["materials"]))


if __name__ == "__main__":
    unittest.main()