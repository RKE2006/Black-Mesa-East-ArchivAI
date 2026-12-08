
/* =========================================
   BLACK MESA EAST
   PERSONNEL POPUP SYSTEM
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    /* =====================================
       1. SETTINGS
    ===================================== */

    const ANIMATION_DURATION = 350;

    const personnelCards = document.querySelectorAll(
        ".personnel-card[data-popup]"
    );

    const popups = document.querySelectorAll(
        ".personnel-popup"
    );

    const closingTimers = new WeakMap();

    let activePopup = null;


    
const characters = [

    {
        names: [
            "GORDON FREEMAN",
            "GORDON",
            "FREEMAN",
            "MARTINIS"
        ],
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
        names: [
            "DR. BUBBY",
            "DOCTOR BUBBY",
            "BUBBY"
        ],
        className: "bubby-name"
    },

    {
        names: [
            "TOMMY COOLATTA",
            "TOMMY",
            "COOLATTA"
        ],
        className: "tommy-name"
    },

    {
        names: [
            "BENREY",
            "BENRY"
        ],
        className: "benrey-name"
    },

    {
        names: ["FORZEN"],
        className: "forzen-name"
    },

    {
        names: [
            "DR. DARNOLD",
            "DARNOLD"
        ],
        className: "darnold-name"
    },

    {
        names: [
            "THE G-MAN",
            "G-MAN",
            "GMAN"
        ],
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
        names: [
            "DEVIL GUN MODE",
            "DEVIL GUN"
        ],
        className: "devil-gun-mode-name"
    },

    {
        names: ["RADIO"],
        className: "radio-name"
    },

    {
        names: [
            "NPCS",
            "NPC"
        ],
        className: "npc-name"
    }

];


    /* =====================================
       3. BUILD CHARACTER NAME LOOKUP
    ===================================== */

    const nameLookup = new Map();

    characters.forEach(character => {

        character.names.forEach(name => {

            nameLookup.set(
                name.toLowerCase(),
                character.className
            );

        });

    });


    /* =====================================
       4. BUILD NAME MATCHING REGEX
    ===================================== */

    const allNames = characters
        .flatMap(character => character.names)
        .sort((a, b) => b.length - a.length);

    const escapeRegex = name => {

        return name.replace(
            /[.*+?^${}()|[\]\\]/g,
            "\\$&"
        );

    };

    const escapedNames = allNames.map(escapeRegex);

    const namePattern = new RegExp(
        "(^|[^\\p{L}\\p{N}_])(" +
        escapedNames.join("|") +
        ")(?=$|[^\\p{L}\\p{N}_])",
        "giu"
    );


    /* =====================================
       5. CHECK ELEMENTS TO IGNORE
    ===================================== */

    const ignoredElements = [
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

    const characterNameClasses = [
        ".gordon-name",
        ".coomer-name",
        ".bubby-name",
        ".tommy-name",
        ".benrey-name"
    ].join(",");


    /* =====================================
       6. HIGHLIGHT CHARACTER NAMES
    ===================================== */

    function highlightText(popupBody) {

        if (!popupBody) return;

        const walker = document.createTreeWalker(
            popupBody,
            NodeFilter.SHOW_TEXT
        );

        const textNodes = [];

        while (walker.nextNode()) {

            textNodes.push(walker.currentNode);

        }


        textNodes.forEach(node => {

            const parent = node.parentElement;

            if (!parent) return;

            // Ignore unsuitable elements.

            if (parent.closest(ignoredElements)) {
                return;
            }

            // Do not process existing character highlights.

            if (parent.closest(characterNameClasses)) {
                return;
            }

            // Ignore empty text nodes.

            const text = node.textContent;

            if (!text || !text.trim()) {
                return;
            }

            // Reset regex before testing.

            namePattern.lastIndex = 0;

            if (!namePattern.test(text)) {
                return;
            }

            namePattern.lastIndex = 0;


            // Create replacement fragment.

            const fragment = document.createDocumentFragment();

            let lastIndex = 0;

            let match;


            while ((match = namePattern.exec(text)) !== null) {

                const boundary = match[1];
                const matchedName = match[2];

                const startIndex = match.index;

                const nameStart = startIndex + boundary.length;

                const nameEnd = nameStart + matchedName.length;


                // Preserve preceding text and boundary.

                fragment.appendChild(
                    document.createTextNode(
                        text.slice(lastIndex, nameStart)
                    )
                );


                // Create character name span.

                const span = document.createElement("span");

                span.className = nameLookup.get(
                    matchedName.toLowerCase()
                );

                span.textContent = matchedName;

                fragment.appendChild(span);


                // Update position.

                lastIndex = nameEnd;

            }


            // Preserve remaining text.

            fragment.appendChild(
                document.createTextNode(
                    text.slice(lastIndex)
                )
            );


            // Replace original text node.

            node.replaceWith(fragment);

        });

    }


    /* =====================================
       7. APPLY NAME HIGHLIGHTING
    ===================================== */

    function initializeNameHighlighting() {

        document.querySelectorAll(".popup-body").forEach(
            popupBody => {

                // Prevent processing nested popup bodies twice.

                if (
                    popupBody.parentElement.closest(".popup-body")
                ) {
                    return;
                }

                highlightText(popupBody);

            }
        );

    }

    initializeNameHighlighting();


    /* =====================================
       8. OPEN POPUP
    ===================================== */

    function openPopup(popup) {

        if (!popup) return;

        // Cancel an existing closing animation.

        clearTimeout(closingTimers.get(popup));

        // If the popup is already open, restore visibility.

        if (popup.open) {

            if (popup.classList.contains("is-closing")) {

                popup.classList.remove("is-closing");

                popup.classList.add("is-visible");

                activePopup = popup;

            }

            return;

        }


        // Close previously active popup immediately.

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
                "BLACK MESA: Unable to open popup.",
                error
            );

            activePopup = null;

            return;

        }


        // Reset popup scroll position.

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
       9. CLOSE POPUP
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
       10. PERSONNEL CARD INTERACTIONS
    ===================================== */

    personnelCards.forEach(card => {

        function activateCard() {

            const popupID = card.dataset.popup;

            const popup = document.getElementById(popupID);

            if (!popup) {

                console.error(
                    "BLACK MESA: Popup not found:",
                    popupID
                );

                return;

            }

            openPopup(popup);

        }


        // Mouse and pointer interaction.

        card.addEventListener("click", activateCard);


        // Keyboard interaction for non-native buttons.

        card.addEventListener("keydown", event => {

            const isNativeControl = card.matches(
                "button, a, input, select, textarea"
            );

            if (isNativeControl) return;

            if (
                event.key === "Enter" ||
                event.key === " "
            ) {

                event.preventDefault();

                activateCard();

            }

        });

    });


    /* =====================================
       11. POPUP INTERACTIONS
    ===================================== */

    popups.forEach(popup => {

        // Close button.

        const closeButton = popup.querySelector(
            ".popup-close"
        );

        if (closeButton) {

            closeButton.addEventListener("click", () => {

                closePopup(popup);

            });

        }


        // Click outside popup content.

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


        // Cleanup after dialog closes.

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


/* =========================================
   11B. OPEN PERSONNEL POPUP FROM EVENT LOG
========================================= */

const requestedPopup = new URLSearchParams(
    window.location.search
).get("popup");

if (requestedPopup) {

    const requestedDialog = document.getElementById(
        requestedPopup
    );

    if (
        requestedDialog &&
        requestedDialog.classList.contains("personnel-popup")
    ) {

        openPopup(requestedDialog);

    } else {

        console.error(
            "BLACK MESA: Requested personnel popup not found:",
            requestedPopup
        );

    }

}

    /* =====================================
       12. SYSTEM READY
    ===================================== */

    console.log(
        "BLACK MESA EAST: POPUP SYSTEM ONLINE"
    );

    console.log(
        "PERSONNEL CARDS:",
        personnelCards.length
    );

    console.log(
        "PERSONNEL RECORDS:",
        popups.length
    );

    console.log(
        "CHARACTER NAME HIGHLIGHTING: ONLINE"
    );

});
// PERSONNEL HEADSHOT HOVER EFFECTS

document.querySelectorAll(
    ".personnel-image[data-hover], .personnel-headshot[data-hover]"
).forEach(img => {

    img.addEventListener("mouseenter", () => {

        const hoverImages = img.dataset.hover.split(",");

        // Select a random alternate headshot
        const randomImage = hoverImages[
            Math.floor(Math.random() * hoverImages.length)
        ];

        img.src = randomImage;
    });

    img.addEventListener("mouseleave", () => {

        // Restore the original headshot
        img.src = img.dataset.primary;

    });

});

const photos = [
    {
        title: "PHOTO 001",
        src: "images/GORDON/GF_001.JPG",
        description: "Freeman in standard Black Mesa HEV protective equipment."
    },
    {
        title: "PHOTO 002",
        src: "images/GORDON/GF_002.JPG",
        description: "Freeman during initial facility operations, prior to the Resonance Cascade."
    },
    {
        title: "PHOTO 003",
        src: "images/GORDON/GF_003.png",
        description: "Freeman alongside members of the Science Team, taken by Bubby. Image partially corrupted."
    },
    {
        title: "PHOTO 004",
        src: "images/GORDON/GF_004.JPG",
        description: "Freeman following the loss of his right hand."
    },
    {
        title: "PHOTO 005",
        src: "images/GORDON/GF_005.JPG",
        description: "Freeman equipped with the experimental weaponized prosthetic supplied by Darnold during the final Xen confrontation."
    },
    {
        title: "PHOTO 006",
        src: "images/GORDON/GF_006.JPG",
        description: "Unverified image recovered from an unidentified virtual reality simulation archive. Subject identification probable."
    }
];

let currentPhoto = 0;

function openPhoto(index) {
    currentPhoto = index;
    displayPhoto();

    document.getElementById("photoModal").style.display = "flex";
}

function displayPhoto() {
    const photo = photos[currentPhoto];

    document.getElementById("photoTitle").textContent = photo.title;
    document.getElementById("photoDisplay").src = photo.src;
    document.getElementById("photoDescription").textContent = photo.description;
}

function changePhoto(direction) {
    currentPhoto = (currentPhoto + direction + photos.length) % photos.length;
    displayPhoto();
}

function closePhoto() {
    document.getElementById("photoModal").style.display = "none";
}

// Close when clicking outside the image popup
document.getElementById("photoModal")?.addEventListener("click", function(event) {
    if (event.target === this) {
        closePhoto();
    }
});

// Close with ESC key
document.addEventListener("keydown", function(event) {
    if (
        event.key === "Escape" &&
        document.getElementById("photoModal")?.style.display === "flex"
    ) {
        closePhoto();
    }
});


// ==========================================
// COOMER - PHOTOGRAPHIC RECORDS
// ==========================================

const coomerPhotos = [
    {
        title: "PHOTO 001",
        src: "images/COOMER/COOMER_1.PNG",
        description: "Coomer alongside Gordon Freeman and other Science Team personnel. REDACTED - FACILITY SECURITY FOOTAGE RECOVERED."
    },
    {
        title: "PHOTO 002",
        src: "images/COOMER/COOMER_2.PNG",
        description: "Multiple duplicate instances of Coomer recovered from facility security footage. REDACTED - CLONING INCIDENT UNDER INVESTIGATION."
    },
    {
        title: "PHOTO 003",
        src: "images/COOMER/COOMER_3.jpg",
        description: "Unauthorized Coomer Clone Incident. REDACTED - IMAGE PARTIALLY CORRUPTED."
    },
    {
        title: "PHOTO 004",
        src: "images/COOMER/COOMER_4.jpg",
        description: "Coomer during the final BENREY confrontation, displaying Forbidden Science enhancement. REDACTED - ANOMALOUS ACTIVITY DETECTED."
    },
    {
        title: "PHOTO 005",
        src: "images/COOMER/COOMER_5.jpg",
        description: "Recovered image of unidentified laboratory equipment associated with Coomer. REDACTED - EQUIPMENT CLASSIFICATION PENDING."
    }
];

let coomerCurrentPhoto = 0;


// OPEN PHOTO
function openCoomerPhoto(index) {

    if (index < 0 || index >= coomerPhotos.length) return;

    coomerCurrentPhoto = index;

    displayCoomerPhoto();

    const modal = document.getElementById("coomerPhotoModal");

    if (modal) {
        modal.style.display = "flex";
    }
}


// DISPLAY PHOTO
function displayCoomerPhoto() {

    const photo = coomerPhotos[coomerCurrentPhoto];

    if (!photo) return;

    const title = document.getElementById("coomerPhotoTitle");
    const image = document.getElementById("coomerPhotoDisplay");
    const description = document.getElementById("coomerPhotoDescription");

    if (!title || !image || !description) return;

    title.textContent = photo.title;
    image.src = photo.src;
    image.alt = "Archived photograph: " + photo.title;
    description.textContent = photo.description;
}


// CHANGE PHOTO
function changeCoomerPhoto(direction) {

    coomerCurrentPhoto =
        (coomerCurrentPhoto + direction + coomerPhotos.length)
        % coomerPhotos.length;

    displayCoomerPhoto();
}


// CLOSE PHOTO
function closeCoomerPhoto() {

    const modal = document.getElementById("coomerPhotoModal");

    if (modal) {
        modal.style.display = "none";
    }
}


// CLOSE WHEN CLICKING OUTSIDE THE MODAL
document.getElementById("coomerPhotoModal")?.addEventListener("click", function(event) {

    if (event.target === this) {
        closeCoomerPhoto();
    }

});


// CLOSE WITH ESCAPE KEY
document.addEventListener("keydown", function(event) {

    const modal = document.getElementById("coomerPhotoModal");

    if (event.key === "Escape" && modal?.style.display === "flex") {
        closeCoomerPhoto();
    }

});


// ==========================================
// BUBBY - PHOTOGRAPHIC RECORDS
// ==========================================

const bubbyPhotos = [
    {
        title: "PHOTO 001",
        src: "images/BUBBY/BUBBY_1.jpg",
        description: "Initial Biological Research Division documentation. REDACTED - ARCHIVE DAMAGED."
    },
    {
        title: "PHOTO 002",
        src: "images/BUBBY/BUBBY_2.JPG",
        description: "Subject alongside Dr. Harold Coomer during Science Team operations. REDACTED - SECURITY FOOTAGE PARTIALLY RECOVERED."
    },
    {
        title: "PHOTO 003",
        src: "images/BUBBY/BUBBY_3.jpg",
        description: "Subject inside original biological containment apparatus. REDACTED - ARCHIVE DAMAGED."
    },
    {
        title: "PHOTO 004",
        src: "images/BUBBY/BUBBY_4.JPG",
        description: "Subject during BENREY confrontation utilizing their fire abilities. REDACTED - ANOMALOUS BIOLOGICAL ACTIVITY DETECTED."
    }
];

let bubbyCurrentPhoto = 0;


// OPEN PHOTO
function openBubbyPhoto(index) {

    if (index < 0 || index >= bubbyPhotos.length) return;

    bubbyCurrentPhoto = index;

    displayBubbyPhoto();

    const modal = document.getElementById("bubbyPhotoModal");

    if (modal) {
        modal.style.display = "flex";
    }
}


// DISPLAY PHOTO
function displayBubbyPhoto() {

    const photo = bubbyPhotos[bubbyCurrentPhoto];

    if (!photo) return;

    const title = document.getElementById("bubbyPhotoTitle");
    const image = document.getElementById("bubbyPhotoDisplay");
    const description = document.getElementById("bubbyPhotoDescription");

    if (!title || !image || !description) return;

    title.textContent = photo.title;
    image.src = photo.src;
    image.alt = "Archived photograph: " + photo.title;
    description.textContent = photo.description;
}


// CHANGE PHOTO
function changeBubbyPhoto(direction) {

    bubbyCurrentPhoto =
        (bubbyCurrentPhoto + direction + bubbyPhotos.length)
        % bubbyPhotos.length;

    displayBubbyPhoto();
}


// CLOSE PHOTO
function closeBubbyPhoto() {

    const modal = document.getElementById("bubbyPhotoModal");

    if (modal) {
        modal.style.display = "none";
    }
}


// CLOSE WHEN CLICKING OUTSIDE THE MODAL
document.getElementById("bubbyPhotoModal")?.addEventListener("click", function(event) {

    if (event.target === this) {
        closeBubbyPhoto();
    }

});


// CLOSE WITH ESCAPE KEY
document.addEventListener("keydown", function(event) {

    const modal = document.getElementById("bubbyPhotoModal");

    if (event.key === "Escape" && modal?.style.display === "flex") {
        closeBubbyPhoto();
    }

});


// ==========================================
// TOMMY - PHOTOGRAPHIC RECORDS
// ==========================================

const tommyPhotos = [
    {
        title: "PHOTO 001",
        src: "images/TOMMY/TOMMY_1.JPG",
        description: "Coolatta during routine laboratory operations. REDACTED - IMAGE RECOVERED."
    },
    {
        title: "PHOTO 002",
        src: "images/TOMMY/TOMMY_4.JPG",
        description: "Subject alongside Gordon Freeman during the Resonance Cascade Incident."
    },
    {
        title: "PHOTO 003",
        src: "images/TOMMY/TOMMY_3.jpg",
        description: "Subject wearing unidentified novelty headwear. REDACTED - IMAGE RECOVERED."
    },
    {
        title: "PHOTO 004",
        src: "images/TOMMY/TOMMY_5.jpg",
        description: "Subject's canine creation, designated SUNKIST. REDACTED - BIOLOGICAL CLASSIFICATION PENDING."
    },
    {
        title: "PHOTO 005",
        src: "images/TOMMY/TOMMY_6.jpg",
        description: "Individual identified as G-Man. REDACTED - FAMILIAL ASSOCIATION CONFIRMED."
    },
    {
        title: "PHOTO 006",
        src: "images/TOMMY/Tommy_birthday.png",
        description: "Recovered documentation associated with the 37th birthday celebration. LOCATION: CHUCK E. CHEESE."
    }
];

let tommyCurrentPhoto = 0;


// OPEN PHOTO
function openTommyPhoto(index) {

    if (index < 0 || index >= tommyPhotos.length) return;

    tommyCurrentPhoto = index;

    displayTommyPhoto();

    const modal = document.getElementById("tommyPhotoModal");

    if (modal) {
        modal.style.display = "flex";
    }
}


// DISPLAY PHOTO
function displayTommyPhoto() {

    const photo = tommyPhotos[tommyCurrentPhoto];

    if (!photo) return;

    const title = document.getElementById("tommyPhotoTitle");
    const image = document.getElementById("tommyPhotoDisplay");
    const description = document.getElementById("tommyPhotoDescription");

    if (!title || !image || !description) return;

    title.textContent = photo.title;
    image.src = photo.src;
    image.alt = "Archived photograph: " + photo.title;
    description.textContent = photo.description;
}


// CHANGE PHOTO
function changeTommyPhoto(direction) {

    tommyCurrentPhoto =
        (tommyCurrentPhoto + direction + tommyPhotos.length)
        % tommyPhotos.length;

    displayTommyPhoto();
}


// CLOSE PHOTO
function closeTommyPhoto() {

    const modal = document.getElementById("tommyPhotoModal");

    if (modal) {
        modal.style.display = "none";
    }
}


// CLOSE WHEN CLICKING OUTSIDE THE MODAL
document.getElementById("tommyPhotoModal")?.addEventListener("click", function(event) {

    if (event.target === this) {
        closeTommyPhoto();
    }

});


// CLOSE WITH ESCAPE KEY
document.addEventListener("keydown", function(event) {

    const modal = document.getElementById("tommyPhotoModal");

    if (event.key === "Escape" && modal?.style.display === "flex") {
        closeTommyPhoto();
    }

});


// ==========================================
// BENREY - PHOTOGRAPHIC RECORDS
// ==========================================

const benreyPhotos = [
    {
        title: "PHOTO 001",
        src: "images/BENREY/BENREY_4.png",
        description: "BENREY during routine Facility Security operations. REDACTED - IMAGE RECOVERED."
    },
    {
        title: "PHOTO 002",
        src: "images/BENREY/BENREY_1.JPG",
        description: "Subject during identification verification involving Dr. Gordon Freeman. REDACTED - SECURITY FOOTAGE PARTIALLY RECOVERED."
    },
    {
        title: "PHOTO 003",
        src: "images/BENREY/BENREY_2.PNG",
        description: "Unidentified biological material associated with BLACK MESA SWEET VOICE. REDACTED - BIOLOGICAL CLASSIFICATION PENDING."
    },
    {
        title: "PHOTO 004",
        src: "images/BENREY/BENREY_5.png",
        description: "Unidentified skeletal entities observed alongside subject. REDACTED - ENTITY IDENTIFICATION PENDING."
    },
    {
        title: "PHOTO 005",
        src: "images/BENREY/BENREY_3.JPG",
        description: "Subject during the final Xen confrontation. REDACTED - IMAGE SEVERELY CORRUPTED."
    },
    {
        title: "PHOTO 006",
        src: "images/BENREY/benrey_plush.jpeg",
        description: "Mysterious merchandise of subject, unknown origin."
    }
];

let benreyCurrentPhoto = 0;


// OPEN PHOTO
function openBenreyPhoto(index) {

    if (index < 0 || index >= benreyPhotos.length) return;

    benreyCurrentPhoto = index;

    displayBenreyPhoto();

    const modal = document.getElementById("benreyPhotoModal");

    if (modal) {
        modal.style.display = "flex";
    }
}


// DISPLAY PHOTO
function displayBenreyPhoto() {

    const photo = benreyPhotos[benreyCurrentPhoto];

    if (!photo) return;

    const title = document.getElementById("benreyPhotoTitle");
    const image = document.getElementById("benreyPhotoDisplay");
    const description = document.getElementById("benreyPhotoDescription");

    if (!title || !image || !description) return;

    title.textContent = photo.title;
    image.src = photo.src;
    image.alt = "Archived photograph: " + photo.title;
    description.textContent = photo.description;
}


// CHANGE PHOTO
function changeBenreyPhoto(direction) {

    benreyCurrentPhoto =
        (benreyCurrentPhoto + direction + benreyPhotos.length)
        % benreyPhotos.length;

    displayBenreyPhoto();
}


// CLOSE PHOTO
function closeBenreyPhoto() {

    const modal = document.getElementById("benreyPhotoModal");

    if (modal) {
        modal.style.display = "none";
    }
}


// CLOSE WHEN CLICKING OUTSIDE THE MODAL
document.getElementById("benreyPhotoModal")?.addEventListener("click", function(event) {

    if (event.target === this) {
        closeBenreyPhoto();
    }

});


// CLOSE WITH ESCAPE KEY
document.addEventListener("keydown", function(event) {

    const modal = document.getElementById("benreyPhotoModal");

    if (event.key === "Escape" && modal?.style.display === "flex") {
        closeBenreyPhoto();
    }

});



/* =========================================
   HOMEPAGE CONTENT WARNING FUNCTIONALITY
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    const warning = document.getElementById("content-warning");
    const continueButton = document.getElementById("warning-continue");

    if (!warning || !continueButton) return;

    const storageKey = "bmeWarningAccepted";

    // CHECK IF USER HAS ALREADY ACCEPTED 
    if (localStorage.getItem(storageKey) === "true") {
        return;
    }
    
    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    // OPEN POPUP
    warning.showModal();

    if (reducedMotion) {
        warning.classList.add("is-visible");
    } else {
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                warning.classList.add("is-visible");
            });
        });
    }

    // PREVENT ESCAPE KEY CLOSING
    warning.addEventListener("cancel", (event) => {
        event.preventDefault();
    });

    // CLOSE POPUP
    continueButton.addEventListener("click", () => {

        // SAVE USER ACCEPTANCE
        localStorage.setItem(storageKey, "true");

        warning.classList.remove("is-visible");
        warning.classList.add("is-closing");

        if (reducedMotion) {
            warning.close();
            warning.classList.remove("is-closing");
            return;
        }

        setTimeout(() => {
            warning.close();
            warning.classList.remove("is-closing");
        }, 400);

    });

});


/* =========================================
   BLACK MESA EAST
   UNIVERSAL PHOTO ALBUM KEYBOARD NAVIGATION
========================================= */

document.addEventListener("keydown", function(event) {

    // All personnel photo modals
    const photoAlbums = [
        {
            id: "photoModal",
            next: () => changePhoto(1),
            previous: () => changePhoto(-1)
        },
        {
            id: "coomerPhotoModal",
            next: () => changeCoomerPhoto(1),
            previous: () => changeCoomerPhoto(-1)
        },
        {
            id: "bubbyPhotoModal",
            next: () => changeBubbyPhoto(1),
            previous: () => changeBubbyPhoto(-1)
        },
        {
            id: "tommyPhotoModal",
            next: () => changeTommyPhoto(1),
            previous: () => changeTommyPhoto(-1)
        },
        {
            id: "benreyPhotoModal",
            next: () => changeBenreyPhoto(1),
            previous: () => changeBenreyPhoto(-1)
        }
    ];

    // Find currently open photo album
    const activeAlbum = photoAlbums.find(album => {

        const modal = document.getElementById(album.id);

        return modal &&
            getComputedStyle(modal).display !== "none";

    });

    // No photo album open
    if (!activeAlbum) return;

    // Navigate only when the user isn't interacting
    // with a text input or editable field.
    if (
        event.target.matches(
            "input, textarea, select, [contenteditable='true']"
        )
    ) {
        return;
    }

    // NEXT PHOTO
    if (event.key === "ArrowRight") {

        event.preventDefault();

        activeAlbum.next();

    }

    // PREVIOUS PHOTO
    if (event.key === "ArrowLeft") {

        event.preventDefault();

        activeAlbum.previous();

    }

    // CLOSE PHOTO ALBUM
    if (event.key === "Escape") {

        event.preventDefault();

        const closeFunctions = {
            photoModal: closePhoto,
            coomerPhotoModal: closeCoomerPhoto,
            bubbyPhotoModal: closeBubbyPhoto,
            tommyPhotoModal: closeTommyPhoto,
            benreyPhotoModal: closeBenreyPhoto
        };

        closeFunctions[activeAlbum.id]();

    }

});
