# Architecture

## System Overview

CropGuard AI is a full-stack crop disease prediction system with four main layers:

```
┌─────────────────────────────────────────────────┐
│                 React Frontend                  │
│            (Vite + React Router)                │
├─────────────────────────────────────────────────┤
│               Express Backend                   │
│        (REST API + MongoDB + JWT Auth)           │
├─────────────────────────────────────────────────┤
│             Python AI Service                   │
│         (Flask + TensorFlow/Keras)              │
├─────────────────────────────────────────────────┤
│              ML Model Layer                     │
│       (Trained CNN Classification Model)        │
└─────────────────────────────────────────────────┘
```

## Data Flow

1. **User uploads** a crop leaf image via the React frontend.
2. **Frontend** sends the image to the Express backend (`POST /api/predict`).
3. **Backend** forwards the image to the Python AI service.
4. **AI Service** runs the image through the trained model and returns predictions.
5. **Backend** enriches the response with management recommendations from `disease_management.json` and stores the result in MongoDB.
6. **Frontend** displays the prediction, confidence score, and treatment recommendations.

## Key Design Decisions

- **Separate AI Service**: The Python prediction service runs independently so the TensorFlow model doesn't block the Node.js event loop.
- **JWT Authentication**: Stateless auth keeps the API horizontally scalable.
- **Framer Motion**: Used for page transitions and micro-animations to create a premium feel.
