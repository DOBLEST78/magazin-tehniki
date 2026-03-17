// Подключаем функции валидации из express-validator
const { body } = require('express-validator');
// Подключаем конфигурацию (там есть настройки длины имени и регулярка для телефона)
const config = require('../config');

/**
 * Правила валидации для создания нового клиента
 * Все поля обязательны
 */
exports.createCustomer = [
  // Валидация имени
  body('name')
    .isString().withMessage('Имя должно быть строкой')
    .isLength({ min: config.minNameLength, max: config.maxNameLength })
    .withMessage(`Имя должно быть от ${config.minNameLength} до ${config.maxNameLength} символов`)
    .trim(), // Убираем пробелы в начале и конце
  
  // Валидация email
  body('email')
    .isEmail().withMessage('Некорректный email')
    .normalizeEmail() // Приводим email к стандартному виду
    .toLowerCase(), // Переводим в нижний регистр
  
  // Валидация телефона по регулярному выражению из конфига
  body('phone')
    .matches(config.phoneRegex).withMessage('Телефон должен быть в формате +7(XXX)XXX-XX-XX')
];

/**
 * Правила валидации для обновления клиента
 * Все поля опциональны (можно обновить только часть)
 */
exports.updateCustomer = [
  // Валидация имени (опционально)
  body('name')
    .optional() // Поле может отсутствовать
    .isString().withMessage('Имя должно быть строкой')
    .isLength({ min: config.minNameLength, max: config.maxNameLength })
    .withMessage(`Имя должно быть от ${config.minNameLength} до ${config.maxNameLength} символов`)
    .trim(),
  
  // Валидация email (опционально)
  body('email')
    .optional()
    .isEmail().withMessage('Некорректный email')
    .normalizeEmail()
    .toLowerCase(),
  
  // Валидация телефона (опционально)
  body('phone')
    .optional()
    .matches(config.phoneRegex).withMessage('Телефон должен быть в формате +7(XXX)XXX-XX-XX')
];