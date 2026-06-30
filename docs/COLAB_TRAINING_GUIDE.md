# 🚀 Google Colab Training Guide

Train your crop disease models using Google Colab's free GPU!

## 📋 Quick Start

### 1. Prepare Your Project
Zip your entire `CropDiseasePredictionApp-main` folder:
- **Windows**: Right-click folder → Send to → Compressed (zipped) folder
- **Make sure it includes**: `CropDiseasePrediction/` or `ml/input/` dataset

### 2. Upload to Google Colab
1. **Open the notebook**: [train_models_colab.ipynb](train_models_colab.ipynb)
2. **Upload to Colab**: 
   - Go to https://colab.research.google.com/
   - File → Upload notebook → Choose `train_models_colab.ipynb`
3. **Enable GPU**: 
   - Runtime → Change runtime type → Hardware accelerator → **GPU (T4)**
   - Click Save

### 3. Run All Cells
- Click **Runtime → Run all** (or press Ctrl+F9)
- Upload your ZIP file when prompted
- Wait for training to complete (~20-40 minutes)

### 4. Download Trained Models
The notebook will automatically download:
- ✅ `crop_disease_classification_model.h5` (~24-25 MB)
- ✅ `crop_disease_ood_model.h5` (~24-25 MB)

### 5. Use Locally
1. Copy both `.h5` files to your local `CropDiseasePredictionApp-main/` folder
2. Update `.env`:
   ```env
   OOD_THRESHOLD=0.034  # Enable OOD detection
   GEMINI_API_KEY=your_actual_api_key_here
   ```
3. Run the app:
   ```bash
   python app.py
   ```

## 📊 Training Options

### Fast Training (Testing)
```python
!python ml/train_classifier.py --minimal --epochs 3
```
- **Time**: ~5 minutes
- **Use case**: Quick testing
- **Accuracy**: Lower

### Standard Training (Recommended)
```python
!python ml/train_classifier.py --epochs 25
```
- **Time**: ~20-30 minutes
- **Use case**: Production
- **Accuracy**: Good

### Extended Training (Best Quality)
```python
!python ml/train_classifier.py --epochs 50
```
- **Time**: ~40-60 minutes
- **Use case**: Maximum accuracy
- **Accuracy**: Best

## 🎯 Alternative: Google Drive

If your dataset is large, use Google Drive instead:

1. **Upload project folder to Google Drive**
2. **In Colab notebook**, uncomment and run:
   ```python
   from google.colab import drive
   drive.mount('/content/drive')
   %cd /content/drive/MyDrive/CropDiseasePredictionApp-main
   ```
3. **Continue with training cells**

## ⚠️ Troubleshooting

### "No GPU detected"
- Runtime → Change runtime type → GPU → Save
- Re-run cells

### "Dataset not found"
- Make sure your ZIP includes `CropDiseasePrediction/` folder OR
- Run `!python ml/setup_dataset.py` in a Colab cell

### "Out of memory"
- Reduce batch size: `!python ml/train_classifier.py --epochs 25 --batch-size 8`
- Use smaller dataset: `!python ml/train_classifier.py --minimal`

### "Session timeout"
- Colab disconnects after ~12 hours
- Your trained models are saved in `lightning_logs/`
- Re-run the copy checkpoint cells to recover

## 📁 What Gets Downloaded

After training, you'll download:

| File | Size | Required | Purpose |
|------|------|----------|---------|
| `crop_disease_classification_model.h5` | ~24 MB | ✅ Yes | Main disease classifier |
| `crop_disease_ood_model.h5` | ~24 MB | ⚠️ Optional | Detects unknown images |

## 💡 Tips

1. **Free GPU time is limited** - Colab disconnects after inactivity
2. **Use T4 GPU** - It's free and sufficient for this project
3. **Train OOD model** - It helps reject bad/irrelevant images
4. **Save checkpoints** - Models are saved in `lightning_logs/version_*/checkpoints/`
5. **Monitor training** - Watch the progress bars for validation loss

## 🔗 Resources

- **Google Colab**: https://colab.research.google.com/
- **Colab FAQ**: https://research.google.com/colaboratory/faq.html
- **GPU Limits**: Free tier gets ~12 hours/day of GPU time

## 🎉 Success!

Once you see:
```
✅ crop_disease_classification_model.h5
   Size: 24.47 MB

✅ crop_disease_ood_model.h5
   Size: 24.47 MB
```

You're ready to download and use them locally!

---

**Happy Training! 🌾🤖**
