(function () {
    "use strict";

    const pageWidth = 842;
    const pageHeight = 595;
    const columns = [
        ["#", 28], ["Shape", 94], ["Material", 105], ["Dimensions", 175], ["Qty", 35],
        ["Piece wt", 70], ["Total wt", 72], ["Rate/kg", 75], ["Amount", 78], ["Ref.", 48],
    ];
    const tableWidth = columns.reduce((total, column) => total + column[1], 0);
    const tableX = Math.floor((pageWidth - tableWidth) / 2);

    function safeText(value) {
        return String(value ?? "")
            .normalize("NFKD")
            .replace(/[^\x20-\x7e]/g, " ")
            .replace(/\s+/g, " ")
            .trim();
    }

    function escapeText(value) {
        return safeText(value).replace(/[\\()]/g, "\\$&");
    }

    function wrapText(value, maxLength) {
        const words = safeText(value).split(" ").filter(Boolean);
        const lines = [];
        let line = "";
        for (const word of words) {
            if (word.length > maxLength) {
                if (line) {
                    lines.push(line);
                    line = "";
                }
                for (let index = 0; index < word.length; index += maxLength) {
                    lines.push(word.slice(index, index + maxLength));
                }
                continue;
            }
            if (line && `${line} ${word}`.length > maxLength) {
                lines.push(line);
                line = word;
            } else {
                line = line ? `${line} ${word}` : word;
            }
        }
        if (line) {
            lines.push(line);
        }
        return lines.length ? lines : [""];
    }

    function createPdf(quotation) {
        const pages = [];

        function addPage() {
            const page = { commands: [], cursorY: 0 };
            pages.push(page);
            return page;
        }

        function text(page, x, y, value, size = 8, bold = false, color = "0.13 0.20 0.25") {
            page.commands.push(`BT /${bold ? "F2" : "F1"} ${size} Tf ${color} rg 1 0 0 1 ${x} ${y} Tm (${escapeText(value)}) Tj ET`);
        }

        function rectangle(page, x, y, width, height, fill, stroke = "0.78 0.82 0.84") {
            page.commands.push(`q ${fill} rg ${stroke} RG 0.5 w ${x} ${y} ${width} ${height} re B Q`);
        }

        function line(page, x1, y1, x2, y2, color = "0.78 0.82 0.84") {
            page.commands.push(`q ${color} RG 0.55 w ${x1} ${y1} m ${x2} ${y2} l S Q`);
        }

        function drawTableHeader(page, top) {
            rectangle(page, tableX, top - 23, tableWidth, 23, "0.11 0.25 0.31", "0.11 0.25 0.31");
            let x = tableX;
            for (const [label, width] of columns) {
                text(page, x + 4, top - 15, label, 7, true, "1 1 1");
                x += width;
            }
            return top - 23;
        }

        function drawRow(page, row, index, top) {
            const values = [
                String(index), row.shapeName, row.materialName, row.dimensionSummary, String(row.quantity),
                row.pieceWeight, row.totalWeight, row.pricePerKg || "-", row.totalCost || "-",
                (row.sourceNumbers || []).join(", ") || "-",
            ];
            const cellLines = values.map((value, cellIndex) => {
                const maxLength = Math.max(5, Math.floor((columns[cellIndex][1] - 8) / 4.1));
                return wrapText(value, maxLength).slice(0, 5);
            });
            const maxLines = Math.max(...cellLines.map((lines) => lines.length));
            const height = Math.max(22, maxLines * 9 + 9);
            let x = tableX;
            for (let cellIndex = 0; cellIndex < columns.length; cellIndex += 1) {
                const width = columns[cellIndex][1];
                rectangle(page, x, top - height, width, height, index % 2 === 0 ? "0.96 0.97 0.97" : "1 1 1");
                cellLines[cellIndex].forEach((value, lineIndex) => {
                    text(page, x + 4, top - 11 - lineIndex * 9, value, 7);
                });
                x += width;
            }
            return height;
        }

        function quotationPage(firstPage) {
            const page = addPage();
            if (firstPage) {
                rectangle(page, 34, 541, 27, 27, "0.11 0.39 0.37", "0.11 0.39 0.37");
                text(page, 43, 550, "D", 17, true, "1 1 1");
                text(page, 70, 554, "Dhatu", 17, true, "0.11 0.25 0.31");
                text(page, 70, 541, "METAL TOOLS & REFERENCES", 6, true, "0.30 0.38 0.42");
                text(page, 34, 512, "STEEL & METAL QUOTATION", 14, true, "0.11 0.25 0.31");
                text(page, 34, 497, "Theoretical weight estimate | Pricing is optional and user-entered", 8);
                text(page, 704, 512, `Date: ${quotation.date || "-"}`, 8);
                page.cursorY = 480;
            } else {
                text(page, 34, 558, "Dhatu | Steel & Metal Quotation (continued)", 10, true, "0.11 0.25 0.31");
                page.cursorY = 538;
            }
            page.cursorY = drawTableHeader(page, page.cursorY);
            return page;
        }

        function drawDisclaimer(page, top, value) {
            const lines = wrapText(value, 160);
            const height = Math.max(42, lines.length * 9 + 23);
            rectangle(page, 34, top - height, pageWidth - 68, height, "0.98 0.97 0.93", "0.82 0.77 0.66");
            text(page, 43, top - 14, "DISCLAIMER", 7, true, "0.43 0.31 0.13");
            lines.forEach((valueLine, index) => text(page, 43, top - 27 - index * 9, valueLine, 7));
            return height;
        }

        let page = quotationPage(true);
        const rows = Array.isArray(quotation.rows) ? quotation.rows : [];
        rows.forEach((row, index) => {
            const rowValues = [
                String(index + 1), row.shapeName, row.materialName, row.dimensionSummary, String(row.quantity),
                row.pieceWeight, row.totalWeight, row.pricePerKg || "-", row.totalCost || "-",
                (row.sourceNumbers || []).join(", ") || "-",
            ];
            const rowHeight = Math.max(...rowValues.map((value, cellIndex) =>
                Math.min(5, wrapText(value, Math.max(5, Math.floor((columns[cellIndex][1] - 8) / 4.1))).length)
            )) * 9 + 9;
            if (page.cursorY - rowHeight < 118) {
                page = quotationPage(false);
            }
            page.cursorY -= drawRow(page, row, index + 1, page.cursorY);
        });

        if (page.cursorY < 126) {
            page = quotationPage(false);
        }
        page.cursorY -= 6;
        line(page, 34, page.cursorY, pageWidth - 34, page.cursorY, "0.11 0.39 0.37");
        text(page, 42, page.cursorY - 18, `TOTAL WEIGHT  ${quotation.totalWeight || "-"}`, 10, true, "0.11 0.25 0.31");
        if (quotation.totalCost) {
            text(page, 42, page.cursorY - 34, `ESTIMATED TOTAL  ${quotation.totalCost}`, 9, true, "0.11 0.25 0.31");
        }
        const quoteDisclaimerHeight = drawDisclaimer(page, page.cursorY - 45, quotation.disclaimer || "Theoretical estimate only. Verify all details before use.");
        page.cursorY -= quoteDisclaimerHeight + 50;

        const sources = Array.isArray(quotation.sources) ? quotation.sources : [];
        let sourcePage = null;
        function startSourcesPage(continued = false) {
            sourcePage = addPage();
            text(sourcePage, 34, 558, continued ? "Dhatu | Sources (continued)" : "Dhatu | Quotation Sources", 13, true, "0.11 0.25 0.31");
            text(sourcePage, 34, 541, "References correspond to the materials selected in the quotation table.", 8);
            sourcePage.cursorY = 522;
        }
        startSourcesPage();
        if (!sources.length) {
            text(sourcePage, 34, sourcePage.cursorY, "No source records were attached to the selected materials.", 8);
            sourcePage.cursorY -= 20;
        }
        sources.forEach((source) => {
            const titleLines = wrapText(`[${source.number}] ${source.title}`, 110);
            const urlLines = wrapText(source.url, 120);
            const noteLines = source.notes ? wrapText(source.notes, 145) : [];
            const entryHeight = 12 + titleLines.length * 9 + urlLines.length * 8 + noteLines.length * 8;
            if (sourcePage.cursorY - entryHeight < 100) {
                startSourcesPage(true);
            }
            text(sourcePage, 38, sourcePage.cursorY, titleLines[0], 8, true);
            let y = sourcePage.cursorY - 10;
            titleLines.slice(1).forEach((value) => {
                text(sourcePage, 38, y, value, 8, true);
                y -= 9;
            });
            urlLines.forEach((value) => {
                text(sourcePage, 44, y, value, 7, false, "0.06 0.34 0.38");
                y -= 8;
            });
            noteLines.forEach((value) => {
                text(sourcePage, 44, y, value, 7, false, "0.32 0.38 0.41");
                y -= 8;
            });
            sourcePage.cursorY = y - 5;
            line(sourcePage, 38, sourcePage.cursorY, pageWidth - 38, sourcePage.cursorY);
            sourcePage.cursorY -= 9;
        });
        if (sourcePage.cursorY < 96) {
            startSourcesPage(true);
        }
        drawDisclaimer(sourcePage, sourcePage.cursorY - 2, quotation.disclaimer || "Theoretical estimate only. Verify all details before use.");

        const objects = [
            "<< /Type /Catalog /Pages 2 0 R >>",
            "",
            "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
            "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>",
        ];
        const pageObjectIds = [];
        pages.forEach((pdfPage, pageIndex) => {
            const pageObjectId = 5 + pageIndex * 2;
            const contentObjectId = pageObjectId + 1;
            pageObjectIds.push(`${pageObjectId} 0 R`);
            pdfPage.commands.push(`BT /F1 7 Tf 0.40 0.45 0.48 rg 1 0 0 1 ${pageWidth - 68} 20 Tm (Page ${pageIndex + 1} of ${pages.length}) Tj ET`);
            const stream = pdfPage.commands.join("\n");
            objects.push(
                `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentObjectId} 0 R >>`,
                `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`
            );
        });
        objects[1] = `<< /Type /Pages /Kids [${pageObjectIds.join(" ")}] /Count ${pages.length} >>`;

        let output = "%PDF-1.4\n";
        const offsets = [0];
        objects.forEach((object, index) => {
            offsets.push(output.length);
            output += `${index + 1} 0 obj\n${object}\nendobj\n`;
        });
        const xrefOffset = output.length;
        output += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
        offsets.slice(1).forEach((offset) => {
            output += `${String(offset).padStart(10, "0")} 00000 n \n`;
        });
        output += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;
        return output;
    }

    function isAppleTouchDevice() {
        const deviceNavigator = window.navigator;
        if (!deviceNavigator) {
            return false;
        }
        return /iPhone|iPad|iPod/i.test(deviceNavigator.userAgent || "")
            || (deviceNavigator.platform === "MacIntel" && deviceNavigator.maxTouchPoints > 1);
    }

    function revokeAfterDelay(url) {
        window.setTimeout(() => window.URL.revokeObjectURL(url), 60000);
    }

    function downloadPdf(quotation, filename) {
        const pdf = createPdf(quotation);
        const bytes = new Uint8Array(pdf.length);
        for (let index = 0; index < pdf.length; index += 1) {
            bytes[index] = pdf.charCodeAt(index);
        }
        const blob = new Blob([bytes], { type: "application/pdf" });
        const deviceNavigator = window.navigator;
        const file = typeof window.File === "function"
            ? new window.File([blob], filename, { type: "application/pdf" })
            : null;
        if (
            isAppleTouchDevice()
            && file
            && typeof deviceNavigator.canShare === "function"
            && typeof deviceNavigator.share === "function"
        ) {
            try {
                if (deviceNavigator.canShare({ files: [file] })) {
                    return Promise.resolve(deviceNavigator.share({ files: [file], title: "Dhatu quotation" }))
                        .then(() => "shared");
                }
            } catch (error) {
                // Continue to the browser-based fallback if native sharing is unavailable.
            }
        }
        const url = window.URL.createObjectURL(blob);
        if (isAppleTouchDevice() && typeof window.open === "function") {
            const preview = window.open(url, "_blank");
            if (preview) {
                revokeAfterDelay(url);
                return "opened";
            }
        }
        const link = document.createElement("a");
        link.href = url;
        link.download = filename;
        link.style.display = "none";
        document.body.append(link);
        try {
            link.click();
        } finally {
            link.remove();
            revokeAfterDelay(url);
        }
        return "downloaded";
    }

    window.DhatuQuotationPdf = { createPdf, downloadPdf };
}());