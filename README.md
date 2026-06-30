# 🌿 Crop Disease Prediction System

An AI-powered Crop Disease Prediction System that helps farmers identify crop diseases from leaf images using Deep Learning. The application provides disease prediction, confidence score, treatment recommendations, weather information, and market prices through a user-friendly web interface.

---

## 🚀 Features

- 🌱 Detect crop diseases from leaf images
- 🤖 Deep Learning model using EfficientNet-B0
- 📊 Confidence score for predictions
- 💊 Treatment and prevention recommendations
- 🌦 Weather information
- 💰 Market price information
- 📜 Prediction history
- 🌍 Multi-language support
- 🔐 User authentication
- 📱 Responsive React frontend

---

## 🛠 Tech Stack

### Frontend
- React.js
- Vite
- Axios
- CSS

### Backend
- Node.js
- Express.js
- MongoDB
- Multer

### AI Service
- Python
- Flask
- PyTorch
- EfficientNet-B0
- Pillow
- TorchVision

---

## 📂 Project Structure

```text
CropDiseasePredictionApp-main/
│
├── frontend/          # React Frontend
├── backend/           # Express Backend
├── service/           # Flask Prediction API
├── ml/                # Deep Learning Model
├── acfg/              # Configuration Files
├── docs/              # Documentation
├── README.md
└── requirements.txt
```

---

## 🧠 Deep Learning Model

- Architecture: EfficientNet-B0
- Framework: PyTorch
- Input Size: 224 × 224
- Dataset: Multi-crop Disease Dataset
- Number of Classes: 42
- Test Accuracy: **85.92%**

---

## ⚙️ Installation

### Clone Repository

```bash
git clone https://github.com/purush777196/CropDiseasePrediction.git
cd CropDiseasePrediction
```

---

### Backend Setup

```bash
cd backend
npm install
npm run dev
```

---

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

---

### Python Service Setup

Create a virtual environment

```bash
python -m venv .venv
```

Activate

Windows

```bash
.venv\Scripts\activate
```

Linux/Mac

```bash
source .venv/bin/activate
```

Install dependencies

```bash
pip install -r requirements.txt
```

Run Flask API

```bash
python -m service.api
```

---

## Environment Variables

### Backend (.env)

```env
PORT=5000
MONGO_URI=YOUR_MONGODB_URI
JWT_SECRET=YOUR_SECRET
PYTHON_API_URL=http://127.0.0.1:5001
```

---

## Run Application

Start all services

### Terminal 1

```bash
cd backend
npm run dev
```

### Terminal 2

```bash
cd frontend
npm run dev
```

### Terminal 3

```bash
python -m service.api
```

---

## API Endpoints

### Disease Prediction

```
POST /api/predict
```

Upload a crop image to predict disease.

---

### Weather

```
GET /api/weather
```

---

### Market Prices

```
GET /api/market
```

---

### Prediction History

```
GET /api/history
```

---

## Screenshots

### Home Page

(Add screenshot here)

---

### Disease Prediction

(Add screenshot here)

---

### Weather Page

(Add screenshot here)

---

### Market Prices

(Add screenshot here)

---

## Future Enhancements

- Mobile Application
- Offline Prediction
- Voice Assistant
- Fertilizer Recommendation
- Pesticide Recommendation
- Disease Severity Detection
- IoT Sensor Integration
- Drone-based Crop Monitoring
- Cloud Deployment
- Real-time Alerts

---

## Project Workflow

```text
Leaf Image
     │
     ▼
React Frontend
     │
     ▼
Node.js Backend
     │
     ▼
Flask API
     │
     ▼
EfficientNet-B0 Model
     │
     ▼
Prediction Result
     │
     ▼
Treatment Recommendation
```

---

## Repository

GitHub Repository

https://github.com/purush777196/CropDiseasePrediction

---

## Author

**Purush**

B.Tech Artificial Intelligence & Data Science

Vasireddy Venkatadri Institute of Technology (VVIT)

GitHub:
https://github.com/purush777196

---

## License

This project is developed for educational and research purposes.
