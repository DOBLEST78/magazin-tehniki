// Подключаем сервис для работы с клиентами и класс ошибок
const customerService = require("../services/customerService");
const AppError = require("../utils/AppError");

/**
 * Контроллер для получения списка всех клиентов
 * GET /api/customers?page=1&limit=10&email=...
 * @param {Object} req - объект запроса Express
 * @param {Object} res - объект ответа Express
 * @param {Function} next - функция передачи ошибки
 */
exports.getAllCustomers = async (req, res, next) => {
  try {
    // Получаем параметры из query строки
    const page = parseInt(req.query.page) || 1;           // номер страницы, по умолчанию 1
    const limit = Math.min(parseInt(req.query.limit) || 10, 20); // лимит, не больше 20
    const email = req.query.email ? req.query.email.trim() : null; // фильтр по email
    
    // Вызываем сервис для получения данных
    const customers = await customerService.getAll({
      page,
      limit,
      email
    });
    
    // Отправляем успешный ответ с кодом 200
    res.status(200).json(customers);
  } catch (err) {
    // Если ошибка - передаем ее в глобальный обработчик
    next(err);
  }
};

/**
 * Контроллер для получения клиента по ID
 * GET /api/customers/:id
 * @param {Object} req - объект запроса Express
 * @param {Object} res - объект ответа Express
 * @param {Function} next - функция передачи ошибки
 */
exports.getCustomerById = async (req, res, next) => {
  try {
    const { id } = req.params; // получаем ID из URL
    
    const customer = await customerService.getById(id);
    
    // Если клиент не найден - выбрасываем ошибку 404
    if (!customer) {
      throw new AppError("Клиент не найден", 404);
    }
    
    res.status(200).json(customer);
  } catch (err) {
    next(err);
  }
};

/**
 * Контроллер для создания нового клиента
 * POST /api/customers
 * @param {Object} req - объект запроса Express
 * @param {Object} res - объект ответа Express
 * @param {Function} next - функция передачи ошибки
 */
exports.createCustomer = async (req, res, next) => {
  try {
    // req.body содержит данные из тела запроса (после валидации)
    const newCustomer = await customerService.create(req.body);
    
    // 201 - Created, ресурс успешно создан
    res.status(201).json(newCustomer);
  } catch (err) {
    next(err);
  }
};

/**
 * Контроллер для обновления клиента
 * PUT /api/customers/:id
 * @param {Object} req - объект запроса Express
 * @param {Object} res - объект ответа Express
 * @param {Function} next - функция передачи ошибки
 */
exports.updateCustomer = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updated = await customerService.update(id, req.body);
    
    res.status(200).json(updated);
  } catch (err) {
    next(err);
  }
};

/**
 * Контроллер для удаления клиента
 * DELETE /api/customers/:id
 * @param {Object} req - объект запроса Express
 * @param {Object} res - объект ответа Express
 * @param {Function} next - функция передачи ошибки
 */
exports.deleteCustomer = async (req, res, next) => {
  try {
    const { id } = req.params;
    await customerService.delete(id);
    
    // 204 - No Content, успешное удаление без тела ответа
    res.status(204).send();
  } catch (err) {
    next(err);
  }
};