// src/routes/configuracoes.routes.js
const router = require('express').Router();
const { prisma } = require('../utils/prisma');
const { authenticate } = require('../middleware/auth.middleware');

router.get('/', async (req, res) => {
  try {
    const config = await prisma.configuracao.findFirst();
    if (!config) return res.status(404).json({ error: 'Configurações não encontradas' });
    // Remover campos sensíveis na resposta pública
    const { pixChave, ...configPublic } = config;
    res.json(configPublic);
  } catch (e) { res.status(500).json({ error: 'Erro' }); }
});

router.put('/', authenticate, async (req, res) => {
  try {
    const config = await prisma.configuracao.findFirst();
    if (config) {
      const updated = await prisma.configuracao.update({
        where: { id: config.id },
        data: req.body,
      });
      res.json(updated);
    } else {
      const created = await prisma.configuracao.create({ data: { id: 'config-principal', ...req.body } });
      res.json(created);
    }
  } catch (e) { res.status(500).json({ error: 'Erro ao salvar configurações' }); }
});

module.exports = router;
