# Installation Guide

## Prerequisites

- **Node.js** v18+ and npm
- **Python** 3.9+
- **MongoDB** (local or Atlas)
- **Git**

## 1. Clone the Repository

```bash
git clone <repo-url>
cd CropDiseasePredictionApp-main
```

## 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev          # starts on http://localhost:5173
```

## 3. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in `backend/`:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/cropguard
JWT_SECRET=your_secret_key
AI_SERVICE_URL=http://localhost:8000
```

```bash
npm run dev          # starts on http://localhost:5000
```

## 4. Python AI Service

```bash
cd service
pip install -r ../ml/requirements.txt
python api.py        # starts on http://localhost:8000
```

## 5. ML Model

Ensure the trained model file exists at:

```
ml/Models/crop_disease_classification_model.h5
```

If not, follow `docs/COLAB_TRAINING_GUIDE.md` to train the model.

## Verify

- Frontend: http://localhost:5173
- Backend: http://localhost:5000 (should show "🌿 CropGuard AI Backend is Running...")
- AI Service: http://localhost:8000
