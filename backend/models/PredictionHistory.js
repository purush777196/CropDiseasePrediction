const mongoose = require("mongoose");

const predictionHistorySchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    imagePath: { type: String, required: true },
    disease: { type: String, required: true },
    confidence: { type: Number, required: true },
    details: { type: mongoose.Schema.Types.Mixed },
  },
  { timestamps: true, collection: "predictions" }
);

module.exports = mongoose.model("PredictionHistory", predictionHistorySchema);
