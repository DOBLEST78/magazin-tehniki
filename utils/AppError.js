// Класс для создания своих ошибок с дополнительной информацией
// Наследуется от встроенного класса Error
class AppError extends Error {
  /**
   * Создает новую операционную ошибку
   * @param {string} message - Текст ошибки
   * @param {number} statusCode - HTTP код статуса (404, 400, 500 и т.д.)
   */
  constructor(message, statusCode) {
    // Вызываем конструктор родительского класса
    super(message);
    
    // HTTP код ответа
    this.statusCode = statusCode;
    
    // Статус: 'fail' для 4xx (ошибки клиента), 'error' для 5xx (ошибки сервера)
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    
    // Флаг, что это ожидаемая ошибка, которую мы сами создали
    this.isOperational = true;
    
    // Сохраняем стек вызовов для отладки
    Error.captureStackTrace(this, this.constructor);
  }
}

// Экспортируем класс для использования в других файлах
module.exports = AppError;