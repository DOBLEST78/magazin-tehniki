// Подключаем библиотеку для работы с SQLite
const Database = require('better-sqlite3');
const path = require('path');

// Формируем путь к файлу базы данных
// __dirname - текущая папка, store.db - имя файла
const dbPath = path.join(__dirname, "store.db");

// Создаем подключение к базе данных
// verbose: console.log - выводит все SQL запросы в консоль (для отладки)
const db = new Database(dbPath, { verbose: console.log });

// Включаем поддержку внешних ключей
// Нужно для связей между таблицами (чтобы нельзя было удалить клиента с заказами)
db.pragma("foreign_keys = ON");

// Создаем таблицы, если их еще нет
// exec() выполняет несколько SQL команд сразу
db.exec(`
  -- Таблица пунктов выдачи заказов (ПВЗ)
  CREATE TABLE IF NOT EXISTS pvz (
    id INTEGER PRIMARY KEY,           -- уникальный номер ПВЗ
    address TEXT NOT NULL,             -- адрес
    city TEXT NOT NULL                 -- город
  );
  
  -- Таблица клиентов
  CREATE TABLE IF NOT EXISTS customers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,  -- ID клиента, автоматически увеличивается
    name TEXT NOT NULL CHECK(length(name) >= 3 AND length(name) <= 50),  -- имя с проверкой длины
    email TEXT NOT NULL UNIQUE,            -- email, должен быть уникальным
    phone TEXT NOT NULL UNIQUE,             -- телефон, должен быть уникальным
    registeredAt DATETIME DEFAULT CURRENT_TIMESTAMP  -- дата регистрации, по умолчанию сейчас
  );
  
  -- Таблица заказов
  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,   -- номер заказа
    customerId INTEGER NOT NULL,             -- ID клиента, который сделал заказ
    totalPrice REAL NOT NULL DEFAULT 0,      -- общая стоимость заказа
    status TEXT NOT NULL CHECK(status IN ('new', 'processing', 'ready_for_pickup', 'completed', 'canceled')),  -- статус
    pvzId INTEGER NOT NULL,                   -- ПВЗ куда доставить
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,  -- дата создания заказа
    -- Внешние ключи (связи с другими таблицами)
    FOREIGN KEY (customerId) REFERENCES customers(id) ON DELETE RESTRICT,  -- нельзя удалить клиента с заказами
    FOREIGN KEY (pvzId) REFERENCES pvz(id) ON DELETE RESTRICT              -- нельзя удалить ПВЗ с заказами
  );
  
  -- Таблица товаров в заказе
  CREATE TABLE IF NOT EXISTS order_items (
    orderId INTEGER NOT NULL,           -- номер заказа
    productName TEXT NOT NULL,           -- название товара
    quantity INTEGER NOT NULL CHECK(quantity > 0),  -- количество (больше 0)
    price REAL NOT NULL CHECK(price >= 0),          -- цена (неотрицательная)
    PRIMARY KEY (orderId, productName),  -- составной первичный ключ (в заказе товар может быть только один раз)
    FOREIGN KEY (orderId) REFERENCES orders(id) ON DELETE CASCADE  -- при удалении заказа удаляются и его товары
  );
`);

// Проверяем, есть ли данные в таблице ПВЗ
const pvzCount = db.prepare("SELECT COUNT(*) as count FROM pvz").get().count;

// Если ПВЗ нет - добавляем тестовые данные
if (pvzCount === 0) {
  // Список пунктов выдачи для разных городов
  const pvzList = [
    { address: "ул. Ленина, 10", city: "Москва" },
    { address: "пр. Мира, 25", city: "Санкт-Петербург" },
    { address: "ул. Кирова, 5", city: "Казань" },
    { address: "пр. Победы, 100", city: "Екатеринбург" },
    { address: "ул. Гагарина, 42", city: "Новосибирск" }
  ];
  
  // Подготавливаем запрос на вставку
  const insertPvz = db.prepare("INSERT INTO pvz (address, city) VALUES (?, ?)");
  
  // Транзакция - чтобы все вставки выполнились сразу или ни одной
  const insertMany = db.transaction((pvzs) => {
    for (const pvz of pvzs) {
      insertPvz.run(pvz.address, pvz.city);
    }
  });
  
  // Выполняем вставку
  insertMany(pvzList);
  console.log("ПВЗ добавлены в базу данных");
}

// Экспортируем подключение к БД для использования в других файлах
module.exports = db;