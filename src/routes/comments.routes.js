const { Router } = require('express');
const commentsController = require('../controllers/comments.controller');
const { requireAuth } = require('../middlewares/auth');

const router = Router();

/**
 * @openapi
 * /posts/{id}/comments:
 *   get:
 *     summary: Lista os comentarios de um post (mais antigos primeiro)
 *     tags: [Comments]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Lista de comentarios
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Comment'
 *       404:
 *         description: Post nao encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/posts/:id/comments', commentsController.list);

/**
 * @openapi
 * /posts/{id}/comments:
 *   post:
 *     summary: Publica um comentario em um post (aberto para alunos)
 *     tags: [Comments]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CommentInput'
 *     responses:
 *       201:
 *         description: Comentario criado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Comment'
 *       400:
 *         description: Campos obrigatorios ausentes ou muito longos
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Post nao encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post('/posts/:id/comments', commentsController.create);

/**
 * @openapi
 * /posts/{id}/comments/{commentId}:
 *   delete:
 *     summary: Remove um comentario (moderacao, somente professores autenticados)
 *     tags: [Comments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *       - in: path
 *         name: commentId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       204:
 *         description: Comentario removido
 *       401:
 *         description: Token ausente, invalido ou expirado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Comentario nao encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.delete('/posts/:id/comments/:commentId', requireAuth, commentsController.remove);

module.exports = router;
