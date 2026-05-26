// src/pages/admin/ProdutosAdmin.jsx
import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Edit2, Trash2, ToggleLeft, ToggleRight, Upload, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { produtosApi, categoriasApi, uploadApi } from '../../services/api';

const emptyForm = {
  categoriaId: '', nome: '', descricao: '', ingredientes: '',
  preco: '', precoPromocional: '', imagem: '',
  tempoPreparoMin: 15, tempoPreparoMax: 25, calorias: '',
  disponivel: true, destaque: false, maisVendido: false, ordem: 0,
};

export default function ProdutosAdmin() {
  const [produtos, setProdutos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busca, setBusca] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editando, setEditando] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const [prods, cats] = await Promise.all([produtosApi.list(), categoriasApi.list()]);
      setProdutos(prods);
      setCategorias(cats);
    } catch { toast.error('Erro ao carregar produtos'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const openModal = (produto = null) => {
    if (produto) {
      setForm({ ...emptyForm, ...produto, preco: produto.preco?.toString(), precoPromocional: produto.precoPromocional?.toString() || '' });
      setEditando(produto.id);
    } else {
      setForm(emptyForm);
      setEditando(null);
    }
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.categoriaId || !form.nome || !form.preco) {
      toast.error('Preencha os campos obrigatórios'); return;
    }
    setSaving(true);
    try {
      const payload = {
        ...form,
        preco: parseFloat(form.preco),
        precoPromocional: form.precoPromocional ? parseFloat(form.precoPromocional) : null,
        calorias: form.calorias ? parseInt(form.calorias) : null,
        tempoPreparoMin: parseInt(form.tempoPreparoMin),
        tempoPreparoMax: parseInt(form.tempoPreparoMax),
        ordem: parseInt(form.ordem) || 0,
      };
      if (editando) {
        await produtosApi.update(editando, payload);
        toast.success('Produto atualizado!');
      } else {
        await produtosApi.create(payload);
        toast.success('Produto criado!');
      }
      setModalOpen(false);
      load();
    } catch { toast.error('Erro ao salvar produto'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Excluir este produto? Esta ação não pode ser desfeita.')) return;
    try {
      await produtosApi.delete(id);
      toast.success('Produto removido');
      load();
    } catch { toast.error('Erro ao remover produto'); }
  };

  const handleToggle = async (produto) => {
    try {
      await produtosApi.toggleDisponivel(produto.id, !produto.disponivel);
      toast.success(produto.disponivel ? 'Produto marcado como esgotado' : 'Produto disponível');
      load();
    } catch { toast.error('Erro'); }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const { url } = await uploadApi.imagem(file);
      setForm((f) => ({ ...f, imagem: url }));
      toast.success('Imagem enviada!');
    } catch { toast.error('Erro ao enviar imagem'); }
    finally { setUploading(false); }
  };

  const f = (field) => (e) => setForm((prev) => ({
    ...prev,
    [field]: e.target.type === 'checkbox' ? e.target.checked : e.target.value,
  }));

  const produtosFiltrados = produtos.filter((p) =>
    !busca || p.nome.toLowerCase().includes(busca.toLowerCase())
  );

  return (
    <div className="space-y-5 max-w-7xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-white font-bold text-2xl font-display">Produtos</h1>
          <p className="text-brand-text-muted text-sm">{produtos.length} produto(s) cadastrado(s)</p>
        </div>
        <button onClick={() => openModal()} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" />
          <span className="hidden sm:block">Novo Produto</span>
        </button>
      </div>

      {/* Busca */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-text-muted" />
        <input className="input pl-9 py-2.5 text-sm" placeholder="Buscar produto..." value={busca} onChange={(e) => setBusca(e.target.value)} />
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => <div key={i} className="skeleton h-64 rounded-2xl" />)}
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {produtosFiltrados.map((produto) => (
            <motion.div
              key={produto.id}
              layout
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className={`card overflow-hidden ${!produto.disponivel ? 'opacity-60' : ''}`}
            >
              <div className="relative aspect-[4/3]">
                <img
                  src={produto.imagem || 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400'}
                  alt={produto.nome}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                <div className="absolute top-2 right-2 flex gap-1">
                  {produto.destaque && <span className="badge-yellow text-[10px]">⭐</span>}
                  {produto.maisVendido && <span className="badge-red text-[10px]">🏆</span>}
                </div>
                <button
                  onClick={() => handleToggle(produto)}
                  className="absolute top-2 left-2 text-white"
                  title={produto.disponivel ? 'Desativar' : 'Ativar'}
                >
                  {produto.disponivel
                    ? <ToggleRight className="w-5 h-5 text-green-400" />
                    : <ToggleLeft className="w-5 h-5 text-brand-text-muted" />
                  }
                </button>
              </div>
              <div className="p-3">
                <p className="text-white font-semibold text-sm truncate">{produto.nome}</p>
                <p className="text-brand-text-muted text-xs truncate">{produto.categoria?.nome}</p>
                <div className="flex items-center justify-between mt-2">
                  <div>
                    {produto.precoPromocional && (
                      <p className="text-brand-text-muted text-xs line-through">R$ {produto.preco.toFixed(2)}</p>
                    )}
                    <p className="text-brand-red font-bold text-sm">
                      R$ {(produto.precoPromocional || produto.preco).toFixed(2)}
                    </p>
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => openModal(produto)} className="w-7 h-7 bg-brand-card hover:bg-brand-muted rounded-lg flex items-center justify-center transition-colors">
                      <Edit2 className="w-3 h-3 text-white" />
                    </button>
                    <button onClick={() => handleDelete(produto.id)} className="w-7 h-7 bg-brand-card hover:bg-red-900/40 rounded-lg flex items-center justify-center transition-colors">
                      <Trash2 className="w-3 h-3 text-red-400" />
                    </button>
                  </div>
                </div>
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
              onClick={() => setModalOpen(false)}
              className="fixed inset-0 bg-black/80 z-50 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto py-8 px-4"
            >
              <div className="bg-brand-dark border border-brand-border rounded-3xl w-full max-w-xl p-6 my-auto shadow-2xl">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-white font-bold text-xl">{editando ? 'Editar Produto' : 'Novo Produto'}</h2>
                  <button onClick={() => setModalOpen(false)} className="text-brand-text-muted hover:text-white">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  {/* Imagem */}
                  <div>
                    <label className="block text-sm text-brand-text-muted mb-2">Imagem do produto</label>
                    <div className="flex gap-3 items-start">
                      {form.imagem && (
                        <img src={form.imagem} alt="" className="w-16 h-16 rounded-xl object-cover flex-shrink-0" />
                      )}
                      <div className="flex-1">
                        <label className="cursor-pointer flex items-center gap-2 bg-brand-card border border-brand-border rounded-xl px-4 py-3 text-sm text-brand-text-muted hover:text-white hover:border-brand-red transition-all">
                          <Upload className="w-4 h-4" />
                          {uploading ? 'Enviando...' : 'Enviar imagem'}
                          <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} disabled={uploading} />
                        </label>
                        <input className="input text-sm mt-2" placeholder="Ou cole a URL da imagem" value={form.imagem} onChange={f('imagem')} />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="col-span-2">
                      <label className="block text-sm text-brand-text-muted mb-1">Categoria *</label>
                      <select className="input text-sm" value={form.categoriaId} onChange={f('categoriaId')} required>
                        <option value="">Selecione...</option>
                        {categorias.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
                      </select>
                    </div>
                    <div className="col-span-2">
                      <label className="block text-sm text-brand-text-muted mb-1">Nome *</label>
                      <input className="input text-sm" value={form.nome} onChange={f('nome')} required />
                    </div>
                    <div className="col-span-2">
                      <label className="block text-sm text-brand-text-muted mb-1">Descrição *</label>
                      <textarea className="input text-sm resize-none" rows={3} value={form.descricao} onChange={f('descricao')} required />
                    </div>
                    <div>
                      <label className="block text-sm text-brand-text-muted mb-1">Preço (R$) *</label>
                      <input className="input text-sm" type="number" step="0.01" min="0" value={form.preco} onChange={f('preco')} required />
                    </div>
                    <div>
                      <label className="block text-sm text-brand-text-muted mb-1">Preço Promocional (R$)</label>
                      <input className="input text-sm" type="number" step="0.01" min="0" value={form.precoPromocional} onChange={f('precoPromocional')} placeholder="Opcional" />
                    </div>
                    <div>
                      <label className="block text-sm text-brand-text-muted mb-1">Tempo mín. (min)</label>
                      <input className="input text-sm" type="number" value={form.tempoPreparoMin} onChange={f('tempoPreparoMin')} />
                    </div>
                    <div>
                      <label className="block text-sm text-brand-text-muted mb-1">Tempo máx. (min)</label>
                      <input className="input text-sm" type="number" value={form.tempoPreparoMax} onChange={f('tempoPreparoMax')} />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm text-brand-text-muted mb-1">Ingredientes</label>
                    <input className="input text-sm" value={form.ingredientes} onChange={f('ingredientes')} placeholder="Ex: Carne, queijo, alface..." />
                  </div>

                  <div className="flex gap-4 flex-wrap">
                    {[
                      { field: 'disponivel', label: 'Disponível' },
                      { field: 'destaque', label: '⭐ Destaque' },
                      { field: 'maisVendido', label: '🏆 Mais Vendido' },
                    ].map(({ field, label }) => (
                      <label key={field} className="flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" checked={form[field]} onChange={f(field)} className="w-4 h-4 accent-brand-red" />
                        <span className="text-sm text-white">{label}</span>
                      </label>
                    ))}
                  </div>

                  <div className="flex gap-3 pt-2">
                    <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary flex-1">Cancelar</button>
                    <button type="submit" disabled={saving} className="btn-primary flex-1 disabled:opacity-70">
                      {saving ? 'Salvando...' : editando ? 'Atualizar' : 'Criar Produto'}
                    </button>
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
