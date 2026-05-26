// src/routes/adicionais.routes.js
const router = require('express').Router();
const { prisma } = require('../utils/prisma');
const { authenticate } = require('../middleware/auth.middleware');

router.get('/', async (req, res) => {
  try {
    const adicionais = await prisma.adicional.findMany({ where: { disponivel: true }, orderBy: { categoria: 'asc' } });
    res.json(adicionais);
  } catch (e) { res.status(500).json({ error: 'Erro' }); }
});
router.post('/', authenticate, async (req, res) => {
  try { res.status(201).json(await prisma.adicional.create({ data: req.body })); }
  catch (e) { res.status(500).json({ error: 'Erro ao criar' }); }
});
router.put('/:id', authenticate, async (req, res) => {
  try { res.json(await prisma.adicional.update({ where: { id: req.params.id }, data: req.body })); }
  catch (e) { res.status(500).json({ error: 'Erro ao atualizar' }); }
});
router.delete('/:id', authenticate, async (req, res) => {
  try { await prisma.adicional.delete({ where: { id: req.params.id } }); res.json({ ok: true }); }
  catch (e) { res.status(500).json({ error: 'Erro ao remover' }); }
});
module.exports = router;
