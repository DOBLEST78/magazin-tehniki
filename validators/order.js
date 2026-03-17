// Подключаем функции валидации из express-validator
const { body, param, query } = require('express-validator');
const config = require('../config');

/**
 * Правила валидации для создания нового заказа
 * Проверяет все поля заказа включая товары
 */
exports.createOrder = [
  // ID клиента должен быть положительным числом
  body('customerId')
    .isInt({ min: 1 }).withMessage('ID клиента должен быть положительным числом'),
  
  // ID ПВЗ должен быть положительным числом
  body('pvzId')
    .isInt({ min: 1 }).withMessage('ID ПВЗ должен быть положительным числом'),
  
  // Статус должен быть из списка допустимых статусов
  body('status')
    .isIn(config.orderStatuses).withMessage(`Статус должен быть одним из: ${config.orderStatuses.join(', ')}`),
  
  // Товары должны быть массивом, минимум 1 товар
  body('items')
    .isArray({ min: 1 }).withMessage('Заказ должен содержать хотя бы один товар'),
  
  // Валидация каждого товара в массиве
  body('items.*.productName')
    .isString().withMessage('Название товара должно быть строкой')
    .notEmpty().withMessage('Название товара не может быть пустым')
    .trim(),
  
  body('items.*.quantity')
    .isInt({ min: 1 }).withMessage('Количество должно быть положительным числом'),
  
  body('items.*.price')
    .isFloat({ min: 0 }).withMessage('Цена должна быть неотрицательным числом')
];

/**
 * Правила валидации для обновления заказа
 * Можно обновить только статус и/или ПВЗ
 */
exports.updateOrder = [
  // ID заказа в URL должен быть числом
  param('id').isInt({ min: 1 }).withMessage('ID заказа должен быть положительным числом'),
  
  // Статус (опционально)
  body('status')
    .optional()
    .isIn(config.orderStatuses).withMessage(`Статус должен быть одним из: ${config.orderStatuses.join(', ')}`),
  
  // ПВЗ (опционально)
  body('pvzId')
    .optional()
    .isInt({ min: 1 }).withMessage('ID ПВЗ должен быть положительным числом')
];

/**
 * Правила валидации для параметров запроса при получении списка заказов
 * Проверяет query параметры: page, limit, status, pvzId
 */
exports.getAllOrdersQuery = [
  // Номер страницы (опционально)
  query('page')
    .optional()
    .isInt({ min: 1 }).withMessage('Страница должна быть положительным числом')
    .toInt(), // Преобразуем в число
  
  // Лимит записей на странице (опционально, не больше maxLimit)
  query('limit')
    .optional()
    .isInt({ min: 1, max: config.maxLimit }).withMessage(`Лимит должен быть от 1 до ${config.maxLimit}`)
    .toInt(),
  
  // Фильтр по статусу (опционально)
  query('status')
    .optional()
    .isIn(config.orderStatuses).withMessage(`Статус должен быть одним из: ${config.orderStatuses.join(', ')}`),
  
  // Фильтр по ПВЗ (опционально)
  query('pvzId')
    .optional()
    .isInt({ min: 1 }).withMessage('ID ПВЗ должен быть положительным числом')
    .toInt()
];