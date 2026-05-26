// src/routes/clientes.routes.js
const router = require('express').Router();
const { prisma } = require('../utils/prisma');
const { authenticate } = require('../middleware/auth.middleware');

router.get('/', authenticate, async (req, res) => {
  try {
    const clientes = await prisma.cliente.findMany({
      orderBy: { totalGasto: 'desc' },
      include: { _count: { select: { pedidos: true } } },
    });
    res.json(clientes);
  } catch (e) { res.status(500).json({ error: 'Erro' }); }
});

router.get('/:id', authenticate, async (req, res) => {
  try {
    const cliente = await prisma.cliente.findUnique({
      where: { id: req.params.id },
      include: { pedidos: { orderBy: { createdAt: 'desc' }, take: 10 } },
    });
    if (!cliente) return res.status(404).json({ error: 'Não encontrado' });
    res.json(cliente);
  } catch (e) { res.status(500).json({ error: 'Erro' }); }
});

module.exports = router;
