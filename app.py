"""
Flask Backend — Handwritten Digit Arithmetic
=============================================

Serves the frontend and exposes a /predict API endpoint.

Run with:
    python app.py

The server starts on http://localhost:5000
"""

import base64
from flask import Flask, request, jsonify, render_template
from flask_cors import CORS

from preprocessing import preprocess_image
from model import predict_digit

app = Flask(__name__)
CORS(app)  # Allow cross-origin requests during development


@app.route("/")
def index():
    """Serve the main frontend page."""
    return render_template("index.html")


@app.route("/predict", methods=["POST"])
def predict():
    """
    Predict a digit from an uploaded or drawn image.

    Accepts:
        - JSON with key "image" containing a base64-encoded image string
          (e.g., from canvas.toDataURL())
        - OR a multipart form upload with key "image"

    Returns:
        JSON: {"digit": <int 0-9>}
    """
    image_bytes = None

    # --- Handle base64 image (from canvas) ---
    if request.is_json:
        data = request.get_json()
        image_data = data.get("image", "")
        # Strip the data URL prefix if present (e.g. "data:image/png;base64,...")
        if "," in image_data:
            image_data = image_data.split(",", 1)[1]
        image_bytes = base64.b64decode(image_data)

    # --- Handle file upload (from file picker / drag-and-drop) ---
    elif "image" in request.files:
        file = request.files["image"]
        image_bytes = file.read()

    # --- No valid image provided ---
    if image_bytes is None:
        return jsonify({"error": "No image provided"}), 400

    # Run the preprocessing pipeline
    processed = preprocess_image(image_bytes)

    # Get prediction from the model
    digit = predict_digit(processed)

    return jsonify({"digit": digit})


if __name__ == "__main__":
    # Debug mode for development — disable in production
    app.run(debug=True, use_reloader=False, port=5000)
