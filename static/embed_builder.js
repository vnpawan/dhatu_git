(function () {
    "use strict";

    const configElement = document.getElementById("embed-config");
    if (!configElement) {
        return;
    }

    const config = JSON.parse(configElement.textContent);
    const shapesById = new Map(config.shapes.map((shape) => [shape.id, shape]));
    const materialsById = new Map(config.materials.map((material) => [material.id, material]));
    const shapeSelect = document.getElementById("embed-shape");
    const materialSelect = document.getElementById("embed-material");
    const frame = document.getElementById("embed-preview-frame");
    const code = document.getElementById("embed-code");
    const fullLink = document.getElementById("embed-full-link");
    const status = document.getElementById("embed-status");
    const translate = (message) => window.dhatuTranslate ? window.dhatuTranslate(message) : message;
    const setStatus = (message) => {
        if (window.dhatuSetText) {
            window.dhatuSetText(status, message);
        } else {
            status.textContent = translate(message);
        }
    };

    function escapeAttribute(value) {
        return String(value).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
    }

    function updateEmbed() {
        const shape = shapesById.get(shapeSelect.value);
        const material = materialsById.get(materialSelect.value);
        const fullPath = `/calculators/${shape.slug}/${material.slug}/`;
        const embedPath = `/embed/${shape.slug}/${material.slug}/`;
        const fullUrl = `${window.location.origin}${fullPath}`;
        const embedUrl = `${window.location.origin}${embedPath}`;
        const title = `${translate(material.name)} ${translate(shape.name)} ${translate("Weight Calculator")}`;
        frame.src = embedUrl;
        frame.title = title;
        fullLink.href = fullUrl;
        code.value = `<iframe src="${escapeAttribute(embedUrl)}" title="${escapeAttribute(title)}" width="100%" height="760" loading="lazy" style="border:0"></iframe>`;
        delete status.dataset.i18nKey;
        delete status.dataset.i18nParams;
        status.textContent = "";
    }

    shapeSelect.addEventListener("change", updateEmbed);
    materialSelect.addEventListener("change", updateEmbed);
    document.addEventListener("dhatu-languagechange", updateEmbed);
    document.getElementById("copy-embed-code").addEventListener("click", async function () {
        try {
            await window.navigator.clipboard.writeText(code.value);
            setStatus("Embed code copied.");
        } catch (error) {
            code.focus();
            code.select();
            setStatus("The code is selected. Copy it using your browser or keyboard shortcut.");
        }
    });
    updateEmbed();
}());