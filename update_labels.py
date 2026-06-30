import json
import os
from torchvision.datasets import ImageFolder
from acfg.modelconfig import ModelConfig

# Point to the local training dataset
train_dir = ModelConfig.TRAIN_DATA_PATH

if os.path.exists(train_dir):
    train_dataset = ImageFolder(train_dir)
    classes = train_dataset.classes
    
    print("Classes:", len(classes))
    print(classes)
    
    # Save the labels to labels.json
    labels_path = ModelConfig.BASE_DIR / "ml" / "Models" / "labels.json"
    with open(labels_path, "w") as f:
        json.dump(classes, f, indent=4)
        
    print(f"Successfully saved {len(classes)} classes to {labels_path}")
else:
    print(f"Training directory not found at {train_dir}")
