const swaggerJsdoc = require('swagger-jsdoc');

/**
 * Настройки для генерации Swagger документации
 * OpenAPI спецификация версии 3.0.0
 */
const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Магазин техники API',
      version: '1.0.0',
      description: 'REST API для управления магазином техники',
    },
    servers: [
      {
        url: 'http://localhost:3000/api',
        description: 'Локальный сервер',
      },
    ],
    components: {
      securitySchemes: {
        basicAuth: {
          type: 'http',
          scheme: 'basic',
        },
      },
      schemas: {
        Customer: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            name: { type: 'string', example: 'Иван Иванов' },
            email: { type: 'string', example: 'ivan@example.com' },
            phone: { type: 'string', example: '+7(999)123-45-67' },
            registeredAt: { type: 'string', format: 'date-time' },
          },
        },
        Order: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            customerId: { type: 'integer', example: 1 },
            totalPrice: { type: 'number', example: 139970 },
            status: { 
              type: 'string', 
              enum: ['new', 'processing', 'ready_for_pickup', 'completed', 'canceled'],
              example: 'new'
            },
            pvzId: { type: 'integer', example: 1 },
            createdAt: { type: 'string', format: 'date-time' },
            items: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  productName: { type: 'string', example: 'iPhone 15' },
                  quantity: { type: 'integer', example: 1 },
                  price: { type: 'number', example: 89990 },
                },
              },
            },
          },
        },
        PVZ: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            address: { type: 'string', example: 'ул. Ленина, 10' },
            city: { type: 'string', example: 'Москва' },
          },
        },
      },
    },
  },
  // Путь к файлам с описанием маршрутов
  apis: ['./docs/*.yaml'],
};

const specs = swaggerJsdoc(options);
module.exports = specs;