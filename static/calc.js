(function () {
    "use strict";

    const unitToMetres = { mm: 0.001, m: 1 };
    const kilogramsToPounds = 2.2046226218487757;
    function currentLocale() {
        return typeof document !== "undefined" && document.documentElement
            ? document.documentElement.lang || undefined
            : undefined;
    }

    function translate(message, parameters) {
        return typeof window !== "undefined" && window.dhatuTranslate
            ? window.dhatuTranslate(message, parameters)
            : message;
    }

    function setTranslatedText(element, message, parameters = {}) {
        if (window.dhatuSetText) {
            window.dhatuSetText(element, message, parameters);
        } else {
            element.textContent = translate(message, parameters);
        }
    }

    function clearTranslatedText(element) {
        delete element.dataset.i18nKey;
        delete element.dataset.i18nParams;
        element.textContent = "";
    }

    let numberFormat;
    let smallWeightFormat;
    let dimensionFormat;
    let densityFormat;
    let costFormat;

    function updateNumberFormats() {
        const locale = currentLocale();
        numberFormat = new Intl.NumberFormat(locale, { minimumFractionDigits: 3, maximumFractionDigits: 3 });
        smallWeightFormat = new Intl.NumberFormat(locale, { maximumSignificantDigits: 8 });
        dimensionFormat = new Intl.NumberFormat(locale, { maximumSignificantDigits: 8 });
        densityFormat = new Intl.NumberFormat(locale, { maximumFractionDigits: 0 });
        costFormat = new Intl.NumberFormat(locale, { maximumFractionDigits: 2, minimumFractionDigits: 2 });
    }

    updateNumberFormats();

    function formatWeight(weight) {
        return weight > 0 && weight < 0.0005 ? smallWeightFormat.format(weight) : numberFormat.format(weight);
    }

    function convertWeightFromKg(weightKg, unit) {
        if (!Number.isFinite(weightKg) || weightKg < 0) {
            throw new RangeError("Weight must be a non-negative finite number.");
        }
        if (unit === "kg") {
            return weightKg;
        }
        if (unit === "lb") {
            return weightKg * kilogramsToPounds;
        }
        throw new RangeError("Select kg or lb as the output unit.");
    }

    function convertToMetres(value, unit) {
        if (!Number.isFinite(value) || value <= 0 || !unitToMetres[unit]) {
            throw new RangeError("Enter a positive dimension and select a supported unit.");
        }
        return value * unitToMetres[unit];
    }

    function calculateVolume(shape, dimensions) {
        const pi = Math.PI;
        switch (shape) {
            case "round_bar":
                return pi * (dimensions.diameter / 2) ** 2 * dimensions.length;
            case "square_bar":
                return dimensions.side ** 2 * dimensions.length;
            case "flat_bar":
                return dimensions.width * dimensions.thickness * dimensions.length;
            case "plate":
                return dimensions.length * dimensions.width * dimensions.thickness;
            case "hex_bar":
                return (Math.sqrt(3) / 2) * dimensions.across_flats ** 2 * dimensions.length;
            case "round_pipe": {
                const innerDiameter = dimensions.outer_diameter - 2 * dimensions.wall_thickness;
                if (innerDiameter <= 0) {
                    throw new RangeError("Wall thickness must be less than half the outer diameter.");
                }
                return (pi / 4) * (dimensions.outer_diameter ** 2 - innerDiameter ** 2) * dimensions.length;
            }
            case "hollow_section": {
                const innerWidth = dimensions.width - 2 * dimensions.wall_thickness;
                const innerHeight = dimensions.height - 2 * dimensions.wall_thickness;
                if (innerWidth <= 0 || innerHeight <= 0) {
                    throw new RangeError("Wall thickness must be less than half of both outside dimensions.");
                }
                return (dimensions.width * dimensions.height - innerWidth * innerHeight) * dimensions.length;
            }
            case "angle":
                if (dimensions.thickness >= dimensions.leg_a || dimensions.thickness >= dimensions.leg_b) {
                    throw new RangeError("Angle thickness must be less than both leg lengths.");
                }
                return dimensions.thickness * (dimensions.leg_a + dimensions.leg_b - dimensions.thickness) * dimensions.length;
            default:
                throw new RangeError("This shape formula is not supported.");
        }
    }

    function calculateWeightKg(shape, dimensions, densityKgM3) {
        if (!Number.isFinite(densityKgM3) || densityKgM3 <= 0) {
            throw new RangeError("The selected material density must be a positive number.");
        }
        const volumeM3 = calculateVolume(shape, dimensions);
        const weightKg = volumeM3 * densityKgM3;
        if (!Number.isFinite(volumeM3) || volumeM3 <= 0 || !Number.isFinite(weightKg)) {
            throw new RangeError("The result is outside the supported numeric range.");
        }
        return weightKg;
    }

    function calculateTotalWeightKg(pieceWeightKg, quantity) {
        if (!Number.isFinite(pieceWeightKg) || pieceWeightKg <= 0 || !Number.isSafeInteger(quantity) || quantity < 1) {
            throw new RangeError("Enter a positive piece weight and a whole-number quantity greater than zero.");
        }
        const totalWeightKg = pieceWeightKg * quantity;
        if (!Number.isFinite(totalWeightKg)) {
            throw new RangeError("The total weight is outside the supported numeric range.");
        }
        return totalWeightKg;
    }

    function calculateTotalCost(totalWeightKg, pricePerKg) {
        if (!Number.isFinite(totalWeightKg) || totalWeightKg < 0 || !Number.isFinite(pricePerKg) || pricePerKg < 0) {
            throw new RangeError("Weight and price per kg must be non-negative finite numbers.");
        }
        const totalCost = totalWeightKg * pricePerKg;
        if (!Number.isFinite(totalCost)) {
            throw new RangeError("The cost is outside the supported numeric range.");
        }
        return totalCost;
    }

    function calculateJobSummary(rows) {
        const calculatedRows = rows.map((row) => {
            const pieceWeightKg = calculateWeightKg(row.shape, row.dimensions, row.densityKgM3);
            const totalWeightKg = calculateTotalWeightKg(pieceWeightKg, row.quantity);
            const totalCost = row.pricePerKg == null ? null : calculateTotalCost(totalWeightKg, row.pricePerKg);
            return { ...row, pieceWeightKg, totalWeightKg, totalCost };
        });
        const totalWeightKg = calculatedRows.reduce((total, row) => total + row.totalWeightKg, 0);
        const pricedRows = calculatedRows.filter((row) => row.totalCost !== null);
        const totalCost = pricedRows.reduce((total, row) => total + row.totalCost, 0);
        if (!Number.isFinite(totalWeightKg) || !Number.isFinite(totalCost)) {
            throw new RangeError("Job totals are outside the supported numeric range.");
        }
        return { rows: calculatedRows, totalWeightKg, totalCost, hasCost: pricedRows.length > 0 };
    }

    function jobRowsToCsv(rows) {
        const escapeCell = (value) => `"${String(value ?? "").replace(/"/g, '""')}"`;
        const lines = [
            ["Shape", "Material", "Dimensions", "Quantity", "Weight per piece (kg)", "Total weight (kg)", "Price per kg", "Total cost"],
            ...rows.map((row) => [
                row.shapeName,
                row.materialName,
                row.dimensionSummary,
                row.quantity,
                row.pieceWeightKg,
                row.totalWeightKg,
                row.pricePerKg,
                row.totalCost,
            ]),
        ];
        return lines.map((line) => line.map(escapeCell).join(",")).join("\r\n");
    }

    function encodeShareInputs(dimensions, quantity, weightUnit, pricePerKg) {
        const parameters = [];
        for (const [id, value] of Object.entries(dimensions)) {
            parameters.push([`d_${id}`, value]);
        }
        parameters.push(["q", quantity], ["u", weightUnit]);
        if (pricePerKg !== null && pricePerKg !== undefined && String(pricePerKg) !== "") {
            parameters.push(["p", pricePerKg]);
        }
        return parameters
            .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`)
            .join("&");
    }

    function decodeShareInputs(search, dimensionIds) {
        const parameters = new Map();
        for (const pair of String(search).replace(/^\?/, "").split("&")) {
            if (!pair) continue;
            const separator = pair.indexOf("=");
            const encodedKey = separator < 0 ? pair : pair.slice(0, separator);
            const encodedValue = separator < 0 ? "" : pair.slice(separator + 1);
            try {
                const key = decodeURIComponent(encodedKey.replace(/\+/g, " "));
                const value = decodeURIComponent(encodedValue.replace(/\+/g, " "));
                parameters.set(key, value);
            } catch (error) {
                continue;
            }
        }
        const dimensions = {};
        for (const id of dimensionIds) {
            if (parameters.has(`d_${id}`)) {
                dimensions[id] = parameters.get(`d_${id}`);
            }
        }
        const quantity = parameters.has("q") ? parameters.get("q") : null;
        const pricePerKg = parameters.has("p") ? parameters.get("p") : null;
        const candidateWeightUnit = parameters.get("u");
        const weightUnit = ["kg", "lb"].includes(candidateWeightUnit) ? candidateWeightUnit : null;
        return {
            dimensions,
            quantity,
            pricePerKg,
            weightUnit,
            hasValues: Object.keys(dimensions).length > 0 || quantity !== null || pricePerKg !== null || weightUnit !== null,
        };
    }

    function formulaSubstitution(shape, dimensions, densityKgM3, weightKg) {
        const mm = (value) => dimensionFormat.format(value * 1000);
        const length = dimensionFormat.format(dimensions.length);
        const density = densityFormat.format(densityKgM3);
        const general = `× ${length} m × ${density} kg/m³ ÷ 1,000,000 = ${formatWeight(weightKg)} kg`;
        let areaExpression;
        switch (shape) {
            case "round_bar":
                areaExpression = `π × (${mm(dimensions.diameter)} mm ÷ 2)²`;
                break;
            case "square_bar":
                areaExpression = `(${mm(dimensions.side)} mm)²`;
                break;
            case "flat_bar":
                areaExpression = `${mm(dimensions.width)} mm × ${mm(dimensions.thickness)} mm`;
                break;
            case "plate":
                areaExpression = `${mm(dimensions.width)} mm × ${mm(dimensions.thickness)} mm`;
                break;
            case "hex_bar":
                areaExpression = `(√3 ÷ 2) × (${mm(dimensions.across_flats)} mm)²`;
                break;
            case "round_pipe":
                areaExpression = `π ÷ 4 × [(${mm(dimensions.outer_diameter)} mm)² − (${mm(dimensions.outer_diameter)} mm − 2 × ${mm(dimensions.wall_thickness)} mm)²]`;
                break;
            case "hollow_section":
                areaExpression = `${mm(dimensions.width)} mm × ${mm(dimensions.height)} mm − (${mm(dimensions.width)} mm − 2 × ${mm(dimensions.wall_thickness)} mm) × (${mm(dimensions.height)} mm − 2 × ${mm(dimensions.wall_thickness)} mm)`;
                break;
            case "angle":
                areaExpression = `${mm(dimensions.thickness)} mm × (${mm(dimensions.leg_a)} mm + ${mm(dimensions.leg_b)} mm − ${mm(dimensions.thickness)} mm)`;
                break;
            default:
                throw new RangeError("This shape formula is not supported.");
        }
        return `${areaExpression} ${general}`;
    }

    if (typeof window !== "undefined") {
        window.SteelCalculator = {
            calculateVolume,
            calculateWeightKg,
            calculateTotalCost,
            calculateJobSummary,
            calculateTotalWeightKg,
            convertToMetres,
            convertWeightFromKg,
            decodeShareInputs,
            encodeShareInputs,
            formulaSubstitution,
            jobRowsToCsv
        };
    }

    const form = document.getElementById("calculator-form");
    if (form) {

    const errorMessage = document.getElementById("form-error");
    const results = document.getElementById("results");
    const costResult = document.getElementById("cost-result");
    const shareTools = document.getElementById("share-tools");
    const shareUrlInput = document.getElementById("share-url");
    const shareStatus = document.getElementById("share-status");
    const rememberInputs = document.getElementById("remember-inputs");
    const rememberStatus = document.getElementById("remember-inputs-status");
    const savedInputsKey = `steel-calculator-inputs:${window.location.pathname}`;

    function saveInputPreferences() {
        try {
            if (!rememberInputs.checked) {
                window.localStorage.removeItem(savedInputsKey);
                setTranslatedText(rememberStatus, "Inputs are not saved on this device.");
                return;
            }
            const dimensions = Object.fromEntries(
                Array.from(form.querySelectorAll("[data-dimension]"), (input) => [input.dataset.dimension, input.value])
            );
            const savedInputs = {
                dimensions,
                quantity: form.elements.quantity.value,
                pricePerKg: form.elements.price_per_kg.value,
                weightUnit: form.elements.weight_unit.value,
            };
            window.localStorage.setItem(savedInputsKey, JSON.stringify(savedInputs));
            setTranslatedText(rememberStatus, "Inputs saved in this browser only.");
        } catch (error) {
            setTranslatedText(rememberStatus, "Browser storage is unavailable; inputs will not be saved.");
        }
    }

    function restoreInputPreferences() {
        try {
            const savedInputs = JSON.parse(window.localStorage.getItem(savedInputsKey) || "null");
            if (!savedInputs) {
                return;
            }
            for (const input of form.querySelectorAll("[data-dimension]")) {
                if (savedInputs.dimensions && savedInputs.dimensions[input.dataset.dimension] !== undefined) {
                    input.value = savedInputs.dimensions[input.dataset.dimension];
                }
            }
            if (savedInputs.quantity !== undefined) form.elements.quantity.value = savedInputs.quantity;
            if (savedInputs.pricePerKg !== undefined) form.elements.price_per_kg.value = savedInputs.pricePerKg;
            if (["kg", "lb"].includes(savedInputs.weightUnit)) form.elements.weight_unit.value = savedInputs.weightUnit;
            rememberInputs.checked = true;
            setTranslatedText(rememberStatus, "Restored from this browser.");
        } catch (error) {
            setTranslatedText(rememberStatus, "Browser storage is unavailable; saved inputs could not be restored.");
        }
    }

    function restoreSharedInputs() {
        const dimensionInputs = Array.from(form.querySelectorAll("[data-dimension]"));
        const sharedInputs = decodeShareInputs(
            window.location.search,
            dimensionInputs.map((input) => input.dataset.dimension)
        );
        for (const input of dimensionInputs) {
            if (sharedInputs.dimensions[input.dataset.dimension] !== undefined) {
                input.value = sharedInputs.dimensions[input.dataset.dimension];
            }
        }
        if (sharedInputs.quantity !== null) form.elements.quantity.value = sharedInputs.quantity;
        if (sharedInputs.pricePerKg !== null) form.elements.price_per_kg.value = sharedInputs.pricePerKg;
        if (sharedInputs.weightUnit !== null) form.elements.weight_unit.value = sharedInputs.weightUnit;
        return sharedInputs.hasValues;
    }

    function createShareUrl() {
        const url = new URL(window.location.href);
        const dimensions = Object.fromEntries(
            Array.from(form.querySelectorAll("[data-dimension]"), (input) => [input.dataset.dimension, input.value])
        );
        url.search = encodeShareInputs(
            dimensions,
            form.elements.quantity.value,
            form.elements.weight_unit.value,
            form.elements.price_per_kg.value.trim()
        );
        return url.href;
    }

    restoreInputPreferences();
    const hasSharedInputs = restoreSharedInputs();

    function readDimensions() {
        const dimensions = {};
        const summary = [];
        for (const input of form.querySelectorAll("[data-dimension]")) {
            const id = input.dataset.dimension;
            const value = Number(input.value);
            const unit = input.dataset.unit;
            const metres = convertToMetres(value, unit);
            if (!Number.isFinite(metres) || metres <= 0) {
                throw new RangeError("A dimension is outside the supported numeric range.");
            }
            dimensions[id] = metres;
            summary.push(`${input.labels[0].textContent.trim()}: ${dimensionFormat.format(value)} ${unit} (${dimensionFormat.format(metres)} m)`);
        }
        return { dimensions, summary };
    }

    function updateResultVisibility() {
        clearTranslatedText(errorMessage);
        results.hidden = true;
        costResult.hidden = true;
        shareTools.hidden = true;
        clearTranslatedText(shareStatus);
    }

    form.addEventListener("input", function () {
        updateResultVisibility();
        saveInputPreferences();
    });
    form.addEventListener("change", function () {
        updateResultVisibility();
        saveInputPreferences();
    });

    document.getElementById("copy-share-url").addEventListener("click", async function () {
        try {
            await window.navigator.clipboard.writeText(shareUrlInput.value);
            setTranslatedText(shareStatus, "Share link copied.");
        } catch (error) {
            shareUrlInput.focus();
            shareUrlInput.select();
            setTranslatedText(shareStatus, "The link is selected. Copy it using your browser or keyboard shortcut.");
        }
    });

    document.getElementById("whatsapp-share").addEventListener("click", function () {
        const message = translate("Steel weight estimate: {weight}. {url}", {
            weight: document.getElementById("total-weight").textContent,
            url: shareUrlInput.value,
        });
        const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
        window.open(whatsappUrl, "_blank", "noopener,noreferrer");
        setTranslatedText(shareStatus, "WhatsApp opened with this estimate and its share link.");
    });

    form.addEventListener("submit", function (event) {
        event.preventDefault();
        updateResultVisibility();
        if (!form.reportValidity()) {
            return;
        }

        try {
            const { dimensions, summary } = readDimensions();
            const quantity = Number(form.elements.quantity.value);
            const densityKgM3 = Number(form.dataset.density);
            if (!Number.isSafeInteger(quantity) || quantity < 1) {
                throw new RangeError("Quantity must be a whole number greater than zero.");
            }
            if (!Number.isFinite(densityKgM3) || densityKgM3 <= 0) {
                throw new RangeError("The selected material density is invalid.");
            }

            const pieceWeightKg = calculateWeightKg(form.dataset.shape, dimensions, densityKgM3);
            const totalWeightKg = calculateTotalWeightKg(pieceWeightKg, quantity);

            const weightUnit = form.elements.weight_unit.value;
            document.getElementById("piece-weight").textContent = `${formatWeight(convertWeightFromKg(pieceWeightKg, weightUnit))} ${weightUnit}`;
            document.getElementById("total-weight").textContent = `${formatWeight(convertWeightFromKg(totalWeightKg, weightUnit))} ${weightUnit}`;
            setTranslatedText(
                document.getElementById("calculation-details"),
                "Substitution: {expression}. Converted dimensions: {dimensions}. Quantity: {quantity}.",
                {
                    expression: formulaSubstitution(form.dataset.shape, dimensions, densityKgM3, pieceWeightKg),
                    dimensions: summary.join("; "),
                    quantity,
                }
            );

            const priceValue = form.elements.price_per_kg.value.trim();
            if (priceValue !== "") {
                const pricePerKg = Number(priceValue);
                const totalCost = calculateTotalCost(totalWeightKg, pricePerKg);
                document.getElementById("total-cost").textContent = costFormat.format(totalCost);
                costResult.hidden = false;
            }
            shareUrlInput.value = createShareUrl();
            shareTools.hidden = false;
            results.hidden = false;
        } catch (error) {
            setTranslatedText(
                errorMessage,
                error instanceof RangeError ? error.message : "Unable to calculate this result; check the inputs."
            );
        }
    });
    if (hasSharedInputs) {
        form.requestSubmit();
    }
    }

    function initializeJobSheet() {
        const jobSheet = document.getElementById("job-sheet");
        if (!jobSheet) {
            return;
        }

        const config = JSON.parse(document.getElementById("job-sheet-config").textContent);
        const shapesById = new Map(config.shapes.map((shape) => [shape.id, shape]));
        const materialsById = new Map(config.materials.map((material) => [material.id, material]));
        const rowsContainer = document.getElementById("job-rows");
        const status = document.getElementById("job-sheet-status");
        const weightUnit = document.getElementById("job-weight-unit");
        const addButton = document.getElementById("job-add-row");
        const clearButton = document.getElementById("job-clear");
        const printButton = document.getElementById("job-print");
        const downloadButton = document.getElementById("job-download-csv");
        const pdfButton = document.getElementById("job-download-pdf");
        const totalWeight = document.getElementById("job-total-weight");
        const totalCostRow = document.getElementById("job-total-cost-row");
        const totalCost = document.getElementById("job-total-cost");
        const storageKey = "steel-calculator-job-sheet";
        const defaultShape = shapesById.get("round_bar") || config.shapes[0];
        const defaultMaterial = materialsById.get("carbon_steel") || config.materials[0];
        let nextRowId = 0;
        let nextFieldId = 0;
        let restoring = true;
        let storageAvailable = true;
        let currentRows = [];

        function createField(parent, labelText, inputType, options) {
            const wrapper = document.createElement("div");
            wrapper.className = "job-field";
            const label = document.createElement("label");
            const input = document.createElement(inputType === "select" ? "select" : "input");
            nextFieldId += 1;
            input.id = `job-field-${nextFieldId}`;
            label.htmlFor = input.id;
            label.textContent = translate(labelText);
            if (inputType === "select") {
                for (const optionData of options.options) {
                    const option = document.createElement("option");
                    option.value = optionData.value;
                    option.textContent = translate(optionData.label);
                    input.append(option);
                }
                input.value = options.value;
            } else {
                input.type = inputType;
                input.min = options.min;
                input.step = options.step || "any";
                input.value = options.value;
                input.inputMode = options.inputMode || "decimal";
            }
            wrapper.append(label, input);
            parent.append(wrapper);
            return input;
        }

        function renderDimensionFields(row, shape, savedValues) {
            const dimensionsContainer = row.querySelector(".job-dimensions");
            dimensionsContainer.replaceChildren();
            for (const dimension of shape.dimensions) {
                const wrapper = document.createElement("div");
                wrapper.className = "job-field";
                const label = document.createElement("label");
                const input = document.createElement("input");
                const id = `job-dimension-${row.dataset.rowId}-${dimension.id}`;
                const unit = dimension.id === "length" ? "m" : "mm";
                label.htmlFor = id;
                label.textContent = translate(dimension.label);
                input.id = id;
                input.type = "number";
                input.min = "0.000001";
                input.step = "any";
                input.inputMode = "decimal";
                input.required = true;
                input.dataset.jobDimension = dimension.id;
                input.dataset.unit = unit;
                input.dataset.label = dimension.label;
                input.value = savedValues && savedValues[dimension.id] !== undefined
                    ? savedValues[dimension.id]
                    : dimension.default;
                const unitLabel = document.createElement("span");
                unitLabel.className = "unit";
                unitLabel.textContent = unit;
                const inputWrapper = document.createElement("div");
                inputWrapper.className = "input-with-unit";
                inputWrapper.append(input, unitLabel);
                wrapper.append(label, inputWrapper);
                dimensionsContainer.append(wrapper);
            }
        }

        function readRow(row) {
            const shape = shapesById.get(row.querySelector(".job-shape").value);
            const material = materialsById.get(row.querySelector(".job-material").value);
            const dimensions = {};
            const summaries = [];
            for (const input of row.querySelectorAll("[data-job-dimension]")) {
                const value = Number(input.value);
                dimensions[input.dataset.jobDimension] = convertToMetres(value, input.dataset.unit);
                summaries.push(`${translate(input.dataset.label)} ${dimensionFormat.format(value)} ${input.dataset.unit}`);
            }
            const priceValue = row.querySelector("[data-job-price]").value.trim();
            return {
                shape: shape.formula_id,
                shapeId: shape.id,
                shapeName: shape.name,
                materialId: material.id,
                materialName: material.name,
                dimensions,
                dimensionSummary: summaries.join("; "),
                densityKgM3: material.density_kg_m3,
                quantity: Number(row.querySelector("[data-job-quantity]").value),
                pricePerKg: priceValue === "" ? null : Number(priceValue),
            };
        }

        function saveJobSheet() {
            try {
                const saved = {
                    weightUnit: weightUnit.value,
                    rows: Array.from(rowsContainer.querySelectorAll(".job-row"), (row) => ({
                        shapeId: row.querySelector(".job-shape").value,
                        materialId: row.querySelector(".job-material").value,
                        dimensions: Object.fromEntries(
                            Array.from(row.querySelectorAll("[data-job-dimension]"), (input) => [input.dataset.jobDimension, input.value])
                        ),
                        quantity: row.querySelector("[data-job-quantity]").value,
                        pricePerKg: row.querySelector("[data-job-price]").value,
                    })),
                };
                window.localStorage.setItem(storageKey, JSON.stringify(saved));
                storageAvailable = true;
            } catch (error) {
                storageAvailable = false;
            }
        }

        function updateJobSheet() {
            currentRows = [];
            let invalidRows = 0;
            for (const row of rowsContainer.querySelectorAll(".job-row")) {
                const rowError = row.querySelector(".job-row-error");
                try {
                    const calculated = calculateJobSummary([readRow(row)]).rows[0];
                    currentRows.push(calculated);
                    clearTranslatedText(rowError);
                    row.querySelector(".job-piece-weight").textContent =
                        `${formatWeight(convertWeightFromKg(calculated.pieceWeightKg, weightUnit.value))} ${weightUnit.value}`;
                    row.querySelector(".job-total-weight").textContent =
                        `${formatWeight(convertWeightFromKg(calculated.totalWeightKg, weightUnit.value))} ${weightUnit.value}`;
                    row.querySelector(".job-row-amount").textContent = calculated.totalCost === null
                        ? "-"
                        : costFormat.format(calculated.totalCost);
                } catch (error) {
                    invalidRows += 1;
                    setTranslatedText(rowError, error instanceof RangeError ? error.message : "Check this item's values.");
                    row.querySelector(".job-piece-weight").textContent = "-";
                    row.querySelector(".job-total-weight").textContent = "-";
                    row.querySelector(".job-row-amount").textContent = "-";
                }
            }

            const totalWeightKg = currentRows.reduce((total, row) => total + row.totalWeightKg, 0);
            const pricedRows = currentRows.filter((row) => row.totalCost !== null);
            const pricedTotal = pricedRows.reduce((total, row) => total + row.totalCost, 0);
            totalWeight.textContent = `${formatWeight(convertWeightFromKg(totalWeightKg, weightUnit.value))} ${weightUnit.value}`;
            totalCostRow.hidden = pricedRows.length === 0;
            totalCost.textContent = costFormat.format(pricedTotal);
            printButton.disabled = invalidRows > 0 || currentRows.length === 0;
            downloadButton.disabled = invalidRows > 0 || currentRows.length === 0;
            pdfButton.disabled = invalidRows > 0 || currentRows.length === 0;
            if (!restoring) {
                saveJobSheet();
            }
            if (invalidRows > 0) {
                setTranslatedText(status, "Fix {count} invalid item(s); totals include valid items only.", { count: invalidRows });
            } else if (storageAvailable) {
                setTranslatedText(status, "Items saved in this browser only.");
            } else {
                setTranslatedText(status, "Browser storage is unavailable; this sheet will not be saved.");
            }
        }

        function addRow(savedValues = {}, prepend = true) {
            if (rowsContainer.children.length >= 30) {
                setTranslatedText(status, "A job sheet can contain at most 30 items.");
                return;
            }
            nextRowId += 1;
            const row = document.createElement("tr");
            row.className = "job-row";
            row.dataset.rowId = String(nextRowId);
            const shapeCell = document.createElement("td");
            const materialCell = document.createElement("td");
            const dimensionCell = document.createElement("td");
            const quantityCell = document.createElement("td");
            const pieceWeightCell = document.createElement("td");
            const totalWeightCell = document.createElement("td");
            const priceCell = document.createElement("td");
            const amountCell = document.createElement("td");
            const actionCell = document.createElement("td");
            const shapeSelect = createField(shapeCell, "Shape", "select", {
                options: config.shapes.map((shape) => ({ value: shape.id, label: shape.name })),
                value: shapesById.has(savedValues.shapeId) ? savedValues.shapeId : defaultShape.id,
            });
            shapeSelect.className = "job-shape";
            const materialSelect = createField(materialCell, "Material", "select", {
                options: config.materials.map((material) => ({ value: material.id, label: material.name })),
                value: materialsById.has(savedValues.materialId) ? savedValues.materialId : defaultMaterial.id,
            });
            materialSelect.className = "job-material";
            const removeButton = document.createElement("button");
            removeButton.type = "button";
            removeButton.className = "secondary-button remove-job-row";
            removeButton.textContent = translate("Remove item");
            actionCell.append(removeButton);

            const dimensionFields = document.createElement("div");
            dimensionFields.className = "job-dimensions field-grid";
            const quantityInput = createField(quantityCell, "Quantity", "number", {
                min: "1", step: "1", value: savedValues.quantity || 1, inputMode: "numeric",
            });
            quantityInput.dataset.jobQuantity = "true";
            const priceInput = createField(priceCell, "Price per kg (optional)", "number", {
                min: "0", step: "any", value: savedValues.pricePerKg || "",
            });
            priceInput.dataset.jobPrice = "true";
            const rowError = document.createElement("p");
            rowError.className = "job-row-error error-message";
            rowError.setAttribute("role", "alert");
            const pieceWeightOutput = document.createElement("span");
            pieceWeightOutput.className = "job-piece-weight";
            pieceWeightOutput.textContent = "-";
            pieceWeightCell.append(pieceWeightOutput);
            const totalWeightOutput = document.createElement("span");
            totalWeightOutput.className = "job-total-weight";
            totalWeightOutput.textContent = "-";
            totalWeightCell.append(totalWeightOutput);
            const amountOutput = document.createElement("span");
            amountOutput.className = "job-row-amount";
            amountOutput.textContent = "-";
            amountCell.append(amountOutput);
            dimensionCell.append(dimensionFields, rowError);
            row.append(
                shapeCell,
                materialCell,
                dimensionCell,
                quantityCell,
                pieceWeightCell,
                totalWeightCell,
                priceCell,
                amountCell,
                actionCell,
            );
            if (prepend) {
                rowsContainer.prepend(row);
            } else {
                rowsContainer.append(row);
            }

            function updateDimensions() {
                renderDimensionFields(row, shapesById.get(shapeSelect.value), savedValues.dimensions);
                savedValues.dimensions = null;
            }
            updateDimensions();
            shapeSelect.addEventListener("change", function () {
                renderDimensionFields(row, shapesById.get(shapeSelect.value));
                updateJobSheet();
            });
            removeButton.addEventListener("click", function () {
                row.remove();
                updateJobSheet();
            });
            row.addEventListener("input", updateJobSheet);
            row.addEventListener("change", updateJobSheet);
            updateJobSheet();
        }

        addButton.addEventListener("click", () => addRow());
        clearButton.addEventListener("click", function () {
            rowsContainer.replaceChildren();
            updateJobSheet();
        });
        weightUnit.addEventListener("change", updateJobSheet);
        document.addEventListener("dhatu-update-job-sheet", updateJobSheet);
        window.addEventListener("afterprint", function () {
            document.body.classList.remove("printing-job-sheet");
        });
        printButton.addEventListener("click", function () {
            document.body.classList.add("printing-job-sheet");
            window.print();
        });
        downloadButton.addEventListener("click", function () {
            const csvRows = currentRows.map((row) => ({
                ...row,
                shapeName: row.shapeName,
                materialName: row.materialName,
            }));
            const blob = new Blob([jobRowsToCsv(csvRows)], { type: "text/csv;charset=utf-8" });
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.download = "steel-job-sheet.csv";
            document.body.append(link);
            link.click();
            setTranslatedText(status, "CSV download started.");
            link.remove();
            window.setTimeout(() => window.URL.revokeObjectURL(url), 60000);
        });
        pdfButton.addEventListener("click", function () {
            const selectedSources = [];
            const sourceNumbers = new Map();
            const pdfRows = currentRows.map((row) => {
                const material = materialsById.get(row.materialId);
                const materialSourceNumbers = [];
                for (const source of material.sources || []) {
                    if (!sourceNumbers.has(source.id)) {
                        const number = selectedSources.length + 1;
                        sourceNumbers.set(source.id, number);
                        selectedSources.push({ ...source, number });
                    }
                    materialSourceNumbers.push(sourceNumbers.get(source.id));
                }
                return {
                    ...row,
                    pieceWeight: `${formatWeight(convertWeightFromKg(row.pieceWeightKg, weightUnit.value))} ${weightUnit.value}`,
                    totalWeight: `${formatWeight(convertWeightFromKg(row.totalWeightKg, weightUnit.value))} ${weightUnit.value}`,
                    pricePerKg: row.pricePerKg === null ? "" : costFormat.format(row.pricePerKg),
                    totalCost: row.totalCost === null ? "" : costFormat.format(row.totalCost),
                    sourceNumbers: materialSourceNumbers,
                };
            });
            const totalWeightKg = currentRows.reduce((total, row) => total + row.totalWeightKg, 0);
            const totalCostValue = currentRows
                .filter((row) => row.totalCost !== null)
                .reduce((total, row) => total + row.totalCost, 0);
            const quotation = {
                rows: pdfRows,
                totalWeight: `${formatWeight(convertWeightFromKg(totalWeightKg, weightUnit.value))} ${weightUnit.value}`,
                totalCost: currentRows.some((row) => row.totalCost !== null) ? costFormat.format(totalCostValue) : "",
                sources: selectedSources,
                date: new Intl.DateTimeFormat(currentLocale()).format(new Date()),
                disclaimer: document.querySelector(".quotation-disclaimer").textContent,
            };
            try {
                const downloadResult = window.DhatuQuotationPdf.downloadPdf(quotation, "dhatu-quotation.pdf");
                if (downloadResult === "opened") {
                    setTranslatedText(status, "PDF opened in a new tab; use Share to save it.");
                } else if (downloadResult && typeof downloadResult.then === "function") {
                    setTranslatedText(status, "Choose Save to Files from the share menu to save the PDF.");
                    downloadResult.then(function () {
                        setTranslatedText(status, "Quotation PDF shared or saved.");
                    }).catch(function (error) {
                        setTranslatedText(
                            status,
                            error && error.name === "AbortError"
                                ? "PDF sharing was cancelled."
                                : "Could not download quotation PDF. Try Print job sheet and choose Save as PDF."
                        );
                    });
                } else {
                    setTranslatedText(status, "Quotation PDF download started.");
                }
            } catch (error) {
                setTranslatedText(status, "Could not download quotation PDF. Try Print job sheet and choose Save as PDF.");
            }
        });

        try {
            const saved = JSON.parse(window.localStorage.getItem(storageKey) || "null");
            if (saved && ["kg", "lb"].includes(saved.weightUnit)) {
                weightUnit.value = saved.weightUnit;
            }
            if (saved && Array.isArray(saved.rows)) {
                saved.rows.slice(0, 30).forEach((row) => addRow(row, false));
            } else {
                addRow();
            }
        } catch (error) {
            storageAvailable = false;
            addRow();
        }
        restoring = false;
        updateJobSheet();
    }

    initializeJobSheet();

    if (typeof document !== "undefined" && document.addEventListener) {
        document.addEventListener("dhatu-languagechange", function () {
            updateNumberFormats();
            if (form && !document.getElementById("results").hidden) {
                form.requestSubmit();
            }
            document.dispatchEvent(new Event("dhatu-update-job-sheet"));
        });
    }

}());