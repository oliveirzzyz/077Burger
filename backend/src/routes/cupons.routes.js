// src/routes/cupons.routes.js
const router = require('express').Router();
const { prisma } = require('../utils/prisma');
const { authenticate } = require('../middleware/auth.middleware');

// Validar cupom (público)
router.post('/validar', async (req, res) => {
  const { codigo, subtotal } = req.body;
  try {
    const cupom = await prisma.cupom.findUnique({ where: { codigo: codigo?.toUpperCase() } });
    if (!cupom || !cupom.ativo) return res.status(400).json({ error: 'Cupom inválido' });
    if (cupom.dataFim && cupom.dataFim < new Date()) return res.status(400).json({ error: 'Cupom expirado' });
    if (cupom.usoMaximo && cupom.usoAtual >= cupom.usoMaximo) return res.status(400).json({ error: 'Cupom esgotado' });
    if (subtotal < cupom.valorMinimo) return res.status(400).json({ error: `Pedido mínimo R$ ${cupom.valorMinimo.toFixed(2)}` });

    let desconto = 0;
    if (cupom.tipo === 'PERCENTUAL') desconto = subtotal * (cupom.valor / 100);
    else if (cupom.tipo === 'FIXO') desconto = cupom.valor;

    res.json({ cupom, desconto });
  } catch (e) { res.status(500).json({ error: 'Erro' }); }
});

// CRUD admin
router.get('/', authenticate, async (req, res) => {
  try { res.json(await prisma.cupom.findMany({ orderBy: { createdAt: 'desc' } })); }
  catch (e) { res.status(500).json({ error: 'Erro' }); }
});
router.post('/', authenticate, async (req, res) => {
  try { res.status(201).json(await prisma.cupom.create({ data: { ...req.body, codigo: req.body.codigo.toUpperCase() } })); }
  catch (e) { res.status(500).json({ error: 'Erro ao criar cupom' }); }
});
router.put('/:id', authenticate, async (req, res) => {
  try { res.json(await prisma.cupom.update({ where: { id: req.params.id }, data: req.body })); }
  catch (e) { res.status(500).json({ error: 'Erro' }); }
});
router.delete('/:id', authenticate, async (req, res) => {
  try { await prisma.cupom.delete({ where: { id: req.params.id } }); res.json({ ok: true }); }
  catch (e) { res.status(500).json({ error: 'Erro' }); }
});
module.exports = router;
