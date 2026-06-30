# Quick Start Guide

## Getting Started

### 1. Prepare Dataset
The dataset should be in: `ml/input/PlantDiseaseClassificationDataset/`

To set up from the included CropDiseasePrediction folder:
```bash
# For quick testing (4 classes, ~10 images each)
python ml/setup_4classes.py

# For full training (all 39 classes)
python ml/setup_dataset.py
```

### 2. Train Model

**Quick test (2 epochs, 4 classes):**
```bash
python ml/train_classifier.py --minimal --epochs 2
```

**Full training (25 epochs, all classes):**
```bash
python ml/train_classifier.py --epochs 25
```

**Custom training:**
```bash
python ml/train_classifier.py --epochs 50  # Any number of epochs
```

### 3. Run Inference
Launch the web interface to test predictions:
```bash
python app.py
```

Open `http://localhost:7860` in your browser to upload images and see predictions.

## Configuration

Edit `acfg/modelconfig.py` to change:
- `BATCH_SIZE`: Training batch size (default: 4)
- `NUM_OUTPUT_CLASSES`: Number of disease classes (auto-detected)
- `IMG_SIZE`: Image input size (default: 224)
- `PRETRAINED_MODEL_NAME`: Model architecture (default: mobilenet_v3_small)

## Training Output

Models are saved to: `lightning_logs/version_X/checkpoints/`

Each training run creates a new version directory.

## System Requirements

- Python 3.8+
- ~4GB RAM minimum (8GB+ recommended)
- PyTorch, torchvision, Lightning, Gradio
