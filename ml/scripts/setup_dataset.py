"""
Script to organize the CropDiseasePrediction dataset into train/valid/test splits
"""
import shutil
import os
import random
import sys
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parents[1]
if str(ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(ROOT_DIR))

from acfg.modelconfig import ModelConfig

# Paths
source_dir = Path("CropDiseasePrediction")
dataset_base = ModelConfig.TRAIN_DATA_PATH.parent
train_dir = dataset_base / "train"
valid_dir = dataset_base / "valid"
test_dir = dataset_base / "test"

# Create directories if they don't exist
for dir_path in [train_dir, valid_dir, test_dir]:
    dir_path.mkdir(parents=True, exist_ok=True)

# Get all class directories
class_dirs = sorted([d for d in source_dir.iterdir() if d.is_dir()])

print(f"Found {len(class_dirs)} classes")

# For each class, copy images and split into train/valid/test
for class_dir in class_dirs:
    class_name = class_dir.name
    images = list(class_dir.glob("*"))
    
    # Filter only image files
    images = [img for img in images if img.suffix.lower() in ['.jpg', '.jpeg', '.png', '.ppm', '.bmp', '.pgm', '.tif', '.tiff', '.webp']]
    
    if not images:
        print(f"Warning: No images found in {class_name}")
        continue
    
    print(f"{class_name}: {len(images)} images")
    
    # Shuffle and split: 70% train, 15% valid, 15% test
    random.seed(42)
    random.shuffle(images)
    
    split_train = int(len(images) * 0.7)
    split_valid = split_train + int(len(images) * 0.15)
    
    train_imgs = images[:split_train]
    valid_imgs = images[split_train:split_valid]
    test_imgs = images[split_valid:]
    
    # Create class directories
    (train_dir / class_name).mkdir(exist_ok=True)
    (valid_dir / class_name).mkdir(exist_ok=True)
    (test_dir / class_name).mkdir(exist_ok=True)
    
    # Copy files
    for img in train_imgs:
        shutil.copy2(img, train_dir / class_name / img.name)
    
    for img in valid_imgs:
        shutil.copy2(img, valid_dir / class_name / img.name)
    
    for img in test_imgs:
        shutil.copy2(img, test_dir / class_name / img.name)
    
    print(f"  -> train: {len(train_imgs)}, valid: {len(valid_imgs)}, test: {len(test_imgs)}")

print("\nDataset setup complete!")
