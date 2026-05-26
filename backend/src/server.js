// src/server.js
// Ponto de entrada principal do servidor

require('dotenv').config();
const app = require('./app');
const { createServer } = require('http');
const { Server } = require('socket.io');
const logger = require('./utils/logger');
const { prisma } = require('./utils/prisma');

const PORT = process.env.PORT || 3001;

const httpServer = createServer(app);

// ── Socket.IO para pedidos em tempo real ──────────────────
const io = new Server(httpServer, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

// Tornar io acessível globalmente
app.set('io', io);

io.on('connection', (socket) => {
  logger.info(`Socket conectado: ${socket.id}`);

  // Admin entra na sala de pedidos
  socket.on('join:admin', () => {
    socket.join('admin-room');
    logger.info(`Admin ${socket.id} entrou na sala de pedidos`);
  });

  // Cliente acompanha pedido específico
  socket.on('join:pedido', (pedidoId) => {
    socket.join(`pedido-${pedidoId}`);
  });

  socket.on('disconnect', () => {
    logger.info(`Socket desconectado: ${socket.id}`);
  });
});

// ── Iniciar servidor ──────────────────────────────────────
async function startServer() {
  try {
    await prisma.$connect();
    logger.info('✅ Conectado ao banco de dados');

    httpServer.listen(PORT, () => {
      logger.info(`🚀 Servidor rodando na porta ${PORT}`);
      logger.info(`📡 Ambiente: ${process.env.NODE_ENV}`);
      logger.info(`🔗 URL: http://localhost:${PORT}`);
    });
  } catch (error) {
    logger.error('❌ Erro ao iniciar servidor:', error);
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGTERM', async () => {
  logger.info('SIGTERM recebido. Encerrando servidor...');
  await prisma.$disconnect();
  process.exit(0);
});

process.on('SIGINT', async () => {
  logger.info('SIGINT recebido. Encerrando servidor...');
  await prisma.$disconnect();
  process.exit(0);
});

startServer();
