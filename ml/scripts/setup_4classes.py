"""
Create minimal dataset by copying a few images from the source
"""
import shutil
import sys
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parents[1]
if str(ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(ROOT_DIR))

from acfg.modelconfig import ModelConfig

# Use paths from config to ensure consistency
source_dir = Path("CropDiseasePrediction")
dataset_base = ModelConfig.TRAIN_DATA_PATH.parent

# Get first 4 classes
classes = sorted([d for d in source_dir.iterdir() if d.is_dir()])[:4]

print(f"Setting up 4 classes: {[c.name for c in classes]}")

for split in ["train", "valid", "test"]:
    split_dir = dataset_base / split
    split_dir.mkdir(parents=True, exist_ok=True)
    
    for class_dir in classes:
        class_name = class_dir.name
        class_split_dir = split_dir / class_name
        class_split_dir.mkdir(exist_ok=True)
        
        # Get all images
        images = [f for f in class_dir.glob("*") if f.is_file()]
        images = [f for f in images if f.suffix.lower() in ['.jpg', '.jpeg', '.png']]
        
        if not images:
            continue
        
        # Distribute images: 7 train, 2 valid, 1 test (from 10 total)
        if split == "train":
            selected = images[:7]
        elif split == "valid":
            selected = images[7:9]
        else:  # test
            selected = images[9:10]
        
        for img in selected:
            dst = class_split_dir / img.name
            if not dst.exists():
                shutil.copy2(img, dst)
        
        print(f"  {class_name}/{split}: {len(selected)} images")

print("Done!")
