const swaggerJsdoc = require('swagger-jsdoc');

const swaggerSpec = swaggerJsdoc({
  definition: {
    openapi: '3.0.3',
    info: {
      title: 'Blog API - Tech Challenge Fase 02',
      version: '1.0.0',
      description:
        'API REST de blogging para professores da rede publica postarem suas aulas. Sem autenticacao nesta fase.',
    },
    servers: [{ url: '/', description: 'Servidor atual' }],
    components: {
      schemas: {
        Post: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            title: { type: 'string', example: 'Aula de Fracoes' },
            content: { type: 'string', example: 'Hoje vamos aprender sobre fracoes equivalentes.' },
            author: { type: 'string', example: 'Prof. Ana' },
            created_at: { type: 'string', format: 'date-time' },
            updated_at: { type: 'string', format: 'date-time' },
          },
        },
        PostInput: {
          type: 'object',
          required: ['title', 'content', 'author'],
          properties: {
            title: { type: 'string', example: 'Aula de Fracoes' },
            content: { type: 'string', example: 'Hoje vamos aprender sobre fracoes equivalentes.' },
            author: { type: 'string', example: 'Prof. Ana' },
          },
        },
        Error: {
          type: 'object',
          properties: {
            error: { type: 'string' },
          },
        },
      },
    },
  },
  apis: ['./src/routes/*.js'],
});

module.exports = swaggerSpec;
