// src/routes/produtos.routes.js
const router = require('express').Router();
const { prisma } = require('../utils/prisma');
const { authenticate } = require('../middleware/auth.middleware');
const logger = require('../utils/logger');

// GET /api/produtos  — público
router.get('/', async (req, res) => {
  const { categoriaId, destaque, maisVendido, busca, disponivel } = req.query;
  try {
    const where = {};
    if (categoriaId) where.categoriaId = categoriaId;
    if (destaque === 'true') where.destaque = true;
    if (maisVendido === 'true') where.maisVendido = true;
    if (disponivel !== undefined) where.disponivel = disponivel === 'true';
    if (busca) {
      where.OR = [
        { nome: { contains: busca } },
        { descricao: { contains: busca } },
      ];
    }

    const produtos = await prisma.produto.findMany({
      where,
      include: { categoria: true },
      orderBy: [{ maisVendido: 'desc' }, { destaque: 'desc' }, { ordem: 'asc' }],
    });
    res.json(produtos);
  } catch (e) { res.status(500).json({ error: 'Erro ao buscar produtos' }); }
});

// GET /api/produtos/:id
router.get('/:id', async (req, res) => {
  try {
    const produto = await prisma.produto.findUnique({
      where: { id: req.params.id },
      include: {
        categoria: true,
        produtoAdicionais: { include: { adicional: true } },
        avaliacoes: {
          where: { aprovado: true },
          include: { cliente: { select: { nome: true } } },
          take: 10,
          orderBy: { createdAt: 'desc' },
        },
      },
    });
    if (!produto) return res.status(404).json({ error: 'Produto não encontrado' });
    res.json(produto);
  } catch (e) { res.status(500).json({ error: 'Erro ao buscar produto' }); }
});

// POST /api/produtos  — admin
router.post('/', authenticate, async (req, res) => {
  try {
    const produto = await prisma.produto.create({ data: req.body });
    res.status(201).json(produto);
  } catch (e) { res.status(500).json({ error: 'Erro ao criar produto' }); }
});

// PUT /api/produtos/:id  — admin
router.put('/:id', authenticate, async (req, res) => {
  try {
    const produto = await prisma.produto.update({
      where: { id: req.params.id },
      data: req.body,
    });
    res.json(produto);
  } catch (e) { res.status(500).json({ error: 'Erro ao atualizar produto' }); }
});

// PATCH /api/produtos/:id/disponivel  — admin
router.patch('/:id/disponivel', authenticate, async (req, res) => {
  try {
    const produto = await prisma.produto.update({
      where: { id: req.params.id },
      data: { disponivel: req.body.disponivel },
    });
    res.json(produto);
  } catch (e) { res.status(500).json({ error: 'Erro ao atualizar disponibilidade' }); }
});

// DELETE /api/produtos/:id  — admin
router.delete('/:id', authenticate, async (req, res) => {
  try {
    await prisma.produto.delete({ where: { id: req.params.id } });
    res.json({ message: 'Produto removido' });
  } catch (e) { res.status(500).json({ error: 'Erro ao remover produto' }); }
});

module.exports = router;
