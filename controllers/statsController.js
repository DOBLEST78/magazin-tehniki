// Подключаем сервис заказов (там уже есть функция getStats)
const orderService = require('../services/orderService');

/**
 * Контроллер для получения статистики по заказам
 * GET /api/stats
 * @param {Object} req - объект запроса Express
 * @param {Object} res - объект ответа Express
 * @param {Function} next - функция передачи ошибки
 */
exports.getStats = async (req, res, next) => {
  try {
    // Вызываем метод сервиса, который собирает всю статистику
    const stats = await orderService.getStats();
    
    // Отправляем статистику клиенту
    res.status(200).json(stats);
  } catch (err) {
    // В случае ошибки передаем её в глобальный обработчик
    next(err);
  }
};