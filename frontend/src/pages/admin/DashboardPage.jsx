// src/pages/admin/DashboardPage.jsx
// Dashboard melhorado com: notificação sonora, pedidos pendentes em destaque,
// faturamento de hoje em tamanho grande e link rápido para o cardápio

import { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  TrendingUp, ShoppingBag, Users, DollarSign,
  Bell, BellOff, QrCode, ExternalLink, Clock,
  ChevronRight, AlertCircle,
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer,
} from 'recharts';
import { dashboardApi, pedidosApi } from '../../services/api';
import { io } from 'socket.io-client';
import { useOrderSound } from '../../hooks/useOrderSound';
import toast from 'react-hot-toast';

const STATUS_CONFIG = {
  PENDENTE:     { label: 'Pendentes',   color: 'text-yellow-400', bg: 'bg-yellow-900/20 border-yellow-800', emoji: '⏳' },
  PREPARANDO:   { label: 'Preparando',  color: 'text-blue-400',   bg: 'bg-blue-900/20 border-blue-800',   emoji: '👨‍🍳' },
  SAIU_ENTREGA: { label: 'Em Entrega',  color: 'text-purple-400', bg: 'bg-purple-900/20 border-purple-800',emoji: '🛵' },
  ENTREGUE:     { label: 'Entregues',   color: 'text-green-400',  bg: 'bg-green-900/20 border-green-800', emoji: '✅' },
};

export default function DashboardPage() {
  const navigate = useNavigate();
  const [data, setData]           = useState(null);
  const [loading, setLoading]     = useState(true);
  const [somAtivo, setSomAtivo]   = useState(true);
  const [novoPedido, setNovoPedido] = useState(null);
  const { playSound }             = useOrderSound();

  const loadData = useCallback(() => {
    dashboardApi.get().then(setData).catch(() => {}).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadData();

    const socket = io(
      import.meta.env.VITE_API_URL?.replace('/api', '') || '',
      { path: '/socket.io', transports: ['websocket', 'polling'] }
    );
    socket.emit('join:admin');

    socket.on('novo:pedido', (pedido) => {
      // Tocar som se estiver ativo
      if (somAtivo) playSound();

      // Mostrar alerta de novo pedido
      setNovoPedido(pedido);
      setTimeout(() => setNovoPedido(null), 8000);

      // Notificação toast
      toast(`🍔 Novo pedido #${pedido.numeroPedido} — ${pedido.nomeCliente}`, {
        duration: 6000,
        style: {
          background: '#E63946',
          color: '#fff',
          fontWeight: 'bold',
        },
      });

      // Recarregar dados
      loadData();
    });

    return () => socket.disconnect();
  }, [somAtivo, loadData, playSound]);

  if (loading) return (
    <div className="space-y-4 max-w-7xl">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => <div key={i} className="skeleton h-28 rounded-2xl" />)}
      </div>
      <div className="skeleton h-64 rounded-2xl" />
    </div>
  );

  if (!data) return null;

  const pedidosPorStatus = Object.fromEntries(
    (data.pedidosPorStatus || []).map((s) => [s.status, s._count.status])
  );
  const pendentes = pedidosPorStatus['PENDENTE'] || 0;

  const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
      <div className="bg-brand-card border border-brand-border rounded-xl p-3 text-sm shadow-xl">
        <p className="text-brand-text-muted mb-1">{label}</p>
        <p className="text-brand-red font-bold">R$ {payload[0]?.value?.toFixed(2)}</p>
      </div>
    );
  };

  return (
    <div className="space-y-5 max-w-7xl">

      {/* ── Alerta de novo pedido ────────────────────── */}
      <AnimatePresence>
        {novoPedido && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-brand-red border border-red-400 rounded-2xl p-4 flex items-center gap-4 cursor-pointer"
            onClick={() => { navigate('/admin/pedidos'); setNovoPedido(null); }}
          >
            <div className="text-3xl animate-bounce-soft">🍔</div>
            <div className="flex-1">
              <p className="text-white font-bold">Novo Pedido #{novoPedido.numeroPedido}!</p>
              <p className="text-red-100 text-sm">{novoPedido.nomeCliente} — Clique para ver</p>
            </div>
            <ChevronRight className="w-5 h-5 text-white" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Header ──────────────────────────────────── */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-white font-bold text-2xl font-display">Dashboard</h1>
          <p className="text-brand-text-muted text-sm">
            {new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Toggle som */}
          <button
            onClick={() => {
              setSomAtivo((v) => !v);
              toast(somAtivo ? '🔇 Som desativado' : '🔔 Som ativado');
            }}
            className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-sm transition-all ${
              somAtivo
                ? 'bg-green-900/30 border-green-700 text-green-400'
                : 'bg-brand-card border-brand-border text-brand-text-muted'
            }`}
            title={somAtivo ? 'Desativar som de notificação' : 'Ativar som de notificação'}
          >
            {somAtivo ? <Bell className="w-4 h-4" /> : <BellOff className="w-4 h-4" />}
            <span className="hidden sm:block">{somAtivo ? 'Som ativo' : 'Som mudo'}</span>
          </button>

          {/* QR Code rápido */}
          <button
            onClick={() => navigate('/admin/qrcode')}
            className="flex items-center gap-2 px-3 py-2 rounded-xl border border-brand-border bg-brand-card text-brand-text-muted hover:text-white text-sm transition-all"
          >
            <QrCode className="w-4 h-4" />
            <span className="hidden sm:block">QR Code</span>
          </button>

          {/* Ver cardápio */}
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-3 py-2 rounded-xl border border-brand-border bg-brand-card text-brand-text-muted hover:text-white text-sm transition-all"
          >
            <ExternalLink className="w-4 h-4" />
            <span className="hidden sm:block">Ver cardápio</span>
          </a>
        </div>
      </div>

      {/* ── Aviso de pendentes ───────────────────────── */}
      {pendentes > 0 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-yellow-900/20 border border-yellow-700 rounded-2xl p-4 flex items-center gap-4 cursor-pointer hover:bg-yellow-900/30 transition-all"
          onClick={() => navigate('/admin/pedidos')}
        >
          <AlertCircle className="w-6 h-6 text-yellow-400 flex-shrink-0" />
          <div className="flex-1">
            <p className="text-yellow-400 font-bold">
              {pendentes} pedido{pendentes > 1 ? 's' : ''} aguardando confirmação!
            </p>
            <p className="text-yellow-400/70 text-sm">Clique aqui para confirmar agora</p>
          </div>
          <ChevronRight className="w-5 h-5 text-yellow-400" />
        </motion.div>
      )}

      {/* ── Stats principais ─────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Hoje', value: `R$ ${(data.totalHoje || 0).toFixed(2)}`,  icon: DollarSign,  color: 'text-green-400',  bg: 'bg-green-900/20 border-green-800',   big: true },
          { label: 'Pedidos hoje', value: data.pedidosHoje,                   icon: ShoppingBag, color: 'text-brand-red',  bg: 'bg-brand-red/10 border-brand-red/30' },
          { label: 'Este mês',     value: `R$ ${(data.totalMes || 0).toFixed(2)}`,icon: TrendingUp, color: 'text-blue-400', bg: 'bg-blue-900/20 border-blue-800' },
          { label: 'Clientes',     value: data.totalClientes,                  icon: Users,       color: 'text-purple-400', bg: 'bg-purple-900/20 border-purple-800' },
        ].map((card, i) => (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className={`card border p-5 ${card.bg}`}
          >
            <div className={`w-10 h-10 rounded-xl bg-brand-dark flex items-center justify-center ${card.color} mb-3`}>
              <card.icon className="w-5 h-5" />
            </div>
            <p className={`text-white font-bold ${card.big ? 'text-3xl' : 'text-2xl'}`}>{card.value}</p>
            <p className="text-brand-text-muted text-sm mt-1">{card.label}</p>
          </motion.div>
        ))}
      </div>

      {/* ── Status dos pedidos do dia ─────────────────── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {Object.entries(STATUS_CONFIG).map(([status, cfg]) => (
          <button
            key={status}
            onClick={() => navigate('/admin/pedidos')}
            className={`card border p-4 text-left hover:scale-105 transition-transform ${cfg.bg}`}
          >
            <span className="text-2xl">{cfg.emoji}</span>
            <p className={`text-2xl font-bold mt-2 ${cfg.color}`}>{pedidosPorStatus[status] || 0}</p>
            <p className="text-brand-text-muted text-xs mt-1">{cfg.label}</p>
          </button>
        ))}
      </div>

      {/* ── Gráfico + Top produtos ───────────────────── */}
      <div className="grid lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 card p-5">
          <h3 className="text-white font-bold mb-4">📈 Faturamento — Últimos 7 dias</h3>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={data.faturamento7dias || []}>
              <defs>
                <linearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#E63946" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#E63946" stopOpacity={0}   />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#2A2A2A" />
              <XAxis dataKey="data" tick={{ fill: '#888', fontSize: 11 }} />
              <YAxis tick={{ fill: '#888', fontSize: 11 }} tickFormatter={(v) => `R$${v}`} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="total" stroke="#E63946" strokeWidth={2} fill="url(#grad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="card p-5">
          <h3 className="text-white font-bold mb-4">🏆 Mais Vendidos</h3>
          <div className="space-y-3">
            {(data.topProdutos || []).map((p, i) => (
              <div key={p.nome} className="flex items-center gap-3">
                <span className="text-brand-text-muted text-xs w-5">#{i + 1}</span>
                {p.imagem && (
                  <img src={p.imagem} alt={p.nome} className="w-9 h-9 rounded-lg object-cover flex-shrink-0" />
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-white text-sm font-medium truncate">{p.nome}</p>
                  <p className="text-brand-text-muted text-xs">{p.totalVendas} vendas</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Últimos pedidos ──────────────────────────── */}
      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-white font-bold">Últimos Pedidos</h3>
          <button
            onClick={() => navigate('/admin/pedidos')}
            className="text-brand-red text-sm hover:underline flex items-center gap-1"
          >
            Ver todos <ChevronRight className="w-3 h-3" />
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-brand-border">
                {['#', 'Cliente', 'Tipo', 'Total', 'Status', 'Hora'].map((h) => (
                  <th key={h} className="text-left text-brand-text-muted text-xs uppercase tracking-wider py-2 pr-4 font-medium">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-border">
              {(data.ultimosPedidos || []).map((p) => (
                <tr
                  key={p.id}
                  className="hover:bg-brand-card/60 transition-colors cursor-pointer"
                  onClick={() => navigate('/admin/pedidos')}
                >
                  <td className="py-3 pr-4 text-brand-text-muted font-mono text-xs">#{p.numeroPedido}</td>
                  <td className="py-3 pr-4 text-white font-medium">{p.nomeCliente}</td>
                  <td className="py-3 pr-4 text-xs">{p.tipo === 'DELIVERY' ? '🛵 Delivery' : '🏠 Retirada'}</td>
                  <td className="py-3 pr-4 text-brand-red font-bold">R$ {p.total.toFixed(2)}</td>
                  <td className="py-3 pr-4"><StatusBadge status={p.status} /></td>
                  <td className="py-3 text-brand-text-muted text-xs flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {new Date(p.createdAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {(!data.ultimosPedidos?.length) && (
            <div className="py-8 text-center text-brand-text-muted text-sm">
              Nenhum pedido ainda hoje
            </div>
          )}
        </div>
      </div>

    </div>
  );
}

function StatusBadge({ status }) {
  const map = {
    PENDENTE:     { label: 'Pendente',   cls: 'badge-yellow' },
    CONFIRMADO:   { label: 'Confirmado', cls: 'badge-blue'   },
    PREPARANDO:   { label: 'Preparando', cls: 'badge-blue'   },
    SAIU_ENTREGA: { label: 'Em entrega', cls: 'badge-red'    },
    ENTREGUE:     { label: 'Entregue',   cls: 'badge-green'  },
    CANCELADO:    { label: 'Cancelado',  cls: 'badge bg-gray-800 text-gray-400' },
  };
  const { label, cls } = map[status] || { label: status, cls: 'badge' };
  return <span className={cls}>{label}</span>;
}
