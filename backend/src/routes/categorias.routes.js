// src/routes/categorias.routes.js
const router = require('express').Router();
const { prisma } = require('../utils/prisma');
const { authenticate } = require('../middleware/auth.middleware');

router.get('/', async (req, res) => {
  try {
    const cats = await prisma.categoria.findMany({
      where: { ativo: true },
      orderBy: { ordem: 'asc' },
    });
    res.json(cats);
  } catch (e) { res.status(500).json({ error: 'Erro' }); }
});

router.post('/', authenticate, async (req, res) => {
  try {
    const cat = await prisma.categoria.create({ data: req.body });
    res.status(201).json(cat);
  } catch (e) { res.status(500).json({ error: 'Erro ao criar categoria' }); }
});

router.put('/:id', authenticate, async (req, res) => {
  try {
    const cat = await prisma.categoria.update({ where: { id: req.params.id }, data: req.body });
    res.json(cat);
  } catch (e) { res.status(500).json({ error: 'Erro ao atualizar' }); }
});

router.delete('/:id', authenticate, async (req, res) => {
  try {
    await prisma.categoria.delete({ where: { id: req.params.id } });
    res.json({ message: 'Removida' });
  } catch (e) { res.status(500).json({ error: 'Erro ao remover' }); }
});

module.exports = router;
