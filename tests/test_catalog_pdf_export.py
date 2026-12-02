import re
import tempfile
import unittest
from pathlib import Path

from tools.export_catalog_pdf import build_catalog_data, create_catalog_pdf, write_download_pdf


PROJECT_ROOT = Path(__file__).resolve().parents[1]


class CatalogPdfExportTests(unittest.TestCase):
    def test_pdf_contains_all_alloy_data_and_separate_source_appendix(self):
        alloys, sources = build_catalog_data(PROJECT_ROOT / "data")
        pdf = create_catalog_pdf(alloys, sources)
        content = pdf.decode("ascii")

        self.assertEqual(len(alloys), 160)
        self.assertGreater(len(sources), 50)
        self.assertTrue(pdf.startswith(b"%PDF-1.4"))
        self.assertIn("ALLOY MATERIALS & SOURCE TABLE", content)
        self.assertIn("Owner-verified reference data", content)
        self.assertNotIn("Provisional reference data", content)
        self.assertIn("CM 247 LC", content)
        self.assertIn("IS 2062 E250", content)
        self.assertIn("Alloy Source References", content)
        self.assertIn("AmesWeb", content)

        page_count = int(re.search(r"/Count (\d+)", content).group(1))
        self.assertEqual(pdf.count(b"/Type /Page "), page_count)
        xref_offset = int(re.search(rb"startxref\n(\d+)", pdf).group(1))
        self.assertTrue(pdf[xref_offset:].startswith(b"xref\n"))
        xref_lines = pdf[xref_offset:].splitlines()
        object_count = int(xref_lines[1].split()[1])
        for object_number, entry in enumerate(xref_lines[3:object_count + 2], start=1):
            object_offset = int(entry[:10])
            self.assertTrue(pdf[object_offset:].startswith(f"{object_number} 0 obj\n".encode("ascii")))

    def test_download_writer_avoids_overwriting_existing_pdf(self):
        with tempfile.TemporaryDirectory() as temporary_directory:
            downloads = Path(temporary_directory)
            original = downloads / "Dhatu-Materials-and-Sources.pdf"
            original.write_bytes(b"keep existing file")

            destination = write_download_pdf(b"%PDF-test", downloads)

            self.assertEqual(destination.name, "Dhatu-Materials-and-Sources-2.pdf")
            self.assertEqual(original.read_bytes(), b"keep existing file")
            self.assertEqual(destination.read_bytes(), b"%PDF-test")


if __name__ == "__main__":
    unittest.main()