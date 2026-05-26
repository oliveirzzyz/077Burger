// src/pages/admin/AdicionaisAdmin.jsx
import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Edit2, Trash2, X, ToggleLeft, ToggleRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { adicionaisApi } from '../../services/api';

const CATEGORIAS = [
  { value: 'bacon',  label: '🥓 Bacon' },
  { value: 'queijo', label: '🧀 Queijos' },
  { value: 'molho',  label: '🫙 Molhos' },
  { value: 'extra',  label: '✨ Extras' },
  { value: 'outros', label: '➕ Outros' },
];

const emptyForm = { nome: '', preco: '', categoria: 'extra', disponivel: true };

export default function AdicionaisAdmin() {
  const [adicionais, setAdicionais] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editando, setEditando] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [filtroCat, setFiltroCat] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const all = await adicionaisApi.list();
      setAdicionais(all);
    } catch { toast.error('Erro ao carregar adicionais'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const openModal = (ad = null) => {
    setForm(ad ? { ...emptyForm, ...ad, preco: ad.preco?.toString() } : emptyForm);
    setEditando(ad?.id || null);
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.nome.trim() || !form.preco) { toast.error('Preencha nome e preço'); return; }
    setSaving(true);
    try {
      const payload = { ...form, preco: parseFloat(form.preco) };
      if (editando) {
        await adicionaisApi.update(editando, payload);
        toast.success('Adicional atualizado!');
      } else {
        await adicionaisApi.create(payload);
        toast.success('Adicional criado!');
      }
      setModalOpen(false);
      load();
    } catch { toast.error('Erro ao salvar adicional'); }
    finally { setSaving(false); }
  };

  const handleToggle = async (ad) => {
    try {
      await adicionaisApi.update(ad.id, { disponivel: !ad.disponivel });
      toast.success(ad.disponivel ? 'Desativado' : 'Ativado');
      load();
    } catch { toast.error('Erro'); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Excluir adicional?')) return;
    try { await adicionaisApi.delete(id); toast.success('Removido'); load(); }
    catch { toast.error('Erro ao remover'); }
  };

  const f = (field) => (e) => setForm((p) => ({
    ...p, [field]: e.target.type === 'checkbox' ? e.target.checked : e.target.value,
  }));

  const filtrados = filtroCat ? adicionais.filter((a) => a.categoria === filtroCat) : adicionais;

  // Agrupar por categoria para exibição
  const agrupados = CATEGORIAS.reduce((acc, cat) => {
    const items = filtrados.filter((a) => a.categoria === cat.value);
    if (items.length) acc.push({ ...cat, items });
    return acc;
  }, []);

  return (
    <div className="space-y-5 max-w-3xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-white font-bold text-2xl font-display">Adicionais</h1>
          <p className="text-brand-text-muted text-sm">{adicionais.length} adicional(is) cadastrado(s)</p>
        </div>
        <button onClick={() => openModal()} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /><span>Novo Adicional</span>
        </button>
      </div>

      {/* Filtro por categoria */}
      <div className="flex gap-2 flex-wrap">
        <button
          onClick={() => setFiltroCat('')}
          className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${!filtroCat ? 'bg-brand-red text-white' : 'bg-brand-card text-brand-text-muted border border-brand-border'}`}
        >Todos</button>
        {CATEGORIAS.map((cat) => (
          <button key={cat.value} onClick={() => setFiltroCat(cat.value)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${filtroCat === cat.value ? 'bg-brand-red text-white' : 'bg-brand-card text-brand-text-muted border border-brand-border'}`}>
            {cat.label}
          </button>
        ))}
      </div>

      {/* Lista agrupada */}
      {loading ? (
        <div className="space-y-3">{[...Array(5)].map((_, i) => <div key={i} className="skeleton h-12 rounded-2xl" />)}</div>
      ) : filtrados.length === 0 ? (
        <div className="card p-12 text-center">
          <p className="text-5xl mb-3">➕</p>
          <p className="text-brand-text-muted">Nenhum adicional encontrado</p>
        </div>
      ) : (
        <div className="space-y-6">
          {agrupados.map(({ label, items }) => (
            <div key={label}>
              <h3 className="text-brand-text-muted text-xs uppercase tracking-wider font-semibold mb-3 px-1">{label}</h3>
              <div className="space-y-2">
                {items.map((ad, i) => (
                  <motion.div
                    key={ad.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04 }}
                    className={`card p-3.5 flex items-center gap-3 ${!ad.disponivel ? 'opacity-50' : ''}`}
                  >
                    <button onClick={() => handleToggle(ad)} title={ad.disponivel ? 'Desativar' : 'Ativar'}>
                      {ad.disponivel
                        ? <ToggleRight className="w-5 h-5 text-green-400" />
                        : <ToggleLeft className="w-5 h-5 text-brand-text-muted" />}
                    </button>
                    <span className="text-white font-medium flex-1 text-sm">{ad.nome}</span>
                    <span className="text-brand-red font-bold text-sm">
                      +R$ {ad.preco.toFixed(2)}
                    </span>
                    <div className="flex gap-1">
                      <button onClick={() => openModal(ad)} className="w-7 h-7 bg-brand-dark hover:bg-brand-muted rounded-lg flex items-center justify-center">
                        <Edit2 className="w-3 h-3 text-white" />
                      </button>
                      <button onClick={() => handleDelete(ad.id)} className="w-7 h-7 bg-brand-dark hover:bg-red-900/40 rounded-lg flex items-center justify-center">
                        <Trash2 className="w-3 h-3 text-red-400" />
                      </button>
                    </div>
                  </motion.div>
                ))}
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
              <div className="bg-brand-dark border border-brand-border rounded-3xl w-full max-w-sm p-6 shadow-2xl">
                <div className="flex items-center justify-between mb-5">
                  <h2 className="text-white font-bold text-xl">{editando ? 'Editar' : 'Novo'} Adicional</h2>
                  <button onClick={() => setModalOpen(false)}><X className="w-5 h-5 text-brand-text-muted" /></button>
                </div>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm text-brand-text-muted mb-1">Nome *</label>
                    <input className="input text-sm" value={form.nome} onChange={f('nome')} required placeholder="Ex: Bacon Crocante" />
                  </div>
                  <div>
                    <label className="block text-sm text-brand-text-muted mb-1">Categoria</label>
                    <select className="input text-sm" value={form.categoria} onChange={f('categoria')}>
                      {CATEGORIAS.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm text-brand-text-muted mb-1">Preço (R$) *</label>
                    <input className="input text-sm" type="number" step="0.50" min="0" value={form.preco} onChange={f('preco')} required placeholder="Ex: 3.50" />
                  </div>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={form.disponivel} onChange={f('disponivel')} className="w-4 h-4 accent-brand-red" />
                    <span className="text-sm text-white">Disponível</span>
                  </label>
                  <div className="flex gap-3 pt-1">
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
