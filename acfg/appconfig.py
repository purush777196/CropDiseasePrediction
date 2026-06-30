from dataclasses import dataclass
from pathlib import Path
import os
import json
import torch
from dotenv import load_dotenv

from acfg.modelconfig import ModelConfig
from ml.app.models.classification import DiseaseClassificationModel


load_dotenv(dotenv_path=ModelConfig.BASE_DIR / ".env")

LABELS_PATH = ModelConfig.BASE_DIR / "ml" / "Models" / "labels.json"

with open(LABELS_PATH, "r") as f:
    MODEL_LABELS = json.load(f)


def get_device():
    """Gets the appropriate device for PyTorch operations.

    Checks for CUDA GPU availability first, then Apple M1/M2 MPS, falling back to CPU.

    Returns:
        tuple: A tuple containing two strings:
            - First string indicates the device type ('cuda', 'mps', or 'cpu')
            - Second string indicates the specific device ('cuda:0', 'mps', or 'cpu')
    """
    if torch.cuda.is_available():
        return "cuda", "cuda:0"
    elif hasattr(torch.backends, "mps") and torch.backends.mps.is_available():
        return "mps", "mps"
    else:
        return "cpu", "cpu"


@dataclass
class ServiceConfig:
    LLM_MODEL_KEY = "gemini"
    ID2LABEL = tuple(MODEL_LABELS)

    @classmethod
    def get_label(cls, index: int) -> str:
        """Safely look up a disease label by index, returning 'Unknown Disease' if out of range."""
        if 0 <= index < len(cls.ID2LABEL):
            return cls.ID2LABEL[index]
        return f"Unknown Disease (class {index})"


def _resolve_checkpoint_path(primary: Path, fallback: Path) -> Path:
    if primary.exists():
        return primary
    if fallback.exists():
        return fallback
    return primary


def _infer_classifier_num_classes(checkpoint_path: Path, default_num_classes: int) -> int:
    if not checkpoint_path.exists():
        return default_num_classes

    try:
        try:
            checkpoint = torch.load(
                str(checkpoint_path),
                map_location="cpu",
                weights_only=False,
            )
        except TypeError:
            checkpoint = torch.load(str(checkpoint_path), map_location="cpu")

        state_dict = checkpoint.get("state_dict", checkpoint) if isinstance(checkpoint, dict) else checkpoint
        candidate_keys = (
            "model.model.classifier.classifier.3.weight",
            "model.classifier.classifier.3.weight",
            "classifier.classifier.3.weight",
        )

        for key in candidate_keys:
            if key in state_dict and hasattr(state_dict[key], "shape"):
                inferred = int(state_dict[key].shape[0])
                return inferred if inferred > 0 else default_num_classes
    except Exception:
        pass

    return default_num_classes


def load_my_model(checkpoint_path, model):
    """Loads a PyTorch model from a checkpoint file with state dict key remapping.

    Args:
        checkpoint_path (str or Path): Path to the checkpoint file containing model weights
        model (torch.nn.Module): PyTorch model instance to load the weights into

    Returns:
        torch.nn.Module: Model with loaded weights

    Notes:
        - Loads checkpoint using appropriate device (CUDA/MPS/CPU)
        - Remaps state dict keys by removing 'model.model.' prefix
        - Only keeps state dict entries that start with 'model.model.'
    """
    try:
        # Convert Path to str if needed, though torch.load supports Path in newer versions
        ckpt_path_str = str(checkpoint_path)
        
        # Newer PyTorch versions added `weights_only`; ensure we explicitly allow full checkpoint
        checkpoint = torch.load(
            ckpt_path_str,
            map_location=torch.device(get_device()[1]),
            weights_only=False,
        )
    except TypeError:
        # Older PyTorch versions may not accept `weights_only` kwarg
        checkpoint = torch.load(str(checkpoint_path), map_location=torch.device(get_device()[1]))
    except FileNotFoundError:
         print(f"Error: Checkpoint file not found at {checkpoint_path}")
         return model

    state_dict = checkpoint.get("state_dict", checkpoint) if isinstance(checkpoint, dict) else checkpoint

    # Create a new state dict with the correct keys
    new_state_dict = {}
    for k, v in state_dict.items():
        if k.startswith("model.model."):
            new_key = k.replace("model.model.", "model.")
            new_state_dict[new_key] = v
        elif k.startswith("model."):
             new_state_dict[k] = v
        else:
             # Bare keys like 'conv_stem.weight' need to be mapped to 'model.conv_stem.weight'
             new_state_dict[f"model.{k}"] = v

    # Load the new state dict
    try:
        model.load_state_dict(new_state_dict, strict=False)
    except Exception as e:
        print(f"Error loading state dict: {e}")
        
    return model


# Resolve checkpoint locations
CLF_CHECKPOINT_PATH = _resolve_checkpoint_path(
    ModelConfig.CLASSIFY_MODEL_CHECKPOINT,
    ModelConfig.LEGACY_CLASSIFY_MODEL_CHECKPOINT,
)
inferred_num_classes = _infer_classifier_num_classes(
    CLF_CHECKPOINT_PATH,
    ModelConfig.NUM_OUTPUT_CLASSES,
)
if inferred_num_classes != ModelConfig.NUM_OUTPUT_CLASSES:
    print(
        f"Detected classifier checkpoint with {inferred_num_classes} classes "
        f"(configured: {ModelConfig.NUM_OUTPUT_CLASSES}). Adapting model head."
    )
    ModelConfig.NUM_OUTPUT_CLASSES = inferred_num_classes

# Load classification model - use pre-trained if available, otherwise init fresh
CLF_MODEL = DiseaseClassificationModel(model_name=ModelConfig.PRETRAINED_MODEL_NAME)
try:
    if CLF_CHECKPOINT_PATH.exists():
        CLF_MODEL = load_my_model(CLF_CHECKPOINT_PATH, CLF_MODEL)
        print(f"Loaded classification model from {CLF_CHECKPOINT_PATH}")
    else:
        print(f"Warning: Checkpoint not found at {CLF_CHECKPOINT_PATH}. Using fresh (untrained) model.")
except Exception as e:
    print(f"Warning: Failed to load classification checkpoint - {str(e)}. Using fresh model.")
CLF_MODEL = CLF_MODEL.to(get_device()[1])
CLF_MODEL.eval()
CLF_MODEL
CLF_CHECKPOINT_PATH
