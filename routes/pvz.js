const express = require("express");
const pvzController = require("../controllers/pvzController");

const router = express.Router();

// Получить все пункты выдачи (публичный маршрут)
router.get("/", pvzController.getAllPvz);

module.exports = router;