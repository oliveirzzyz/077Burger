// src/controllers/pedidos.controller.js
// Controlador completo de pedidos com integração WhatsApp

const { prisma } = require('../utils/prisma');
const { enviarPedidoWhatsApp } = require('../services/whatsapp.service');
const logger = require('../utils/logger');

const pedidosController = {
  /**
   * POST /api/pedidos
   * Criar novo pedido (público)
   */
  async criar(req, res) {
    const {
      nomeCliente, whatsappCliente,
      tipo, // DELIVERY | RETIRADA
      enderecoRua, enderecoNumero, enderecoComp, enderecoBairro, enderecoCidade,
      formaPagamento, trocoParA,
      cupomCodigo, observacoes,
      itens, // [{ produtoId, quantidade, observacoes, adicionais: [{adicionalId, quantidade}] }]
    } = req.body;

    try {
      // ── Validar configurações ──────────────────────────
      const config = await prisma.configuracao.findFirst();
      if (!config) return res.status(500).json({ error: 'Sistema não configurado' });

      // Verificar se está aberto
      const agora = new Date();
      const horaAtual = `${agora.getHours().toString().padStart(2,'0')}:${agora.getMinutes().toString().padStart(2,'0')}`;
      const diaAtual = agora.getDay().toString();

      if (!config.diasFuncionamento.split(',').includes(diaAtual)) {
        return res.status(400).json({ error: 'Estabelecimento fechado hoje' });
      }
      if (horaAtual < config.horarioAbre || horaAtual > config.horarioFecha) {
        return res.status(400).json({
          error: `Estabelecimento fechado. Funcionamos das ${config.horarioAbre} às ${config.horarioFecha}`
        });
      }

      // ── Calcular subtotal ──────────────────────────────
      let subtotal = 0;
      const itensComPrecos = [];

      for (const item of itens) {
        const produto = await prisma.produto.findUnique({ where: { id: item.produtoId } });
        if (!produto || !produto.disponivel) {
          return res.status(400).json({ error: `Produto "${produto?.nome}" indisponível` });
        }

        const precoUnit = produto.precoPromocional || produto.preco;
        let itemSubtotal = precoUnit * item.quantidade;

        const adicionaisProcessados = [];
        if (item.adicionais?.length) {
          for (const ad of item.adicionais) {
            const adicional = await prisma.adicional.findUnique({ where: { id: ad.adicionalId } });
            if (!adicional || !adicional.disponivel) continue;

            const adSubtotal = adicional.preco * ad.quantidade;
            itemSubtotal += adSubtotal;

            adicionaisProcessados.push({
              adicionalId: ad.adicionalId,
              quantidade: ad.quantidade,
              precoUnit: adicional.preco,
            });
          }
        }

        subtotal += itemSubtotal;
        itensComPrecos.push({
          produtoId: item.produtoId,
          quantidade: item.quantidade,
          precoUnit,
          subtotal: itemSubtotal,
          observacoes: item.observacoes,
          adicionais: adicionaisProcessados,
          // Para uso no WhatsApp
          _nomeProduto: produto.nome,
        });
      }

      // Verificar pedido mínimo
      if (subtotal < config.pedidoMinimo) {
        return res.status(400).json({
          error: `Pedido mínimo de R$ ${config.pedidoMinimo.toFixed(2)}`
        });
      }

      // ── Calcular taxa de entrega ───────────────────────
      let taxaEntrega = tipo === 'DELIVERY' ? config.taxaEntregaPadrao : 0;

      // ── Calcular desconto (cupom) ──────────────────────
      let desconto = 0;
      let cupomId = null;

      if (cupomCodigo) {
        const cupom = await prisma.cupom.findUnique({ where: { codigo: cupomCodigo.toUpperCase() } });

        if (!cupom || !cupom.ativo) {
          return res.status(400).json({ error: 'Cupom inválido ou expirado' });
        }
        if (cupom.usoMaximo && cupom.usoAtual >= cupom.usoMaximo) {
          return res.status(400).json({ error: 'Cupom esgotado' });
        }
        if (cupom.dataFim && cupom.dataFim < new Date()) {
          return res.status(400).json({ error: 'Cupom expirado' });
        }
        if (subtotal < cupom.valorMinimo) {
          return res.status(400).json({
            error: `Cupom válido para pedidos acima de R$ ${cupom.valorMinimo.toFixed(2)}`
          });
        }

        if (cupom.tipo === 'PERCENTUAL') {
          desconto = subtotal * (cupom.valor / 100);
        } else if (cupom.tipo === 'FIXO') {
          desconto = cupom.valor;
        } else if (cupom.tipo === 'FRETE_GRATIS') {
          desconto = taxaEntrega;
          taxaEntrega = 0;
        }

        cupomId = cupom.id;
        await prisma.cupom.update({
          where: { id: cupom.id },
          data: { usoAtual: { increment: 1 } },
        });
      }

      const total = subtotal + taxaEntrega - desconto;

      // ── Criar pedido no banco ──────────────────────────
      const pedido = await prisma.pedido.create({
        data: {
          nomeCliente,
          whatsappCliente,
          tipo,
          status: 'PENDENTE',
          enderecoRua, enderecoNumero, enderecoComp, enderecoBairro, enderecoCidade,
          formaPagamento,
          trocoParA: formaPagamento === 'DINHEIRO' ? trocoParA : null,
          cupomId,
          subtotal,
          taxaEntrega,
          desconto,
          total,
          observacoes,
          tempoEstimado: config.tempoPreparo,
          itens: {
            create: itensComPrecos.map(item => ({
              produtoId: item.produtoId,
              quantidade: item.quantidade,
              precoUnit: item.precoUnit,
              subtotal: item.subtotal,
              observacoes: item.observacoes,
              adicionais: {
                create: item.adicionais.map(ad => ({
                  adicionalId: ad.adicionalId,
                  quantidade: ad.quantidade,
                  precoUnit: ad.precoUnit,
                })),
              },
            })),
          },
          historico: {
            create: {
              status: 'PENDENTE',
              mensagem: 'Pedido recebido',
            },
          },
        },
        include: {
          itens: {
            include: {
              produto: true,
              adicionais: { include: { adicional: true } },
            },
          },
        },
      });

      // ── Notificar admin via Socket.IO ──────────────────
      const io = req.app.get('io');
      if (io) {
        io.to('admin-room').emit('novo:pedido', {
          id: pedido.id,
          numeroPedido: pedido.numeroPedido,
          nomeCliente,
          total,
          tipo,
        });
      }

      // ── Enviar WhatsApp ────────────────────────────────
      try {
        await enviarPedidoWhatsApp(pedido, config.whatsappLoja);
      } catch (waError) {
        logger.error('Erro ao enviar WhatsApp:', waError);
        // Não falhar o pedido por causa do WhatsApp
      }

      res.status(201).json({
        pedido: {
          id: pedido.id,
          numeroPedido: pedido.numeroPedido,
          status: pedido.status,
          total: pedido.total,
          tempoEstimado: pedido.tempoEstimado,
        },
        message: 'Pedido realizado com sucesso!',
      });

    } catch (error) {
      logger.error('Erro ao criar pedido:', error);
      res.status(500).json({ error: 'Erro ao processar pedido' });
    }
  },

  /**
   * GET /api/pedidos/:id/status
   * Status público do pedido
   */
  async status(req, res) {
    const { id } = req.params;
    try {
      const pedido = await prisma.pedido.findUnique({
        where: { id },
        select: {
          id: true, numeroPedido: true, status: true,
          total: true, tempoEstimado: true, createdAt: true, entregueAt: true,
          historico: { orderBy: { createdAt: 'asc' } },
        },
      });

      if (!pedido) return res.status(404).json({ error: 'Pedido não encontrado' });
      res.json(pedido);
    } catch (error) {
      res.status(500).json({ error: 'Erro ao buscar pedido' });
    }
  },

  /**
   * GET /api/pedidos  (admin)
   */
  async listar(req, res) {
    const { status, page = 1, limit = 20, busca } = req.query;

    try {
      const where = {};
      if (status) where.status = status;
      if (busca) {
        where.OR = [
          { nomeCliente: { contains: busca } },
          { whatsappCliente: { contains: busca } },
          { numeroPedido: isNaN(busca) ? undefined : parseInt(busca) },
        ].filter(Boolean);
      }

      const [pedidos, total] = await Promise.all([
        prisma.pedido.findMany({
          where,
          include: {
            itens: { include: { produto: { select: { nome: true } } } },
          },
          orderBy: { createdAt: 'desc' },
          skip: (page - 1) * limit,
          take: parseInt(limit),
        }),
        prisma.pedido.count({ where }),
      ]);

      res.json({ pedidos, total, page: parseInt(page), totalPages: Math.ceil(total / limit) });
    } catch (error) {
      res.status(500).json({ error: 'Erro ao listar pedidos' });
    }
  },

  /**
   * PATCH /api/pedidos/:id/status  (admin)
   */
  async atualizarStatus(req, res) {
    const { id } = req.params;
    const { status, mensagem } = req.body;

    const statusValidos = ['CONFIRMADO', 'PREPARANDO', 'SAIU_ENTREGA', 'ENTREGUE', 'CANCELADO'];
    if (!statusValidos.includes(status)) {
      return res.status(400).json({ error: 'Status inválido' });
    }

    try {
      const pedido = await prisma.pedido.update({
        where: { id },
        data: {
          status,
          entregueAt: status === 'ENTREGUE' ? new Date() : undefined,
          historico: {
            create: { status, mensagem },
          },
        },
        include: { itens: { include: { produto: true } } },
      });

      // Notificar cliente e admin
      const io = req.app.get('io');
      if (io) {
        io.to(`pedido-${id}`).emit('pedido:status', { id, status, mensagem });
        io.to('admin-room').emit('pedido:atualizado', { id, status });
      }

      // Notificar cliente no WhatsApp
      try {
        const { notificarClienteStatus } = require('../services/whatsapp.service');
        await notificarClienteStatus(pedido, status);
      } catch (e) { /* silent */ }

      res.json(pedido);
    } catch (error) {
      res.status(500).json({ error: 'Erro ao atualizar status' });
    }
  },

  /**
   * GET /api/pedidos/:id  (admin)
   */
  async buscar(req, res) {
    const { id } = req.params;
    try {
      const pedido = await prisma.pedido.findUnique({
        where: { id },
        include: {
          itens: {
            include: {
              produto: true,
              adicionais: { include: { adicional: true } },
            },
          },
          historico: { orderBy: { createdAt: 'asc' } },
          cupom: true,
        },
      });

      if (!pedido) return res.status(404).json({ error: 'Pedido não encontrado' });
      res.json(pedido);
    } catch (error) {
      res.status(500).json({ error: 'Erro ao buscar pedido' });
    }
  },
};

module.exports = pedidosController;
