// Подключаем базу данных
const db = require("../db/db");

/**
 * Контроллер для получения списка всех пунктов выдачи (ПВЗ)
 * GET /api/pvz
 * @param {Object} req - объект запроса Express
 * @param {Object} res - объект ответа Express
 * @param {Function} next - функция передачи ошибки
 */
exports.getAllPvz = async (req, res, next) => {
  try {
    // Простой SQL запрос для получения всех ПВЗ, сортировка по городу и адресу
    const pvz = db
      .prepare("SELECT id, address, city FROM pvz ORDER BY city, address")
      .all();
    
    // Отправляем список ПВЗ
    res.status(200).json(pvz);
  } catch (err) {
    // Если ошибка - передаем в глобальный обработчик
    next(err);
  }
};