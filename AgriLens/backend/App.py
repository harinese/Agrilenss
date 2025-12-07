from flask import Flask, request, jsonify
from flask_cors import CORS
import os

from utils.image_processor import process_image
from utils.weather_mock import get_weather_data

app = Flask(__name__)
CORS(app)

UPLOAD_FOLDER = 'uploads'
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER


@app.route('/', methods=['GET'])
def root():
    return jsonify({"message": "PlantCare AI backend running", "health_url": "/health"})


@app.route('/upload', methods=['POST'])
def upload_image():
    print("→ /upload hit")
    if 'image' not in request.files:
        print("No image in request")
        return jsonify({'error': 'No image provided'}), 400

    file = request.files['image']
    print("Received file:", file.filename)
    if file.filename == '':
        return jsonify({'error': 'No file selected'}), 400

    filepath = os.path.join(app.config['UPLOAD_FOLDER'], file.filename)
    file.save(filepath)

    try:
        lat = float(request.form.get('lat', 0))
        lon = float(request.form.get('lon', 0))
    except ValueError:
        lat, lon = 0.0, 0.0

    diagnosis_scores = process_image(filepath)  # dict: {"leaf_blight": 0.6, ...}
    weather = get_weather_data(lat, lon)       # dict: {"humidity": 75, ...}

    if isinstance(weather, dict) and weather.get('humidity', 0) > 70:
        # Boost fungal if relevant (check keys dynamically)
        fungal_keys = [k for k in diagnosis_scores if 'fungal' in k.lower()]
        for key in fungal_keys:
            diagnosis_scores[key] = min(diagnosis_scores[key] + 0.1, 1.0)

    if diagnosis_scores:
        top_label, top_score = max(diagnosis_scores.items(), key=lambda x: x[1])
    else:
        top_label, top_score = "unknown_condition", 0.0

    result = {
        "diagnosis": top_label,
        "confidence": float(top_score),
        "weather": weather,
        "follow_up": "Has the issue progressed in the last week?" if top_score < 0.7 else None,
        "treatment": {
            "name": "Neem Oil Spray",
            "application": "Remove heavily affected leaves. Spray neem oil every 5–7 days in the evening."
        },
        "products": [
            {"store": "Amazon", "url": "https://amazon.com/neem"},
            {"store": "AgroStar", "url": "https://agrostar.in"}
        ]
    }

    # FIXED: Uncomment & safe-remove
    try:
        os.remove(filepath)
        print(f"Cleaned up: {filepath}")
    except OSError as e:
        print(f"Cleanup failed (ok for now): {e}")

    return jsonify(result)


@app.route('/health', methods=['GET'])
def health():
    return jsonify({"status": "OK"})


if __name__ == '__main__':
    app.run(debug=True, port=5000)