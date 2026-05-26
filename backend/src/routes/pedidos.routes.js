// src/routes/pedidos.routes.js
const router = require('express').Router();
const pedidosController = require('../controllers/pedidos.controller');
const { authenticate } = require('../middleware/auth.middleware');

router.post('/', pedidosController.criar);
router.get('/:id/status', pedidosController.status);
router.get('/', authenticate, pedidosController.listar);
router.get('/:id', authenticate, pedidosController.buscar);
router.patch('/:id/status', authenticate, pedidosController.atualizarStatus);

module.exports = router;
