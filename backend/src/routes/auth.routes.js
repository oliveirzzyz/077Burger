// src/routes/auth.routes.js
const router = require('express').Router();
const { body } = require('express-validator');
const authController = require('../controllers/auth.controller');
const { authenticate } = require('../middleware/auth.middleware');

router.post('/login',
  [body('email').isEmail(), body('senha').isLength({ min: 6 })],
  authController.login
);
router.get('/me', authenticate, authController.me);
router.put('/senha', authenticate, authController.alterarSenha);

module.exports = router;
