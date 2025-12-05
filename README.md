# MuseScan – AI Music Fingerprinting Demo

Apple Music-inspired full-stack web app for music recognition. Records audio in the browser, sends it to a Flask backend, and uses Audd.io to identify the song. Features a modern, Apple Music-like UI with a big "Tap to Listen" button and animated sound bars.


<img width="2940" height="1290" alt="image" src="https://github.com/user-attachments/assets/651ef57b-7bf6-4bbd-9fad-b5043bd7723f" />

<img width="2940" height="1290" alt="image" src="https://github.com/user-attachments/assets/38cd1b08-8592-44ca-8cb5-0709b1803439" />



## Features

- 🎧 Tap-to-listen microphone recording from the browser (7-second sample)
- 🌐 Sends audio to a Flask backend via `FormData`
- 🔍 Uses the Audd.io music recognition API to identify the track
- 🎵 Displays song title, artist, album, release date, and timecode in track
- 🔗 Link to open the song in a music app (Apple Music / Spotify when available)
- 🎨 Modern Apple Music-inspired UI with animated listening button

> Note: The ML / fingerprinting logic is handled by the Audd.io API under the hood.
> This project focuses on full-stack integration, audio capture, and UX suitable
> for showcasing in a portfolio.

## Tech Stack

- Backend: Python, Flask, `requests`, `python-dotenv`
- Frontend: HTML, CSS, vanilla JavaScript (MediaRecorder API, fetch)
- External Service: Audd.io music recognition API
- Style: Apple Music-inspired, glassmorphism, subtle animations

## Setup Instructions

1. Clone or extract this project, then navigate into the folder:

   ```bash
   cd music_fingerprint_app
   ```

2. Create and activate a virtual environment (optional but recommended):

   ```bash
   python3 -m venv venv
   source venv/bin/activate  # Windows: venv\Scripts\activate
   ```

3. Install dependencies:

   ```bash
   pip install -r requirements.txt
   ```

4. Set up environment variables:

   - Copy `.env.example` to `.env`
   - Sign up at https://audd.io to get an API key
   - Put your key in `.env`:

     ```env
     AUDD_API_KEY=your_audd_api_key_here
     ```

5. Run the Flask app:

   ```bash
   python app.py
   ```

6. Open your browser and go to:

   - http://127.0.0.1:5000

7. Click **"Tap to Listen"**, allow microphone access in your browser, and play music near your device for ~7 seconds.

If everything is set correctly, the app will:

- Record audio
- Send it to the backend
- Forward it to Audd.io
- Display the detected song information

## Repository Naming

Recommended repo names:

- music-fingerprint-app
- apple-music-fingerprint-demo
- musescan

## .gitignore

A `.gitignore` file is included to exclude Python, environment, and editor files from version control.
