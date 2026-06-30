const axios = require("axios");
const FormData = require("form-data");
const fs = require("fs");
const PredictionHistory = require("../models/PredictionHistory");

const PYTHON_API_URL = process.env.PYTHON_API_URL || "http://127.0.0.1:8000";

const predictDisease = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({
      error: "No image provided",
    });
  }

  try {
    const formData = new FormData();
    formData.append("image", fs.createReadStream(req.file.path), {
      filename: req.file.originalname,
      contentType: req.file.mimetype,
    });
    formData.append("lang", req.body.lang || "en");

    const response = await axios.post(`${PYTHON_API_URL}/predict`, formData, {
      headers: {
        ...formData.getHeaders(),
      },
      maxBodyLength: Infinity,
      maxContentLength: Infinity,
    });

    const result = response.data;

    if (req.user) {
      await PredictionHistory.create({
        user: req.user.id,
        imagePath: `/uploads/${req.file.filename}`, // Save the relative path
        disease: result.disease,
        confidence: result.confidence,
        details: result,
      });
    }

    return res.status(response.status).json(result);
  } catch (error) {
    const status = error.response?.status || 500;
    const message = error.response?.data?.detail || error.response?.data?.error || error.message;

    return res.status(status).json({
      error: "Prediction request failed",
      detail: message,
    });
  }
};

module.exports = {
  predictDisease,
};