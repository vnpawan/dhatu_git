import json
import math
import shutil
import subprocess
import unittest
from pathlib import Path


PROJECT_ROOT = Path(__file__).resolve().parents[1]
CALCULATOR_SCRIPT = PROJECT_ROOT / "static" / "calc.js"
JAVASCRIPT_RUNNER = shutil.which("osascript")


@unittest.skipUnless(JAVASCRIPT_RUNNER, "JavaScriptCore command line is unavailable")
class FormulaRegressionTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        source = CALCULATOR_SCRIPT.read_text(encoding="utf-8")
        cls.runner_prefix = (
            "var testWindow = {};"
            "var testDocument = {getElementById: function () { return null; }};"
            f"Function('window', 'document', {json.dumps(source)})(testWindow, testDocument);"
            "var calculator = testWindow.SteelCalculator;"
        )

    def run_javascript(self, expression):
        script = f"{self.runner_prefix} JSON.stringify({expression});"
        process = subprocess.run(
            [JAVASCRIPT_RUNNER, "-l", "JavaScript", "-e", script],
            check=True,
            capture_output=True,
            text=True,
        )
        return json.loads(process.stdout)

    def test_reference_weights_for_all_shapes(self):
        expected = {
            "round_bar": 3.853359739169,
            "square_bar": 4.90625,
            "flat_bar": 2.355,
            "plate": 39.25,
            "hex_bar": math.sqrt(3) / 2 * 0.02**2 * 7850,
            "round_pipe": math.pi / 4 * (0.05**2 - 0.044**2) * 7850,
            "hollow_section": (0.05**2 - 0.044**2) * 7850,
            "angle": 0.005 * (0.05 + 0.05 - 0.005) * 7850,
        }
        dimensions = {
            "round_bar": {"diameter": 0.025, "length": 1},
            "square_bar": {"side": 0.025, "length": 1},
            "flat_bar": {"width": 0.05, "thickness": 0.006, "length": 1},
            "plate": {"length": 1, "width": 0.5, "thickness": 0.01},
            "hex_bar": {"across_flats": 0.02, "length": 1},
            "round_pipe": {"outer_diameter": 0.05, "wall_thickness": 0.003, "length": 1},
            "hollow_section": {"width": 0.05, "height": 0.05, "wall_thickness": 0.003, "length": 1},
            "angle": {"leg_a": 0.05, "leg_b": 0.05, "thickness": 0.005, "length": 1},
        }
        expression = "[" + ",".join(
            f"calculator.calculateWeightKg({json.dumps(shape)}, {json.dumps(values)}, 7850)"
            for shape, values in dimensions.items()
        ) + "]"

        results = self.run_javascript(expression)

        for result, shape in zip(results, expected):
            with self.subTest(shape=shape):
                self.assertTrue(math.isclose(result, expected[shape], rel_tol=1e-12))

    def test_guide_carbon_steel_examples_round_to_expected_weights(self):
        cases = (
            ("round_bar", {"diameter": 0.01, "length": 1}),
            ("round_bar", {"diameter": 0.012, "length": 1}),
            ("square_bar", {"side": 0.01, "length": 1}),
            ("plate", {"length": 1, "width": 1, "thickness": 0.01}),
            ("hex_bar", {"across_flats": 0.01, "length": 1}),
            ("round_pipe", {"outer_diameter": 0.0603, "wall_thickness": 0.0036, "length": 1}),
        )
        expected_display_weights = (
            (0.617, 3),
            (0.888, 3),
            (0.785, 3),
            (78.500, 3),
            (0.680, 3),
            (5.03, 2),
        )
        expression = "[" + ",".join(
            f"calculator.calculateWeightKg({json.dumps(shape)}, {json.dumps(dimensions)}, 7850)"
            for shape, dimensions in cases
        ) + "]"

        results = self.run_javascript(expression)

        for result, (expected, decimals) in zip(results, expected_display_weights):
            with self.subTest(expected=expected, decimals=decimals):
                self.assertAlmostEqual(round(result, decimals), expected, places=decimals)

        substitution = self.run_javascript(
            "calculator.formulaSubstitution('round_bar', {diameter: 0.01, length: 1}, 7850, "
            "calculator.calculateWeightKg('round_bar', {diameter: 0.01, length: 1}, 7850))"
        )
        self.assertIn("10 mm", substitution)
        self.assertIn("0.617 kg", substitution)

    def test_units_quantity_cost_and_invalid_geometry(self):
        expression = (
            "[calculator.convertToMetres(1, 'mm'), calculator.convertToMetres(1, 'm'), "
            "calculator.convertWeightFromKg(1, 'lb'), calculator.calculateTotalWeightKg(2.5, 3), "
            "calculator.calculateTotalCost(7.5, 12), "
            "(function () { try { calculator.convertToMetres(1, 'cm'); return false; } "
            "catch (error) { return error instanceof RangeError; } })(), "
            "(function () { try { calculator.convertToMetres(0, 'mm'); return false; } "
            "catch (error) { return error instanceof RangeError; } })(), "
            "(function () { try { calculator.calculateTotalCost(1, -1); return false; } "
            "catch (error) { return error instanceof RangeError; } })(), "
            "(function () { try { calculator.calculateWeightKg('round_pipe', "
            "{outer_diameter: 0.05, wall_thickness: 0.025, length: 1}, 7850); return false; "
            "} catch (error) { return error instanceof RangeError; } })(), "
            "(function () { try { calculator.calculateWeightKg('hollow_section', "
            "{width: 0.05, height: 0.03, wall_thickness: 0.015, length: 1}, 7850); return false; "
            "} catch (error) { return error instanceof RangeError; } })(), "
            "(function () { try { calculator.calculateWeightKg('angle', "
            "{leg_a: 0.01, leg_b: 0.02, thickness: 0.01, length: 1}, 7850); return false; "
            "} catch (error) { return error instanceof RangeError; } })()]"
        )

        millimetres, metres, pounds, total_weight, total_cost, rejects_unsupported_unit, rejects_zero, rejects_negative_cost, rejects_pipe, rejects_hollow, rejects_angle = self.run_javascript(expression)

        self.assertAlmostEqual(millimetres, 0.001)
        self.assertEqual(metres, 1)
        self.assertAlmostEqual(pounds, 2.2046226218487757)
        self.assertEqual(total_weight, 7.5)
        self.assertEqual(total_cost, 90)
        self.assertTrue(rejects_unsupported_unit)
        self.assertTrue(rejects_zero)
        self.assertTrue(rejects_negative_cost)
        self.assertTrue(rejects_pipe)
        self.assertTrue(rejects_hollow)
        self.assertTrue(rejects_angle)

    def test_job_totals_and_csv_escaping(self):
        rows = [
            {
                "shape": "round_bar",
                "shapeName": 'Round "bar"',
                "materialName": "Carbon steel",
                "dimensionSummary": "Diameter 25 mm, Length 1 m",
                "dimensions": {"diameter": 0.025, "length": 1},
                "densityKgM3": 7850,
                "quantity": 2,
                "pricePerKg": 10,
            },
            {
                "shape": "flat_bar",
                "shapeName": "Flat bar",
                "materialName": "Carbon steel",
                "dimensionSummary": "Width 50 mm; Thickness 6 mm; Length 1 m",
                "dimensions": {"width": 0.05, "thickness": 0.006, "length": 1},
                "densityKgM3": 7850,
                "quantity": 1,
                "pricePerKg": None,
            },
        ]
        expression = (
            "(function () { var summary = calculator.calculateJobSummary(" + json.dumps(rows) + "); "
            "return {total: summary.totalWeightKg, cost: summary.totalCost, hasCost: summary.hasCost, "
            "csv: calculator.jobRowsToCsv(summary.rows)}; })()"
        )

        result = self.run_javascript(expression)

        self.assertAlmostEqual(result["total"], 10.061719478338, places=9)
        self.assertAlmostEqual(result["cost"], 77.06719478338, places=9)
        self.assertTrue(result["hasCost"])
        self.assertIn('"Round ""bar"""', result["csv"])
        self.assertIn('"Diameter 25 mm, Length 1 m"', result["csv"])

    def test_share_inputs_round_trip(self):
        expression = (
            "(function () { var query = calculator.encodeShareInputs({diameter: '25', length: '1'}, '2', 'lb', '0'); "
            "return {query: query, values: calculator.decodeShareInputs('?' + query, ['diameter', 'length'])}; })()"
        )

        result = self.run_javascript(expression)

        self.assertIn("d_diameter=25", result["query"])
        self.assertEqual(result["values"]["dimensions"], {"diameter": "25", "length": "1"})
        self.assertEqual(result["values"]["quantity"], "2")
        self.assertEqual(result["values"]["pricePerKg"], "0")
        self.assertEqual(result["values"]["weightUnit"], "lb")
        self.assertTrue(result["values"]["hasValues"])


if __name__ == "__main__":
    unittest.main()