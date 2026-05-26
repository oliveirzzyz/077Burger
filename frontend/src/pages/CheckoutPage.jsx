// src/pages/CheckoutPage.jsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft, MapPin, Smartphone, User, CreditCard,
  Banknote, QrCode, Home, Store, ChevronDown, ChevronUp,
  CheckCircle, Tag,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useCartStore } from '../stores/cartStore';
import { pedidosApi, configApi } from '../services/api';

const PAYMENT_METHODS = [
  { id: 'PIX', label: 'PIX', icon: QrCode, desc: 'Desconto especial', color: 'text-green-400' },
  { id: 'DINHEIRO', label: 'Dinheiro', icon: Banknote, desc: 'Troco se necessário', color: 'text-yellow-400' },
  { id: 'CARTAO_CREDITO', label: 'Cartão de Crédito', icon: CreditCard, desc: 'Crédito na entrega', color: 'text-blue-400' },
  { id: 'CARTAO_DEBITO', label: 'Cartão de Débito', icon: CreditCard, desc: 'Débito na entrega', color: 'text-purple-400' },
];

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { items, subtotal, desconto, cupom, clearCart } = useCartStore();

  const [config, setConfig] = useState(null);
  const [loading, setLoading] = useState(false);
  const [tipo, setTipo] = useState('DELIVERY'); // DELIVERY | RETIRADA
  const [pagamento, setPagamento] = useState('PIX');
  const [troco, setTroco] = useState('');
  const [mostrarResumo, setMostrarResumo] = useState(false);
  const [form, setForm] = useState({
    nome: '', whatsapp: '',
    rua: '', numero: '', complemento: '', bairro: '', cidade: '',
    observacoes: '',
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (items.length === 0) { navigate('/'); return; }
    configApi.get().then(setConfig).catch(() => {});
  }, []);

  const taxaEntrega = tipo === 'DELIVERY' ? (config?.taxaEntregaPadrao || 6) : 0;
  const total = subtotal - desconto + taxaEntrega;

  const set = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }));
    if (errors[field]) setErrors((err) => ({ ...err, [field]: null }));
  };

  function validate() {
    const e = {};
    if (!form.nome.trim()) e.nome = 'Informe seu nome';
    if (!form.whatsapp.replace(/\D/g, '') || form.whatsapp.replace(/\D/g, '').length < 10)
      e.whatsapp = 'WhatsApp inválido';
    if (tipo === 'DELIVERY') {
      if (!form.rua.trim()) e.rua = 'Informe a rua';
      if (!form.numero.trim()) e.numero = 'Informe o número';
      if (!form.bairro.trim()) e.bairro = 'Informe o bairro';
      if (!form.cidade.trim()) e.cidade = 'Informe a cidade';
    }
    if (pagamento === 'DINHEIRO' && troco && parseFloat(troco) < total) {
      e.troco = 'Troco deve ser maior que o total';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) { toast.error('Preencha os campos obrigatórios'); return; }

    setLoading(true);
    try {
      const pedidoData = {
        nomeCliente: form.nome.trim(),
        whatsappCliente: form.whatsapp.replace(/\D/g, ''),
        tipo,
        enderecoRua: form.rua,
        enderecoNumero: form.numero,
        enderecoComp: form.complemento,
        enderecoBairro: form.bairro,
        enderecoCidade: form.cidade,
        formaPagamento: pagamento,
        trocoParA: pagamento === 'DINHEIRO' && troco ? parseFloat(troco) : null,
        cupomCodigo: cupom?.codigo || null,
        observacoes: form.observacoes,
        itens: items.map((item) => ({
          produtoId: item.produtoId,
          quantidade: item.quantidade,
          observacoes: item.observacoes,
          adicionais: (item.adicionais || []).map((ad) => ({
            adicionalId: ad.adicionalId,
            quantidade: ad.quantidade || 1,
          })),
        })),
      };

      const result = await pedidosApi.criar(pedidoData);
      clearCart();
      toast.success('Pedido realizado! 🎉');
      navigate(`/pedido/${result.pedido.id}`);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Erro ao realizar pedido. Tente novamente.');
    } finally {
      setLoading(false);
    }
  }

  const InputField = ({ label, field, placeholder, type = 'text', required = false, ...props }) => (
    <div>
      <label className="block text-sm font-medium text-brand-text-muted mb-1.5">
        {label} {required && <span className="text-brand-red">*</span>}
      </label>
      <input
        type={type}
        className={`input ${errors[field] ? 'border-red-500' : ''}`}
        placeholder={placeholder}
        value={form[field]}
        onChange={set(field)}
        {...props}
      />
      {errors[field] && <p className="text-red-400 text-xs mt-1">{errors[field]}</p>}
    </div>
  );

  return (
    <div className="min-h-screen bg-brand-black">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-brand-dark/95 backdrop-blur-xl border-b border-brand-border">
        <div className="max-w-2xl mx-auto px-4 h-16 flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="btn-ghost p-2 -ml-2">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="font-display font-bold text-white text-xl">Finalizar Pedido</h1>
        </div>
      </header>

      <form onSubmit={handleSubmit}>
        <div className="max-w-2xl mx-auto px-4 py-6 space-y-5 pb-32">

          {/* Tipo de pedido */}
          <Section title="Como deseja receber?" icon={<Home className="w-4 h-4" />}>
            <div className="grid grid-cols-2 gap-3">
              {[
                { id: 'DELIVERY', icon: '🛵', label: 'Entrega', desc: `+R$ ${(config?.taxaEntregaPadrao || 6).toFixed(2)}` },
                { id: 'RETIRADA', icon: '🏠', label: 'Retirada', desc: 'Sem taxa' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTipo(t.id)}
                  className={`p-4 rounded-2xl border-2 transition-all text-left ${
                    tipo === t.id ? 'border-brand-red bg-brand-red/10' : 'border-brand-border bg-brand-card'
                  }`}
                >
                  <span className="text-2xl">{t.icon}</span>
                  <p className="text-white font-bold mt-2">{t.label}</p>
                  <p className="text-brand-text-muted text-xs">{t.desc}</p>
                </button>
              ))}
            </div>
          </Section>

          {/* Dados pessoais */}
          <Section title="Seus dados" icon={<User className="w-4 h-4" />}>
            <div className="space-y-4">
              <InputField label="Nome completo" field="nome" placeholder="Seu nome" required />
              <InputField label="WhatsApp" field="whatsapp" placeholder="(11) 99999-9999" type="tel" required />
            </div>
          </Section>

          {/* Endereço (apenas delivery) */}
          {tipo === 'DELIVERY' && (
            <Section title="Endereço de entrega" icon={<MapPin className="w-4 h-4" />}>
              <div className="space-y-4">
                <InputField label="Rua / Avenida" field="rua" placeholder="Ex: Rua das Flores" required />
                <div className="grid grid-cols-2 gap-3">
                  <InputField label="Número" field="numero" placeholder="Ex: 123" required />
                  <InputField label="Complemento" field="complemento" placeholder="Apto, casa..." />
                </div>
                <InputField label="Bairro" field="bairro" placeholder="Ex: Centro" required />
                <InputField label="Cidade" field="cidade" placeholder="Ex: São Paulo" required />
              </div>
            </Section>
          )}

          {/* Pagamento */}
          <Section title="Forma de pagamento" icon={<CreditCard className="w-4 h-4" />}>
            <div className="space-y-2">
              {PAYMENT_METHODS.map((pm) => (
                <button
                  key={pm.id}
                  type="button"
                  onClick={() => setPagamento(pm.id)}
                  className={`w-full flex items-center gap-4 p-4 rounded-2xl border-2 transition-all ${
                    pagamento === pm.id ? 'border-brand-red bg-brand-red/10' : 'border-brand-border bg-brand-card'
                  }`}
                >
                  <div className={`w-10 h-10 rounded-xl bg-brand-dark flex items-center justify-center ${pm.color}`}>
                    <pm.icon className="w-5 h-5" />
                  </div>
                  <div className="text-left">
                    <p className="text-white font-semibold">{pm.label}</p>
                    <p className="text-brand-text-muted text-xs">{pm.desc}</p>
                  </div>
                  {pagamento === pm.id && (
                    <CheckCircle className="w-5 h-5 text-brand-red ml-auto" />
                  )}
                </button>
              ))}
            </div>

            {pagamento === 'DINHEIRO' && (
              <div className="mt-4">
                <label className="block text-sm font-medium text-brand-text-muted mb-1.5">
                  Precisa de troco para quanto?
                </label>
                <input
                  type="number"
                  className={`input ${errors.troco ? 'border-red-500' : ''}`}
                  placeholder="Ex: 50.00 (deixe vazio se não precisar)"
                  value={troco}
                  onChange={(e) => { setTroco(e.target.value); setErrors((er) => ({ ...er, troco: null })); }}
                  min={total}
                  step="0.01"
                />
                {errors.troco && <p className="text-red-400 text-xs mt-1">{errors.troco}</p>}
              </div>
            )}

            {pagamento === 'PIX' && config?.pixChave && (
              <div className="mt-4 bg-green-900/20 border border-green-800 rounded-xl p-4">
                <p className="text-green-400 text-sm font-semibold mb-1">Chave PIX</p>
                <p className="text-white text-sm">{config.pixChave}</p>
                {config.pixTitular && (
                  <p className="text-brand-text-muted text-xs mt-1">Titular: {config.pixTitular}</p>
                )}
                <p className="text-brand-text-muted text-xs mt-2">O pagamento é confirmado pelo entregador.</p>
              </div>
            )}
          </Section>

          {/* Observações */}
          <Section title="Observações" icon={<Tag className="w-4 h-4" />}>
            <textarea
              className="input resize-none"
              rows={3}
              placeholder="Alguma observação geral para o pedido?"
              value={form.observacoes}
              onChange={set('observacoes')}
              maxLength={300}
            />
          </Section>

          {/* Resumo do pedido */}
          <div className="card">
            <button
              type="button"
              onClick={() => setMostrarResumo(!mostrarResumo)}
              className="w-full flex items-center justify-between p-5"
            >
              <span className="text-white font-bold">Resumo do Pedido ({items.length} {items.length === 1 ? 'item' : 'itens'})</span>
              {mostrarResumo ? <ChevronUp className="w-4 h-4 text-brand-text-muted" /> : <ChevronDown className="w-4 h-4 text-brand-text-muted" />}
            </button>

            {mostrarResumo && (
              <div className="px-5 pb-5 space-y-3 border-t border-brand-border pt-4">
                {items.map((item) => (
                  <div key={item.key} className="flex justify-between text-sm">
                    <div>
                      <span className="text-white">{item.quantidade}x {item.nome}</span>
                      {item.adicionais?.map((ad) => (
                        <p key={ad.adicionalId} className="text-brand-text-muted text-xs pl-3">+ {ad.nome}</p>
                      ))}
                    </div>
                    <span className="text-brand-text-muted flex-shrink-0 ml-4">
                      {item.subtotal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer fixo */}
        <div className="fixed bottom-0 left-0 right-0 bg-brand-dark/98 backdrop-blur-xl border-t border-brand-border p-5 safe-bottom">
          <div className="max-w-2xl mx-auto space-y-3">
            <div className="flex justify-between text-sm text-brand-text-muted">
              <span>Subtotal</span>
              <span className="text-white">{subtotal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
            </div>
            {desconto > 0 && (
              <div className="flex justify-between text-sm text-green-400">
                <span>Desconto ({cupom?.codigo})</span>
                <span>-{desconto.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
              </div>
            )}
            {tipo === 'DELIVERY' && (
              <div className="flex justify-between text-sm text-brand-text-muted">
                <span>Taxa de entrega</span>
                <span className="text-white">{taxaEntrega.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
              </div>
            )}
            <div className="flex justify-between text-white font-bold text-lg border-t border-brand-border pt-3">
              <span>Total</span>
              <span className="text-brand-red">{total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full text-base py-4 flex items-center justify-center gap-2 disabled:opacity-70"
            >
              {loading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Processando...</span>
                </>
              ) : (
                <>
                  <CheckCircle className="w-5 h-5" />
                  <span>Confirmar Pedido</span>
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

function Section({ title, icon, children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="card p-5 space-y-4"
    >
      <div className="flex items-center gap-2 text-white">
        <span className="text-brand-red">{icon}</span>
        <h3 className="font-bold text-base">{title}</h3>
      </div>
      {children}
    </motion.div>
  );
}
