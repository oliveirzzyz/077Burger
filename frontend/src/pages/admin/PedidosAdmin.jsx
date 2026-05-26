// src/pages/admin/PedidosAdmin.jsx
import { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, RefreshCw, ChevronDown, Eye, Clock } from 'lucide-react';
import toast from 'react-hot-toast';
import { pedidosApi } from '../../services/api';
import { io } from 'socket.io-client';

const STATUS_OPTIONS = [
  { value: '',             label: 'Todos' },
  { value: 'PENDENTE',     label: 'Pendentes' },
  { value: 'CONFIRMADO',   label: 'Confirmados' },
  { value: 'PREPARANDO',   label: 'Preparando' },
  { value: 'SAIU_ENTREGA', label: 'Em Entrega' },
  { value: 'ENTREGUE',     label: 'Entregues' },
  { value: 'CANCELADO',    label: 'Cancelados' },
];

const NEXT_STATUS = {
  PENDENTE:     'CONFIRMADO',
  CONFIRMADO:   'PREPARANDO',
  PREPARANDO:   'SAIU_ENTREGA',
  SAIU_ENTREGA: 'ENTREGUE',
};

const NEXT_LABEL = {
  PENDENTE:     '✅ Confirmar',
  CONFIRMADO:   '👨‍🍳 Preparando',
  PREPARANDO:   '🛵 Saiu p/ Entrega',
  SAIU_ENTREGA: '✅ Marcar Entregue',
};

const STATUS_COLORS = {
  PENDENTE:     'badge-yellow',
  CONFIRMADO:   'badge-blue',
  PREPARANDO:   'badge-blue',
  SAIU_ENTREGA: 'badge-red',
  ENTREGUE:     'badge-green',
  CANCELADO:    'badge bg-gray-800 text-gray-400',
};

export default function PedidosAdmin() {
  const [pedidos, setPedidos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtroStatus, setFiltroStatus] = useState('');
  const [busca, setBusca] = useState('');
  const [pedidoAberto, setPedidoAberto] = useState(null);
  const [atualizando, setAtualizando] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await pedidosApi.list({ status: filtroStatus, busca, limit: 50 });
      setPedidos(data.pedidos);
    } catch { toast.error('Erro ao carregar pedidos'); }
    finally { setLoading(false); }
  }, [filtroStatus, busca]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    const socket = io(import.meta.env.VITE_API_URL?.replace('/api', '') || '', { path: '/socket.io' });
    socket.emit('join:admin');
    socket.on('novo:pedido', () => load());
    socket.on('pedido:atualizado', () => load());
    return () => socket.disconnect();
  }, [load]);

  const handleAvancarStatus = async (pedido) => {
    const novoStatus = NEXT_STATUS[pedido.status];
    if (!novoStatus) return;
    setAtualizando(pedido.id);
    try {
      await pedidosApi.atualizarStatus(pedido.id, novoStatus);
      toast.success(`Status atualizado: ${novoStatus}`);
      load();
    } catch { toast.error('Erro ao atualizar status'); }
    finally { setAtualizando(null); }
  };

  const handleCancelar = async (pedido) => {
    if (!confirm('Cancelar este pedido?')) return;
    setAtualizando(pedido.id);
    try {
      await pedidosApi.atualizarStatus(pedido.id, 'CANCELADO', 'Cancelado pelo administrador');
      toast.success('Pedido cancelado');
      load();
    } catch { toast.error('Erro ao cancelar'); }
    finally { setAtualizando(null); }
  };

  return (
    <div className="space-y-5 max-w-7xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-white font-bold text-2xl font-display">Pedidos</h1>
          <p className="text-brand-text-muted text-sm">{pedidos.length} pedido(s)</p>
        </div>
        <button onClick={load} className="btn-ghost p-2" title="Atualizar">
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Filtros */}
      <div className="flex flex-wrap gap-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-text-muted" />
          <input
            className="input pl-9 py-2.5 text-sm w-56"
            placeholder="Buscar pedido..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
        </div>
        <select
          className="input py-2.5 text-sm w-44"
          value={filtroStatus}
          onChange={(e) => setFiltroStatus(e.target.value)}
        >
          {STATUS_OPTIONS.map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>
      </div>

      {/* Lista */}
      {loading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => <div key={i} className="skeleton h-20 rounded-2xl" />)}
        </div>
      ) : pedidos.length === 0 ? (
        <div className="card p-12 text-center">
          <p className="text-5xl mb-3">📋</p>
          <p className="text-brand-text-muted">Nenhum pedido encontrado</p>
        </div>
      ) : (
        <div className="space-y-3">
          <AnimatePresence>
            {pedidos.map((pedido) => (
              <motion.div
                key={pedido.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="card p-4"
              >
                <div className="flex flex-wrap items-start gap-4">
                  {/* Info principal */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 flex-wrap mb-2">
                      <span className="text-white font-bold">#{pedido.numeroPedido}</span>
                      <span className={STATUS_COLORS[pedido.status] || 'badge'}>{pedido.status}</span>
                      <span className="text-xs text-brand-text-muted">
                        {pedido.tipo === 'DELIVERY' ? '🛵 Delivery' : '🏠 Retirada'}
                      </span>
                    </div>
                    <p className="text-white font-medium">{pedido.nomeCliente}</p>
                    <div className="flex items-center gap-3 mt-1 text-xs text-brand-text-muted">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {new Date(pedido.createdAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                      <span>{pedido.itens?.length || 0} item(s)</span>
                    </div>
                  </div>

                  {/* Valor */}
                  <div className="text-right">
                    <p className="text-brand-red font-bold text-lg">R$ {pedido.total.toFixed(2)}</p>
                    <p className="text-brand-text-muted text-xs">{pedido.formaPagamento}</p>
                  </div>

                  {/* Ações */}
                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      onClick={() => setPedidoAberto(pedidoAberto?.id === pedido.id ? null : pedido)}
                      className="btn-ghost p-2 text-xs flex items-center gap-1"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Detalhes
                      <ChevronDown className={`w-3 h-3 transition-transform ${pedidoAberto?.id === pedido.id ? 'rotate-180' : ''}`} />
                    </button>

                    {NEXT_STATUS[pedido.status] && (
                      <button
                        onClick={() => handleAvancarStatus(pedido)}
                        disabled={atualizando === pedido.id}
                        className="btn-primary text-xs py-2 px-3 disabled:opacity-50"
                      >
                        {atualizando === pedido.id ? '...' : NEXT_LABEL[pedido.status]}
                      </button>
                    )}

                    {!['ENTREGUE', 'CANCELADO'].includes(pedido.status) && (
                      <button
                        onClick={() => handleCancelar(pedido)}
                        disabled={atualizando === pedido.id}
                        className="text-xs text-red-400 hover:text-red-300 transition-colors px-2 py-1"
                      >
                        Cancelar
                      </button>
                    )}
                  </div>
                </div>

                {/* Detalhes expandíveis */}
                <AnimatePresence>
                  {pedidoAberto?.id === pedido.id && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="mt-4 pt-4 border-t border-brand-border space-y-3">
                        {/* Itens */}
                        <div>
                          <p className="text-brand-text-muted text-xs uppercase tracking-wider mb-2">Itens</p>
                          {pedido.itens?.map((item) => (
                            <div key={item.id} className="text-sm">
                              <span className="text-white">{item.quantidade}x {item.produto?.nome}</span>
                              <span className="text-brand-text-muted ml-2">
                                R$ {item.subtotal.toFixed(2)}
                              </span>
                              {item.observacoes && (
                                <p className="text-brand-text-muted text-xs pl-4 italic">"{item.observacoes}"</p>
                              )}
                            </div>
                          ))}
                        </div>

                        {/* Endereço */}
                        {pedido.tipo === 'DELIVERY' && pedido.enderecoRua && (
                          <div>
                            <p className="text-brand-text-muted text-xs uppercase tracking-wider mb-1">Endereço</p>
                            <p className="text-white text-sm">
                              {pedido.enderecoRua}, {pedido.enderecoNumero}
                              {pedido.enderecoComp && ` - ${pedido.enderecoComp}`}
                              <br />
                              {pedido.enderecoBairro} - {pedido.enderecoCidade}
                            </p>
                          </div>
                        )}

                        {/* WhatsApp */}
                        <div className="flex items-center gap-3">
                          <a
                            href={`https://wa.me/55${pedido.whatsappCliente}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-green-400 hover:text-green-300 text-sm flex items-center gap-2"
                          >
                            <span>📱</span> {pedido.whatsappCliente}
                          </a>
                        </div>

                        {/* Obs */}
                        {pedido.observacoes && (
                          <p className="text-brand-text-muted text-sm italic">📝 "{pedido.observacoes}"</p>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
