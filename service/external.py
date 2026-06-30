import os
import json
from dotenv import load_dotenv
import warnings
from pathlib import Path
from typing import Dict, Tuple

with warnings.catch_warnings():
    warnings.simplefilter("ignore", category=FutureWarning)
    try:
        import google.generativeai as genai
    except ImportError:
        genai = None

try:
    from deep_translator import GoogleTranslator
except ImportError:
    GoogleTranslator = None

load_dotenv()



_KNOWLEDGE_PATH = Path(__file__).resolve().parent / "disease_management.json"
_KNOWLEDGE_CACHE = None
_TRANSLATION_CACHE: Dict[Tuple[str, str], str] = {}

SUPPORTED_LANGS = {"en", "hi", "te", "ta", "kn", "mr", "bn", "pa"}


def normalize_lang(lang_code: str | None) -> str:
    code = (lang_code or "en").strip().lower()
    return code if code in SUPPORTED_LANGS else "en"


def _translate_line_preserve_markdown(line: str, lang_code: str) -> str:
    if not line.strip() or lang_code == "en":
        return line
    if GoogleTranslator is None:
        return line

    prefixes = ("### ", "## ", "- ")
    content = line
    prefix = ""
    for p in prefixes:
        if line.startswith(p):
            prefix = p
            content = line[len(p):]
            break

    if not content.strip():
        return line

    cache_key = (lang_code, content)
    if cache_key in _TRANSLATION_CACHE:
        translated = _TRANSLATION_CACHE[cache_key]
    else:
        try:
            translated = GoogleTranslator(source="auto", target=lang_code).translate(content)
        except Exception:
            translated = content
        _TRANSLATION_CACHE[cache_key] = translated

    return f"{prefix}{translated}"


def localize_markdown(text: str, lang_code: str | None) -> str:
    lang = normalize_lang(lang_code)
    if lang == "en" or not text:
        return text

    lines = text.splitlines()
    localized = [_translate_line_preserve_markdown(line, lang) for line in lines]
    return "\n".join(localized)


def _load_knowledge() -> dict:
    global _KNOWLEDGE_CACHE
    if _KNOWLEDGE_CACHE is not None:
        return _KNOWLEDGE_CACHE

    try:
        with _KNOWLEDGE_PATH.open("r", encoding="utf-8") as f:
            _KNOWLEDGE_CACHE = json.load(f)
    except Exception:
        _KNOWLEDGE_CACHE = {
            "crop_prevention": {},
            "disease_guides": {},
            "generic": {},
        }
    return _KNOWLEDGE_CACHE


def _find_disease_guide(disease_name: str, knowledge: dict) -> dict:
    guides = knowledge.get("disease_guides", {})
    disease_lc = (disease_name or "").lower()
    for key, guide in guides.items():
        if key in disease_lc:
            return guide
    return guides.get("default", {})


def _offline_management_advice(crop_name: str, disease_name: str, is_healthy: bool, lang_code: str = "en") -> dict:
    knowledge = _load_knowledge()
    crop_data = knowledge.get("crop_prevention", {}).get(crop_name, {})
    disease_guide = _find_disease_guide(disease_name, knowledge)
    generic = knowledge.get("generic", {})

    prevention = crop_data.get("prevention", generic.get("prevention", []))
    fertilizers = crop_data.get("fertilizers", generic.get("fertilizers", []))
    pesticides = disease_guide.get("pesticides", generic.get("pesticides", []))
    immediate_actions = disease_guide.get("actions", generic.get("actions", []))

    treatment = []
    if is_healthy:
        treatment.append("Plant appears healthy. Maintain preventive crop care.")
    else:
        treatment.append(f"Detected: {disease_name}")
        if immediate_actions:
            treatment.extend(immediate_actions)

    organic_solution = ["Use neem oil as a general organic preventive measure."] if not is_healthy else []

    severity = "None" if is_healthy else ("High" if len(pesticides) > 2 else "Medium")
    
    advice_dict = {
        "Crop": crop_name,
        "Disease": disease_name,
        "Scientific Name": "N/A",
        "Confidence": "N/A",
        "Severity": severity,
        "Treatment": treatment,
        "Recommended Fertilizer": fertilizers,
        "Recommended Pesticide": pesticides if not is_healthy else [],
        "Organic Solution": organic_solution,
        "Prevention": prevention,
        "Weather Advice": "Spray when winds are calm and humidity is moderate."
    }

    # Translate lists/strings if needed (we'll do a simple loop)
    lang = normalize_lang(lang_code)
    if lang != "en":
        for k, v in advice_dict.items():
            if isinstance(v, list):
                advice_dict[k] = [_translate_line_preserve_markdown(item, lang) for item in v]
            elif isinstance(v, str) and v != "N/A":
                advice_dict[k] = _translate_line_preserve_markdown(v, lang)

    return advice_dict


def llm_strategy(
    llm_name,
    disease_name,
    image_file=None,
    crop_name="Unknown",
    is_healthy=False,
    lang_code: str = "en",
):
    lang = normalize_lang(lang_code)
    offline_dict = _offline_management_advice(crop_name, disease_name, is_healthy, lang)

    if llm_name.lower() == "gemini":
        ai_dict = get_response_from_gemini(disease_name, image_file, lang)
        if isinstance(ai_dict, dict) and "Error" not in ai_dict:
            return ai_dict
        return offline_dict
    
    return offline_dict


def get_response_from_gemini(disease_name, image_file=None, lang_code="en") -> dict:
    if genai is None:
        return {"Error": "Google Gemini package not installed"}

    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key or "your_actual_api_key_here" in api_key or "your_api_key_here" in api_key:
        print("GEMINI_API_KEY missing or invalid.")
        return {"Error": "GEMINI_API_KEY missing or invalid"}

    try:
        genai.configure(api_key=api_key) # type: ignore
        model = genai.GenerativeModel( # type: ignore
            "gemini-1.5-flash",
            system_instruction="You are a plant disease expert. Return your response ONLY as a valid JSON object."
        )

        generation_config = genai.GenerationConfig( # type: ignore
            max_output_tokens=800,
            response_mime_type="application/json",
        )

        language_instruction = (
            f" Respond in language code '{lang_code}'. Return a JSON object with exactly these keys: "
            "'Crop', 'Disease', 'Scientific Name', 'Confidence', 'Severity', 'Treatment' (array of strings), "
            "'Recommended Fertilizer' (array of strings), 'Recommended Pesticide' (array of strings), "
            "'Organic Solution' (array of strings), 'Prevention' (array of strings), 'Weather Advice' (string)."
        )
        
        prompt = [f"Provide management advice for the plant disease: {disease_name}. " + language_instruction]
        if image_file:
            prompt = ["Based on this image, identify the disease and provide management advice. " + language_instruction, image_file]
            
        response = model.generate_content(prompt, generation_config=generation_config)
        
        try:
            return json.loads(response.text)
        except json.JSONDecodeError:
            return {"Error": "Invalid JSON returned from model"}
            
    except Exception as e:
        print(f"LLM Error: {str(e)}")
        return {"Error": str(e)}
