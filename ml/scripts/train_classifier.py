import argparse
import sys
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parents[1]
if str(ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(ROOT_DIR))

from lightning import Trainer, seed_everything
from lightning.pytorch.callbacks import ModelCheckpoint, TQDMProgressBar, EarlyStopping

from acfg.modelconfig import ModelConfig
from ml.app.data import ImageDataModule
from ml.app.lm import ClassificationModule
from ml.app.models.classification import DiseaseClassificationModel


def count_classes(train_path):
    """Count the number of classes in the training directory"""
    train_dir = Path(train_path)
    if train_dir.exists():
        class_dirs = [d for d in train_dir.iterdir() if d.is_dir()]
        return len(class_dirs)
    return ModelConfig.NUM_OUTPUT_CLASSES


def main(minimal=False, num_epochs=25, resume=False):
    # Update config for minimal training if needed
    if minimal:
        ModelConfig.BATCH_SIZE = 4
        ModelConfig.NUM_WORKERS = 0
        num_epochs = 3  # Quick training
    
    # Count actual classes
    num_classes = count_classes(ModelConfig.TRAIN_DATA_PATH)
    print(f"Found {num_classes} classes in training data")
    ModelConfig.NUM_OUTPUT_CLASSES = num_classes
    
    ckpt_callback = ModelCheckpoint(
        filename="classification" + "_{epoch:02d}_{VA:.2f}",
        save_top_k=1,
        save_last=True,  # Always save 'last.ckpt' for resume support
        mode="min",
        monitor=ModelConfig.VAL_LOSS,
    )

    tqdm_callback = TQDMProgressBar(refresh_rate=10)

    early_stop_callback = EarlyStopping(
        monitor=ModelConfig.VAL_LOSS,  # Monitor validation loss
        patience=2,                     # Stop if no improvement for 2 epochs
        mode="min",                     # Lower val loss = better
        verbose=True,
    )

    model = DiseaseClassificationModel(ModelConfig.PRETRAINED_MODEL_NAME)

    datamodule = ImageDataModule(
        train_path=str(ModelConfig.TRAIN_DATA_PATH),
        val_path=str(ModelConfig.VAL_DATA_PATH),
        test_path=str(ModelConfig.TEST_DATA_PATH),
        batch_size=ModelConfig.BATCH_SIZE,
        img_size=ModelConfig.IMG_SIZE,
        num_workers=ModelConfig.NUM_WORKERS,
    )

    l_module = ClassificationModule(
        model=model,
        num_classes=ModelConfig.NUM_OUTPUT_CLASSES,
    )

    seed_everything(42)
    trainer = Trainer(
        max_epochs=num_epochs,
        callbacks=[ckpt_callback, tqdm_callback, early_stop_callback],
        num_sanity_val_steps=2,
    )

    # Resume from last checkpoint if --resume flag is set
    ckpt_path = "last" if resume else None
    trainer.fit(
        model=l_module,
        datamodule=datamodule,
        ckpt_path=ckpt_path,
    )


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Train disease classifier")
    parser.add_argument("--minimal", action="store_true", help="Train on minimal dataset (4 classes, 10 images each)")
    parser.add_argument("--epochs", type=int, default=25, help="Number of epochs to train")
    parser.add_argument("--resume", action="store_true", help="Resume training from last checkpoint")
    args = parser.parse_args()
    
    main(minimal=args.minimal, num_epochs=args.epochs, resume=args.resume)
