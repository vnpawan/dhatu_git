(function () {
    "use strict";

    const body = document.body;
    if (!body || !body.classList.contains("home-page")) {
        return;
    }

    const sections = Array.from(document.querySelectorAll("[data-page-section]"));
    const navLinks = Array.from(document.querySelectorAll("[data-nav-section]"));
    const header = document.querySelector(".site-header");
    const hexagonLayer = document.querySelector("[data-hexagon-layer]");
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function activateSection(sectionId) {
        navLinks.forEach((link) => {
            if (link.dataset.navSection === sectionId) {
                link.setAttribute("aria-current", "location");
            } else {
                link.removeAttribute("aria-current");
            }
        });
    }

    function updatePage() {
        const headerHeight = header ? header.getBoundingClientRect().height : 0;
        const marker = headerHeight + Math.min(window.innerHeight * 0.28, 180);
        let currentSection = sections[0];

        sections.forEach((section) => {
            if (section.getBoundingClientRect().top <= marker) {
                currentSection = section;
            }
        });

        if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4) {
            currentSection = sections[sections.length - 1];
        }
        if (currentSection) {
            activateSection(currentSection.id);
        }

        if (hexagonLayer && !prefersReducedMotion) {
            const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
            const progress = Math.max(0, Math.min(1, window.scrollY / maxScroll));
            const phase = progress * Math.PI * 2;
            const translateX = Math.sin(phase * 0.7) * 16;
            const translateY = (progress - 0.5) * -34;
            const scale = 1 + Math.sin(phase) * 0.045;
            const strain = Math.sin(phase + 0.6) * 1.15;
            hexagonLayer.style.transform = `translate3d(${translateX}px, ${translateY}px, 0) scale(${scale}) skewY(${strain}deg)`;
        }
    }

    let updateScheduled = false;
    function scheduleUpdate() {
        if (updateScheduled) {
            return;
        }
        updateScheduled = true;
        window.requestAnimationFrame(() => {
            updateScheduled = false;
            updatePage();
        });
    }

    navLinks.forEach((link) => {
        link.addEventListener("click", () => {
            activateSection(link.dataset.navSection);
        });
    });
    window.addEventListener("scroll", scheduleUpdate, {passive: true});
    window.addEventListener("resize", scheduleUpdate);
    updatePage();
}());