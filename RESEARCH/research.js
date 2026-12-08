
/* =========================================
   BLACK MESA EAST
   RESEARCH FILE POPUP SYSTEM
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    /* =====================================
       1. SETTINGS
    ===================================== */

    const ANIMATION_DURATION = 350;

    const researchButtons = document.querySelectorAll(
        ".research-file-button[data-popup-target]"
    );

    const researchPopups = document.querySelectorAll(
        ".research-popup"
    );

    const closingTimers = new WeakMap();

    let activePopup = null;


    /* =====================================
       2. OPEN POPUP
    ===================================== */

    function openPopup(popup) {

        if (!popup) return;

        clearTimeout(closingTimers.get(popup));


        // Restore an already open popup.

        if (popup.open) {

            popup.classList.remove("is-closing");
            popup.classList.add("is-visible");

            activePopup = popup;

            return;
        }


        // Close previously active popup.

        if (activePopup && activePopup !== popup) {

            const previousPopup = activePopup;

            clearTimeout(
                closingTimers.get(previousPopup)
            );

            if (previousPopup.open) {
                previousPopup.close();
            }

            previousPopup.classList.remove(
                "is-visible",
                "is-closing"
            );

        }


        activePopup = popup;


        // Reset animation classes.

        popup.classList.remove(
            "is-visible",
            "is-closing"
        );


        // Open dialog.

        try {

            popup.showModal();

        } catch (error) {

            console.error(
                "BLACK MESA: Unable to open research popup.",
                error
            );

            activePopup = null;

            return;
        }


        // Reset scroll position.

        const popupBody = popup.querySelector(".popup-body");

        if (popupBody) {
            popupBody.scrollTop = 0;
        }


        // Start opening animation.

        requestAnimationFrame(() => {

            if (popup.open) {
                popup.classList.add("is-visible");
            }

        });

    }


    /* =====================================
       3. CLOSE POPUP
    ===================================== */

    function closePopup(popup) {

        if (!popup || !popup.open) return;

        if (popup.classList.contains("is-closing")) {
            return;
        }


        // Start closing animation.

        popup.classList.remove("is-visible");
        popup.classList.add("is-closing");


        // Finish closing animation.

        const timer = setTimeout(() => {

            if (popup.open) {
                popup.close();
            }

            popup.classList.remove(
                "is-visible",
                "is-closing"
            );

            if (activePopup === popup) {
                activePopup = null;
            }

        }, ANIMATION_DURATION);


        closingTimers.set(popup, timer);

    }


    /* =====================================
       4. RESEARCH FILE INTERACTIONS
    ===================================== */

    researchButtons.forEach(button => {

        button.addEventListener("click", () => {

            const popupID = button.dataset.popupTarget;

            const popup = document.getElementById(popupID);

            if (!popup) {

                console.error(
                    "BLACK MESA: Research popup not found:",
                    popupID
                );

                return;
            }

            openPopup(popup);

        });

    });


    /* =====================================
       5. POPUP INTERACTIONS
    ===================================== */

    researchPopups.forEach(popup => {

        // Close button.

        const closeButton = popup.querySelector(
            ".popup-close"
        );

        if (closeButton) {

            closeButton.addEventListener("click", () => {
                closePopup(popup);
            });

        }


        // Click outside popup.

        popup.addEventListener("click", event => {

            if (event.target === popup) {
                closePopup(popup);
            }

        });


        // Escape key.

        popup.addEventListener("cancel", event => {

            event.preventDefault();

            closePopup(popup);

        });


        // Cleanup after closing.

        popup.addEventListener("close", () => {

            clearTimeout(
                closingTimers.get(popup)
            );

            popup.classList.remove(
                "is-visible",
                "is-closing"
            );

            if (activePopup === popup) {
                activePopup = null;
            }

        });

    });


    /* =====================================
       6. SYSTEM READY
    ===================================== */

    console.log(
        "BLACK MESA EAST: RESEARCH POPUP SYSTEM ONLINE"
    );

    console.log(
        "RESEARCH FILE BUTTONS:",
        researchButtons.length
    );

    console.log(
        "RESEARCH DOCUMENTS:",
        researchPopups.length
    );

});
