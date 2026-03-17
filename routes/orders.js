const express = require("express");
const orderController = require("../controllers/orderController");
const auth = require("../utils/auth");
const { createOrder, updateOrder, getAllOrdersQuery } = require("../validators/order");

const router = express.Router();

// Публичные маршруты
router.get("/", getAllOrdersQuery, orderController.getAllOrders);
router.get("/:id", orderController.getOrderById);

// Защищенные маршруты (только для админа)
router.post("/", auth, createOrder, orderController.createOrder);
router.put("/:id", auth, updateOrder, orderController.updateOrder);
router.delete("/:id", auth, orderController.deleteOrder);

module.exports = router;