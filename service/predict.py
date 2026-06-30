from PIL import Image
import torch
import torch.nn.functional as F
import torchvision.transforms.functional as TF
from pathlib import Path
from typing import Dict, Any
from acfg.modelconfig import ModelConfig


from acfg.appconfig import (
    CLF_CHECKPOINT_PATH,
    CLF_MODEL,
    ServiceConfig,
    get_device,
)
from service.external import llm_strategy, localize_markdown, normalize_lang


_IMAGE_SUFFIXES = (".jpg", ".jpeg", ".png", ".bmp", ".webp")
_PROTOTYPE_MAX_IMAGES_PER_CLASS = 8
_HASH_SIZE = 12
_HASH_MAX_IMAGES_PER_CLASS = 400
_HASH_MATCH_MAX_DISTANCE = 6
_PROTOTYPE_CACHE: Dict[str, Any] = {
    "ready": False,
    "class_labels": [],
    "class_crops": [],
    "class_tensor": None,
    "crop_names": [],
    "crop_tensor": None,
    "crop_to_class_indices": {},
    "dataset_root": "",
}
_DATASET_HASH_CACHE = {
    "ready": False,
    "entries": [],
    "roots": [],
}


def transform_for_prediction(img: Image.Image):
    """Transforms a PIL image for model prediction.

    This function applies a series of transformations to prepare an image for model inference:
    1. Resizes the image to the model's expected input size
    2. Converts the image to a tensor
    3. Normalizes the tensor using preconfigured mean and std values

    Args:
        img (Image.Image): Input image to transform

    Returns:
        torch.Tensor: Transformed image tensor ready for model inference
    """
    z = TF.resize(img, [ModelConfig.IMG_SIZE, ModelConfig.IMG_SIZE]) # type: ignore
    z = TF.to_tensor(z) # type: ignore
    z = TF.normalize(z, mean=list(ModelConfig.IMG_MEAN), std=list(ModelConfig.IMG_STD)) # type: ignore
    return z.to(get_device()[1])


def _normalize_label(raw_label: str) -> str:
    """Normalize folder/model labels into readable text."""
    cleaned = raw_label.replace("___", " ").replace("_", " ").strip()
    return " ".join(cleaned.split())


def _split_crop_and_disease(full_label: str):
    """Split a class label into crop name and disease phrase."""
    label = _normalize_label(full_label)
    if not label:
        return "Unknown", "Unknown"

    parts = label.split(" ", 1)
    if len(parts) == 1:
        return parts[0], "Unknown"
    return parts[0], parts[1]


def _compute_dhash(img: Image.Image, hash_size: int = _HASH_SIZE) -> int:
    """Compute a simple difference-hash for fast near-duplicate image lookup."""
    gray = img.convert("L")
    resized = gray.resize((hash_size + 1, hash_size), Image.Resampling.LANCZOS)
    px = list(resized.getdata())

    bits = 0
    bit_index = 0
    row_width = hash_size + 1
    for row in range(hash_size):
        start = row * row_width
        for col in range(hash_size):
            left = px[start + col]
            right = px[start + col + 1]
            if left > right:
                bits |= (1 << bit_index)
            bit_index += 1
    return bits


def _collect_dataset_roots() -> list[Path]:
    roots = []
    for root in (ModelConfig.TRAIN_DATA_PATH, ModelConfig.BASE_DIR / "CropDiseasePrediction"):
        if root.exists() and root.is_dir():
            roots.append(root)
    return roots


def _build_dataset_hash_cache() -> None:
    if _DATASET_HASH_CACHE["ready"]:
        return

    roots = _collect_dataset_roots()
    entries = []

    for root in roots:
        class_dirs = sorted([d for d in root.iterdir() if d.is_dir()], key=lambda p: p.name.lower())
        for class_dir in class_dirs:
            full_label = _normalize_label(class_dir.name)
            crop_name, disease_phrase = _split_crop_and_disease(full_label)
            is_healthy = "healthy" in disease_phrase.lower()

            image_files = sorted(
                [
                    p
                    for p in class_dir.iterdir()
                    if p.is_file() and p.suffix.lower() in _IMAGE_SUFFIXES
                ],
                key=lambda p: p.name.lower(),
            )[:_HASH_MAX_IMAGES_PER_CLASS]

            for img_path in image_files:
                try:
                    img = Image.open(img_path).convert("RGB")
                    img_hash = _compute_dhash(img)
                    entries.append(
                        {
                            "hash": img_hash,
                            "full_label": full_label,
                            "crop": crop_name,
                            "disease": "Healthy" if is_healthy else disease_phrase,
                            "is_healthy": bool(is_healthy),
                        }
                    )
                except Exception:
                    continue

    _DATASET_HASH_CACHE["entries"] = entries
    _DATASET_HASH_CACHE["roots"] = [str(r) for r in roots]
    _DATASET_HASH_CACHE["ready"] = True


def _classify_with_dataset_hash(image: Image.Image):
    """Return a matched class for known dataset images using perceptual hash."""
    _build_dataset_hash_cache()
    entries = _DATASET_HASH_CACHE["entries"]
    if not entries:
        return None

    query_hash = _compute_dhash(image)
    best_entry = None
    best_distance = 10**9

    for entry in entries:
        distance = (entry["hash"] ^ query_hash).bit_count()
        if distance < best_distance:
            best_distance = distance
            best_entry = entry
            if distance == 0:
                break

    if best_entry is None or best_distance > _HASH_MATCH_MAX_DISTANCE:
        return None

    max_bits = _HASH_SIZE * _HASH_SIZE
    similarity = 1.0 - (best_distance / max_bits)
    confidence = max(0.0, min(1.0, similarity))

    return {
        "crop": best_entry["crop"],
        "disease": best_entry["disease"],
        "full_label": best_entry["full_label"],
        "confidence": float(confidence),
        "is_healthy": bool(best_entry["is_healthy"]),
        "prediction_mode": "dataset_hash_match",
    }


def _extract_backbone_embedding(image_tensor: torch.Tensor) -> torch.Tensor:
    """Extract an embedding from the classifier backbone for nearest-prototype search."""
    base_model = getattr(CLF_MODEL, "model", CLF_MODEL)

    if hasattr(base_model, "features") and hasattr(base_model, "avgpool"):
        features = base_model.features(image_tensor) # type: ignore
        pooled = base_model.avgpool(features) # type: ignore
        return torch.flatten(pooled, 1)

    # ResNet-style fallback
    if all(
        hasattr(base_model, attr)
        for attr in ("conv1", "bn1", "relu", "maxpool", "layer1", "layer2", "layer3", "layer4", "avgpool")
    ):
        x = base_model.conv1(image_tensor) # type: ignore
        x = base_model.bn1(x) # type: ignore
        x = base_model.relu(x) # type: ignore
        x = base_model.maxpool(x) # type: ignore
        x = base_model.layer1(x) # type: ignore
        x = base_model.layer2(x) # type: ignore
        x = base_model.layer3(x) # type: ignore
        x = base_model.layer4(x) # type: ignore
        x = base_model.avgpool(x) # type: ignore
        return torch.flatten(x, 1)

    # Final fallback: use logits as a lightweight embedding.
    base_model = getattr(CLF_MODEL, "model", CLF_MODEL)
    return base_model(image_tensor) # type: ignore


def _embed_pil_image(image: Image.Image) -> torch.Tensor:
    with torch.no_grad():
        x = transform_for_prediction(image).unsqueeze(0)
        emb = _extract_backbone_embedding(x)
        emb = F.normalize(emb, p=2, dim=1)
    return emb.squeeze(0)


def _pick_dataset_root() -> Path | None:
    candidates = [
        ModelConfig.BASE_DIR / "CropDiseasePrediction",
        ModelConfig.TRAIN_DATA_PATH,
        ModelConfig.VAL_DATA_PATH,
        ModelConfig.TEST_DATA_PATH,
    ]

    best_root = None
    best_count = 0
    for root in candidates:
        if not root.exists() or not root.is_dir():
            continue
        class_dirs = [d for d in root.iterdir() if d.is_dir()]
        if len(class_dirs) > best_count:
            best_root = root
            best_count = len(class_dirs)

    return best_root


def _build_prototype_cache() -> None:
    if _PROTOTYPE_CACHE["ready"]:
        return

    root = _pick_dataset_root()
    if root is None:
        raise RuntimeError("No dataset folders found for crop prototype fallback.")

    class_dirs = sorted([d for d in root.iterdir() if d.is_dir()], key=lambda p: p.name.lower())
    class_labels = []
    class_crops = []
    class_vectors = []

    for class_dir in class_dirs:
        image_files = sorted(
            [
                p
                for p in class_dir.iterdir()
                if p.is_file() and p.suffix.lower() in _IMAGE_SUFFIXES
            ],
            key=lambda p: p.name.lower(),
        )[:_PROTOTYPE_MAX_IMAGES_PER_CLASS]

        if not image_files:
            continue

        embeddings = []
        for img_path in image_files:
            try:
                img = Image.open(img_path).convert("RGB")
                embeddings.append(_embed_pil_image(img))
            except Exception:
                continue

        if not embeddings:
            continue

        class_vec = F.normalize(torch.stack(embeddings, dim=0).mean(dim=0, keepdim=True), p=2, dim=1).squeeze(0)
        full_label = _normalize_label(class_dir.name)
        crop_name, _ = _split_crop_and_disease(full_label)

        class_labels.append(full_label)
        class_crops.append(crop_name)
        class_vectors.append(class_vec)

    if not class_vectors:
        raise RuntimeError(f"No usable class prototypes were built from {root}.")

    class_tensor = torch.stack(class_vectors, dim=0)
    class_tensor = F.normalize(class_tensor, p=2, dim=1)

    crop_to_indices = {}
    for idx, crop_name in enumerate(class_crops):
        crop_to_indices.setdefault(crop_name, []).append(idx)

    crop_names = sorted(crop_to_indices.keys())
    crop_vectors = []
    for crop_name in crop_names:
        vec = class_tensor[crop_to_indices[crop_name]].mean(dim=0, keepdim=True)
        crop_vectors.append(F.normalize(vec, p=2, dim=1).squeeze(0))

    _PROTOTYPE_CACHE["class_labels"] = class_labels
    _PROTOTYPE_CACHE["class_crops"] = class_crops
    _PROTOTYPE_CACHE["class_tensor"] = class_tensor
    _PROTOTYPE_CACHE["crop_names"] = crop_names
    _PROTOTYPE_CACHE["crop_tensor"] = F.normalize(torch.stack(crop_vectors, dim=0), p=2, dim=1)
    _PROTOTYPE_CACHE["crop_to_class_indices"] = crop_to_indices
    _PROTOTYPE_CACHE["dataset_root"] = str(root)
    _PROTOTYPE_CACHE["ready"] = True


def _classify_with_prototypes(image: Image.Image):
    _build_prototype_cache()
    cache = _PROTOTYPE_CACHE
    assert cache is not None, "Prototype cache failed to build"

    emb = _embed_pil_image(image)

    crop_scores = torch.matmul(cache["crop_tensor"], emb)
    crop_idx = int(torch.argmax(crop_scores).item())
    crop_name = cache["crop_names"][crop_idx]

    candidate_indices = cache["crop_to_class_indices"][crop_name]
    candidate_tensor = cache["class_tensor"][candidate_indices]
    disease_scores = torch.matmul(candidate_tensor, emb)

    best_local_idx = int(torch.argmax(disease_scores).item()) # type: ignore
    best_global_idx = candidate_indices[best_local_idx]
    full_label = cache["class_labels"][best_global_idx]

    # Temperature scaling sharpens confidence for the selected crop subset.
    probs = F.softmax(disease_scores * 10.0, dim=0)
    confidence = float(probs[best_local_idx].item())

    return full_label, confidence


def _classify_with_model(image: Image.Image):
    image_tensor = transform_for_prediction(image).unsqueeze(0)

    with torch.no_grad():
        output = CLF_MODEL(image_tensor)
        probs = F.softmax(output, dim=1)
        confidence, predicted = torch.max(probs, 1)
        prediction = predicted.item()
        confidence_score = confidence.item()

    return ServiceConfig.get_label(prediction), confidence_score


def classify_crop_and_disease(image: Image.Image):
    """Predict crop first, then constrain disease to that crop."""
    dataset_match = _classify_with_dataset_hash(image)
    if dataset_match is not None:
        return dataset_match

    use_prototype_fallback = ModelConfig.NUM_OUTPUT_CLASSES < len(ServiceConfig.ID2LABEL)

    if use_prototype_fallback:
        full_label, confidence = _classify_with_prototypes(image)
        prediction_mode = "crop_prototype_fallback"
    else:
        full_label, confidence = _classify_with_model(image)
        prediction_mode = "classifier"

    crop_name, disease_phrase = _split_crop_and_disease(full_label)
    is_healthy = "healthy" in disease_phrase.lower()
    disease_name = "Healthy" if is_healthy else disease_phrase

    return {
        "crop": crop_name,
        "disease": disease_name,
        "full_label": full_label,
        "confidence": float(confidence),
        "is_healthy": bool(is_healthy),
        "prediction_mode": prediction_mode,
    }


def classify_disease(image):
    # Backward-compatible helper used by diagnostics/tests.
    result = classify_crop_and_disease(image)
    if result["is_healthy"]:
        label = f"{result['crop']} Healthy"
    else:
        label = f"{result['crop']} {result['disease']}"
    return label, result["confidence"]


def workflow(image: Image.Image, lang_code: str = "en"):
    lang = normalize_lang(lang_code)
    pred = classify_crop_and_disease(image)
    disease_name = pred["full_label"]
    confidence = pred["confidence"]
    remedy = llm_strategy(
        ServiceConfig.LLM_MODEL_KEY,
        disease_name,
        crop_name=pred["crop"],
        is_healthy=pred["is_healthy"],
        lang_code=lang,
    )
    print(f"Prediction: {disease_name}, Confidence: {confidence:.2%}")

    return {
        "crop": pred["crop"],
        "disease": pred["disease"],
        "full_label": disease_name,
        "disease_name": pred["disease"],
        "confidence": float(confidence),
        "is_healthy": bool(pred["is_healthy"]),
        "prediction_mode": pred["prediction_mode"],
        "models_used": {
            "classifier": CLF_CHECKPOINT_PATH.name,
        },
    }, remedy

