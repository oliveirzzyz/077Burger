// src/app.js
// Configuração do Express com todos os middlewares de segurança

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const logger = require('./utils/logger');

const app = express();

// ── Segurança ─────────────────────────────────────────────
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}));

// ── CORS ─────────────────────────────────────────────────
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// ── Rate Limiting ─────────────────────────────────────────
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  max: parseInt(process.env.RATE_LIMIT_MAX) || 100,
  message: { error: 'Muitas requisições. Tente novamente em alguns minutos.' },
  standardHeaders: true,
  legacyHeaders: false,
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { error: 'Muitas tentativas de login. Tente novamente em 15 minutos.' },
});

app.use('/api/', limiter);
app.use('/api/auth/login', authLimiter);

// ── Parsing ───────────────────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(compression());

// ── Logging ───────────────────────────────────────────────
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('combined', {
    stream: { write: (msg) => logger.http(msg.trim()) },
  }));
}

// ── Health check ──────────────────────────────────────────
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ── Rotas da API ──────────────────────────────────────────
app.use('/api/auth',         require('./routes/auth.routes'));
app.use('/api/categorias',   require('./routes/categorias.routes'));
app.use('/api/produtos',     require('./routes/produtos.routes'));
app.use('/api/adicionais',   require('./routes/adicionais.routes'));
app.use('/api/pedidos',      require('./routes/pedidos.routes'));
app.use('/api/cupons',       require('./routes/cupons.routes'));
app.use('/api/clientes',     require('./routes/clientes.routes'));
app.use('/api/configuracoes',require('./routes/configuracoes.routes'));
app.use('/api/uploads',      require('./routes/uploads.routes'));
app.use('/api/dashboard',    require('./routes/dashboard.routes'));
app.use('/api/whatsapp',     require('./routes/whatsapp.routes'));

// ── 404 ───────────────────────────────────────────────────
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Rota não encontrada' });
});

// ── Error Handler Global ──────────────────────────────────
app.use((err, req, res, next) => {
  logger.error(err.stack);

  if (err.name === 'ValidationError') {
    return res.status(400).json({ error: err.message });
  }
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({ error: 'Token inválido' });
  }
  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({ error: 'Token expirado' });
  }

  res.status(err.status || 500).json({
    error: process.env.NODE_ENV === 'production'
      ? 'Erro interno do servidor'
      : err.message,
  });
});

module.exports = app;
