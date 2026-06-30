const express = require("express");
const { predictDisease } = require("../controllers/predictController");
const upload = require("../middleware/uploadMiddleware");
const { optionalAuth } = require("../middleware/auth");

const router = express.Router();

router.post("/", optionalAuth, upload.single("image"), predictDisease);

module.exports = router;