"""
Remove all classes except the 4 Cashew ones from the dataset directories
"""
import shutil
from pathlib import Path

dataset_base = Path("ml/input/PlantDiseaseClassificationDataset")
keep_classes = ["Cashew anthracnose", "Cashew gumosis", "Cashew healthy", "Cashew leaf miner"]

for split in ["train", "valid", "test"]:
    split_dir = dataset_base / split
    if not split_dir.exists():
        continue
    
    for class_dir in split_dir.iterdir():
        if class_dir.is_dir() and class_dir.name not in keep_classes:
            print(f"Removing {split}/{class_dir.name}")
            shutil.rmtree(class_dir)

print("Cleanup complete!")
