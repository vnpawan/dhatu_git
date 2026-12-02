"""Create the public, pivot-ready sample workbook without build dependencies."""

from __future__ import annotations

import json
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile
from xml.sax.saxutils import escape


SHEET_DESCRIPTIONS = {
    "Read Me": "Workbook guide, sample-only notice, and owner-verification information.",
    "Quote Summary": "Filterable alloy-and-shape rows prepared for a user-created Excel PivotTable; prices are blank.",
    "Alloy Index": "Alloy names, Indian and international designations, density, references, and verification status.",
    "Alloy Properties": "Owner-verified composition and general property summaries; conditions may affect values.",
    "Shape Types": "Supported shape names, formula identifiers, formulas, and dimension inputs.",
    "Pricing": "Blank user-entered currency and unit-price fields; no live market prices are supplied.",
}


def _format_mapping(value: dict[str, str]) -> str:
    return "; ".join(f"{name}: {detail}" for name, detail in value.items())


def build_sample_workbook_sheets(
    alloys: list[dict[str, object]], shapes: list[dict[str, str]]
) -> list[dict[str, object]]:
    """Return shared sheet data for the downloadable file and browser preview."""
    read_me = [
        ["Purpose", "Demonstration workbook format only; not a paid product or material certificate."],
        ["Pricing", "Currency and price fields are intentionally blank. Enter your own quote data."],
        ["Alloy data", "Owner-verified reference data; product form, temper, heat treatment, and test method can affect properties."],
        ["Quote Summary", "Filter this flat list or create a native PivotTable in your spreadsheet application."],
        ["Privacy", "This workbook is a downloadable sample and sends no data anywhere."],
    ]

    index_headers = [
        "Alloy ID", "Alloy / grade", "Family", "Indian designation", "International equivalents",
        "Density kg/m³", "Verification status", "Source IDs",
    ]
    index_rows = [
        [
            alloy["id"], alloy["name"], alloy["family"], alloy["indian_designation"],
            alloy["international_designations"], alloy["density_kg_m3"],
            alloy["verification_status"], alloy["source_ids"],
        ]
        for alloy in alloys
    ]

    property_headers = [
        "Alloy ID", "Alloy / grade", "Composition", "Physical properties", "Mechanical properties",
        "Magnetic properties", "Electrical properties", "Known applications", "Verification status", "Source IDs",
    ]
    property_rows = [
        [
            alloy["id"], alloy["name"], _format_mapping(alloy["composition"]),
            _format_mapping(alloy["physical_properties"]), _format_mapping(alloy["mechanical_properties"]),
            alloy["magnetic_properties"], alloy["electrical_properties"], alloy["applications"],
            alloy["verification_status"], alloy["source_ids"],
        ]
        for alloy in alloys
    ]

    shape_headers = ["Shape ID", "Shape type", "Formula ID", "Weight formula", "Input dimensions", "Notes"]
    shape_rows = [
        [
            shape["id"], shape["name"], shape["formula_id"], shape["formula_text"],
            ", ".join(item["label"] for item in json.loads(shape["dimensions_json"])), shape["notes"],
        ]
        for shape in shapes
    ]

    pricing_headers = ["Alloy ID", "Alloy / grade", "Currency (enter)", "Unit price per kg (enter)", "Note"]
    pricing_rows = [
        [alloy["id"], alloy["name"], "", "", "User-entered example only; no market price supplied."]
        for alloy in alloys
    ]

    quote_headers = [
        "Alloy ID", "Alloy / grade", "Family", "Indian designation", "Shape type", "Density kg/m³",
        "Currency (enter)", "Unit price per kg (enter)", "Verification status",
    ]
    quote_rows = [
        [
            alloy["id"], alloy["name"], alloy["family"], alloy["indian_designation"], shape["name"],
            alloy["density_kg_m3"], "", "", alloy["verification_status"],
        ]
        for alloy in alloys
        for shape in shapes
    ]

    sheets = [
        {"name": "Read Me", "headers": ["Topic", "Details"], "rows": read_me},
        {"name": "Quote Summary", "headers": quote_headers, "rows": quote_rows},
        {"name": "Alloy Index", "headers": index_headers, "rows": index_rows},
        {"name": "Alloy Properties", "headers": property_headers, "rows": property_rows},
        {"name": "Shape Types", "headers": shape_headers, "rows": shape_rows},
        {"name": "Pricing", "headers": pricing_headers, "rows": pricing_rows},
    ]
    for sheet in sheets:
        sheet["description"] = SHEET_DESCRIPTIONS[sheet["name"]]
    return sheets


def _column_name(number: int) -> str:
    result = ""
    while number:
        number, remainder = divmod(number - 1, 26)
        result = chr(65 + remainder) + result
    return result


def _cell_xml(reference: str, value: object, header: bool = False) -> str:
    style = 1 if header else (3 if isinstance(value, (int, float)) and not isinstance(value, bool) else 2)
    if value is None or value == "":
        return f'<c r="{reference}" s="{style}"/>'
    if isinstance(value, (int, float)) and not isinstance(value, bool):
        return f'<c r="{reference}" s="{style}"><v>{value}</v></c>'
    text = escape(str(value))
    return f'<c r="{reference}" s="{style}" t="inlineStr"><is><t xml:space="preserve">{text}</t></is></c>'


def _worksheet_xml(sheet: dict[str, object]) -> str:
    headers = sheet["headers"]
    rows = sheet["rows"]
    row_xml = []
    for row_number, values in enumerate([headers, *rows], start=1):
        cells = "".join(
            _cell_xml(f"{_column_name(column_number)}{row_number}", value, header=row_number == 1)
            for column_number, value in enumerate(values, start=1)
        )
        row_xml.append(f'<row r="{row_number}">{cells}</row>')

    last_cell = f"{_column_name(len(headers))}{len(rows) + 1}"
    column_widths = []
    for column_number, heading in enumerate(headers, start=1):
        values = [str(heading)] + [str(row[column_number - 1] or "") for row in rows[:30]]
        width = min(max(max(len(value) for value in values) + 2, 12), 48)
        column_widths.append(f'<col min="{column_number}" max="{column_number}" width="{width}" customWidth="1"/>')

    return (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
        '<sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" '
        'activePane="bottomLeft" state="frozen"/><selection pane="bottomLeft" activeCell="A2" sqref="A2"/>'
        '</sheetView></sheetViews><sheetFormatPr defaultRowHeight="20"/><cols>'
        f'{"".join(column_widths)}</cols><sheetData>{"".join(row_xml)}</sheetData>'
        f'<autoFilter ref="A1:{last_cell}"/></worksheet>'
    )


def _styles_xml() -> str:
    return (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
        '<fonts count="2"><font><sz val="11"/><name val="Calibri"/></font>'
        '<font><b/><color rgb="FFFFFFFF"/><sz val="11"/><name val="Calibri"/></font></fonts>'
        '<fills count="3"><fill><patternFill patternType="none"/></fill>'
        '<fill><patternFill patternType="gray125"/></fill>'
        '<fill><patternFill patternType="solid"><fgColor rgb="FF254E3E"/><bgColor indexed="64"/></patternFill></fill></fills>'
        '<borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border>'
        '<border><left/><right/><top/><bottom style="thin"><color rgb="FFD9E2DC"/></bottom><diagonal/></border></borders>'
        '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>'
        '<cellXfs count="4"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>'
        '<xf numFmtId="0" fontId="1" fillId="2" borderId="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>'
        '<xf numFmtId="0" fontId="0" fillId="0" borderId="1" applyBorder="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf>'
        '<xf numFmtId="3" fontId="0" fillId="0" borderId="1" applyNumberFormat="1" applyBorder="1" applyAlignment="1"><alignment vertical="top"/></xf>'
        '</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>'
        '<dxfs count="0"/><tableStyles count="0" defaultTableStyle="TableStyleMedium2" defaultPivotStyle="PivotStyleLight16"/>'
        '</styleSheet>'
    )


def write_sample_workbook(destination: Path, sheets: list[dict[str, object]]) -> None:
    """Write a small, formatted OOXML workbook with filters and frozen headers."""
    destination.parent.mkdir(parents=True, exist_ok=True)
    sheet_overrides = "".join(
        f'<Override PartName="/xl/worksheets/sheet{index}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'
        for index in range(1, len(sheets) + 1)
    )
    sheet_relationships = "".join(
        f'<Relationship Id="rId{index}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet{index}.xml"/>'
        for index in range(1, len(sheets) + 1)
    )
    sheet_names = "".join(
        f'<sheet name="{escape(str(sheet["name"]))}" sheetId="{index}" r:id="rId{index}"/>'
        for index, sheet in enumerate(sheets, start=1)
    )
    sheet_titles = "".join(
        f'<vt:lpstr>{escape(str(sheet["name"]))}</vt:lpstr>'
        for sheet in sheets
    )
    workbook_style_relationship = len(sheets) + 1

    with ZipFile(destination, "w", ZIP_DEFLATED) as workbook:
        workbook.writestr(
            "[Content_Types].xml",
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
            '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
            '<Default Extension="xml" ContentType="application/xml"/>'
            '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'
            '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'
            '<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>'
            '<Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>'
            f'{sheet_overrides}</Types>',
        )
        workbook.writestr(
            "_rels/.rels",
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
            '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>'
            '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>'
            '<Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/>'
            '</Relationships>',
        )
        workbook.writestr(
            "xl/workbook.xml",
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" '
            'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">'
            f'<sheets>{sheet_names}</sheets><calcPr calcId="191029"/></workbook>',
        )
        workbook.writestr(
            "xl/_rels/workbook.xml.rels",
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
            f'{sheet_relationships}'
            f'<Relationship Id="rId{workbook_style_relationship}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>'
            '</Relationships>',
        )
        workbook.writestr("xl/styles.xml", _styles_xml())
        for index, sheet in enumerate(sheets, start=1):
            workbook.writestr(f"xl/worksheets/sheet{index}.xml", _worksheet_xml(sheet))
        workbook.writestr(
            "docProps/core.xml",
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            '<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" '
            'xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" '
            'xmlns:dcmitype="http://purl.org/dc/dcmitype/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">'
            '<dc:title>Dhatu sample alloy and weight workbook</dc:title>'
            '<dc:creator>Dhatu</dc:creator><dc:description>Demonstration only; review all material data and enter your own prices.</dc:description>'
            '</cp:coreProperties>',
        )
        workbook.writestr(
            "docProps/app.xml",
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            '<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties" '
            'xmlns:vt="http://schemas.openxmlformats.org/officeDocument/2006/docPropsVTypes">'
            '<Application>Dhatu sample workbook builder</Application>'
            f'<Worksheets>{len(sheets)}</Worksheets><TitlesOfParts><vt:vector size="{len(sheets)}" baseType="lpstr">'
            f'{sheet_titles}'
            '</vt:vector></TitlesOfParts></Properties>',
        )