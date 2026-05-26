// src/components/menu/ProductModal.jsx
// Modal completo do produto com adicionais

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { X, Plus, Minus, Clock, Flame, ShoppingCart, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { produtosApi } from '../../services/api';
import { useCartStore } from '../../stores/cartStore';

export default function ProductModal({ produto, onClose }) {
  const [detalhes, setDetalhes] = useState(null);
  const [quantidade, setQuantidade] = useState(1);
  const [adicionaisSelecionados, setAdicionaisSelecionados] = useState([]);
  const [observacoes, setObservacoes] = useState('');
  const [loading, setLoading] = useState(true);
  const { addItem } = useCartStore();

  useEffect(() => {
    async function loadDetalhes() {
      try {
        const data = await produtosApi.get(produto.id);
        setDetalhes(data);
      } catch {
        setDetalhes({ ...produto, produtoAdicionais: [] });
      } finally {
        setLoading(false);
      }
    }
    loadDetalhes();

    // Fechar com ESC
    const handleEsc = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handleEsc);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleEsc);
      document.body.style.overflow = '';
    };
  }, [produto.id]);

  const toggleAdicional = (adicional) => {
    setAdicionaisSelecionados((prev) => {
      const exists = prev.find((a) => a.id === adicional.id);
      if (exists) return prev.filter((a) => a.id !== adicional.id);
      return [...prev, { ...adicional, quantidade: 1 }];
    });
  };

  const totalAdicionais = adicionaisSelecionados.reduce((acc, a) => acc + a.preco * a.quantidade, 0);
  const precoUnit = produto.precoPromocional || produto.preco;
  const total = (precoUnit + totalAdicionais) * quantidade;

  const handleAddToCart = () => {
    if (!produto.disponivel) return;

    addItem(
      produto,
      quantidade,
      adicionaisSelecionados.map((a) => ({
        adicionalId: a.id,
        nome: a.nome,
        preco: a.preco,
        quantidade: a.quantidade,
      })),
      observacoes
    );

    toast.success(`${produto.nome} adicionado ao carrinho! 🍔`, {
      icon: '🛒',
    });
    onClose();
  };

  // Agrupar adicionais por categoria
  const adicionaisPorCategoria = {};
  if (detalhes?.produtoAdicionais) {
    for (const pa of detalhes.produtoAdicionais) {
      const cat = pa.adicional.categoria;
      if (!adicionaisPorCategoria[cat]) adicionaisPorCategoria[cat] = [];
      adicionaisPorCategoria[cat].push(pa.adicional);
    }
  }

  const categoriaLabels = {
    bacon: '🥓 Bacon',
    queijo: '🧀 Queijos',
    molho: '🫙 Molhos',
    extra: '✨ Extras',
    outros: '➕ Adicionais',
  };

  return (
    <>
      {/* Overlay */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-black/80 z-50 backdrop-blur-sm"
      />

      {/* Modal */}
      <motion.div
        initial={{ opacity: 0, y: 60, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 60, scale: 0.95 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        className="fixed inset-x-0 bottom-0 md:inset-0 md:m-auto md:max-w-lg md:max-h-[85vh] z-50 bg-brand-card rounded-t-3xl md:rounded-3xl overflow-hidden flex flex-col shadow-2xl border border-brand-border"
        style={{ maxHeight: '90vh' }}
      >
        {/* Imagem */}
        <div className="relative flex-shrink-0">
          <img
            src={produto.imagem || 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800'}
            alt={produto.nome}
            className="w-full h-56 md:h-64 object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-brand-card via-transparent to-transparent" />

          {/* Botão fechar */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-9 h-9 bg-black/70 hover:bg-black text-white rounded-full flex items-center justify-center backdrop-blur-sm transition-all"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Badges */}
          <div className="absolute top-4 left-4 flex gap-2">
            {produto.maisVendido && <span className="badge-red">🏆 Mais Vendido</span>}
            {produto.destaque && <span className="badge-yellow">⭐ Destaque</span>}
          </div>
        </div>

        {/* Conteúdo scrollável */}
        <div className="flex-1 overflow-y-auto">
          <div className="p-5">
            {/* Nome e preço */}
            <div className="flex items-start justify-between gap-3 mb-2">
              <h2 className="font-display text-2xl font-bold text-white leading-tight">{produto.nome}</h2>
              <div className="text-right flex-shrink-0">
                {produto.precoPromocional && (
                  <p className="price-old text-xs">
                    {produto.preco.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                  </p>
                )}
                <p className={produto.precoPromocional ? 'price-promo' : 'price'}>
                  {precoUnit.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                </p>
              </div>
            </div>

            {/* Infos rápidas */}
            <div className="flex items-center gap-3 mb-3 text-sm text-brand-text-muted">
              <div className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                <span>{produto.tempoPreparoMin}-{produto.tempoPreparoMax} min</span>
              </div>
              {produto.calorias && (
                <div className="flex items-center gap-1.5">
                  <Flame className="w-3.5 h-3.5 text-orange-400" />
                  <span>{produto.calorias} kcal</span>
                </div>
              )}
            </div>

            <p className="text-brand-text-muted text-sm leading-relaxed mb-5">{produto.descricao}</p>

            {/* Ingredientes */}
            {produto.ingredientes && (
              <div className="bg-brand-dark rounded-xl p-3 mb-5 border border-brand-border">
                <p className="text-xs text-brand-text-muted uppercase tracking-wider mb-1.5 font-semibold">Ingredientes</p>
                <p className="text-sm text-brand-text">{produto.ingredientes}</p>
              </div>
            )}

            {/* Adicionais por categoria */}
            {!loading && Object.keys(adicionaisPorCategoria).length > 0 && (
              <div className="space-y-5 mb-5">
                {Object.entries(adicionaisPorCategoria).map(([cat, adicionais]) => (
                  <div key={cat}>
                    <h4 className="font-semibold text-white mb-3 flex items-center gap-2">
                      {categoriaLabels[cat] || cat}
                      <span className="text-xs text-brand-text-muted font-normal">(opcional)</span>
                    </h4>
                    <div className="space-y-2">
                      {adicionais.map((ad) => {
                        const selecionado = adicionaisSelecionados.find((a) => a.id === ad.id);
                        return (
                          <button
                            key={ad.id}
                            onClick={() => toggleAdicional(ad)}
                            className={`w-full flex items-center justify-between p-3 rounded-xl border transition-all ${
                              selecionado
                                ? 'border-brand-red bg-brand-red/10 shadow-glow-red'
                                : 'border-brand-border bg-brand-dark hover:border-brand-muted'
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all ${
                                selecionado ? 'border-brand-red bg-brand-red' : 'border-brand-muted'
                              }`}>
                                {selecionado && <span className="text-white text-xs">✓</span>}
                              </div>
                              <span className="text-white text-sm font-medium">{ad.nome}</span>
                            </div>
                            <span className="text-brand-red text-sm font-bold">
                              +{ad.preco.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Observações */}
            <div className="mb-2">
              <label className="block text-sm font-medium text-white mb-2">
                Alguma observação?
              </label>
              <textarea
                className="input resize-none text-sm"
                rows={3}
                placeholder="Ex: sem cebola, ponto da carne, molho à parte..."
                value={observacoes}
                onChange={(e) => setObservacoes(e.target.value)}
                maxLength={200}
              />
              <p className="text-xs text-brand-text-muted mt-1 text-right">{observacoes.length}/200</p>
            </div>
          </div>
        </div>

        {/* Footer com quantidade e botão */}
        <div className="p-5 border-t border-brand-border bg-brand-card flex-shrink-0">
          <div className="flex items-center gap-4">
            {/* Quantidade */}
            <div className="flex items-center gap-3 bg-brand-dark rounded-xl p-1 border border-brand-border">
              <button
                onClick={() => setQuantidade((q) => Math.max(1, q - 1))}
                className="w-9 h-9 flex items-center justify-center text-white hover:text-brand-red transition-colors"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="text-white font-bold text-lg w-6 text-center">{quantidade}</span>
              <button
                onClick={() => setQuantidade((q) => Math.min(20, q + 1))}
                className="w-9 h-9 flex items-center justify-center text-white hover:text-brand-red transition-colors"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            {/* Botão adicionar */}
            <button
              onClick={handleAddToCart}
              disabled={!produto.disponivel}
              className="flex-1 btn-primary flex items-center justify-between"
            >
              <div className="flex items-center gap-2">
                <ShoppingCart className="w-4 h-4" />
                <span>Adicionar</span>
              </div>
              <span className="font-bold">
                {total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
              </span>
            </button>
          </div>
        </div>
      </motion.div>
    </>
  );
}
