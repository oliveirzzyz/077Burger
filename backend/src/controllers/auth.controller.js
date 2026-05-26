// src/controllers/auth.controller.js
const bcrypt = require('bcryptjs');
const { prisma } = require('../utils/prisma');
const { generateToken } = require('../middleware/auth.middleware');
const { validationResult } = require('express-validator');

const authController = {
  /**
   * POST /api/auth/login
   */
  async login(req, res) {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, senha } = req.body;

    try {
      const usuario = await prisma.usuario.findUnique({
        where: { email: email.toLowerCase().trim() },
      });

      if (!usuario || !usuario.ativo) {
        return res.status(401).json({ error: 'Credenciais inválidas' });
      }

      const senhaValida = await bcrypt.compare(senha, usuario.senha);
      if (!senhaValida) {
        return res.status(401).json({ error: 'Credenciais inválidas' });
      }

      const token = generateToken(usuario.id);

      res.json({
        token,
        usuario: {
          id: usuario.id,
          nome: usuario.nome,
          email: usuario.email,
          role: usuario.role,
          avatar: usuario.avatar,
        },
      });
    } catch (error) {
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  },

  /**
   * GET /api/auth/me
   */
  async me(req, res) {
    res.json({ usuario: req.user });
  },

  /**
   * PUT /api/auth/senha
   */
  async alterarSenha(req, res) {
    const { senhaAtual, novaSenha } = req.body;

    try {
      const usuario = await prisma.usuario.findUnique({
        where: { id: req.user.id },
      });

      const senhaValida = await bcrypt.compare(senhaAtual, usuario.senha);
      if (!senhaValida) {
        return res.status(400).json({ error: 'Senha atual incorreta' });
      }

      const novaSenhaHash = await bcrypt.hash(novaSenha, 12);
      await prisma.usuario.update({
        where: { id: req.user.id },
        data: { senha: novaSenhaHash },
      });

      res.json({ message: 'Senha alterada com sucesso' });
    } catch (error) {
      res.status(500).json({ error: 'Erro ao alterar senha' });
    }
  },
};

module.exports = authController;
