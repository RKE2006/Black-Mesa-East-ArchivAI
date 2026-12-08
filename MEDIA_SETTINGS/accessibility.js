
/* =========================================
   BLACK MESA EAST
   GLOBAL ACCESSIBILITY CONTROLLER
========================================= */

(() => {
    "use strict";

    const STORAGE_KEY = "bme_accessibility_settings";

    const DEFAULT_SETTINGS = {
        textSize: 3,
        staticIntensity: 3,
        crtEffects: 3,

        reducedMotion: false,
        largeText: false,
        highContrast: false,
        monochrome: false
    };

    const TEXT_SCALES = {
        1: 0.85,
        2: 0.925,
        3: 1,
        4: 1.125,
        5: 1.25
    };

    const STATIC_LEVELS = {
        1: 0.03,
        2: 0.06,
        3: 0.10,
        4: 0.14,
        5: 0.18
    };

    const CRT_LEVELS = {
        0: 0,
        1: 0.03,
        2: 0.07,
        3: 0.12,
        4: 0.17,
        5: 0.23
    };

    let settings = { ...DEFAULT_SETTINGS };

    /* LOAD SAVED SETTINGS */

    function loadSettings() {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);

            if (saved) {
                const parsed = JSON.parse(saved);

                settings = {
                    ...DEFAULT_SETTINGS,
                    ...parsed
                };
            }
        } catch (error) {
            console.warn(
                "BME: Could not load accessibility settings.",
                error
            );
        }

        applySettings();
    }

    /* SAVE SETTINGS */

    function saveSettings() {
        try {
            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(settings)
            );

            return true;
        } catch (error) {
            console.warn(
                "BME: Could not save accessibility settings.",
                error
            );

            return false;
        }
    }

    /* APPLY SETTINGS TO THE WEBSITE */

    function applySettings() {
        const root = document.documentElement;
        const body = document.body;

        if (!body) return;

        const textScale =
            TEXT_SCALES[settings.textSize] || 1;

        const staticOpacity =
            STATIC_LEVELS[settings.staticIntensity] || 0.10;

        const crtOpacity =
            CRT_LEVELS[settings.crtEffects] ?? 0.12;

        const largeTextScale =
            settings.largeText ? 1.2 : 1;

        root.style.setProperty(
            "--text-scale",
            textScale
        );

        root.style.setProperty(
            "--large-text-scale",
            largeTextScale
        );

        root.style.setProperty(
            "--static-opacity",
            staticOpacity
        );

        root.style.setProperty(
            "--crt-opacity",
            crtOpacity
        );

        root.style.setProperty(
            "--crt-vignette",
            settings.crtEffects === 0 ? 0 : 1
        );

        /* BODY CLASSES */

        body.classList.toggle(
            "reduced-motion",
            settings.reducedMotion
        );

        root.classList.toggle(
            "reduced-motion",
            settings.reducedMotion
        );

        body.classList.toggle(
            "large-text",
            settings.largeText
        );

        body.classList.toggle(
            "high-contrast",
            settings.highContrast
        );

        body.classList.toggle(
            "monochrome",
            settings.monochrome
        );

        body.classList.toggle(
            "crt-lines-disabled",
            settings.crtEffects === 0
        );

        body.classList.toggle(
            "crt-static-disabled",
            settings.staticIntensity === 1
        );

        updateControls();
    }

    /* UPDATE SETTINGS PAGE CONTROLS */

    function updateControls() {
        const controls = {
            "text-size": settings.textSize,
            "contrast": settings.staticIntensity,
            "crt-effects": settings.crtEffects,

            "reduced-motion": settings.reducedMotion,
            "large-text": settings.largeText,
            "high-contrast": settings.highContrast,
            "monochrome": settings.monochrome
        };

        Object.entries(controls).forEach(([id, value]) => {
            const element = document.getElementById(id);

            if (!element) return;

            if (element.type === "checkbox") {
                element.checked = value;
            } else {
                element.value = value;
            }
        });

        updateReadouts();
    }

    /* UPDATE SLIDER LABELS */

    function updateReadouts() {
        const textLabels = {
            1: "VERY SMALL",
            2: "SMALL",
            3: "NORMAL",
            4: "LARGE",
            5: "VERY LARGE"
        };

        const staticLabels = {
            1: "MINIMAL",
            2: "LOW",
            3: "NORMAL",
            4: "HIGH",
            5: "MAXIMUM"
        };

        const crtLabels = {
            0: "OFF",
            1: "MINIMAL",
            2: "LOW",
            3: "NORMAL",
            4: "HIGH",
            5: "MAXIMUM"
        };

        const textOutput =
            document.getElementById("text-size-value");

        const staticOutput =
            document.getElementById("static-value");

        const crtOutput =
            document.getElementById("crt-value");

        if (textOutput) {
            textOutput.textContent =
                textLabels[settings.textSize];
        }

        if (staticOutput) {
            staticOutput.textContent =
                staticLabels[settings.staticIntensity];
        }

        if (crtOutput) {
            crtOutput.textContent =
                crtLabels[settings.crtEffects];
        }
    }

    /* CONNECT SETTINGS CONTROLS */

    function connectControls() {
        const sliders = {
            "text-size": "textSize",
            "contrast": "staticIntensity",
            "crt-effects": "crtEffects"
        };

        const toggles = {
            "reduced-motion": "reducedMotion",
            "large-text": "largeText",
            "high-contrast": "highContrast",
            "monochrome": "monochrome"
        };

        Object.entries(sliders).forEach(([id, setting]) => {
            const input = document.getElementById(id);

            if (!input) return;

            input.addEventListener("input", () => {
                settings[setting] = Number(input.value);

                applySettings();
                saveSettings();
            });
        });

        Object.entries(toggles).forEach(([id, setting]) => {
            const input = document.getElementById(id);

            if (!input) return;

            input.addEventListener("change", () => {
                settings[setting] = input.checked;

                applySettings();
                saveSettings();
            });
        });

        /* RESET BUTTON */

        const resetButton =
            document.getElementById("reset-accessibility");

        if (resetButton) {
            resetButton.addEventListener("click", () => {
                settings = { ...DEFAULT_SETTINGS };

                applySettings();
                saveSettings();
            });
        }

        /* SAVE BUTTON */

        const saveButton =
            document.getElementById("save-settings");

        if (saveButton) {
            saveButton.addEventListener("click", () => {
                const saved = saveSettings();

                if (saved) {
                    saveButton.textContent = "SETTINGS SAVED";

                    window.setTimeout(() => {
                        saveButton.textContent = "SAVE SETTINGS";
                    }, 2000);
                }
            });
        }
    }

    /* INITIALIZE */

    function initialize() {
        loadSettings();
        connectControls();
    }

    if (document.readyState === "loading") {
        document.addEventListener(
            "DOMContentLoaded",
            initialize,
            { once: true }
        );
    } else {
        initialize();
    }

})();
