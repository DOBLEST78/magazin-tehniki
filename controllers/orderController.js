// Подключаем сервис для работы с заказами и класс ошибок
const orderService = require('../services/orderService');
const AppError = require('../utils/AppError');

/**
 * Контроллер для получения списка всех заказов
 * GET /api/orders?page=1&limit=10&status=new&pvzId=1
 * @param {Object} req - объект запроса Express
 * @param {Object} res - объект ответа Express
 * @param {Function} next - функция передачи ошибки
 */
exports.getAllOrders = async (req, res, next) => {
  try {
    // Получаем параметры из query строки
    const page = parseInt(req.query.page) || 1;                    // номер страницы
    const limit = Math.min(parseInt(req.query.limit) || 10, 20);   // лимит, не больше 20
    const status = req.query.status || null;                       // фильтр по статусу
    const pvzId = req.query.pvzId ? parseInt(req.query.pvzId) : null; // фильтр по ПВЗ
    
    // Вызываем сервис для получения данных
    const orders = await orderService.getAll({ page, limit, status, pvzId });
    
    res.status(200).json(orders);
  } catch (err) {
    next(err);
  }
};

/**
 * Контроллер для получения заказа по ID
 * GET /api/orders/:id
 * @param {Object} req - объект запроса Express
 * @param {Object} res - объект ответа Express
 * @param {Function} next - функция передачи ошибки
 */
exports.getOrderById = async (req, res, next) => {
  try {
    const { id } = req.params; // получаем ID из URL
    
    const order = await orderService.getById(id);
    
    // Если заказ не найден - ошибка 404
    if (!order) throw new AppError("Заказ не найден", 404);
    
    res.status(200).json(order);
  } catch (err) {
    next(err);
  }
};

/**
 * Контроллер для создания нового заказа
 * POST /api/orders
 * @param {Object} req - объект запроса Express
 * @param {Object} res - объект ответа Express
 * @param {Function} next - функция передачи ошибки
 */
exports.createOrder = async (req, res, next) => {
  try {
    // req.body содержит данные заказа (после валидации)
    const order = await orderService.create(req.body);
    
    // 201 - Created
    res.status(201).json(order);
  } catch (err) {
    next(err);
  }
};

/**
 * Контроллер для обновления заказа
 * PUT /api/orders/:id
 * @param {Object} req - объект запроса Express
 * @param {Object} res - объект ответа Express
 * @param {Function} next - функция передачи ошибки
 */
exports.updateOrder = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updated = await orderService.update(id, req.body);
    
    res.status(200).json(updated);
  } catch (err) {
    next(err);
  }
};

/**
 * Контроллер для удаления заказа
 * DELETE /api/orders/:id
 * @param {Object} req - объект запроса Express
 * @param {Object} res - объект ответа Express
 * @param {Function} next - функция передачи ошибки
 */
exports.deleteOrder = async (req, res, next) => {
  try {
    const { id } = req.params;
    await orderService.delete(id);
    
    res.status(204).send();
  } catch (err) {
    next(err);
  }
};

/**
 * Контроллер для получения статистики по заказам
 * GET /api/stats
 * @param {Object} req - объект запроса Express
 * @param {Object} res - объект ответа Express
 * @param {Function} next - функция передачи ошибки
 */
exports.getStats = async (req, res, next) => {
  try {
    const stats = await orderService.getStats();
    res.status(200).json(stats);
  } catch (err) {
    next(err);
  }
};