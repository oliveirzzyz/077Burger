// src/routes/whatsapp.routes.js
const router = require('express').Router();
const { authenticate } = require('../middleware/auth.middleware');
const { enviarMensagemZAPI } = require('../services/whatsapp.service');

// Teste de conexão WhatsApp (admin)
router.post('/teste', authenticate, async (req, res) => {
  const { numero } = req.body;
  try {
    await enviarMensagemZAPI(numero, '✅ *Teste de conexão* - Burger House\n\nIntegração WhatsApp funcionando!');
    res.json({ message: 'Mensagem de teste enviada!' });
  } catch (e) {
    res.status(500).json({ error: 'Erro ao enviar mensagem: ' + e.message });
  }
});

module.exports = router;
