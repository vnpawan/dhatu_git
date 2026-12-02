(function () {
    "use strict";

    const familySelect = document.getElementById("alloy-family");
    const shapeSelect = document.getElementById("object-shape");
    const chooserStatus = document.getElementById("chooser-status");
    const translate = (message) => window.dhatuTranslate ? window.dhatuTranslate(message) : message;
    const setStatus = (message) => {
        if (window.dhatuSetText) {
            window.dhatuSetText(chooserStatus, message);
        } else if (chooserStatus) {
            chooserStatus.textContent = translate(message);
        }
    };

    if (familySelect && shapeSelect) {
        function openSelectedCalculator() {
            const family = familySelect.options[familySelect.selectedIndex];
            const shape = shapeSelect.options[shapeSelect.selectedIndex];
            if (!family || !family.value || !shape || !shape.value) {
                if (chooserStatus) {
                    setStatus(family && family.value
                        ? "Choose an object type to continue."
                        : "Choose an alloy family and object type to continue.");
                }
                return;
            }

            if (chooserStatus) {
                setStatus("Opening the weight calculator.");
            }
            window.location.href = `/calculators/${shape.value}/${family.dataset.materialSlug}/`;
        }

        familySelect.addEventListener("change", openSelectedCalculator);
        shapeSelect.addEventListener("change", openSelectedCalculator);
    }

    const materialSelect = document.getElementById("calculator-material");
    if (materialSelect) {
        materialSelect.addEventListener("change", function () {
            if (!materialSelect.value) {
                return;
            }
            window.location.href = `/calculators/${materialSelect.dataset.shapeSlug}/${materialSelect.value}/`;
        });
    }
}());