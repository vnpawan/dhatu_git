document.addEventListener("DOMContentLoaded", () => {
    const translate = (message, parameters = {}) => window.dhatuTranslate
        ? window.dhatuTranslate(message, parameters)
        : message.replace(/\{([a-zA-Z0-9_]+)\}/g, (match, name) =>
            Object.prototype.hasOwnProperty.call(parameters, name) ? String(parameters[name]) : match
        );
    const familySelect = document.getElementById("alloy-family-select");
    const alloySelectStage = document.getElementById("alloy-select-stage");
    const alloySelect = document.getElementById("alloy-select");
    if (familySelect && alloySelectStage && alloySelect) {
        const alloyOptions = Array.from(alloySelect.options).filter((option) => option.dataset.family);
        const alloyPlaceholder = alloySelect.options[0];

        familySelect.addEventListener("change", () => {
            const selectedFamily = familySelect.value;
            const matchingOptions = alloyOptions.filter((option) => option.dataset.family === selectedFamily);
            alloySelect.replaceChildren(
                alloyPlaceholder.cloneNode(true),
                ...matchingOptions.map((option) => option.cloneNode(true))
            );

            alloySelectStage.hidden = !selectedFamily || matchingOptions.length === 0;
            alloySelect.disabled = alloySelectStage.hidden;
        });

        alloySelect.addEventListener("change", () => {
            if (alloySelect.value) window.location.assign(alloySelect.value);
        });
    }

    const searchInput = document.getElementById("alloy-search");
    if (!searchInput) return;

    const rows = Array.from(document.querySelectorAll("[data-alloy-row]"));
    const resultCount = document.getElementById("alloy-results-count");
    const noResults = document.getElementById("alloy-no-results");

    searchInput.addEventListener("input", () => {
        const query = searchInput.value.trim().toLocaleLowerCase();
        let visibleCount = 0;

        rows.forEach((row) => {
            const matches = row.dataset.searchText.toLocaleLowerCase().includes(query);
            row.hidden = !matches;
            if (matches) visibleCount += 1;
        });

        if (noResults) noResults.hidden = visibleCount > 0;
        if (resultCount) {
            const message = query ? "Showing {visible} of {total} entries." : "Showing all {count} entries.";
            const parameters = query
                ? { visible: visibleCount, total: rows.length }
                : { count: rows.length };
            if (window.dhatuSetText) {
                window.dhatuSetText(resultCount, message, parameters);
            } else {
                resultCount.textContent = translate(message, parameters);
            }
        }
    });
});