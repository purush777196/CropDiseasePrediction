const PredictionHistory = require("../models/PredictionHistory");

// @desc   Get prediction history for a user
// @route  GET /api/history
exports.getHistory = async (req, res) => {
  try {
    const history = await PredictionHistory.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.json(history);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// @desc   Delete a history entry
// @route  DELETE /api/history/:id
exports.deleteHistory = async (req, res) => {
  try {
    await PredictionHistory.findByIdAndDelete(req.params.id);
    res.json({ message: "History entry deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
