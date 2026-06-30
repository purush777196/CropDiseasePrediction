import os
from dataclasses import dataclass
from pathlib import Path


@dataclass
class ModelConfig:
    # Use pathlib for robust cross-platform paths
    BASE_DIR = Path(__file__).resolve().parent.parent
    
    TRAIN_DATA_PATH: Path = BASE_DIR / "ml/input/PlantDiseaseClassificationDataset/train"
    VAL_DATA_PATH: Path = BASE_DIR / "ml/input/PlantDiseaseClassificationDataset/valid"
    TEST_DATA_PATH: Path = BASE_DIR / "ml/input/PlantDiseaseClassificationDataset/test"
    N_INPUT_CHANNELS = 3
    IMG_SIZE: int = 224
    BATCH_SIZE: int = 16
    NUM_OUTPUT_CLASSES: int = 42
    NUM_WORKERS: int = 0
    IMG_MEAN: tuple = (0.485, 0.456, 0.406)
    IMG_STD: tuple = (0.229, 0.224, 0.225)
    
    VAL_LOSS: str = "VL"
    PRETRAINED_MODEL_NAME: str = "efficientnet_b0"
    
    # Checkpoints (prefer trained artifacts in ml/Models)
    MODELS_DIR: Path = BASE_DIR / "ml/Models"
    CLASSIFY_MODEL_CHECKPOINT: Path = MODELS_DIR / "best_crop_model.pth"


    # Backward-compatible fallback locations
    LEGACY_CLASSIFY_MODEL_CHECKPOINT: Path = BASE_DIR / "crop_disease_classification_model.h5"

