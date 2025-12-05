
import os
import tempfile
from flask import Flask, render_template, request, jsonify
from dotenv import load_dotenv
import requests

load_dotenv()

app = Flask(__name__)

AUDD_API_KEY = os.getenv("AUDD_API_KEY")
AUDD_API_URL = "https://api.audd.io/"


@app.route("/")
def index():
    return render_template("index.html")


def recognize_with_audd(audio_path: str):
    if not AUDD_API_KEY:
        return {
            "success": False,
            "error": "Missing AUDD_API_KEY. Please set it in your .env file."
        }

    try:
        with open(audio_path, "rb") as f:
            files = {"file": f}
            data = {
                "api_token": AUDD_API_KEY,
                "return": "timecode,apple_music,spotify",
            }
            response = requests.post(AUDD_API_URL, data=data, files=files, timeout=30)
    except Exception as e:
        return {"success": False, "error": f"Request error: {e}"}

    if response.status_code != 200:
        return {"success": False, "error": f"Audd.io error: HTTP {response.status_code}"}

    try:
        payload = response.json()
    except ValueError:
        return {"success": False, "error": "Could not parse response from Audd.io"}

    if not payload.get("status") == "success" or not payload.get("result"):
        return {"success": False, "error": "No match found. Try a clearer or louder sample."}

    result = payload["result"]
    title = result.get("title")
    artist = result.get("artist")
    album = result.get("album")
    release_date = result.get("release_date")
    timecode = result.get("timecode")
    song_link = None

    if result.get("apple_music") and result["apple_music"].get("url"):
        song_link = result["apple_music"]["url"]
    elif result.get("spotify") and result["spotify"].get("external_urls", {}).get("spotify"):
        song_link = result["spotify"]["external_urls"]["spotify"]

    return {
        "success": True,
        "title": title,
        "artist": artist,
        "album": album,
        "release_date": release_date,
        "timecode": timecode,
        "song_link": song_link,
    }


@app.route("/recognize", methods=["POST"])
def recognize():
    if "audio" not in request.files:
        return jsonify({"success": False, "error": "No audio file in request."}), 400

    audio_file = request.files["audio"]
    if audio_file.filename == "":
        return jsonify({"success": False, "error": "Empty audio file."}), 400

    try:
        with tempfile.NamedTemporaryFile(delete=False, suffix=".webm") as tmp:
            audio_file.save(tmp.name)
            tmp_path = tmp.name

        result = recognize_with_audd(tmp_path)
    finally:
        try:
            os.remove(tmp_path)
        except Exception:
            pass

    status_code = 200 if result.get("success") else 500
    return jsonify(result), status_code


if __name__ == "__main__":
    app.run(debug=True)
