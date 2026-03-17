// Подключаем базу данных и класс ошибок
const db = require("../db/db");
const AppError = require("../utils/AppError");

/**
 * Получить всех клиентов с пагинацией и фильтрацией
 * @param {Object} options - параметры запроса
 * @param {number} options.page - номер страницы
 * @param {number} options.limit - количество записей на странице
 * @param {string|null} options.email - фильтр по email
 * @returns {Array} массив клиентов
 */
exports.getAll = ({ page = 1, limit = 10, email = null }) => {
  // Вычисляем смещение для пагинации
  // Например: страница 2 с лимитом 10 => пропускаем первые 10 записей
  const offset = (page - 1) * limit;
  
  // Базовый SQL запрос
  let query = `
    SELECT id, name, email, phone, registeredAt
    FROM customers
  `;
  
  const params = [];
  
  // Если передан email - добавляем фильтр
  if (email) {
    query += ` WHERE email = ?`;
    params.push(email.trim()); // Убираем пробелы
  }
  
  // Добавляем сортировку и пагинацию
  query += ` ORDER BY registeredAt DESC LIMIT ? OFFSET ?`;
  params.push(limit, offset);
  
  // Подготавливаем и выполняем запрос
  const stmt = db.prepare(query);
  return stmt.all(...params);
};

/**
 * Получить клиента по ID
 * @param {number|string} id - ID клиента
 * @returns {Object|null} объект клиента или null если не найден
 */
exports.getById = (id) => {
  const stmt = db.prepare(`
    SELECT id, name, email, phone, registeredAt
    FROM customers
    WHERE id = ?
  `);
  return stmt.get(id);
};

/**
 * Создать нового клиента
 * @param {Object} data - данные клиента
 * @param {string} data.name - имя
 * @param {string} data.email - email
 * @param {string} data.phone - телефон
 * @returns {Object} созданный клиент
 * @throws {AppError} если email уже существует
 */
exports.create = (data) => {
  const { name, email, phone } = data;
  
  // Проверяем, нет ли уже клиента с таким email
  const existing = db
    .prepare("SELECT id FROM customers WHERE email = ?")
    .get(email);
  
  if (existing) {
    throw new AppError("Клиент с таким email уже существует", 400);
  }
  
  // Вставляем нового клиента
  const insertStmt = db.prepare(
    "INSERT INTO customers (name, email, phone) VALUES (?, ?, ?)"
  );
  const info = insertStmt.run(name, email, phone);
  
  // Получаем и возвращаем созданного клиента
  const newCustomer = db
    .prepare(`
      SELECT id, name, email, phone, registeredAt
      FROM customers
      WHERE id = ?
    `)
    .get(info.lastInsertRowid); // lastInsertRowid - ID последней вставленной записи
  
  return newCustomer;
};

/**
 * Обновить данные клиента
 * @param {number} id - ID клиента
 * @param {Object} data - данные для обновления
 * @returns {Object} обновленный клиент
 * @throws {AppError} если клиент не найден или email занят
 */
exports.update = (id, data) => {
  const { name, email, phone } = data;
  
  const updates = []; // части запроса SET
  const params = [];  // параметры для запроса
  
  // Динамически формируем запрос в зависимости от переданных полей
  if (name) {
    updates.push("name = ?");
    params.push(name);
  }
  
  if (email) {
    // Проверяем, что новый email не занят другим клиентом
    const existing = db
      .prepare("SELECT id FROM customers WHERE email = ? AND id != ?")
      .get(email, id);
    
    if (existing) {
      throw new AppError("Клиент с таким email уже существует", 400);
    }
    
    updates.push("email = ?");
    params.push(email);
  }
  
  if (phone) {
    updates.push("phone = ?");
    params.push(phone);
  }
  
  // Если ничего не передали для обновления - ошибка
  if (!updates.length) {
    throw new AppError("Не указаны поля для обновления", 400);
  }
  
  // Добавляем ID в параметры
  params.push(id);
  
  // Формируем и выполняем UPDATE запрос
  const stmt = db.prepare(`
    UPDATE customers
    SET ${updates.join(", ")}
    WHERE id = ?
  `);
  
  const info = stmt.run(...params);
  
  // Если ничего не обновилось - клиент не найден
  if (info.changes === 0) {
    throw new AppError("Клиент не найден", 404);
  }
  
  // Возвращаем обновленного клиента
  return exports.getById(id);
};

/**
 * Удалить клиента
 * @param {number} id - ID клиента
 * @throws {AppError} если клиент не найден или есть заказы
 */
exports.delete = (id) => {
  // Проверяем, существует ли клиент
  const customer = db.prepare("SELECT id FROM customers WHERE id = ?").get(id);
  if (!customer) {
    throw new AppError("Клиент не найден", 404);
  }
  
  // Проверяем, есть ли у клиента заказы
  const orders = db.prepare("SELECT id FROM orders WHERE customerId = ?").get(id);
  if (orders) {
    throw new AppError("Нельзя удалить клиента с активными заказами", 409);
  }
  
  // Удаляем клиента
  db.prepare("DELETE FROM customers WHERE id = ?").run(id);
};