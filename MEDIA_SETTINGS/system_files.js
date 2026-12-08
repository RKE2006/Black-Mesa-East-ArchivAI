
/* =========================================
   BLACK MESA EAST
   SYSTEM FILES
   PAGE CONTROLLER
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    "use strict";

    /* =====================================
       1. ACCESSIBILITY INITIALIZATION
    ===================================== */

    // Accessibility settings are handled by
    // the shared accessibility.js file.

    /* =====================================
       2. ADVANCED PARAMETER READOUTS
    ===================================== */

    const parameters = document.querySelectorAll(
        ".parameter"
    );

    parameters.forEach(parameter => {

        const slider = parameter.querySelector(
            'input[type="range"]'
        );

        const output = parameter.querySelector("span");

        if (!slider || !output) return;

        // Keep the original decorative status labels.
        // Advanced parameters are not connected to
        // actual system functions.

        slider.addEventListener("input", () => {

            const value = Number(slider.value);

            output.textContent = `${value}%`;

        });

    });

    /* =====================================
       3. ACCESSIBILITY BUTTON FEEDBACK
    ===================================== */

    const saveButton = document.getElementById(
        "save-settings"
    );

    const resetButton = document.getElementById(
        "reset-accessibility"
    );

    if (saveButton) {

        saveButton.addEventListener("click", () => {

            // The shared accessibility controller
            // handles the actual saving.

            saveButton.textContent = "SETTINGS SAVED";

            window.setTimeout(() => {

                saveButton.textContent = "SAVE SETTINGS";

            }, 2000);

        });

    }

    if (resetButton) {

        resetButton.addEventListener("click", () => {

            resetButton.textContent = "DEFAULTS RESTORED";

            window.setTimeout(() => {

                resetButton.textContent = "RESET SETTINGS";

            }, 2000);

        });

    }

    /* =====================================
       4. SYSTEM STATUS
    ===================================== */

    console.log(
        "[BLACK MESA EAST] SYSTEM FILES INITIALIZED"
    );

    console.log(
        "[BLACK MESA EAST] TERMINAL STATUS: ONLINE"
    );

});


// =========================================
// SYSTEM PARAMETER AUDIO
// =========================================

// Audio file collections

const systemAudio = {

    "system-voice": [
        "../MEDIA_SETTINGS/system-media/audio/vox/vox_1.mp3",
        "../MEDIA_SETTINGS/system-media/audio/vox/vox_2.mp3"
    ],

    "soda-mode": [
        "../MEDIA_SETTINGS/system-media/audio/soda/soda-1.mp3",
        "../MEDIA_SETTINGS/system-media/audio/soda/soda-2.mp3",
        "../MEDIA_SETTINGS/system-media/audio/soda/soda-3.mp3",
        "../MEDIA_SETTINGS/system-media/audio/soda/soda-4.mp3",
        "../MEDIA_SETTINGS/system-media/audio/soda/soda-5.mp3",
        "../MEDIA_SETTINGS/system-media/audio/soda/soda-6.mp3"
    ],

    "coomer-node": [
        "../MEDIA_SETTINGS/system-media/audio/coomer/coomer-1.mp3",
        "../MEDIA_SETTINGS/system-media/audio/coomer/coomer-2.mp3",
        "../MEDIA_SETTINGS/system-media/audio/coomer/coomer-3.mp3",
        "../MEDIA_SETTINGS/system-media/audio/coomer/coomer-4.mp3"
    ],

    "benrey-protocol": [
        "../MEDIA_SETTINGS/system-media/audio/benrey/benrey-1.mp3",
        "../MEDIA_SETTINGS/system-media/audio/benrey/benrey-2.mp3",
        "../MEDIA_SETTINGS/system-media/audio/benrey/benrey-3.mp3",
        "../MEDIA_SETTINGS/system-media/audio/benrey/benrey-4.mp3",
        "../MEDIA_SETTINGS/system-media/audio/benrey/benrey-5.mp3",
        "../MEDIA_SETTINGS/system-media/audio/benrey/benrey-6.mp3",
        "../MEDIA_SETTINGS/system-media/audio/benrey/benrey-7.mp3"
    ]

};


// =========================================
// AUDIO PLAYBACK
// =========================================

let currentAudio = null;
let currentSlider = null;


// Play a random audio file

function playSystemAudio(sliderID) {

    const audioFiles = systemAudio[sliderID];

    if (!audioFiles) return;

    const slider = document.getElementById(sliderID);

    const volume = Number(slider.value) / 100;


    // Stop previously playing audio

    if (currentAudio) {
        currentAudio.pause();
        currentAudio.currentTime = 0;
    }


    // Do not play if volume is zero

    if (volume === 0) {
        currentAudio = null;
        currentSlider = null;
        return;
    }


    // Select a random audio file

    const randomIndex = Math.floor(
        Math.random() * audioFiles.length
    );

    const selectedAudio = audioFiles[randomIndex];


    // Create and play audio

    currentAudio = new Audio(selectedAudio);

    currentAudio.volume = volume;

    currentSlider = slider;

    currentAudio.play().catch(error => {
        console.warn("Audio playback failed:", error);
    });

}


// =========================================
// SLIDER EVENT LISTENERS
// =========================================

Object.keys(systemAudio).forEach(sliderID => {

    const slider = document.getElementById(sliderID);

    if (!slider) return;


    slider.addEventListener("input", function() {

        const volume = Number(this.value) / 100;


        // Mute at zero

        if (volume === 0) {

            if (currentSlider === slider && currentAudio) {
                currentAudio.pause();
                currentAudio.currentTime = 0;
                currentAudio = null;
                currentSlider = null;
            }

            return;
        }


        // Start a new sound if needed

        if (currentSlider !== slider || !currentAudio || currentAudio.paused) {

            playSystemAudio(sliderID);

        } else {

            // Adjust currently playing audio volume

            currentAudio.volume = volume;

        }

    });

});
