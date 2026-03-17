// Подключаем конфигурацию и класс ошибок
const config = require('../config');
const AppError = require('./AppError');

/**
 * Middleware для базовой аутентификации (Basic Auth)
 * Проверяет наличие заголовка Authorization и правильность логина/пароля
 * @param {Object} req - объект запроса Express
 * @param {Object} res - объект ответа Express
 * @param {Function} next - функция передачи управления следующему middleware
 */
const authMiddleware = (req, res, next) => {
  // Получаем заголовок Authorization из запроса
  const authHeader = req.headers.authorization;
  
  // Проверяем, есть ли заголовок и начинается ли он с 'Basic '
  if (!authHeader || !authHeader.startsWith('Basic ')) {
    // Если нет - возвращаем ошибку 401 (Не авторизован)
    return next(new AppError('Не авторизованы. Требуется Basic Auth', 401));
  }
  
  // Извлекаем закодированную часть после 'Basic '
  const base64Credentials = authHeader.split(' ')[1];
  
  // Декодируем из Base64 в обычную строку
  // Buffer используется для работы с бинарными данными
  const credentials = Buffer.from(base64Credentials, 'base64').toString('ascii');
  
  // Разделяем строку на логин и пароль (формат: "логин:пароль")
  const [username, password] = credentials.split(':');
  
  // Сравниваем с данными из конфигурации
  if (username === config.admin.username && password === config.admin.password) {
    // Если все правильно - пропускаем дальше
    return next();
  }
  
  // Если данные не совпадают - ошибка
  return next(new AppError('Неверное имя пользователя или пароль', 401));
};

// Экспортируем middleware для использования в маршрутах
module.exports = authMiddleware;
