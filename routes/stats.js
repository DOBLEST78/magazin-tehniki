const express = require("express");
const statsController = require("../controllers/statsController");
const auth = require("../utils/auth");

const router = express.Router();

// Статистика доступна только админу
router.get("/", auth, statsController.getStats);

module.exports = router;