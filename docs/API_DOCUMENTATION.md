# API Documentation

## Base URL

```
http://localhost:5000/api
```

---

## Prediction

### `POST /predict`

Upload a crop leaf image for disease prediction.

**Headers:** `Content-Type: multipart/form-data`

| Field | Type | Description |
|-------|------|-------------|
| `image` | File | Leaf image (JPEG/PNG) |

**Response:**
```json
{
  "disease": "Tomato___Late_blight",
  "confidence": 0.95,
  "details": { ... }
}
```

---

## Authentication

### `POST /auth/register`

| Field | Type |
|-------|------|
| `name` | String |
| `email` | String |
| `password` | String |

### `POST /auth/login`

| Field | Type |
|-------|------|
| `email` | String |
| `password` | String |

**Response:** `{ token, user }`

---

## Weather

### `GET /weather?location=<location>`

Returns weather data for the given location.

---

## Market

### `GET /market?crop=<crop>`

Returns market price data. `crop` parameter is optional.

---

## History

### `GET /history`

Returns the authenticated user's prediction history.

**Headers:** `Authorization: Bearer <token>`

### `DELETE /history/:id`

Deletes a specific history entry.

**Headers:** `Authorization: Bearer <token>`
