// Подключаем основные библиотеки
const express = require("express");
const cors = require("cors");
const swaggerUi = require("swagger-ui-express");
const specs = require("./swagger");          // файл для Swagger 
const config = require("./config");

// Подключаем маршруты
const customerRouter = require("./routes/customers");
const orderRouter = require("./routes/orders");
const pvzRouter = require("./routes/pvz");
const statsRouter = require("./routes/stats");

// Создаем экземпляр приложения Express
const app = express();

// Подключаем middleware
app.use(cors());                    // разрешаем кросс-доменные запросы
app.use(express.json());            // парсим JSON из тела запроса

// Логгер - выводит информацию о каждом запросе в консоль
app.use((req, res, next) => {
  const time = new Date().toISOString();
  console.log(`[${time}] ${req.method} ${req.url} - IP: ${req.ip}`);
  next();
});

// Подключаем Swagger документацию (пока закомментировано, создадим позже)
app.use(
  "/api-docs",
  swaggerUi.serve,
  swaggerUi.setup(specs, {
    explorer: true,
    swaggerOptions: {
      persistAuthorization: true,
    },
    customSiteTitle: "Магазин техники API Docs",
  })
);
// Корневой маршрут для проверки работы сервера
app.get("/", (req, res) => {
  res.json({
    message: "Добро пожаловать в API магазина техники!",
    docs: "/api-docs - интерактивная документация (скоро будет)"
  });
});

// Подключаем маршруты API
app.use("/api/customers", customerRouter);
app.use("/api/orders", orderRouter);
app.use("/api/pvz", pvzRouter);
app.use("/api/stats", statsRouter);

// Глобальный обработчик ошибок
app.use((err, req, res, next) => {
  console.error("Ошибка:", err.message);
  console.error(err.stack);
  
  // Определяем статус код (по умолчанию 500)
  const status = typeof err.status === 'number' ? err.status : 500;
  
  res.status(status).json({
    error: err.message || "Внутренняя ошибка сервера"
  });
});

// Запускаем сервер
const PORT = config.port || 3000;
app.listen(PORT, () => {
  console.log(`Сервер запущен на http://localhost:${PORT}`);
  console.log(`Документация будет доступна на http://localhost:${PORT}/api-docs`);
});