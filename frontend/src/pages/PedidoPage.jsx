// src/pages/PedidoPage.jsx
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle, Clock, ChefHat, Bike, Home, X, Share2 } from 'lucide-react';
import { pedidosApi } from '../services/api';
import { io } from 'socket.io-client';
import toast from 'react-hot-toast';

const STEPS = [
  { status: 'PENDENTE',     icon: Clock,       label: 'Pedido Recebido',       desc: 'Aguardando confirmação da loja' },
  { status: 'CONFIRMADO',   icon: CheckCircle, label: 'Confirmado',            desc: 'A loja confirmou seu pedido' },
  { status: 'PREPARANDO',   icon: ChefHat,     label: 'Preparando',            desc: 'Seu pedido está sendo feito' },
  { status: 'SAIU_ENTREGA', icon: Bike,        label: 'Saiu para Entrega',     desc: 'O entregador está a caminho' },
  { status: 'ENTREGUE',     icon: Home,        label: 'Entregue',              desc: 'Bom apetite! 😋' },
];

const STEP_INDEX = Object.fromEntries(STEPS.map((s, i) => [s.status, i]));

export default function PedidoPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [pedido, setPedido] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const data = await pedidosApi.status(id);
        setPedido(data);
      } catch { toast.error('Pedido não encontrado'); navigate('/'); }
      finally { setLoading(false); }
    }
    load();

    // Socket.IO para status em tempo real
    const socket = io(import.meta.env.VITE_API_URL?.replace('/api', '') || '', { path: '/socket.io' });
    socket.emit('join:pedido', id);
    socket.on('pedido:status', ({ status }) => {
      setPedido((p) => p ? { ...p, status } : p);
      const step = STEPS.find((s) => s.status === status);
      if (step) toast.success(step.label, { icon: '🍔' });
    });
    return () => socket.disconnect();
  }, [id]);

  if (loading) return (
    <div className="min-h-screen bg-brand-black flex items-center justify-center">
      <div className="w-10 h-10 border-4 border-brand-red border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!pedido) return null;

  const currentStep = STEP_INDEX[pedido.status] ?? 0;
  const isCancelled = pedido.status === 'CANCELADO';

  return (
    <div className="min-h-screen bg-brand-black">
      {/* Header */}
      <header className="bg-brand-dark border-b border-brand-border">
        <div className="max-w-lg mx-auto px-4 h-16 flex items-center justify-between">
          <div>
            <h1 className="font-bold text-white">Pedido #{pedido.numeroPedido}</h1>
            <p className="text-brand-text-muted text-xs">
              {new Date(pedido.createdAt).toLocaleString('pt-BR')}
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => { navigator.share?.({ title: 'Meu pedido', url: window.location.href }); }}
              className="btn-ghost p-2"
            >
              <Share2 className="w-4 h-4" />
            </button>
            <button onClick={() => navigate('/')} className="btn-ghost p-2">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-lg mx-auto px-4 py-8 space-y-6">
        {/* Status atual destaque */}
        <motion.div
          key={pedido.status}
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className={`card p-6 text-center ${isCancelled ? 'border-red-800 bg-red-900/10' : 'border-brand-red bg-brand-red/5'}`}
        >
          {isCancelled ? (
            <>
              <div className="text-5xl mb-3">❌</div>
              <h2 className="text-white font-bold text-xl">Pedido Cancelado</h2>
              <p className="text-brand-text-muted text-sm mt-1">Entre em contato com a loja para mais informações.</p>
            </>
          ) : currentStep === STEPS.length - 1 ? (
            <>
              <div className="text-5xl mb-3 animate-bounce-soft">🎉</div>
              <h2 className="text-white font-bold text-xl">Pedido Entregue!</h2>
              <p className="text-brand-text-muted text-sm mt-1">Bom apetite! Esperamos que curta cada mordida 😋</p>
            </>
          ) : (
            <>
              <div className="relative w-16 h-16 mx-auto mb-4">
                <div className="absolute inset-0 bg-brand-red/20 rounded-full animate-ping" />
                <div className="relative w-16 h-16 bg-brand-red rounded-full flex items-center justify-center">
                  {(() => { const S = STEPS[currentStep]; return <S.icon className="w-7 h-7 text-white" />; })()}
                </div>
              </div>
              <h2 className="text-white font-bold text-xl">{STEPS[currentStep].label}</h2>
              <p className="text-brand-text-muted text-sm mt-1">{STEPS[currentStep].desc}</p>
              {pedido.tempoEstimado && currentStep < 3 && (
                <div className="mt-3 inline-flex items-center gap-2 bg-brand-card px-4 py-2 rounded-full border border-brand-border">
                  <Clock className="w-3.5 h-3.5 text-brand-red" />
                  <span className="text-white text-sm font-medium">~{pedido.tempoEstimado} min</span>
                </div>
              )}
            </>
          )}
        </motion.div>

        {/* Timeline */}
        {!isCancelled && (
          <div className="card p-5">
            <h3 className="text-white font-bold mb-5">Acompanhe seu pedido</h3>
            <div className="space-y-0">
              {STEPS.map((step, i) => {
                const done = i <= currentStep;
                const active = i === currentStep;
                const Icon = step.icon;
                return (
                  <div key={step.status} className="flex gap-4">
                    {/* Linha vertical */}
                    <div className="flex flex-col items-center">
                      <motion.div
                        initial={false}
                        animate={{ backgroundColor: done ? '#E63946' : '#2A2A2A', scale: active ? 1.2 : 1 }}
                        className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 border-2"
                        style={{ borderColor: done ? '#E63946' : '#2A2A2A' }}
                      >
                        <Icon className={`w-4 h-4 ${done ? 'text-white' : 'text-brand-muted'}`} />
                      </motion.div>
                      {i < STEPS.length - 1 && (
                        <motion.div
                          initial={false}
                          animate={{ backgroundColor: i < currentStep ? '#E63946' : '#2A2A2A' }}
                          className="w-0.5 h-8 my-1"
                        />
                      )}
                    </div>
                    {/* Texto */}
                    <div className="pt-1.5 pb-6">
                      <p className={`font-semibold text-sm ${done ? 'text-white' : 'text-brand-text-muted'}`}>
                        {step.label}
                      </p>
                      <p className={`text-xs mt-0.5 ${active ? 'text-brand-red' : 'text-brand-text-muted'}`}>
                        {step.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Resumo valores */}
        <div className="card p-5 space-y-3">
          <h3 className="text-white font-bold">Resumo</h3>
          <div className="flex justify-between text-sm">
            <span className="text-brand-text-muted">Total do pedido</span>
            <span className="text-brand-red font-bold text-base">
              {pedido.total?.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
            </span>
          </div>
        </div>

        {/* Botão voltar */}
        <button onClick={() => navigate('/')} className="btn-secondary w-full">
          Ver Cardápio
        </button>
      </div>
    </div>
  );
}
