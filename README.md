---
title: CDIApp
emoji: 🏆
colorFrom: red
colorTo: black
sdk: gradio
sdk_version: 5.4.0
app_file: app.py
pinned: false
license: apache-2.0
---

# Plant Disease Classification

> **✅ STATUS: 100% FUNCTIONAL** - All critical issues resolved (Feb 22, 2026)  

This is a deep learning project for classifying plant diseases from images. It uses a convolutional neural network (MobileNetV3) trained on a dataset of plant disease images across multiple crops including cashew, cassava, corn, maize, potato, rice, sugarcane, tomato, and wheat.

## Quick Start

**Test the app:**
```bash
python ml/test_app.py
# Or double-click: TEST_APP.bat (Windows)
```

**Run the app:**
```bash
python app.py
# Or double-click: START_APP.bat (Windows)
```

The web interface will open at: http://localhost:7860

## Features

- Train a disease classification model using PyTorch Lightning
- Support for training on minimal datasets (quick testing) or full datasets (39 disease classes)
- Run inference on new images through a Gradio web interface
- Get disease predictions and remedies for infected plants
- Automatic dataset organization and splitting

## Installation

1. Clone the repository:

```
git clone https://github.com/username/plant-disease-classifier.git
```

2. Install dependencies:

```
cd plant-disease-classifier
pip install -r ml/requirements.txt
```

## Usage

### Data Preparation

Organize your image data into folders for each disease class, for example:

```
data/
  healthy/
    image1.jpg
    image2.jpg
    ...
  disease_a/
    image1.jpg
    image2.jpg
    ...
  disease_b/
    ...
```

#### Download dataset from Kaggle

You can automatically download the public dataset used for this project from Kaggle and prepare it into the `data/` layout expected by training.

1. Ensure Kaggle credentials are available:

```
set KAGGLE_USERNAME=your_username
set KAGGLE_KEY=your_key
```

Or place `kaggle.json` in your user `~/.kaggle/` directory.

2. Run the helper script (default dataset is `nileshbhanot/cropdiseaseprediction`):

```
python scripts/download_dataset.py --dataset nileshbhanot/cropdiseaseprediction --output-dir data/
```

The script downloads and extracts the dataset, then copies images into `data/<class>/` folders.


### Training

To train the disease classification model, use the following commands:

**Option 1: Quick training on minimal dataset (4 classes, ~10 images each)**

```
python ml/train_classifier.py --minimal --epochs 2
```

**Option 2: Full training on all 39 classes**

First, ensure your dataset is organized in the following structure:
```
ml/input/PlantDiseaseClassificationDataset/
  train/
    class1/
    class2/
    ...
  valid/
    class1/
    class2/
    ...
  test/
    class1/
    class2/
    ...
```

Then run:

```
python ml/train_classifier.py --epochs 25
```

To set up the dataset automatically from the CropDiseasePrediction folder, run:
```
python ml/setup_4classes.py        # For minimal dataset
python ml/setup_dataset.py         # For full dataset
```

The trained model will be saved to `lightning_logs/version_X/checkpoints/` directory.

### Inference

To launch the web interface for running inference on new images:

```
python app.py
```

Then open `http://localhost:7860` in your web browser. You can upload images and see the predicted disease class and recommended remedy.

## Contributing

Contributions are welcome! Please open an issue or submit a pull request.

## License

This project is licensed under the [MIT License](LICENSE).