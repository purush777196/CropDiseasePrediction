# Model Setup Guide

## ✅ Classification Model - READY

The classification model checkpoint has been automatically configured:
- **File**: `crop_disease_classification_model.h5`
- **Source**: Best checkpoint from training (VA=0.12)
- **Status**: ✓ Ready to use

## ⚠️ OOD Model - Optional

The Out-of-Distribution (OOD) model detects images that don't belong to any trained class.

### Current Status
- **File**: `crop_disease_ood_model.h5` - NOT PRESENT
- **Fallback**: Using fresh (untrained) model
- **OOD_THRESHOLD**: Set to 100.0 (effectively disabled)

### Why OOD is Currently Disabled
With `OOD_THRESHOLD=100.0`, all images are considered "in-distribution", so:
- The app works normally with classification only
- No "Unknown" predictions will occur
- Training the OOD model is **optional** for basic functionality

### To Enable OOD Detection (Optional)

**Step 1: Train the OOD Model**
```bash
python train_ood_quick.py --epochs 10
```
This will:
- Train an autoencoder on your dataset
- Save the checkpoint to `crop_disease_ood_model.h5`
- Take approximately 10-30 minutes depending on your hardware

**Step 2: Adjust OOD Threshold**
Edit `.env` file:
```env
OOD_THRESHOLD=0.034  # Lower = stricter (more "Unknown" predictions)
```

**Recommended Thresholds:**
- `0.034` - Balanced (recommended)
- `0.020` - Strict (more cautious)
- `100.0` - Disabled (accept all images)

### Quick Training Commands

**Fast training (5 epochs, ~5-10 minutes):**
```bash
python train_ood_quick.py --epochs 5
```

**Full training (25 epochs, ~30-60 minutes):**
```bash
python train_ood.py
```

## Verification

After setup, run the app:
```bash
python app.py
```

You should see:
- ✓ `Loaded classification model from ...` (no warnings)
- ⚠️ `Warning: Checkpoint not found at ...ood_model.h5` (if OOD not trained yet)

The app will work perfectly for classification even without the OOD model!
