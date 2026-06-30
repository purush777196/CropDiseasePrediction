import io
import traceback
from flask import Flask, request, jsonify
from PIL import Image

app = Flask(__name__)

print("\n🌿 CropGuard AI ML Microservice is starting...")
print("   Loading ML models (this may take a moment)...")

try:
    from service.predict import workflow as predict_workflow
    from service.external import localize_markdown, normalize_lang
    print("   ✅ Models loaded successfully!")
except Exception as e:
    print(f"   ❌ Model loading failed: {e}")
    traceback.print_exc()
    predict_workflow = None

    # Fallback definitions if service.external is missing
    def normalize_lang(lang_code):
        return (lang_code or "en").strip().lower() if isinstance(lang_code, str) else "en"
    
    def localize_markdown(text, lang_code):
        return text

@app.route("/predict", methods=["POST"])
def predict():
    """Accept image upload, run prediction, return JSON result."""
    if predict_workflow is None:
        return jsonify({"error": "ML models failed to load. Check server logs."}), 503

    if "image" not in request.files:
        return jsonify({"error": "No image provided"}), 400

    file = request.files["image"]
    if file.filename == "":
        return jsonify({"error": "No file selected"}), 400

    try:
        lang_code = normalize_lang(
            request.headers.get("X-Language", request.form.get("lang", "en"))
        )

        image_bytes = file.read()
        if len(image_bytes) == 0:
            return jsonify({"error": "Empty image file"}), 400

        image = Image.open(io.BytesIO(image_bytes)).convert("RGB")
        print(f"[predict] Image received: {image.size}, from: {file.filename}")

        result, remedy = predict_workflow(image, lang_code=lang_code)
        print(f"[predict] Result: {result['disease']} ({result['confidence']*100:.1f}%)")

        crop_text = result.get("crop", "Unknown")
        disease_text = result["disease"]
        full_label_text = result.get("full_label", result["disease"])

        return jsonify({
            "crop": localize_markdown(crop_text, lang_code),
            "disease": localize_markdown(disease_text, lang_code),
            "full_label": localize_markdown(full_label_text, lang_code),
            "confidence": round(result["confidence"] * 100, 1),
            "is_healthy": bool(result.get("is_healthy", False)),
            "prediction_mode": result.get("prediction_mode", "classifier"),
            "remedy": remedy,
            "models_used": result.get("models_used", {}),
        })
    except Exception as e:
        print(f"[predict] ERROR: {e}")
        traceback.print_exc()
        return jsonify({"error": f"Prediction failed: {str(e)}"}), 500

if __name__ == "__main__":
    print("   ML Microservice running on port 8000\n")
    app.run(host="0.0.0.0", port=8000, debug=False)