// src/pages/admin/CategoriasAdmin.jsx
import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Edit2, Trash2, GripVertical, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { categoriasApi } from '../../services/api';

const emptyForm = { nome: '', descricao: '', icone: '', ordem: 0, ativo: true };

export default function CategoriasAdmin() {
  const [categorias, setCategorias] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editando, setEditando] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try { setCategorias(await categoriasApi.list()); }
    catch { toast.error('Erro ao carregar categorias'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const openModal = (cat = null) => {
    setForm(cat ? { ...emptyForm, ...cat } : emptyForm);
    setEditando(cat?.id || null);
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.nome.trim()) { toast.error('Nome é obrigatório'); return; }
    setSaving(true);
    try {
      if (editando) {
        await categoriasApi.update(editando, form);
        toast.success('Categoria atualizada!');
      } else {
        await categoriasApi.create(form);
        toast.success('Categoria criada!');
      }
      setModalOpen(false);
      load();
    } catch { toast.error('Erro ao salvar categoria'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Excluir categoria? Os produtos vinculados serão afetados.')) return;
    try { await categoriasApi.delete(id); toast.success('Categoria removida'); load(); }
    catch { toast.error('Erro — verifique se há produtos vinculados'); }
  };

  const f = (field) => (e) => setForm((p) => ({ ...p, [field]: e.target.value }));

  const EMOJIS = ['🍔','🍟','🥤','🍨','🧅','🌮','🍕','🥗','☕','🍰','🥩','🍿'];

  return (
    <div className="space-y-5 max-w-2xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-white font-bold text-2xl font-display">Categorias</h1>
          <p className="text-brand-text-muted text-sm">{categorias.length} categoria(s)</p>
        </div>
        <button onClick={() => openModal()} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /><span>Nova Categoria</span>
        </button>
      </div>

      {loading ? (
        <div className="space-y-3">{[...Array(4)].map((_, i) => <div key={i} className="skeleton h-14 rounded-2xl" />)}</div>
      ) : categorias.length === 0 ? (
        <div className="card p-12 text-center">
          <p className="text-5xl mb-3">📂</p>
          <p className="text-brand-text-muted">Nenhuma categoria cadastrada</p>
        </div>
      ) : (
        <div className="space-y-2">
          {categorias.map((cat, i) => (
            <motion.div
              key={cat.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="card p-4 flex items-center gap-4"
            >
              <GripVertical className="w-4 h-4 text-brand-text-muted cursor-grab flex-shrink-0" />
              <span className="text-2xl w-8 text-center flex-shrink-0">{cat.icone || '📂'}</span>
              <div className="flex-1 min-w-0">
                <p className="text-white font-semibold">{cat.nome}</p>
                {cat.descricao && <p className="text-brand-text-muted text-xs truncate">{cat.descricao}</p>}
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <span className={cat.ativo ? 'badge-green' : 'badge bg-gray-800 text-gray-400'}>
                  {cat.ativo ? 'Ativa' : 'Inativa'}
                </span>
                <button onClick={() => openModal(cat)} className="w-8 h-8 bg-brand-card hover:bg-brand-muted rounded-lg flex items-center justify-center">
                  <Edit2 className="w-3.5 h-3.5 text-white" />
                </button>
                <button onClick={() => handleDelete(cat.id)} className="w-8 h-8 bg-brand-card hover:bg-red-900/40 rounded-lg flex items-center justify-center">
                  <Trash2 className="w-3.5 h-3.5 text-red-400" />
                </button>
              </div>
            </motion.div>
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
                  <h2 className="text-white font-bold text-xl">{editando ? 'Editar' : 'Nova'} Categoria</h2>
                  <button onClick={() => setModalOpen(false)}><X className="w-5 h-5 text-brand-text-muted" /></button>
                </div>
                <form onSubmit={handleSubmit} className="space-y-4">
                  {/* Ícone picker */}
                  <div>
                    <label className="block text-sm text-brand-text-muted mb-2">Ícone</label>
                    <div className="flex flex-wrap gap-2 mb-2">
                      {EMOJIS.map((emoji) => (
                        <button key={emoji} type="button"
                          onClick={() => setForm((p) => ({ ...p, icone: emoji }))}
                          className={`w-10 h-10 rounded-xl text-xl flex items-center justify-center transition-all ${form.icone === emoji ? 'bg-brand-red' : 'bg-brand-card hover:bg-brand-muted'}`}>
                          {emoji}
                        </button>
                      ))}
                    </div>
                    <input className="input text-sm" value={form.icone} onChange={f('icone')} placeholder="Ou digite um emoji personalizado" />
                  </div>
                  <div>
                    <label className="block text-sm text-brand-text-muted mb-1">Nome *</label>
                    <input className="input text-sm" value={form.nome} onChange={f('nome')} required placeholder="Ex: Hambúrgueres" />
                  </div>
                  <div>
                    <label className="block text-sm text-brand-text-muted mb-1">Descrição</label>
                    <input className="input text-sm" value={form.descricao || ''} onChange={f('descricao')} placeholder="Opcional" />
                  </div>
                  <div>
                    <label className="block text-sm text-brand-text-muted mb-1">Ordem de exibição</label>
                    <input className="input text-sm" type="number" min="0" value={form.ordem} onChange={f('ordem')} />
                  </div>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={form.ativo} onChange={(e) => setForm((p) => ({ ...p, ativo: e.target.checked }))} className="w-4 h-4 accent-brand-red" />
                    <span className="text-sm text-white">Categoria ativa</span>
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
