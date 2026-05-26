// src/pages/admin/ConfigsAdmin.jsx
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Save, Store, Clock, CreditCard, Smartphone } from 'lucide-react';
import { configApi } from '../../services/api';

export default function ConfigsAdmin() {
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    configApi.get().then(setForm).catch(() => toast.error('Erro ao carregar configurações'));
  }, []);

  const f = (field) => (e) => setForm((p) => ({
    ...p,
    [field]: e.target.type === 'checkbox' ? e.target.checked : e.target.value,
  }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await configApi.update(form);
      toast.success('Configurações salvas!');
    } catch { toast.error('Erro ao salvar configurações'); }
    finally { setSaving(false); }
  };

  if (!form) return (
    <div className="space-y-4">
      {[...Array(4)].map((_, i) => <div key={i} className="skeleton h-32 rounded-2xl" />)}
    </div>
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-white font-bold text-2xl font-display">Configurações</h1>
        <p className="text-brand-text-muted text-sm">Configurações gerais do estabelecimento</p>
      </div>

      {/* Dados da loja */}
      <Section icon={<Store className="w-4 h-4" />} title="Dados da Loja">
        <Field label="Nome do Estabelecimento" value={form.nomeEstabelecimento} onChange={f('nomeEstabelecimento')} required />
        <Field label="WhatsApp da Loja" value={form.whatsappLoja} onChange={f('whatsappLoja')} placeholder="5511999999999 (somente números)" />
        <Field label="Endereço Completo" value={form.enderecoCompleto || ''} onChange={f('enderecoCompleto')} />
        <div className="grid grid-cols-2 gap-3">
          <Field label="Instagram" value={form.instagram || ''} onChange={f('instagram')} placeholder="@burgerhouse" />
          <Field label="Facebook" value={form.facebook || ''} onChange={f('facebook')} placeholder="facebook.com/burgerhouse" />
        </div>
      </Section>

      {/* Horários */}
      <Section icon={<Clock className="w-4 h-4" />} title="Horário de Funcionamento">
        <div className="grid grid-cols-2 gap-3">
          <Field label="Abre às" type="time" value={form.horarioAbre} onChange={f('horarioAbre')} />
          <Field label="Fecha às" type="time" value={form.horarioFecha} onChange={f('horarioFecha')} />
        </div>
        <div>
          <label className="block text-sm text-brand-text-muted mb-2">Dias de Funcionamento</label>
          <div className="flex gap-2 flex-wrap">
            {['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map((dia, i) => {
              const dias = form.diasFuncionamento?.split(',') || [];
              const ativo = dias.includes(i.toString());
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => {
                    const novosDias = ativo
                      ? dias.filter((d) => d !== i.toString())
                      : [...dias, i.toString()];
                    setForm((p) => ({ ...p, diasFuncionamento: novosDias.sort().join(',') }));
                  }}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${ativo ? 'bg-brand-red text-white' : 'bg-brand-card text-brand-text-muted border border-brand-border'}`}
                >
                  {dia}
                </button>
              );
            })}
          </div>
        </div>
      </Section>

      {/* Entrega */}
      <Section icon={<Smartphone className="w-4 h-4" />} title="Entrega">
        <div className="grid grid-cols-2 gap-3">
          <Field label="Taxa de Entrega (R$)" type="number" step="0.50" value={form.taxaEntregaPadrao} onChange={f('taxaEntregaPadrao')} />
          <Field label="Pedido Mínimo (R$)" type="number" step="0.50" value={form.pedidoMinimo} onChange={f('pedidoMinimo')} />
          <Field label="Tempo de Preparo (min)" type="number" value={form.tempoPreparo} onChange={f('tempoPreparo')} />
        </div>
        <div className="flex gap-4 flex-wrap">
          {[
            { field: 'aceitaEntrega', label: '🛵 Aceita Delivery' },
            { field: 'aceitaRetirada', label: '🏠 Aceita Retirada' },
          ].map(({ field, label }) => (
            <label key={field} className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form[field]} onChange={f(field)} className="w-4 h-4 accent-brand-red" />
              <span className="text-sm text-white">{label}</span>
            </label>
          ))}
        </div>
      </Section>

      {/* Pagamento */}
      <Section icon={<CreditCard className="w-4 h-4" />} title="Formas de Pagamento">
        <div className="flex gap-4 flex-wrap mb-4">
          {[
            { field: 'aceitaPix', label: '💠 PIX' },
            { field: 'aceitaDinheiro', label: '💵 Dinheiro' },
            { field: 'aceitaCartao', label: '💳 Cartão' },
          ].map(({ field, label }) => (
            <label key={field} className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form[field]} onChange={f(field)} className="w-4 h-4 accent-brand-red" />
              <span className="text-sm text-white">{label}</span>
            </label>
          ))}
        </div>
        {form.aceitaPix && (
          <div className="grid grid-cols-2 gap-3">
            <Field label="Chave PIX" value={form.pixChave || ''} onChange={f('pixChave')} placeholder="CPF, email, telefone ou chave aleatória" />
            <Field label="Titular PIX" value={form.pixTitular || ''} onChange={f('pixTitular')} placeholder="Nome completo" />
          </div>
        )}
      </Section>

      {/* Banners */}
      <Section icon={<Store className="w-4 h-4" />} title="Banners Promocionais">
        <Field label="Banner 1 (URL da imagem)" value={form.banner1Url || ''} onChange={f('banner1Url')} placeholder="https://..." />
        <Field label="Banner 2 (URL da imagem)" value={form.banner2Url || ''} onChange={f('banner2Url')} placeholder="https://..." />
      </Section>

      <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2 py-3.5">
        <Save className="w-4 h-4" />
        {saving ? 'Salvando...' : 'Salvar Configurações'}
      </button>
    </form>
  );
}

function Section({ icon, title, children }) {
  return (
    <div className="card p-5 space-y-4">
      <div className="flex items-center gap-2 text-white border-b border-brand-border pb-3">
        <span className="text-brand-red">{icon}</span>
        <h3 className="font-bold">{title}</h3>
      </div>
      {children}
    </div>
  );
}

function Field({ label, value, onChange, type = 'text', placeholder = '', required = false }) {
  return (
    <div>
      <label className="block text-sm text-brand-text-muted mb-1.5">
        {label} {required && <span className="text-brand-red">*</span>}
      </label>
      <input type={type} className="input text-sm" value={value ?? ''} onChange={onChange} placeholder={placeholder} required={required} />
    </div>
  );
}
