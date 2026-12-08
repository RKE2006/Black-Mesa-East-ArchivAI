
/* ============================================================
   BLACK MESA EAST
   UNIVERSAL CHARACTER NAME HIGHLIGHTING
   ACTS 01–04
   ============================================================ */

(() => {
    "use strict";

    /* ========================================================
       CHARACTER REGISTRY
    ======================================================== */

    const characters = [
        {
            names: ["GORDON FREEMAN", "GORDON", "FREEMAN", "MARTINIS"],
            className: "gordon-name"
        },
        {
            names: [
                "DR. HAROLD PONTIFF COOMER, PH.D.",
                "DR. HAROLD PONTIFF COOMER",
                "DR. HAROLD COOMER",
                "DOCTOR COOMER",
                "DR. COOMER",
                "COOMER"
            ],
            className: "coomer-name"
        },
        {
            names: ["DR. BUBBY", "DOCTOR BUBBY", "BUBBY"],
            className: "bubby-name"
        },
        {
            names: ["TOMMY COOLATTA", "TOMMY", "COOLATTA"],
            className: "tommy-name"
        },
        {
            names: ["BENREY", "BENRY"],
            className: "benrey-name"
        },
        {
            names: ["FORZEN"],
            className: "forzen-name"
        },
        {
            names: ["DR. DARNOLD", "DARNOLD"],
            className: "darnold-name"
        },
        {
            names: ["THE G-MAN", "G-MAN", "GMAN"],
            className: "gman-name"
        },
        {
            names: ["BROADCAST"],
            className: "broadcast-name"
        },
        {
            names: ["VOX"],
            className: "vox-name"
        },
        {
            names: ["DEVIL GUN MODE", "DEVIL GUN"],
            className: "devil-gun-mode-name"
        },
        {
            names: ["RADIO"],
            className: "radio-name"
        },
        {
            names: ["NPCS", "NPC"],
            className: "npc-name"
        }
    ];


    /* ========================================================
       BUILD NAME LOOKUP
    ======================================================== */

    const lookup = new Map();

    characters.forEach(character => {
        character.names.forEach(name => {
            lookup.set(name.toLowerCase(), character.className);
        });
    });


    /* ========================================================
       BUILD REGEX
    ======================================================== */

    function escapeRegex(value) {
        return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    }

    const names = [...lookup.keys()]
        .sort((a, b) => b.length - a.length);

    const regex = new RegExp(
        "(^|[^a-zA-Z0-9_])(" +
        names.map(escapeRegex).join("|") +
        ")(?=$|[^a-zA-Z0-9_])",
        "gi"
    );


    /* ========================================================
       ELEMENTS THAT MUST NOT BE PROCESSED
    ======================================================== */

    const ignored = [
        "SCRIPT",
        "STYLE",
        "TEXTAREA",
        "INPUT",
        "BUTTON",
        "SELECT",
        "OPTION",
        "CODE",
        "PRE",
        "SVG"
    ].join(",");


    /* ========================================================
       EXISTING CHARACTER HIGHLIGHTS
    ======================================================== */

    const existingHighlights = characters
        .map(character => "." + character.className)
        .join(",");


    /* ========================================================
       HIGHLIGHT A TEXT NODE
    ======================================================== */

    function highlightNode(node) {

        if (!node || node.nodeType !== Node.TEXT_NODE) {
            return;
        }

        const parent = node.parentElement;

        if (!parent || parent.closest(ignored)) {
            return;
        }

        if (parent.closest(existingHighlights)) {
            return;
        }

        const text = node.textContent;

        if (!text || !text.trim()) {
            return;
        }

        regex.lastIndex = 0;

        if (!regex.test(text)) {
            return;
        }

        regex.lastIndex = 0;

        const fragment = document.createDocumentFragment();

        let lastIndex = 0;
        let match;

        while ((match = regex.exec(text)) !== null) {

            const matchedName = match[2];

            const start = match.index + match[1].length;
            const end = start + matchedName.length;

            // Keep the original text before the name.
            fragment.appendChild(
                document.createTextNode(
                    text.slice(lastIndex, start)
                )
            );

            // Create highlighted name.
            const span = document.createElement("span");

            span.className = lookup.get(
                matchedName.toLowerCase()
            );

            span.textContent = matchedName;

            fragment.appendChild(span);

            lastIndex = end;
        }

        // Keep remaining original text.
        fragment.appendChild(
            document.createTextNode(
                text.slice(lastIndex)
            )
        );

        node.replaceWith(fragment);
    }


    /* ========================================================
       SCAN AN ENTIRE ELEMENT
    ======================================================== */

    function highlightTree(container) {

        if (!container) return;

        const walker = document.createTreeWalker(
            container,
            NodeFilter.SHOW_TEXT,
            {
                acceptNode(node) {

                    const parent = node.parentElement;

                    if (!parent) {
                        return NodeFilter.FILTER_REJECT;
                    }

                    if (parent.closest(ignored)) {
                        return NodeFilter.FILTER_REJECT;
                    }

                    if (parent.closest(existingHighlights)) {
                        return NodeFilter.FILTER_REJECT;
                    }

                    return NodeFilter.FILTER_ACCEPT;
                }
            }
        );

        const nodes = [];

        while (walker.nextNode()) {
            nodes.push(walker.currentNode);
        }

        nodes.forEach(highlightNode);
    }


    /* ========================================================
       INITIALIZE EVENT LOGS
    ======================================================== */

    function initialize() {

        const logs = document.querySelectorAll(".event-log");

        if (!logs.length) {
            console.warn(
                "BLACK MESA EAST: NO .event-log ELEMENTS FOUND."
            );
            return;
        }

        logs.forEach(log => {

            // Highlight all existing content.
            highlightTree(log);

            // Watch for newly inserted content.
            const observer = new MutationObserver(records => {

                records.forEach(record => {

                    record.addedNodes.forEach(node => {

                        if (node.nodeType === Node.TEXT_NODE) {

                            highlightNode(node);

                        } else if (node.nodeType === Node.ELEMENT_NODE) {

                            highlightTree(node);

                        }

                    });

                });

            });

            observer.observe(log, {
                childList: true,
                subtree: true
            });

        });


        /* ====================================================
           SYSTEM STATUS
        ==================================================== */

        console.log(
            "BLACK MESA EAST: CHARACTER HIGHLIGHTING ONLINE"
        );

        console.log(
            "CHARACTERS REGISTERED:",
            characters.length
        );

        console.log(
            "EVENT LOGS DETECTED:",
            logs.length
        );

        console.log(
            "AUTOMATIC CHARACTER DETECTION: ACTIVE"
        );

    }


    /* ========================================================
       START
    ======================================================== */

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
