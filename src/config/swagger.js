const swaggerJsdoc = require('swagger-jsdoc');

const swaggerSpec = swaggerJsdoc({
  definition: {
    openapi: '3.0.3',
    info: {
      title: 'Blog API - Tech Challenge',
      version: '2.0.0',
      description:
        'API REST de blogging para professores da rede publica postarem suas aulas. ' +
        'Leitura de posts e comentarios e publica (alunos). Criacao, edicao e exclusao de posts ' +
        'exigem um token JWT obtido em POST /auth/login (professores).',
    },
    servers: [{ url: '/', description: 'Servidor atual' }],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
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
            title: { type: 'string', maxLength: 255, example: 'Aula de Fracoes' },
            content: { type: 'string', example: 'Hoje vamos aprender sobre fracoes equivalentes.' },
            author: { type: 'string', maxLength: 255, example: 'Prof. Ana' },
          },
        },
        Comment: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            post_id: { type: 'integer', example: 1 },
            author: { type: 'string', example: 'Lucas (7o ano)' },
            content: { type: 'string', example: 'Otima explicacao!' },
            created_at: { type: 'string', format: 'date-time' },
          },
        },
        CommentInput: {
          type: 'object',
          required: ['author', 'content'],
          properties: {
            author: { type: 'string', maxLength: 255, example: 'Lucas (7o ano)' },
            content: { type: 'string', maxLength: 2000, example: 'Otima explicacao!' },
          },
        },
        User: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            name: { type: 'string', example: 'Professora Demo' },
            email: { type: 'string', format: 'email', example: 'professor@escola.com' },
          },
        },
        LoginInput: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email: { type: 'string', format: 'email', example: 'professor@escola.com' },
            password: { type: 'string', example: 'professor123' },
          },
        },
        LoginResponse: {
          type: 'object',
          properties: {
            token: { type: 'string', description: 'JWT a ser enviado em Authorization: Bearer <token>' },
            user: { $ref: '#/components/schemas/User' },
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
