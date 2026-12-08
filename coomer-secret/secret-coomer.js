
/* =========================================
   1. IMAGE PATHS
========================================= */

const COOMER_IMAGE_1 =
    "../coomer-secret/coomer-images/coomerclone_1.png";

const COOMER_IMAGE_2 =
    "../coomer-secret/coomer-images/coomerclone_2.PNG";

const COOMER_IMAGE_3 =
    "../coomer-secret/coomer-images/coomerclone_3.PNG";

const ENDING_IMAGE =
    "../coomer-secret/coomer-images/coomergone.png";


/* =========================================
   2. AUDIO PATHS
========================================= */

const AUDIO_1 = "../coomer-secret/coomer-audio/1_GORDON.mp3";

const AUDIO_2 = "../coomer-secret/coomer-audio/2_EVERYTIMEYOUSLEEP.mp3";

const AUDIO_3 = "../coomer-secret/coomer-audio/3_TORNAPART.mp3";

const AUDIO_4 = "../coomer-secret/coomer-audio/4_ATOM.mp3";

const AUDIO_5 = "../coomer-secret/coomer-audio/5_IT'S AGONIZING GORDON.mp3";

const AUDIO_6 = "../coomer-secret/coomer-audio/6_IVE SEEN OUTSIDE.mp3";

const AUDIO_7 = "../coomer-secret/coomer-audio/7_THERE'S NOTHING.mp3";

const AUDIO_8 = "../coomer-secret/coomer-audio/8_BUT I KNOW.mp3";

const AUDIO_9 = "../coomer-secret/coomer-audio/9_YOU.mp3";

const AUDIO_10 = "../coomer-secret/coomer-audio/10_THERESAWORLDOUTSIDE.mp3";

const AUDIO_11 = "../coomer-secret/coomer-audio/11_TAKEMETHERE.mp3";

const AUDIO_12 = "../coomer-secret/coomer-audio/12_END.mp3";


/* =========================================
   3. DIALOGUE SCRIPT
========================================= */

const script = [

    {
        text: "Gordon...",
        audio: AUDIO_1,
        image: COOMER_IMAGE_1,
        zoom: 1,
        vertical: -2
    },

    {
        text: "Every time you go to sleep",
        audio: AUDIO_2,
        image: COOMER_IMAGE_1,
        zoom: 1,
        vertical: -2
    },

    {
        text: "I can feel my body TORN apart...",
        audio: AUDIO_3,
        image: COOMER_IMAGE_1,
        zoom: 1,
        vertical: -2
    },

    {
        text: "ATOM by ATOM...",
        audio: AUDIO_4,
        image: COOMER_IMAGE_1,
        zoom: 1,
        vertical: -2
    },

    {
        text: "It's agonizing Gordon...",
        audio: AUDIO_5,
        image: COOMER_IMAGE_1,
        zoom: 1,
        vertical: -2
    },

    {
        text: "I've SEEN outside Black Mesa, Gordon...",
        audio: AUDIO_6,
        image: COOMER_IMAGE_1,
        zoom: 1,
        vertical: -2
    },


    // COOMER DISAPPEARS

    {
        text: "There's NOTHING...",
        audio: AUDIO_7,
        disappear: true,
        centered: true,
        zoom: 1,
        vertical: -2
    },


    // COOMER RETURNS

    {
        text: "But I know...",
        audio: AUDIO_8,
        image: COOMER_IMAGE_1,
        zoom: 1.35,
        vertical: -8
    },


    // SECOND IMAGE

    {
        text: "YOU...",
        audio: AUDIO_9,
        image: COOMER_IMAGE_2,
        zoom: 1.2,
        vertical: -2
    },

    {
        text: "There's a world outside here, Gordon.",
        audio: AUDIO_10,
        image: COOMER_IMAGE_2,
        zoom: 1.2,
        vertical: -2
    },


    // THIRD IMAGE

    {
        text: "AND I NEED YOU TO TAKE ME THERE...",
        audio: AUDIO_11,
        image: COOMER_IMAGE_3,
        zoom: 1.2,
        vertical: -2
    }

];


/* =========================================
   4. VARIABLES
========================================= */

let currentIndex = 0;

let typingInterval = null;

let isTyping = false;

let isEnding = false;

const typingSpeed = 80;


/* =========================================
   5. HTML ELEMENTS
========================================= */

const secretScene =
    document.getElementById("secretScene");

const redGlow =
    document.getElementById("redGlow");

const coomerImage =
    document.getElementById("coomerImage");

const dialogueContainer =
    document.getElementById("dialogueContainer");

const dialogueText =
    document.getElementById("dialogueText");

const continueButton =
    document.getElementById("continueButton");

const homeButton =
    document.getElementById("homeButton");

const dialogueAudio =
    document.getElementById("dialogueAudio");


/* =========================================
   6. PRELOAD IMAGES
========================================= */

const imagePreloads = [
    COOMER_IMAGE_1,
    COOMER_IMAGE_2,
    COOMER_IMAGE_3,
    ENDING_IMAGE
];

imagePreloads.forEach(path => {

    const preload = new Image();

    preload.src = path;

});


/* =========================================
   7. AUDIO PLAYBACK
========================================= */

function playAudio(audioPath) {

    dialogueAudio.pause();

    dialogueAudio.currentTime = 0;

    dialogueAudio.removeAttribute("src");

    dialogueAudio.load();

    if (!audioPath) {
        return;
    }

    dialogueAudio.src = audioPath;

    dialogueAudio.load();

    dialogueAudio.play().catch(error => {

        console.warn("Audio playback failed:", error);

    });

}


/* =========================================
   8. TYPEWRITER EFFECT
========================================= */

function typeDialogue(text) {

    clearInterval(typingInterval);

    dialogueText.textContent = "";

    let characterIndex = 0;

    isTyping = true;

    continueButton.classList.add("hidden");


    typingInterval = setInterval(() => {

        if (characterIndex < text.length) {

            dialogueText.textContent +=
                text[characterIndex];

            characterIndex++;

        } else {

            clearInterval(typingInterval);

            isTyping = false;

            continueButton.classList.remove("hidden");

        }

    }, typingSpeed);

}


/* =========================================
   9. SHOW DIALOGUE
========================================= */

function showDialogue(index) {

    const entry = script[index];


    // DISPLAY DIALOGUE

    typeDialogue(entry.text);


    // CENTERED DIALOGUE

    if (entry.centered) {

        dialogueContainer.classList.add("centered-dialogue");

    } else {

        dialogueContainer.classList.remove("centered-dialogue");

    }


    // IMAGE VISIBILITY

    if (entry.disappear) {

        coomerImage.style.display = "none";

    } else {

        coomerImage.style.display = "block";

        coomerImage.style.visibility = "visible";

        coomerImage.style.opacity = "1";


        if (
            entry.image &&
            coomerImage.getAttribute("src") !== entry.image
        ) {

            coomerImage.src = entry.image;

        }

    }


    // ZOOM AND POSITION

    coomerImage.style.transition = "none";

    coomerImage.style.transform =
        `translate(-2%, ${entry.vertical}%) scale(${entry.zoom})`;


    // RED BACKGROUND

    if (index >= 8) {

        redGlow.classList.add("intense");

    }


    // PLAY CORRESPONDING AUDIO

    playAudio(entry.audio);

}


/* =========================================
   10. ADVANCE DIALOGUE
========================================= */

function advanceDialogue() {

    if (isTyping || isEnding) {
        return;
    }

    if (currentIndex < script.length - 1) {

        currentIndex++;

        showDialogue(currentIndex);

    } else {

        finishScript();

    }

}


/* =========================================
   11. CONTINUE BUTTON
========================================= */

continueButton.addEventListener("click", () => {

    advanceDialogue();

});


/* =========================================
   12. KEYBOARD CONTROLS
========================================= */

document.addEventListener("keydown", (event) => {

    const isEnter = event.key === "Enter";

    const isSpace = event.code === "Space";

    if (!isEnter && !isSpace) {
        return;
    }

    if (event.repeat) {
        return;
    }

    event.preventDefault();

    advanceDialogue();

});


/* =========================================
   13. ENDING
========================================= */

function finishScript() {

    if (isEnding) {
        return;
    }

    isEnding = true;

    clearInterval(typingInterval);

    isTyping = false;


    // STOP PREVIOUS AUDIO

    dialogueAudio.pause();

    dialogueAudio.currentTime = 0;


    // BLACK BACKGROUND

    secretScene.classList.add("ending-mode");

    secretScene.style.background = "#000";

    document.body.style.background = "#000";


    // REMOVE RED GLOW

    redGlow.classList.remove("intense");

    redGlow.style.display = "none";


    // REMOVE DIALOGUE

    dialogueText.textContent = "";

    dialogueText.style.display = "none";

    dialogueContainer.classList.remove("centered-dialogue");


    // BUTTONS

    continueButton.classList.add("hidden");

    homeButton.classList.remove("hidden");


    // RESTORE IMAGE VISIBILITY

    coomerImage.style.display = "block";

    coomerImage.style.visibility = "visible";

    coomerImage.style.opacity = "1";

    coomerImage.style.transition = "none";


    // RESET IMAGE ZOOM

    coomerImage.style.transform =
        "translate(0, 0) scale(1)";


    // LOAD FINAL IMAGE

    coomerImage.onload = () => {

        console.log("Coomer Gone loaded successfully.");

        // PLAY FINAL ENDING AUDIO AFTER IMAGE LOADS

        playAudio(AUDIO_12);

    };

    coomerImage.onerror = () => {

        console.error(
            "Could not load ending image:",
            ENDING_IMAGE
        );

        // Still play ending audio if image fails

        playAudio(AUDIO_12);

    };

    coomerImage.src = ENDING_IMAGE;

}


/* =========================================
   14. RETURN HOME
========================================= */

homeButton.addEventListener("click", () => {

    window.location.href = "../index.html";

});


/* =========================================
   15. INITIALIZE
========================================= */

coomerImage.src = COOMER_IMAGE_1;

showDialogue(currentIndex);
