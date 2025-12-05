
const listenBtn = document.getElementById("listen-btn");
const listenStatus = document.getElementById("listen-status");
const resultEmpty = document.getElementById("result-empty");
const resultCard = document.getElementById("result-card");
const errorCard = document.getElementById("error-card");
const trackTitleEl = document.getElementById("track-title");
const trackArtistEl = document.getElementById("track-artist");
const trackAlbumEl = document.getElementById("track-album");
const trackReleaseEl = document.getElementById("track-release");
const trackTimecodeEl = document.getElementById("track-timecode");
const trackLinkEl = document.getElementById("track-link");

let mediaRecorder = null;
let audioChunks = [];
let isListening = false;

async function startListening() {
    if (isListening) return;
    isListening = true;
    errorCard.classList.add("hidden");
    resultEmpty.classList.remove("hidden");
    resultCard.classList.add("hidden");
    trackLinkEl.classList.add("hidden");

    listenBtn.classList.add("listening");
    listenStatus.textContent = "Listening…";

    try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        audioChunks = [];
        mediaRecorder = new MediaRecorder(stream);

        mediaRecorder.ondataavailable = (e) => {
            if (e.data.size > 0) {
                audioChunks.push(e.data);
            }
        };

        mediaRecorder.onstop = () => {
            stream.getTracks().forEach(t => t.stop());
            const blob = new Blob(audioChunks, { type: "audio/webm" });
            sendAudio(blob);
        };

        mediaRecorder.start();

        setTimeout(() => {
            if (mediaRecorder && mediaRecorder.state === "recording") {
                listenStatus.textContent = "Finishing sample…";
                mediaRecorder.stop();
            }
        }, 7000);
    } catch (err) {
        console.error(err);
        listenBtn.classList.remove("listening");
        listenStatus.textContent = "Microphone blocked";
        isListening = false;
        errorCard.textContent = "Could not access microphone. Please allow mic permission in your browser settings.";
        errorCard.classList.remove("hidden");
    }
}

async function sendAudio(blob) {
    listenStatus.textContent = "Recognizing…";

    const formData = new FormData();
    formData.append("audio", blob, "sample.webm");

    try {
        const response = await fetch("/recognize", {
            method: "POST",
            body: formData,
        });

        const data = await response.json();
        if (!data.success) {
            throw new Error(data.error || "Unknown error during recognition.");
        }

        resultEmpty.classList.add("hidden");
        resultCard.classList.remove("hidden");

        trackTitleEl.textContent = data.title || "Unknown title";
        trackArtistEl.textContent = data.artist || "Unknown artist";
        trackAlbumEl.textContent = "Album: " + (data.album || "Unknown");
        trackReleaseEl.textContent = "Released: " + (data.release_date || "Unknown");
        trackTimecodeEl.textContent = "Position in track: " + (data.timecode || "Unknown");

        if (data.song_link) {
            trackLinkEl.href = data.song_link;
            trackLinkEl.classList.remove("hidden");
        } else {
            trackLinkEl.classList.add("hidden");
        }

        errorCard.classList.add("hidden");
        listenStatus.textContent = "Done";
    } catch (err) {
        console.error(err);
        errorCard.textContent = err.message || "Recognition failed. Try again with a clearer sample.";
        errorCard.classList.remove("hidden");
        resultCard.classList.add("hidden");
        resultEmpty.classList.remove("hidden");
        listenStatus.textContent = "Error";
    } finally {
        listenBtn.classList.remove("listening");
        isListening = false;
    }
}

listenBtn.addEventListener("click", () => {
    if (!isListening) {
        startListening();
    }
});
