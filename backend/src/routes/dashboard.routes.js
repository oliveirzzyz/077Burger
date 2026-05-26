// src/routes/dashboard.routes.js
const router = require('express').Router();
const { prisma } = require('../utils/prisma');
const { authenticate } = require('../middleware/auth.middleware');

router.get('/', authenticate, async (req, res) => {
  try {
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);
    const inicioMes = new Date(hoje.getFullYear(), hoje.getMonth(), 1);

    const [
      totalHoje, pedidosHoje, totalMes, pedidosMes,
      pedidosPorStatus, topProdutos, ultimosPedidos,
      totalClientes,
    ] = await Promise.all([
      prisma.pedido.aggregate({
        where: { createdAt: { gte: hoje }, status: { not: 'CANCELADO' } },
        _sum: { total: true },
      }),
      prisma.pedido.count({ where: { createdAt: { gte: hoje } } }),
      prisma.pedido.aggregate({
        where: { createdAt: { gte: inicioMes }, status: { not: 'CANCELADO' } },
        _sum: { total: true },
      }),
      prisma.pedido.count({ where: { createdAt: { gte: inicioMes } } }),
      prisma.pedido.groupBy({
        by: ['status'],
        _count: { status: true },
        where: { createdAt: { gte: inicioMes } },
      }),
      prisma.produto.findMany({
        orderBy: { totalVendas: 'desc' },
        take: 5,
        select: { nome: true, totalVendas: true, imagem: true },
      }),
      prisma.pedido.findMany({
        take: 10,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true, numeroPedido: true, nomeCliente: true,
          total: true, status: true, tipo: true, createdAt: true,
        },
      }),
      prisma.cliente.count(),
    ]);

    // Faturamento últimos 7 dias
    const faturamento7dias = [];
    for (let i = 6; i >= 0; i--) {
      const dia = new Date();
      dia.setDate(dia.getDate() - i);
      dia.setHours(0, 0, 0, 0);
      const fimDia = new Date(dia);
      fimDia.setHours(23, 59, 59, 999);

      const agg = await prisma.pedido.aggregate({
        where: {
          createdAt: { gte: dia, lte: fimDia },
          status: { not: 'CANCELADO' },
        },
        _sum: { total: true },
        _count: true,
      });

      faturamento7dias.push({
        data: dia.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit' }),
        total: agg._sum.total || 0,
        pedidos: agg._count,
      });
    }

    res.json({
      totalHoje: totalHoje._sum.total || 0,
      pedidosHoje,
      totalMes: totalMes._sum.total || 0,
      pedidosMes,
      pedidosPorStatus,
      topProdutos,
      ultimosPedidos,
      totalClientes,
      faturamento7dias,
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Erro no dashboard' });
  }
});

module.exports = router;
