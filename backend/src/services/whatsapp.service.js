// src/services/whatsapp.service.js
// Integração com WhatsApp para envio de pedidos

const logger = require('../utils/logger');

const STATUS_MENSAGENS = {
  CONFIRMADO:    '✅ Pedido *confirmado*! Estamos preparando o seu pedido.',
  PREPARANDO:    '👨‍🍳 Seu pedido está sendo *preparado* na cozinha!',
  SAIU_ENTREGA:  '🛵 Seu pedido *saiu para entrega*! Aguarde em casa.',
  ENTREGUE:      '🎉 Pedido *entregue*! Obrigado pela preferência. Bom apetite!',
  CANCELADO:     '❌ Infelizmente seu pedido foi *cancelado*. Entre em contato conosco.',
};

/**
 * Formata mensagem completa do pedido para a loja
 */
function formatarMensagemLoja(pedido) {
  const { itens, nomeCliente, whatsappCliente, tipo,
          formaPagamento, trocoParA, subtotal, taxaEntrega,
          desconto, total, observacoes, numeroPedido,
          enderecoRua, enderecoNumero, enderecoComp, enderecoBairro, enderecoCidade } = pedido;

  const hora = new Date().toLocaleString('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });

  let msg = `🍔 *NOVO PEDIDO #${numeroPedido}*\n`;
  msg += `━━━━━━━━━━━━━━━━━━━━━\n`;
  msg += `📅 *${hora}*\n\n`;

  msg += `👤 *Cliente:* ${nomeCliente}\n`;
  msg += `📱 *WhatsApp:* ${whatsappCliente}\n`;
  msg += `📦 *Tipo:* ${tipo === 'DELIVERY' ? '🛵 Delivery' : '🏠 Retirada'}\n\n`;

  msg += `🛒 *ITENS DO PEDIDO:*\n`;
  msg += `───────────────────\n`;

  for (const item of itens) {
    const nomeProd = item.produto?.nome || item._nomeProduto || '?';
    msg += `*${item.quantidade}x ${nomeProd}*`;
    msg += ` - R$ ${(item.precoUnit * item.quantidade).toFixed(2)}\n`;

    if (item.adicionais?.length) {
      for (const ad of item.adicionais) {
        const nomeAd = ad.adicional?.nome || '?';
        msg += `  ➕ ${ad.quantidade}x ${nomeAd} (+R$ ${(ad.precoUnit * ad.quantidade).toFixed(2)})\n`;
      }
    }

    if (item.observacoes) {
      msg += `  📝 _${item.observacoes}_\n`;
    }
  }

  if (observacoes) {
    msg += `\n📝 *Obs. do pedido:* ${observacoes}\n`;
  }

  msg += `\n💰 *VALORES:*\n`;
  msg += `───────────────────\n`;
  msg += `Subtotal: R$ ${subtotal.toFixed(2)}\n`;

  if (tipo === 'DELIVERY') {
    msg += `Taxa de entrega: R$ ${taxaEntrega.toFixed(2)}\n`;
  }
  if (desconto > 0) {
    msg += `Desconto (cupom): -R$ ${desconto.toFixed(2)}\n`;
  }

  msg += `*TOTAL: R$ ${total.toFixed(2)}*\n\n`;

  const pagamentos = {
    PIX: '💠 PIX',
    DINHEIRO: '💵 Dinheiro',
    CARTAO_CREDITO: '💳 Cartão de Crédito',
    CARTAO_DEBITO: '💳 Cartão de Débito',
  };
  msg += `💳 *Pagamento:* ${pagamentos[formaPagamento] || formaPagamento}\n`;

  if (formaPagamento === 'DINHEIRO' && trocoParA) {
    msg += `  💵 Troco para: R$ ${trocoParA.toFixed(2)}\n`;
    msg += `  💰 Troco: R$ ${(trocoParA - total).toFixed(2)}\n`;
  }

  if (tipo === 'DELIVERY') {
    msg += `\n📍 *ENDEREÇO DE ENTREGA:*\n`;
    msg += `───────────────────\n`;
    msg += `${enderecoRua}, ${enderecoNumero}`;
    if (enderecoComp) msg += ` - ${enderecoComp}`;
    msg += `\n${enderecoBairro} - ${enderecoCidade}\n`;
  }

  msg += `\n━━━━━━━━━━━━━━━━━━━━━\n`;
  msg += `_Burger House - Sistema de Pedidos_`;

  return msg;
}

/**
 * Envia mensagem via Z-API
 */
async function enviarMensagemZAPI(numero, mensagem) {
  const { WHATSAPP_API_URL, WHATSAPP_INSTANCE, WHATSAPP_TOKEN, WHATSAPP_CLIENT_TOKEN } = process.env;

  if (!WHATSAPP_API_URL || !WHATSAPP_INSTANCE || !WHATSAPP_TOKEN) {
    logger.warn('WhatsApp não configurado. Mensagem não enviada.');
    return;
  }

  // Formatar número (apenas dígitos)
  const numeroFormatado = numero.replace(/\D/g, '');

  const response = await fetch(
    `${WHATSAPP_API_URL}/instances/${WHATSAPP_INSTANCE}/token/${WHATSAPP_TOKEN}/send-text`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Client-Token': WHATSAPP_CLIENT_TOKEN || '',
      },
      body: JSON.stringify({
        phone: numeroFormatado,
        message: mensagem,
      }),
    }
  );

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`WhatsApp API error: ${err}`);
  }

  return response.json();
}

/**
 * Envia pedido completo para a loja
 */
async function enviarPedidoWhatsApp(pedido, whatsappLoja) {
  if (!whatsappLoja) {
    logger.warn('WhatsApp da loja não configurado');
    return;
  }

  const mensagem = formatarMensagemLoja(pedido);
  await enviarMensagemZAPI(whatsappLoja, mensagem);
  logger.info(`Pedido #${pedido.numeroPedido} enviado para WhatsApp da loja`);
}

/**
 * Notifica cliente sobre mudança de status
 */
async function notificarClienteStatus(pedido, status) {
  if (!pedido.whatsappCliente) return;

  const msg = STATUS_MENSAGENS[status];
  if (!msg) return;

  let mensagem = `${msg}\n\n`;
  mensagem += `*Pedido #${pedido.numeroPedido}* - Burger House 🍔\n`;

  if (status === 'SAIU_ENTREGA') {
    mensagem += `\nTempo estimado: 20-40 minutos ⏱️`;
  }

  await enviarMensagemZAPI(pedido.whatsappCliente, mensagem);
}

module.exports = { enviarPedidoWhatsApp, notificarClienteStatus, formatarMensagemLoja };
