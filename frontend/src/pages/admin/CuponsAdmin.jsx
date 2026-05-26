// src/pages/admin/CuponsAdmin.jsx
import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Edit2, Trash2, X, Tag } from 'lucide-react';
import toast from 'react-hot-toast';
import { cuponsApi } from '../../services/api';

const emptyForm = {
  codigo: '', descricao: '', tipo: 'PERCENTUAL', valor: '',
  valorMinimo: '0', usoMaximo: '', dataFim: '', ativo: true,
};

export default function CuponsAdmin() {
  const [cupons, setCupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editando, setEditando] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try { setCupons(await cuponsApi.list()); }
    catch { toast.error('Erro ao carregar cupons'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const openModal = (cupom = null) => {
    if (cupom) {
      setForm({
        ...emptyForm, ...cupom,
        valor: cupom.valor?.toString(),
        valorMinimo: cupom.valorMinimo?.toString(),
        usoMaximo: cupom.usoMaximo?.toString() || '',
        dataFim: cupom.dataFim ? cupom.dataFim.split('T')[0] : '',
      });
      setEditando(cupom.id);
    } else {
      setForm(emptyForm);
      setEditando(null);
    }
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        valor: parseFloat(form.valor) || 0,
        valorMinimo: parseFloat(form.valorMinimo) || 0,
        usoMaximo: form.usoMaximo ? parseInt(form.usoMaximo) : null,
        dataFim: form.dataFim ? new Date(form.dataFim).toISOString() : null,
      };
      if (editando) {
        await cuponsApi.update(editando, payload);
        toast.success('Cupom atualizado!');
      } else {
        await cuponsApi.create(payload);
        toast.success('Cupom criado!');
      }
      setModalOpen(false);
      load();
    } catch { toast.error('Erro ao salvar cupom'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Excluir cupom?')) return;
    try { await cuponsApi.delete(id); toast.success('Cupom excluído'); load(); }
    catch { toast.error('Erro ao excluir'); }
  };

  const f = (field) => (e) => setForm((p) => ({
    ...p, [field]: e.target.type === 'checkbox' ? e.target.checked : e.target.value,
  }));

  return (
    <div className="space-y-5 max-w-4xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-white font-bold text-2xl font-display">Cupons de Desconto</h1>
          <p className="text-brand-text-muted text-sm">{cupons.length} cupom(s)</p>
        </div>
        <button onClick={() => openModal()} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /><span className="hidden sm:block">Novo Cupom</span>
        </button>
      </div>

      {loading ? (
        <div className="space-y-3">{[...Array(4)].map((_, i) => <div key={i} className="skeleton h-16 rounded-2xl" />)}</div>
      ) : (
        <div className="space-y-3">
          {cupons.map((cupom) => (
            <div key={cupom.id} className={`card p-4 flex items-center gap-4 ${!cupom.ativo ? 'opacity-50' : ''}`}>
              <div className="w-10 h-10 bg-brand-red/10 border border-brand-red/30 rounded-xl flex items-center justify-center flex-shrink-0">
                <Tag className="w-4 h-4 text-brand-red" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-white font-bold font-mono">{cupom.codigo}</span>
                  <span className={cupom.ativo ? 'badge-green' : 'badge bg-gray-800 text-gray-400'}>
                    {cupom.ativo ? 'Ativo' : 'Inativo'}
                  </span>
                </div>
                <p className="text-brand-text-muted text-xs mt-0.5">
                  {cupom.tipo === 'PERCENTUAL' ? `${cupom.valor}% off` : cupom.tipo === 'FIXO' ? `R$ ${cupom.valor} off` : 'Frete grátis'}
                  {cupom.valorMinimo > 0 && ` • Mínimo R$ ${cupom.valorMinimo.toFixed(2)}`}
                  {cupom.usoMaximo && ` • ${cupom.usoAtual}/${cupom.usoMaximo} usos`}
                </p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => openModal(cupom)} className="w-8 h-8 bg-brand-card hover:bg-brand-muted rounded-lg flex items-center justify-center transition-colors">
                  <Edit2 className="w-3.5 h-3.5 text-white" />
                </button>
                <button onClick={() => handleDelete(cupom.id)} className="w-8 h-8 bg-brand-card hover:bg-red-900/40 rounded-lg flex items-center justify-center transition-colors">
                  <Trash2 className="w-3.5 h-3.5 text-red-400" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      <AnimatePresence>
        {modalOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setModalOpen(false)} className="fixed inset-0 bg-black/80 z-50" />
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <div className="bg-brand-dark border border-brand-border rounded-3xl w-full max-w-md p-6 shadow-2xl">
                <div className="flex items-center justify-between mb-5">
                  <h2 className="text-white font-bold text-xl">{editando ? 'Editar Cupom' : 'Novo Cupom'}</h2>
                  <button onClick={() => setModalOpen(false)}><X className="w-5 h-5 text-brand-text-muted" /></button>
                </div>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="col-span-2">
                      <label className="block text-sm text-brand-text-muted mb-1">Código *</label>
                      <input className="input text-sm uppercase font-mono" value={form.codigo} onChange={f('codigo')} required placeholder="Ex: DESCONTO10" />
                    </div>
                    <div>
                      <label className="block text-sm text-brand-text-muted mb-1">Tipo *</label>
                      <select className="input text-sm" value={form.tipo} onChange={f('tipo')}>
                        <option value="PERCENTUAL">Percentual (%)</option>
                        <option value="FIXO">Fixo (R$)</option>
                        <option value="FRETE_GRATIS">Frete Grátis</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm text-brand-text-muted mb-1">Valor</label>
                      <input className="input text-sm" type="number" step="0.01" min="0" value={form.valor} onChange={f('valor')} placeholder={form.tipo === 'PERCENTUAL' ? '10 (%)' : '15 (R$)'} />
                    </div>
                    <div>
                      <label className="block text-sm text-brand-text-muted mb-1">Pedido Mínimo (R$)</label>
                      <input className="input text-sm" type="number" step="0.01" min="0" value={form.valorMinimo} onChange={f('valorMinimo')} />
                    </div>
                    <div>
                      <label className="block text-sm text-brand-text-muted mb-1">Uso Máximo</label>
                      <input className="input text-sm" type="number" min="1" value={form.usoMaximo} onChange={f('usoMaximo')} placeholder="Ilimitado" />
                    </div>
                    <div className="col-span-2">
                      <label className="block text-sm text-brand-text-muted mb-1">Data de Expiração</label>
                      <input className="input text-sm" type="date" value={form.dataFim} onChange={f('dataFim')} />
                    </div>
                    <div className="col-span-2">
                      <label className="block text-sm text-brand-text-muted mb-1">Descrição</label>
                      <input className="input text-sm" value={form.descricao} onChange={f('descricao')} placeholder="Descrição interna" />
                    </div>
                    <div className="col-span-2">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" checked={form.ativo} onChange={f('ativo')} className="w-4 h-4 accent-brand-red" />
                        <span className="text-sm text-white">Cupom ativo</span>
                      </label>
                    </div>
                  </div>
                  <div className="flex gap-3 pt-2">
                    <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary flex-1">Cancelar</button>
                    <button type="submit" disabled={saving} className="btn-primary flex-1">{saving ? 'Salvando...' : editando ? 'Atualizar' : 'Criar'}</button>
                  </div>
                </form>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
