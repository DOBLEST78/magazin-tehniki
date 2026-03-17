// Подключаем базу данных и класс ошибок
const db = require("../db/db");
const AppError = require("../utils/AppError");

/**
 * Получить все заказы с пагинацией и фильтрацией
 * @param {Object} options - параметры запроса
 * @param {number} options.page - номер страницы
 * @param {number} options.limit - количество записей
 * @param {string|null} options.status - фильтр по статусу
 * @param {number|null} options.pvzId - фильтр по ПВЗ
 * @returns {Array} массив заказов с товарами
 */
exports.getAll = ({ page = 1, limit = 10, status = null, pvzId = null }) => {
  // Вычисляем смещение для пагинации
  const offset = (page - 1) * limit;
  
  // Базовый запрос с JOIN таблиц customers и pvz
  let query = `
    SELECT o.*, c.name AS customerName, p.address AS pvzAddress, p.city AS pvzCity
    FROM orders o
    JOIN customers c ON o.customerId = c.id
    JOIN pvz p ON o.pvzId = p.id
  `;
  
  const where = [];
  const params = [];
  
  // Добавляем фильтры если они есть
  if (status) {
    where.push("o.status = ?");
    params.push(status);
  }
  
  if (pvzId) {
    where.push("o.pvzId = ?");
    params.push(pvzId);
  }
  
  // Если есть условия WHERE - добавляем их
  if (where.length) {
    query += " WHERE " + where.join(" AND ");
  }
  
  // Добавляем сортировку и пагинацию
  query += " ORDER BY o.createdAt DESC LIMIT ? OFFSET ?";
  params.push(limit, offset);
  
  // Получаем заказы
  const orders = db.prepare(query).all(...params);
  
  // Для каждого заказа получаем список товаров
  for (const order of orders) {
    const items = db
      .prepare(`
        SELECT productName, quantity, price
        FROM order_items
        WHERE orderId = ?
      `)
      .all(order.id);
    
    order.items = items; // Добавляем товары в объект заказа
  }
  
  return orders;
};

/**
 * Получить заказ по ID
 * @param {number} id - ID заказа
 * @returns {Object|null} заказ с товарами или null
 */
exports.getById = (id) => {
  // Получаем заказ с информацией о клиенте и ПВЗ
  const order = db
    .prepare(`
      SELECT o.*, c.name AS customerName, p.address AS pvzAddress, p.city AS pvzCity
      FROM orders o
      JOIN customers c ON o.customerId = c.id
      JOIN pvz p ON o.pvzId = p.id
      WHERE o.id = ?
    `)
    .get(id);
  
  if (!order) return null;
  
  // Получаем товары заказа
  const items = db
    .prepare(`
      SELECT productName, quantity, price
      FROM order_items
      WHERE orderId = ?
    `)
    .all(id);
  
  // Возвращаем заказ с товарами
  return { ...order, items };
};

/**
 * Создать новый заказ
 * @param {Object} data - данные заказа
 * @returns {Object} созданный заказ
 * @throws {AppError} если клиент или ПВЗ не найдены
 */
exports.create = (data) => {
  const { customerId, pvzId, status, items } = data;
  
  // Проверяем существование клиента
  const customer = db.prepare("SELECT id FROM customers WHERE id = ?").get(customerId);
  if (!customer) {
    throw new AppError("Клиент не найден", 404);
  }
  
  // Проверяем существование ПВЗ
  const pvz = db.prepare("SELECT id FROM pvz WHERE id = ?").get(pvzId);
  if (!pvz) {
    throw new AppError("ПВЗ не найден", 404);
  }
  
  // Вычисляем общую стоимость заказа (цена * количество)
  const totalPrice = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  
  // Подготавливаем запросы для транзакции
  const insertOrder = db.prepare(`
    INSERT INTO orders (customerId, totalPrice, status, pvzId)
    VALUES (?, ?, ?, ?)
  `);
  
  const insertItem = db.prepare(`
    INSERT INTO order_items (orderId, productName, quantity, price)
    VALUES (?, ?, ?, ?)
  `);
  
  // Транзакция - чтобы все операции выполнились вместе или ни одна
  const transaction = db.transaction((orderData) => {
    // 1. Создаем заказ
    const orderInfo = insertOrder.run(
      orderData.customerId,
      orderData.totalPrice,
      orderData.status,
      orderData.pvzId
    );
    
    // 2. Добавляем все товары
    for (const item of orderData.items) {
      insertItem.run(
        orderInfo.lastInsertRowid,
        item.productName,
        item.quantity,
        item.price
      );
    }
    
    return orderInfo.lastInsertRowid;
  });
  
  // Выполняем транзакцию
  const newOrderId = transaction({ customerId, totalPrice, status, pvzId, items });
  
  // Возвращаем созданный заказ
  return exports.getById(newOrderId);
};

/**
 * Обновить заказ (статус и/или ПВЗ)
 * @param {number} id - ID заказа
 * @param {Object} data - данные для обновления
 * @returns {Object} обновленный заказ
 * @throws {AppError} если заказ или ПВЗ не найдены
 */
exports.update = (id, data) => {
  const { status, pvzId } = data;
  
  const updates = [];
  const params = [];
  
  if (status) {
    updates.push("status = ?");
    params.push(status);
  }
  
  if (pvzId) {
    // Проверяем существование нового ПВЗ
    const pvz = db.prepare("SELECT id FROM pvz WHERE id = ?").get(pvzId);
    if (!pvz) {
      throw new AppError("ПВЗ не найден", 404);
    }
    
    updates.push("pvzId = ?");
    params.push(pvzId);
  }
  
  if (!updates.length) {
    throw new AppError("Не указаны поля для обновления", 400);
  }
  
  params.push(id);
  
  // Выполняем обновление
  const stmt = db.prepare(`
    UPDATE orders
    SET ${updates.join(", ")}
    WHERE id = ?
  `);
  
  const info = stmt.run(...params);
  
  if (info.changes === 0) {
    throw new AppError("Заказ не найден", 404);
  }
  
  return exports.getById(id);
};

/**
 * Удалить заказ
 * @param {number} id - ID заказа
 * @throws {AppError} если заказ не найден или статус не позволяет удаление
 */
exports.delete = (id) => {
  // Проверяем существование и статус заказа
  const order = db.prepare("SELECT status FROM orders WHERE id = ?").get(id);
  if (!order) throw new AppError("Заказ не найден", 404);
  
  // Можно удалять только новые или отмененные заказы
  if (!["new", "canceled"].includes(order.status)) {
    throw new AppError(
      'Можно удалять только заказы с статусом "new" или "canceled"',
      409
    );
  }
  
  // Удаляем заказ (товары удалятся автоматически из-за ON DELETE CASCADE)
  db.prepare("DELETE FROM orders WHERE id = ?").run(id);
};

/**
 * Получить статистику по заказам
 * @returns {Object} объект со статистикой
 */
exports.getStats = () => {
  // Статистика по статусам
  const ordersByStatus = db
    .prepare(`
      SELECT status, COUNT(*) as count
      FROM orders
      GROUP BY status
    `)
    .all()
    .reduce((acc, row) => ({ ...acc, [row.status]: row.count }), {});
  
  // Общее количество заказов
  const totalOrders = db.prepare("SELECT COUNT(*) as count FROM orders").get().count;
  
  // Общая выручка
  const totalRevenue = db.prepare("SELECT SUM(totalPrice) as sum FROM orders").get().sum || 0;
  
  // Статистика по ПВЗ
  const ordersByPvz = db
    .prepare(`
      SELECT p.id as pvzId, p.city, p.address, COUNT(o.id) as orderCount, SUM(o.totalPrice) as revenue
      FROM pvz p
      LEFT JOIN orders o ON p.id = o.pvzId
      GROUP BY p.id
    `)
    .all();
  
  // Количество клиентов, сделавших хотя бы один заказ
  const clientsWithOrders = db.prepare("SELECT COUNT(DISTINCT customerId) as count FROM orders").get().count;
  
  return {
    ordersByStatus,   // сколько заказов в каждом статусе
    totalOrders,      // всего заказов
    totalRevenue,     // общая выручка
    ordersByPvz,      // заказы по пунктам выдачи
    clientsWithOrders // активных клиентов
  };
};