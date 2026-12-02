"""Export the alloy table and its source list as a personal-use PDF in Downloads."""

from __future__ import annotations

import json
from pathlib import Path

from validate import load_data, validate_data


ROOT = Path(__file__).resolve().parents[1]
DATA_DIR = ROOT / "data"
PAGE_WIDTH = 842
PAGE_HEIGHT = 595
TABLE_X = 20
TABLE_COLUMNS = [
    ("#", 20),
    ("Alloy / family", 80),
    ("Indian designation", 90),
    ("International designations", 95),
    ("Density", 42),
    ("Composition", 105),
    ("Physical properties", 72),
    ("Mechanical properties", 110),
    ("Magnetic / electrical", 85),
    ("Applications", 75),
    ("Refs", 28),
]
TABLE_WIDTH = sum(width for _, width in TABLE_COLUMNS)
TEXT_REPLACEMENTS = {
    "\u2013": "-",
    "\u2014": "-",
    "\u2212": "-",
    "\u2264": "<=",
    "\u2265": ">=",
    "\u00b5": "u",
    "\u03bc": "u",
    "\u03a9": "ohm",
    "\u00b0": " deg",
    "\u00d7": " x ",
    "\u00b2": "2",
    "\u00b3": "3",
    "\u00b1": "+/-",
    "\u2019": "'",
    "\u201c": '"',
    "\u201d": '"',
}


def build_catalog_data(data_directory: Path = DATA_DIR) -> tuple[list[dict], list[dict]]:
    data, load_errors, headers = load_data(data_directory)
    errors = load_errors + validate_data(data, headers)
    if errors:
        raise ValueError("Invalid catalog source data:\n" + "\n".join(f"- {error}" for error in errors))

    materials_by_id = {material["id"]: material for material in data["materials"]}
    sources_by_id = {source["id"]: source for source in data["sources"]}
    source_numbers = {}
    sources = []
    alloys = []
    for alloy in data["alloys"]:
        alloy_source_ids = [source_id.strip() for source_id in alloy["source_ids"].split(";")]
        numbered_sources = []
        for source_id in alloy_source_ids:
            if source_id not in source_numbers:
                source_numbers[source_id] = len(sources) + 1
                sources.append({**sources_by_id[source_id], "number": source_numbers[source_id]})
            numbered_sources.append(source_numbers[source_id])
        material = materials_by_id[alloy["material_id"]]
        alloys.append(
            {
                **alloy,
                "family": alloy["family"],
                "density_kg_m3": float(material["density_kg_m3"]),
                "composition": json.loads(alloy["composition_json"]),
                "physical_properties": json.loads(alloy["physical_properties_json"]),
                "mechanical_properties": json.loads(alloy["mechanical_properties_json"]),
                "source_numbers": numbered_sources,
            }
        )
    return alloys, sources


def safe_text(value: object) -> str:
    text = str(value or "")
    for original, replacement in TEXT_REPLACEMENTS.items():
        text = text.replace(original, replacement)
    return text.encode("ascii", "replace").decode("ascii")


def escape_text(value: object) -> str:
    return safe_text(value).replace("\\", "\\\\").replace("(", "\\(").replace(")", "\\)")


def wrap_text(value: object, max_chars: int) -> list[str]:
    words = safe_text(value).split()
    lines = []
    line = ""
    for word in words:
        while len(word) > max_chars:
            if line:
                lines.append(line)
                line = ""
            lines.append(word[:max_chars])
            word = word[max_chars:]
        if line and len(line) + len(word) + 1 > max_chars:
            lines.append(line)
            line = word
        else:
            line = f"{line} {word}".strip()
    if line:
        lines.append(line)
    return lines or [""]


def mapping_text(values: dict) -> str:
    return "; ".join(f"{key}: {value}" for key, value in values.items())


def create_catalog_pdf(alloys: list[dict], sources: list[dict]) -> bytes:
    pages: list[list[str]] = []

    def text(page: list[str], x: float, y: float, value: object, size: float = 7, bold: bool = False, color: str = "0.15 0.21 0.25") -> None:
        page.append(f"BT /{'F2' if bold else 'F1'} {size} Tf {color} rg 1 0 0 1 {x:.2f} {y:.2f} Tm ({escape_text(value)}) Tj ET")

    def rectangle(page: list[str], x: float, y: float, width: float, height: float, fill: str, stroke: str = "0.78 0.82 0.84") -> None:
        page.append(f"q {fill} rg {stroke} RG 0.45 w {x:.2f} {y:.2f} {width:.2f} {height:.2f} re B Q")

    def line(page: list[str], x1: float, y1: float, x2: float, y2: float, color: str = "0.78 0.82 0.84") -> None:
        page.append(f"q {color} RG 0.45 w {x1:.2f} {y1:.2f} m {x2:.2f} {y2:.2f} l S Q")

    def add_table_page(first: bool = False) -> tuple[list[str], float]:
        page = []
        pages.append(page)
        if first:
            rectangle(page, 20, 545, 26, 26, "0.11 0.39 0.37", "0.11 0.39 0.37")
            text(page, 28, 553, "D", 16, True, "1 1 1")
            text(page, 54, 558, "Dhatu", 16, True, "0.11 0.25 0.31")
            text(page, 54, 546, "METAL TOOLS & REFERENCES", 5.5, True, "0.30 0.38 0.42")
            text(page, 20, 527, "ALLOY MATERIALS & SOURCE TABLE", 12, True, "0.11 0.25 0.31")
            text(page, 20, 513, f"{len(alloys)} catalog entries | Owner-verified reference data; not design allowables.", 7)
            text(page, 20, 501, "Cross-standard designations are reference comparisons, not automatic substitutions; apply the governing product specification.", 6.5)
            header_top = 488
        else:
            text(page, 20, 570, "Dhatu | Alloy Materials & Source Table (continued)", 9, True, "0.11 0.25 0.31")
            header_top = 550
        header_height = 28
        rectangle(page, TABLE_X, header_top - header_height, TABLE_WIDTH, header_height, "0.11 0.25 0.31", "0.11 0.25 0.31")
        x = TABLE_X
        for label, width in TABLE_COLUMNS:
            max_chars = max(5, int((width - 7) / 3.2))
            for index, value in enumerate(wrap_text(label, max_chars)[:2]):
                text(page, x + 3, header_top - 9 - index * 7, value, 5.5, True, "1 1 1")
            x += width
        return page, header_top - header_height

    page, cursor_y = add_table_page(True)
    for alloy_number, alloy in enumerate(alloys, start=1):
        composition = mapping_text(alloy["composition"])
        physical = mapping_text(alloy["physical_properties"])
        mechanical = mapping_text(alloy["mechanical_properties"])
        magnetic_electrical = (
            f"Magnetic: {alloy['magnetic_properties']}; Electrical: {alloy['electrical_properties']}"
        )
        cell_values = [
            str(alloy_number),
            f"{alloy['name']} / {alloy['family']}",
            alloy["indian_designation"],
            alloy["international_designations"],
            f"{alloy['density_kg_m3']:,.0f} kg/m3",
            composition,
            physical,
            mechanical,
            magnetic_electrical,
            alloy["applications"],
            ", ".join(f"[{number}]" for number in alloy["source_numbers"]),
        ]
        cell_lines = [
            wrap_text(value, max(5, int((TABLE_COLUMNS[index][1] - 7) / 2.8)))
            for index, value in enumerate(cell_values)
        ]
        row_height = max(22, max(len(lines) for lines in cell_lines) * 6.1 + 8)
        if cursor_y - row_height < 25:
            page, cursor_y = add_table_page()
        row_top = cursor_y
        x = TABLE_X
        for cell_index, (_, width) in enumerate(TABLE_COLUMNS):
            rectangle(
                page,
                x,
                row_top - row_height,
                width,
                row_height,
                "0.96 0.97 0.97" if alloy_number % 2 else "1 1 1",
            )
            for line_index, value in enumerate(cell_lines[cell_index]):
                text(page, x + 3, row_top - 8 - line_index * 6.1, value, 5.1)
            x += width
        cursor_y -= row_height

    def add_source_page(continued: bool = False) -> tuple[list[str], float]:
        page = []
        pages.append(page)
        heading = "Dhatu | Source References (continued)" if continued else "Dhatu | Alloy Source References"
        text(page, 28, 563, heading, 12, True, "0.11 0.25 0.31")
        text(page, 28, 546, "References are numbered in the alloy table and identify the publications used for each entry.", 7)
        line(page, 28, 536, PAGE_WIDTH - 28, 536, "0.11 0.39 0.37")
        return page, 522

    source_page, source_y = add_source_page()
    for source in sources:
        title_lines = wrap_text(f"[{source['number']}] {source['title']}", 125)
        url_lines = wrap_text(source["url"], 130)
        note_lines = wrap_text(source.get("notes", ""), 135) if source.get("notes") else []
        lines = title_lines + url_lines + note_lines
        entry_height = len(title_lines) * 9 + len(url_lines) * 8 + len(note_lines) * 8 + 12
        if source_y - entry_height < 34:
            source_page, source_y = add_source_page(True)
        y = source_y
        for index, value in enumerate(title_lines):
            text(source_page, 32, y, value, 7.3, index == 0, "0.11 0.25 0.31")
            y -= 9
        for value in url_lines:
            text(source_page, 42, y, value, 6.5, False, "0.06 0.34 0.38")
            y -= 8
        for value in note_lines:
            text(source_page, 42, y, value, 6.3, False, "0.32 0.38 0.41")
            y -= 8
        source_y = y - 6
        line(source_page, 32, source_y, PAGE_WIDTH - 32, source_y)
        source_y -= 8

    for page_number, pdf_page in enumerate(pages, start=1):
        text(pdf_page, PAGE_WIDTH - 78, 13, f"Page {page_number} of {len(pages)}", 6, False, "0.40 0.45 0.48")

    objects = [
        "<< /Type /Catalog /Pages 2 0 R >>",
        "",
        "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
        "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>",
    ]
    page_object_ids = []
    for page_index, pdf_page in enumerate(pages):
        page_object_id = 5 + page_index * 2
        content_object_id = page_object_id + 1
        page_object_ids.append(f"{page_object_id} 0 R")
        stream = "\n".join(pdf_page)
        objects.extend(
            [
                f"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 {PAGE_WIDTH} {PAGE_HEIGHT}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents {content_object_id} 0 R >>",
                f"<< /Length {len(stream)} >>\nstream\n{stream}\nendstream",
            ]
        )
    objects[1] = f"<< /Type /Pages /Kids [{' '.join(page_object_ids)}] /Count {len(pages)} >>"

    output = "%PDF-1.4\n"
    offsets = [0]
    for object_number, pdf_object in enumerate(objects, start=1):
        offsets.append(len(output))
        output += f"{object_number} 0 obj\n{pdf_object}\nendobj\n"
    xref_offset = len(output)
    output += f"xref\n0 {len(objects) + 1}\n0000000000 65535 f \n"
    output += "".join(f"{offset:010d} 00000 n \n" for offset in offsets[1:])
    output += f"trailer\n<< /Size {len(objects) + 1} /Root 1 0 R >>\nstartxref\n{xref_offset}\n%%EOF"
    return output.encode("ascii")


def write_download_pdf(pdf: bytes, downloads_directory: Path | None = None) -> Path:
    destination_directory = downloads_directory or Path.home() / "Downloads"
    destination_directory.mkdir(parents=True, exist_ok=True)
    destination = destination_directory / "Dhatu-Materials-and-Sources.pdf"
    suffix = 2
    while destination.exists():
        destination = destination_directory / f"Dhatu-Materials-and-Sources-{suffix}.pdf"
        suffix += 1
    destination.write_bytes(pdf)
    return destination


def main() -> int:
    try:
        alloys, sources = build_catalog_data()
        output = write_download_pdf(create_catalog_pdf(alloys, sources))
    except (OSError, ValueError) as error:
        print(f"Could not export the alloy materials PDF: {error}")
        return 1
    print(f"Saved {len(alloys)} alloy entries and {len(sources)} references to: {output}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())