const express = require("express");
const customerController = require("../controllers/customerController");
const auth = require("../utils/auth");
const { createCustomer, updateCustomer } = require("../validators/customer");

const router = express.Router();

// Публичные маршруты (не требуют аутентификации)
router.get("/", customerController.getAllCustomers);
router.get("/:id", customerController.getCustomerById);

// Защищенные маршруты (только для админа)
router.post("/", auth, createCustomer, customerController.createCustomer);
router.put("/:id", auth, updateCustomer, customerController.updateCustomer);
router.delete("/:id", auth, customerController.deleteCustomer);

module.exports = router;