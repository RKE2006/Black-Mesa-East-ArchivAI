/* ============================================================
   BLACK MESA EAST
   UNIVERSAL AUDIO PLAYER SYSTEM
   ACTS 01–04
   ============================================================ */

(() => {

    "use strict";

    /* ========================================================
       AUDIO PLAYER REGISTRY
    ======================================================== */

    const players = document.querySelectorAll(
        "[data-audio-player]"
    );


    /* ========================================================
       TIME FORMATTER
    ======================================================== */

    function formatTime(seconds) {

        if (!Number.isFinite(seconds)) {
            return "00:00";
        }

        const minutes = Math.floor(seconds / 60);

        const remainingSeconds = Math.floor(seconds % 60);

        return (
            String(minutes).padStart(2, "0") +
            ":" +
            String(remainingSeconds).padStart(2, "0")
        );

    }


    /* ========================================================
       INITIALIZE EACH PLAYER
    ======================================================== */

    players.forEach(player => {

        const audio = player.querySelector("audio");

        const button = player.querySelector(
            ".audio-play-button"
        );

        const progress = player.querySelector(
            ".audio-progress"
        );

        const currentTime = player.querySelector(
            ".audio-current-time"
        );

        const duration = player.querySelector(
            ".audio-duration"
        );

        const status = player.querySelector(
            ".audio-status"
        );


        if (!audio || !button || !progress) {
            return;
        }


        /* ====================================================
           PLAYER STATE
        ==================================================== */

        function setStatus(value) {

            if (status) {
                status.textContent = value;
            }

        }


        function updateButton(playing) {

            button.textContent = playing ? "Ⅱ" : "▶";

            button.setAttribute(
                "aria-label",
                playing ? "Pause recording" : "Play recording"
            );

        }


        function updateProgress() {

            if (!Number.isFinite(audio.duration)) {
                return;
            }

            const percentage =
                (audio.currentTime / audio.duration) * 100;

            progress.value = percentage;

            if (currentTime) {
                currentTime.textContent =
                    formatTime(audio.currentTime);
            }

        }


        function updateDuration() {

            if (Number.isFinite(audio.duration)) {

                if (duration) {
                    duration.textContent =
                        formatTime(audio.duration);
                }

                progress.disabled = false;

            }

        }


        /* ====================================================
           PLAY / PAUSE
        ==================================================== */

        button.addEventListener("click", async () => {

            if (audio.paused) {

                // Pause other recordings before starting this one.

                players.forEach(otherPlayer => {

                    if (otherPlayer === player) {
                        return;
                    }

                    const otherAudio =
                        otherPlayer.querySelector("audio");

                    if (otherAudio && !otherAudio.paused) {
                        otherAudio.pause();
                    }

                });

                try {

                    await audio.play();

                } catch (error) {

                    setStatus("PLAYBACK ERROR");

                    updateButton(false);

                    console.warn(
                        "BLACK MESA EAST: AUDIO PLAYBACK FAILED",
                        error
                    );

                }

            } else {

                audio.pause();

            }

        });


        /* ====================================================
           PLAYBACK EVENTS
        ==================================================== */

        audio.addEventListener("play", () => {

            updateButton(true);

            setStatus("PLAYING");

        });


        audio.addEventListener("pause", () => {

            updateButton(false);

            if (!audio.ended) {
                setStatus("PAUSED");
            }

        });


        audio.addEventListener("ended", () => {

            updateButton(false);

            setStatus("PLAYBACK COMPLETE");

            progress.value = 100;

        });


        audio.addEventListener("error", () => {

            updateButton(false);

            setStatus("FILE UNAVAILABLE");

        });


        /* ====================================================
           TIME AND PROGRESS
        ==================================================== */

        audio.addEventListener(
            "loadedmetadata",
            updateDuration
        );

        audio.addEventListener(
            "durationchange",
            updateDuration
        );

        audio.addEventListener(
            "timeupdate",
            updateProgress
        );


        /* ====================================================
           MANUAL SEEKING
        ==================================================== */

        progress.addEventListener("input", () => {

            if (!Number.isFinite(audio.duration)) {
                return;
            }

            audio.currentTime =
                (progress.value / 100) * audio.duration;

            updateProgress();

        });


        /* ====================================================
           INITIAL STATE
        ==================================================== */

        progress.value = 0;

        progress.disabled = true;

        updateButton(false);

        setStatus("STANDBY");

        if (currentTime) {
            currentTime.textContent = "00:00";
        }

        if (duration) {
            duration.textContent = "00:00";
        }

    });


    /* ========================================================
       SYSTEM STATUS
    ======================================================== */

    console.log(
        "BLACK MESA EAST: AUDIO SYSTEM ONLINE"
    );

    console.log(
        "AUDIO PLAYERS DETECTED:",
        players.length
    );

})();